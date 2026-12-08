import {
  cloneVNode,
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  provide,
  ref,
  useId,
  type ComponentPublicInstance,
  type SlotsType,
} from 'vue'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { getMenuStep, isMenuOpenKey } from '@gild-ui/shared/dom/menu'
import type { MenuCloseReason } from '@gild-ui/shared/props/Menu'
import { menuRootStyles } from '@gild-ui/shared/styles/Menu'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { elementOf, firstElement } from '../Tooltip/element'
import { MenuActivationContext } from './MenuContext'
import { MenuListSlot } from './MenuListSlot'
import { MenuPaper } from './MenuPaper'
import { useMenuPlacement } from './placement'
import { menuRows, useMenuSurface } from './useMenuSurface'
import type { MenuEmits, MenuProps, MenuSlots } from './Menu.types'

// Shrink-wraps the trigger, so its box is the trigger's - the list is placed against it.
const MenuRoot = styled('div', { name: 'Menu', label: 'Menu' })(menuRootStyles)

type Reference = Element | ComponentPublicInstance | null

/**
 * @description A trigger and the `MenuList` it opens. Not modal: no focus trap, no scroll lock,
 * nothing laid over the page, so the pointer passes over it freely. The list is placed `position:
 * fixed` in the window next to the trigger, so a panel's overflow can't clip it, but stays inside the
 * menu's own box in the DOM. Escape or a chosen row closes it and returns focus to the trigger; focus
 * leaving it closes it where it went.
 */
export const Menu = defineComponent<MenuProps, MenuEmits, string, SlotsType<MenuSlots>>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('Menu')
    const instance = getCurrentInstance()
    const generatedListId = useId()
    const fallbackTriggerId = useId()
    const root = ref<Reference>(null)
    const trigger = ref<Reference>(null)
    const surface = ref<Reference>(null)

    const own = ref(props.defaultOpen ?? false)
    const isOpen = computed(() => props.isOpen ?? own.value)
    const align = computed(() => props.align ?? defaults.value.align ?? 'start')
    const { margin, renderSurface } = useMenuSurface(props, defaults, () => align.value)
    useMenuPlacement({
      isOpen: () => isOpen.value,
      anchor: () => elementOf(root.value),
      surface: () => elementOf(surface.value),
      placement: 'below',
      align: () => align.value,
      margin: () => margin.value,
    })

    const open = () => {
      own.value = true
      emit('update:isOpen', true)
      emit('open')
    }
    const close = (event: Event, reason: MenuCloseReason) => {
      own.value = false
      emit('update:isOpen', false)
      emit('close', event, reason)
      // Focus goes back to the trigger, unless it left the menu - then it stays where it went.
      if (reason !== 'blur') elementOf(trigger.value)?.focus()
    }
    provide(MenuActivationContext, (_value, event) => close(event, 'select'))

    const handleTriggerClick = (event: MouseEvent) => {
      if (isOpen.value) close(event, 'triggerClick')
      else open()
    }
    const handleTriggerKeyDown = (event: KeyboardEvent) => {
      if (!isOpen.value && isMenuOpenKey(event.key)) {
        event.preventDefault()
        open()
      }
    }
    const handleSurfaceKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close(event, 'escapeKey')
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        // Told to an owner such as a menu bar, when it listens.
        if (instance?.vnode.props?.onStep) {
          event.preventDefault()
          emit('step', getMenuStep(event.key, isRtl(event.currentTarget as HTMLElement)))
        }
      }
      emit('keydown', event)
    }
    // Focus moving to anywhere outside the menu - a click elsewhere, Tab - closes it.
    const handleFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null
      if (isOpen.value && !(event.currentTarget as HTMLElement).contains(next)) close(event, 'blur')
    }

    return () => {
      // Read here, not in the root's slot, so the menu itself renders again - and is placed - as it opens.
      const isListShown = isOpen.value
      const { slotProps, style } = props
      // `data-*` and `aria-*` go to the `role="menu"` list, the element the user works, while it is
      // open; `class` and `style` stay on the root, the box around the trigger.
      const {
        class: className,
        'aria-label': ariaLabel,
        ...others
      }: Readonly<Record<string, unknown>> = attrs
      const [attributes] = splitAttributes(others)
      const listId = props.id ?? generatedListId
      const triggerNode = firstElement(slots.trigger?.())
      const triggerId = (triggerNode?.props?.id as string | undefined) ?? fallbackTriggerId
      const content = menuRows(props, slots)
      return h(
        MenuRoot,
        {
          ref: root,
          ...mergeOverrides(slotProps?.root, { style, class: className }),
          onFocusout: handleFocusOut,
        },
        () => [
          triggerNode &&
            cloneVNode(
              triggerNode,
              {
                id: triggerId,
                ref: trigger,
                'aria-haspopup': 'menu',
                'aria-expanded': isListShown,
                'aria-controls': isListShown ? listId : undefined,
                onClick: handleTriggerClick,
                onKeydown: handleTriggerKeyDown,
              },
              true
            ),
          isListShown
            ? renderSurface({
                paper: MenuPaper,
                list: MenuListSlot,
                surface,
                onKeydown: handleSurfaceKeyDown,
                onSelect: (value: string | number) => emit('select', value),
                listAttributes: {
                  id: listId,
                  ...(ariaLabel ? { 'aria-label': ariaLabel } : { 'aria-labelledby': triggerId }),
                  ...attributes,
                },
                content,
              })
            : null,
        ]
      )
    }
  },
  {
    name: 'Menu',
    inheritAttrs: false,
    props: {
      ...declare(
        'align',
        'marginThreshold',
        'elevation',
        'borderRadius',
        'layer',
        'color',
        'textColor',
        'size',
        'items',
        'emptyLabel',
        'id',
        'slotProps',
        'style'
      ),
      isOpen: flag,
      defaultOpen: flag,
      dense: flag,
    },
    emits: {
      open: () => true,
      close: () => true,
      'update:isOpen': () => true,
      step: () => true,
      select: () => true,
      keydown: () => true,
    },
    slots: {},
  }
)
