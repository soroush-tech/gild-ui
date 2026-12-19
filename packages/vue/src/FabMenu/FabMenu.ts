import {
  Comment,
  computed,
  defineComponent,
  Fragment,
  h,
  isVNode,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  Text,
  useId,
  watch,
  watchEffect,
  type ComponentPublicInstance,
  type SlotsType,
  type VNode,
  type VNodeArrayChildren,
} from 'vue'
import { useStyleValue, useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Fab } from '../Fab'
import { Icon } from '../Icon'
import { Zoom } from '../Zoom'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  fabMenuAskedLayout,
  fabMenuDrawn,
  fabMenuFocusTarget,
  fabMenuItemSelector,
  fabMenuItemTimeout,
  fabMenuKeyAction,
  fabMenuListShouldForwardProp,
  fabMenuListStyles,
  fabMenuRootShouldForwardProp,
  fabMenuRootStyles,
  fabMenuSpacing,
  fabMenuSystemProps,
  isSameFabMenuLayout,
  measureFabMenuLayout,
  type FabMenuLayout,
} from '@gild-ui/shared/styles/FabMenu'
import type { FabMenuAlign, FabMenuDirection } from '@gild-ui/shared/props/FabMenu'
import { FabMenuContext } from './FabMenuContext'
import type { FabMenuEmits, FabMenuProps, FabMenuSlots } from './FabMenu.types'

// The trigger's own box: the actions are placed against it, out of the flow, so the page holds
// only the trigger.
const FabMenuRoot = styled('div', {
  name: 'FabMenu',
  label: 'FabMenu',
  shouldForwardProp: fabMenuRootShouldForwardProp,
  systemProps: fabMenuSystemProps,
})(fabMenuRootStyles)

const FabMenuList = styled('div', {
  name: 'FabMenu',
  slot: 'list',
  label: 'FabMenuList',
  shouldForwardProp: fabMenuListShouldForwardProp,
})(fabMenuListStyles)

type Reference = Element | ComponentPublicInstance | null

// The element of a template ref: itself, or the root of the component it is.
const elementOf = (reference: { value: Reference }) => {
  const value = reference.value!
  return (value instanceof Element ? value : value.$el) as HTMLElement
}

// The actions, whatever groups them: a fragment's children (a `v-for`) are the menu's own.
const getItems = (nodes: VNodeArrayChildren): VNode[] =>
  nodes.flatMap((node) => {
    if (!isVNode(node)) return Array.isArray(node) ? getItems(node) : []
    if (node.type === Fragment) return getItems(node.children as VNodeArrayChildren)
    return node.type === Comment || node.type === Text ? [] : [node]
  })

/**
 * @description A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from
 * one corner of a page. The trigger is a disclosure button: `aria-expanded` and `aria-controls`,
 * its icon turning to a close one while open. The actions zoom in over `theme.transitions`.
 * Escape, a press away, or choosing an action closes it and, for Escape and an action, returns the
 * focus to the trigger; the arrow keys, Home and End walk the actions and the trigger in the order
 * they are drawn. Where it floats is the page's.
 */
