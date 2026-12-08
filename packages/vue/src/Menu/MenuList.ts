import {
  computed,
  defineComponent,
  h,
  inject,
  nextTick,
  onMounted,
  provide,
  ref,
  type ComponentPublicInstance,
  type SlotsType,
} from 'vue'
import {
  createTypeahead,
  getMenuAutoFocusRow,
  getMenuKeyTarget,
  getOwnRows,
} from '@gild-ui/shared/dom/menu'
import {
  menuListShouldForwardProp,
  menuListStyles,
  menuListSystemProps,
} from '@gild-ui/shared/styles/MenuList'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { elementOf } from '../Tooltip/element'
import { MenuActivationContext } from './MenuContext'
import { MenuListContext, useMenuListContext, type MenuListContextValue } from './MenuListContext'
import type { MenuListEmits, MenuListProps, MenuListSlots } from './MenuList.types'

// The space and layout props come after the list's own styles, so an instance's `p` or `m` wins over
// the defaults.
const MenuListRoot = styled('ul', {
  name: 'MenuList',
  label: 'MenuList',
  shouldForwardProp: menuListShouldForwardProp,
  systemProps: menuListSystemProps,
})(menuListStyles)

/**
 * @description A `role="menu"` list that owns the keyboard: the arrow keys, Home and End move focus
 * between its own rows, skipping disabled ones; typing jumps to a row by its label. Rows are found in
 * the DOM by their nearest `role="menu"`, so a nested submenu's rows are never this list's. Renders in
 * place - `Menu` floats one next to a trigger.
 */
export const MenuList = defineComponent<
  MenuListProps,
  MenuListEmits,
  string,
  SlotsType<MenuListSlots>
>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('MenuList')
    const onMenuActivate = inject(MenuActivationContext, null)
    // A submenu's list sits inside its parent's: a choice there is the parent's choice too, and its
    // rows take the parent's look unless it sets its own.
    const parent = useMenuListContext()
    const list = ref<Element | ComponentPublicInstance | null>(null)
    const typeahead = createTypeahead()

    const context = computed<MenuListContextValue>(() => ({
      onActivate: (value, event) => {
        if (value !== undefined) emit('select', value)
        if (parent) parent.value.onActivate(value, event)
        else onMenuActivate?.(value, event)
      },
      // Resolution: explicit prop -> the parent list's -> theme.components.MenuList.defaultProps.
      color: props.color ?? parent?.value.color ?? defaults.value.color,
      textColor: props.textColor ?? parent?.value.textColor ?? defaults.value.textColor,
      size: props.size ?? parent?.value.size ?? defaults.value.size,
      dense: props.dense ?? parent?.value.dense ?? defaults.value.dense,
    }))
    provide(MenuListContext, context)

    // Once the menu round it has placed and shown it: a hidden element takes no focus.
    onMounted(() =>
      nextTick(() => {
        const element = elementOf(list.value)
        if (!props.shouldAutoFocus || !element) return
        const target = getMenuAutoFocusRow(element) ?? element
        // A menu open on mount must not scroll the page to itself.
        target.focus({ preventScroll: true })
      })
    )

    const handleKeyDown = (event: KeyboardEvent) => {
      const element = event.currentTarget as HTMLElement
      // A key pressed in a nested submenu bubbles through here; that list handles its own.
      if ((event.target as HTMLElement).closest('[role="menu"]') !== element) return
      // The app's listener goes first and can keep the key from the list by preventing it.
      emit('keydown', event)
      if (event.defaultPrevented) return
      const shouldWrap = props.shouldWrap ?? defaults.value.shouldWrap ?? true
      const { target, isHandled } = getMenuKeyTarget(
        event,
        getOwnRows(element),
        element.ownerDocument.activeElement,
        shouldWrap,
        typeahead
      )
      if (isHandled) event.preventDefault()
      target?.focus()
    }

    return () => {
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      return h(
        MenuListRoot,
        {
          ...mergeOverrides({ style: props.style, class: className }),
          ...attributes,
          id: props.id,
          ref: list,
          role: 'menu',
          tabIndex: -1,
          onKeydown: handleKeyDown,
        },
        () => slots.default?.()
      )
    }
  },
  {
    name: 'MenuList',
    inheritAttrs: false,
    props: {
      ...declare('color', 'textColor', 'size', 'id', 'style'),
      shouldWrap: flag,
      shouldAutoFocus: flag,
      dense: flag,
    },
    emits: {
      select: () => true,
      keydown: () => true,
    },
    slots: {},
  }
)
