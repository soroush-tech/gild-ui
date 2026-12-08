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
import { useTheme } from '@umber-style/vue'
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
import { MenuItem } from '../MenuItem/MenuItem'
import { MenuActivationContext, MenuContext, type MenuContextValue } from './MenuContext'
import { MenuItems } from './MenuItems'
import { MenuListSlot } from './MenuListSlot'
import { MenuPaper } from './MenuPaper'
import { useMenuPlacement } from './placement'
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
    const theme = useTheme()
    const instance = getCurrentInstance()
    const generatedListId = useId()
    const fallbackTriggerId = useId()
    const root = ref<Reference>(null)
    const trigger = ref<Reference>(null)
    const surface = ref<Reference>(null)

    const own = ref(props.defaultOpen ?? false)
    const isOpen = computed(() => props.isOpen ?? own.value)
    const align = computed(() => props.align ?? defaults.value.align ?? 'start')
    const margin = computed(() =>
      Number.parseFloat(
        String(theme.value.space[props.marginThreshold ?? defaults.value.marginThreshold ?? 2])
      )
    )
    const elevation = computed(() => props.elevation ?? defaults.value.elevation ?? 8)
    const layer = computed(() => props.layer ?? defaults.value.layer ?? 'modal')

    provide(
      MenuContext,
      computed<MenuContextValue>(() => ({
        align: align.value,
        margin: margin.value,
        elevation: elevation.value,
        layer: layer.value,
        listProps: props.slotProps?.list,
      }))
    )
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
      const rows = props.items ? h(MenuItems, { items: props.items }) : slots.default?.()
      const hasRows = props.items ? props.items.length > 0 : firstElement(rows) !== undefined
      const emptyLabel =
        slots.emptyLabel !== undefined || props.emptyLabel != null
          ? h(MenuItem, { disabled: true }, () => slots.emptyLabel?.() ?? props.emptyLabel)
          : null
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
            ? h(
                MenuPaper,
                {
                  ...mergeOverrides(slotProps?.paper),
                  ref: surface,
                  elevation: elevation.value,
                  layer: layer.value,
                  margin: margin.value,
                  borderRadius: props.borderRadius ?? defaults.value.borderRadius,
                  onKeydown: handleSurfaceKeyDown,
                },
                () =>
                  h(
                    MenuListSlot,
                    {
                      ...mergeOverrides(slotProps?.list),
                      id: listId,
                      ...(ariaLabel
                        ? { 'aria-label': ariaLabel }
                        : { 'aria-labelledby': triggerId }),
                      ...attributes,
                      shouldAutoFocus: true,
                      onSelect: (value: string | number) => emit('select', value),
                      color: props.color ?? defaults.value.color,
                      textColor: props.textColor ?? defaults.value.textColor,
                      size: props.size ?? defaults.value.size,
                      dense: props.dense ?? defaults.value.dense,
                      width: '100%',
                    },
                    () => (hasRows ? rows : emptyLabel)
                  )
              )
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