export const FabMenu = defineComponent<FabMenuProps, FabMenuEmits, string, SlotsType<FabMenuSlots>>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('FabMenu')
    const theme = useTheme()
    const listId = useId()
    const root = ref<Reference>(null)
    const list = ref<Reference>(null)
    const trigger = ref<Reference>(null)
    const rootElement = () => elementOf(root)
    const triggerElement = () => elementOf(trigger)

    const own = ref(props.defaultOpen ?? false)
    const isOpen = computed(() => props.isOpen ?? own.value)
    const size = computed(() => props.size ?? defaults.value.size ?? 'md')
    const asked = computed(() => props.direction ?? defaults.value.direction ?? 'up')
    const align = computed(() => props.align ?? defaults.value.align)
    const itemCount = ref(0)

    // Both are asked only from what is shown for it: a closed trigger opens, an open menu closes.
    const open = (event: Event) => {
      own.value = true
      emit('update:isOpen', true)
      emit('open', event)
    }
    const close = (event: Event) => {
      own.value = false
      emit('update:isOpen', false)
      emit('close', event)
      // Chosen with a pointer or a key, the focus was on an action that is gone: it goes back.
      if (event.type === 'click' || event.type === 'keydown') triggerElement().focus()
    }
    provide(
      FabMenuContext,
      computed(() => ({ close, size: size.value }))
    )

    // A press anywhere but in the menu closes it - the focus is where the press put it.
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootElement().contains(event.target as Node)) close(event)
    }
    const stopListening = () => document.removeEventListener('pointerdown', handlePointerDown)
    watch(
      isOpen,
      (value) => {
        if (value) document.addEventListener('pointerdown', handlePointerDown)
        else stopListening()
      },
      { immediate: true }
    )
    onBeforeUnmount(stopListening)

    // Where they go once measured, as the menu opens and as the window or the page moves under it:
    // a row that is wider than the room beside the trigger is a column.
    // The last layout measured, and the direction and align it was measured for. Closing, the
    // actions keep their side until they are gone; opening measures again, before it is painted.
    const measured = ref<{
      layout: FabMenuLayout
      direction: FabMenuDirection
      align?: FabMenuAlign
    }>({
      layout: fabMenuAskedLayout(asked.value, align.value),
      direction: asked.value,
      align: align.value,
    })
    const layout = computed(() => {
      const isAsked =
        measured.value.direction === asked.value && measured.value.align === align.value
      return isOpen.value || isAsked
        ? measured.value.layout
        : fabMenuAskedLayout(asked.value, align.value)
    })
    // The room a column has is measured again on every scroll and resize while open: each length is
    // one CSS variable, so the list's class stays the same as it changes.
    const maxWidthLive = useStyleValue(layout.value.maxWidth ?? 0, 'px')
    const maxHeightLive = useStyleValue(layout.value.maxHeight ?? 0, 'px')
    watchEffect(() => {
      maxWidthLive.value = layout.value.maxWidth ?? 0
      maxHeightLive.value = layout.value.maxHeight ?? 0
    })
    let stopMeasuring = () => {}
    const follow = () => {
      stopMeasuring()
      stopMeasuring = () => {}
      if (!isOpen.value) return
      const measure = () => {
        const next = measureFabMenuLayout(elementOf(list), triggerElement(), {
          direction: asked.value,
          align: align.value,
          ...fabMenuSpacing(theme.value.space),
        })
        const { layout: last, direction, align: edge } = measured.value
        if (!isSameFabMenuLayout(last, next) || direction !== asked.value || edge !== align.value)
          measured.value = { layout: next, direction: asked.value, align: align.value }
      }
      measure()
      window.addEventListener('resize', measure)
      // The trigger moves under a page that scrolls, unless it is fixed.
      window.addEventListener('scroll', measure, { passive: true })
      stopMeasuring = () => {
        window.removeEventListener('resize', measure)
        window.removeEventListener('scroll', measure)
      }
    }
    // Measured once the elements are drawn, and again after each change that moves them.
    onMounted(follow)
    watch([isOpen, asked, align, itemCount, () => theme.value.space], follow, { flush: 'post' })
    onBeforeUnmount(() => stopMeasuring())

    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = layout.value.direction
      const action = fabMenuKeyAction(event.key, { isOpen: isOpen.value, direction })
      if (action === undefined) return
      if (action !== 'walk') {
        event.preventDefault()
        if (action === 'close') close(event)
        else open(event)
        return
      }
      // As drawn, along the axis: the actions before the trigger - above it, or at its start - or after.
      const found = [...rootElement().querySelectorAll<HTMLElement>(fabMenuItemSelector)]
      const drawn = fabMenuDrawn(found, triggerElement(), direction)
      const at = drawn.indexOf(document.activeElement as HTMLElement)
      if (at === -1) return
      event.preventDefault()
      const rtl = isRtl(rootElement())
      const last = drawn.length - 1
      drawn[fabMenuFocusTarget(event.key, { direction, isRtl: rtl, at, last })].focus()
    }

    return () => {
      const { slotProps, style } = props
      const { direction, align: edge, maxWidth, maxHeight } = layout.value
      // `data-*` and `aria-*` go to the trigger, the button the user works; the style props, `style`
      // and `class` to the root, the box around it and its actions.
      const { class: className, ...others }: Readonly<Record<string, unknown>> = attrs
      const [attributes, rootAttributes] = splitAttributes(others)
      const items = getItems([slots.default?.()])
      itemCount.value = items.length
      // The trigger's icon turns to a close one while the menu is open.
      const triggerIcon = () =>
        isOpen.value
          ? (slots.closeIcon?.() ?? h(Icon, { name: 'close', color: 'inherit' }))
          : (slots.icon?.() ?? h(Icon, { name: 'add', color: 'inherit' }))
      const isExtended = slots.label !== undefined
      const zoomed = (item: (typeof items)[number], index: number) =>
        h(
          Zoom,
          {
            key: item.key ?? index,
            isShown: isOpen.value,
            shouldAppear: false,
            // The action next to the trigger comes quickest, the farthest last: a stack that unfolds.
            timeout: fabMenuItemTimeout(index, items.length, direction),
          },
          () => item
        )
      return h(
        FabMenuRoot,
        {
          ref: root,
          ...mergeOverrides(slotProps?.root, { style, class: className }),
          onKeydown: handleKeyDown,
          ...rootAttributes,
        },
        () => [
          h(
            FabMenuList,
            {
              ref: list,
              id: listId,
              direction,
              align: edge,
              maxWidth: maxWidth === undefined ? undefined : maxWidthLive,
              maxHeight: maxHeight === undefined ? undefined : maxHeightLive,
              ...mergeOverrides(slotProps?.list),
            },
            () => items.map((item, index) => zoomed(item, index))
          ),
          h(
            Fab,
            {
              ref: trigger,
              variant: isExtended ? 'extended' : 'circular',
              color: props.color ?? defaults.value.color ?? 'primary',
              size: size.value,
              ...attributes,
              // A label names an extended trigger.
              ...(isExtended && { 'aria-label': undefined }),
              'aria-expanded': isOpen.value,
              'aria-controls': isOpen.value ? listId : undefined,
              onClick: (event: MouseEvent) => (isOpen.value ? close(event) : open(event)),
            },
            isExtended
              ? { default: () => slots.label?.(), startIcon: triggerIcon }
              : { default: triggerIcon }
          ),
        ]
      )
    }
  },
  {
    name: 'FabMenu',
    inheritAttrs: false,
    props: {
      ...declare('direction', 'align', 'color', 'size', 'slotProps', 'style'),
      isOpen: flag,
      defaultOpen: flag,
    },
    emits: {
      open: () => true,
      close: () => true,
      'update:isOpen': () => true,
    },
    slots: {},
  }
)
