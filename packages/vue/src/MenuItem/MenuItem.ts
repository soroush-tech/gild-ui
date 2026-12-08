import {
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  onMounted,
  ref,
  useId,
  watch,
  type Component,
  type ComponentPublicInstance,
  type SlotsType,
  type VNode,
  type VNodeChild,
} from 'vue'
import { useTheme } from '@umber-style/vue'
import { dir } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import {
  getMenuItemAria,
  hasMenuItemTick,
  joinMenuItemClassNames,
  menuItemBaseStyles,
  menuItemCheckStyles,
  menuItemDividerStyles,
  menuItemEntryShouldForwardProp,
  menuItemEntryStyles,
  menuItemInteractionStyles,
  menuItemLabelStyles,
  menuItemSecondaryActionStyles,
  menuItemShortcutStyles,
  menuItemShouldForwardProp,
  menuItemSizeStyles,
  menuItemStartIconStyles,
  menuItemSubmenuIconStyles,
  menuItemSubmenuIconTransform,
} from '@gild-ui/shared/styles/MenuItem'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Icon } from '../Icon'
import { Tooltip } from '../Tooltip/Tooltip'
import { elementOf, firstElement } from '../Tooltip/element'
import { useMenuListContext } from '../Menu/MenuListContext'
import { Submenu } from './Submenu'
import { useSubmenu } from './useSubmenu'
import type { MenuItemEmits, MenuItemProps, MenuItemSlots } from './MenuItem.types'

const MenuItemRoot = styled('li', {
  name: 'MenuItem',
  label: 'MenuItem',
  shouldForwardProp: menuItemShouldForwardProp,
})(menuItemBaseStyles, menuItemSizeStyles, menuItemDividerStyles, menuItemInteractionStyles)

// A fixed-width slot keeps labels aligned whether or not the checkmark is shown.
const CheckSlot = styled('span', { name: 'MenuItem', slot: 'check', label: 'MenuItemCheck' })(
  menuItemCheckStyles
)

// The menu row's leading column - kept on every row, empty or not, so labels line up.
const StartIconSlot = styled('span', {
  name: 'MenuItem',
  slot: 'startIcon',
  label: 'MenuItemStartIcon',
})(menuItemStartIconStyles)

const LabelSlot = styled('span', { name: 'MenuItem', slot: 'label', label: 'MenuItemLabel' })(
  menuItemLabelStyles
)

const ShortcutSlot = styled('span', {
  name: 'MenuItem',
  slot: 'shortcut',
  label: 'MenuItemShortcut',
})(menuItemShortcutStyles)

// The chevron points the way the submenu opens.
const SubmenuIconSlot = styled('span', {
  name: 'MenuItem',
  slot: 'submenuIcon',
  label: 'MenuItemSubmenuIcon',
})(menuItemSubmenuIconStyles(dir(menuItemSubmenuIconTransform)))

// A row and its submenu sit side by side in a `role="none"` entry - a row can't hold rows - and so do
// a row and its own control, the row taking the room the control leaves.
const EntrySlot = styled('li', {
  name: 'MenuItem',
  slot: 'entry',
  label: 'MenuItemEntry',
  shouldForwardProp: menuItemEntryShouldForwardProp,
})(menuItemEntryStyles)

const SecondaryActionSlot = styled('span', {
  name: 'MenuItem',
  slot: 'secondaryAction',
  label: 'MenuItemSecondaryAction',
})(menuItemSecondaryActionStyles)

// `:focus-visible` isn't supported by every `matches()`, so an environment without it is taken as
// "not keyboard focus".
function isKeyboardFocus(element: Element): boolean {
  try {
    return element.matches(':focus-visible')
  } catch {
    return false
  }
}

type Reference = Element | ComponentPublicInstance | null

/**
 * @description A row of a list. Inside a `MenuList` it is a menu row - a `menuitem` (or
 * `menuitemradio` / `menuitemcheckbox`) with a leading icon column, its label and a trailing
 * shortcut, chosen by a click, Enter or Space. Anywhere else it is `Select`'s `<li role="option">`
 * (override via `as`), whose selection, highlight and density props `Select` injects; used on its own
 * it renders a static, styled row.
 */
export const MenuItem = defineComponent<
  MenuItemProps,
  MenuItemEmits,
  string,
  SlotsType<MenuItemSlots>
>(
  (props, { attrs, emit, slots }) => {
    const theme = useTheme()
    // Itself, for the one disabled row of an empty submenu.
    const self = getCurrentInstance()!.type as Component
    const defaults = useDefaultProps('MenuItem')
    const menu = useMenuListContext()
    const fallbackId = useId()
    const root = ref<Reference>(null)
    const entry = ref<Reference>(null)
    const isFocusVisible = ref(false)
    const rowElement = () => elementOf(root.value)

    // A row's look: its own prop, then its list's, then theme.components.MenuItem.defaultProps, then
    // theme.defaults, then the literal.
    const look = computed(() => {
      const list = menu?.value
      const dp = defaults.value
      return {
        color:
          props.color ?? list?.color ?? dp.color ?? themeDefault(theme.value, 'color', 'primary'),
        size: props.size ?? list?.size ?? dp.size ?? themeDefault(theme.value, 'size', 'md'),
        textColor: props.textColor ?? list?.textColor ?? dp.textColor,
        dense: props.dense ?? list?.dense ?? dp.dense ?? false,
      }
    })
    const hasSubmenu = computed(() => menu !== null && slots.submenu !== undefined)
    const submenu = useSubmenu(rowElement, () => hasSubmenu.value && !props.disabled)

    // Focused on mount, and whenever `autoFocus` turns on.
    onMounted(() => {
      if (props.autoFocus) rowElement()?.focus()
    })
    watch(
      () => props.autoFocus,
      (autoFocus) => {
        if (autoFocus) rowElement()?.focus()
      }
    )

    const choose = (event: MouseEvent | KeyboardEvent) => {
      // A row with a submenu opens it rather than being chosen.
      if (props.disabled || hasSubmenu.value) return
      if (menu) {
        emit('click', event)
        menu.value.onActivate(props.value, event)
      } else if (props.value !== undefined) {
        emit('select', props.value)
      }
    }
    // Keep focus on the combobox trigger so its `aria-activedescendant` model holds. A menu row takes
    // focus itself, so it lets the press through.
    const handleMouseDown = (event: MouseEvent) => {
      if (!menu) event.preventDefault()
    }
    // Enter chooses on press and Space on release, as a native button does.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (submenu.handleRowKeyDown(event)) return
      if (event.key === 'Enter') {
        event.preventDefault()
        choose(event)
      } else if (event.key === ' ') {
        event.preventDefault()
      }
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === ' ') choose(event)
    }
    // The pointer moves focus as it goes, so hover and the keys never disagree.
    const handlePointerMove = (event: PointerEvent) => {
      const row = event.currentTarget as HTMLElement
      if (!props.disabled && row.ownerDocument.activeElement !== row) row.focus()
    }
    const handleFocus = (event: FocusEvent) => {
      submenu.handleRowFocus()
      if (props.focusVisibleClassName && isKeyboardFocus(event.currentTarget as Element))
        isFocusVisible.value = true
    }
    const handleBlur = () => {
      isFocusVisible.value = false
    }

    return () => {
      const { slotProps } = props
      const disabled = props.disabled ?? false
      const selected = props.selected ?? false
      const role = props.role ?? 'menuitem'
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      const { color, size, textColor, dense } = look.value
      const rootClass = joinMenuItemClassNames(
        className as string | undefined,
        isFocusVisible.value && props.focusVisibleClassName
      )
      const rootProps = {
        ...mergeOverrides(slotProps?.root, { style: props.style, class: rootClass }),
        // Its other `data-*` and `aria-*`: the row is the element with the role. What the row says of
        // itself (`aria-disabled`, `aria-checked`, ...) is written after them and wins.
        ...attributes,
        as: props.as,
        ref: root,
        id: props.id,
        tabIndex: -1,
        'aria-disabled': disabled || undefined,
        'data-value': props.value,
        color,
        textColor,
        sizeToken: size,
        selected,
        highlighted: props.highlighted ?? false,
        disabled,
        dense,
        disableGutters: props.disableGutters ?? false,
        divider: props.divider ?? false,
        isMenu: menu !== null,
        onMousedown: handleMouseDown,
        onClick: choose,
        onFocus: handleFocus,
        onBlur: handleBlur,
      }

      if (!menu) {
        return h(MenuItemRoot, { ...rootProps, role: 'option', 'aria-selected': selected }, () => [
          props.multiple
            ? h(CheckSlot, { ...mergeOverrides(slotProps?.check), 'aria-hidden': true }, () =>
                selected ? h(Icon, { name: 'check', size: '1.125rem', color: 'inherit' }) : null
              )
            : null,
          slots.default?.(),
        ])
      }

      const rowId = props.id ?? fallbackId
      const secondaryAction = slots.secondaryAction?.()
      const hasSecondaryAction = firstElement(secondaryAction) !== undefined
      const hasNote = Boolean(props.note)
      const isEntry = hasSubmenu.value || hasSecondaryAction || hasNote
      const shortcut: VNodeChild = slots.shortcut?.() ?? props.shortcut
      const hasShortcut = slots.shortcut !== undefined || props.shortcut != null
      // In an entry - beside its submenu or its own control - the row is a div: the entry is the li.
      const row = h(
        MenuItemRoot,
        {
          ...rootProps,
          as: isEntry ? 'div' : props.as,
          id: rowId,
          role,
          ...getMenuItemAria({
            role,
            selected,
            hasSubmenu: hasSubmenu.value,
            isSubmenuOpen: submenu.isOpen.value,
            submenuId: submenu.listId,
            shortcut: props.shortcut,
            keyShortcuts: attributes['aria-keyshortcuts'] as string | undefined,
          }),
          onKeydown: handleKeyDown,
          onKeyup: handleKeyUp,
          onPointermove: handlePointerMove,
        },
        () => [
          h(StartIconSlot, { ...mergeOverrides(slotProps?.startIcon), 'aria-hidden': true }, () =>
            slots.startIcon
              ? slots.startIcon()
              : hasMenuItemTick(role, selected)
                ? h(Icon, { name: 'check', size: 'sm', color: 'inherit' })
                : null
          ),
          h(LabelSlot, { ...mergeOverrides(slotProps?.label), 'data-menu-label': true }, () =>
            slots.default?.()
          ),
          hasShortcut
            ? h(
                ShortcutSlot,
                { ...mergeOverrides(slotProps?.shortcut), 'aria-hidden': true },
                () => shortcut
              )
            : null,
          hasSubmenu.value
            ? h(
                SubmenuIconSlot,
                { ...mergeOverrides(slotProps?.submenuIcon), 'aria-hidden': true },
                () => h(Icon, { name: 'chevron_right', size: 'sm', color: 'inherit' })
              )
            : null,
        ]
      )
      if (!isEntry) return row
      // The note is a tooltip, not a native title: it opens over a disabled row, which is only marked
      // disabled and still takes the pointer, and it describes the row the whole time, as a title does.
      const noted = hasNote
        ? h(
            Tooltip,
            {
              title: props.note,
              placement: 'right',
              isInteractive: false,
              shouldDescribeChild: true,
              isDescriptionPersistent: true,
              shouldWrapDisabledChild: false,
            },
            () => row
          )
        : row
      const action = hasSecondaryAction
        ? h(
            SecondaryActionSlot,
            {
              ...mergeOverrides(slotProps?.secondaryAction),
              'aria-hidden': props.shouldAnnounceSecondaryAction ? undefined : true,
            },
            () => secondaryAction
          )
        : null
      if (!hasSubmenu.value) {
        return h(
          EntrySlot,
          { ...mergeOverrides(slotProps?.entry), role: 'none', hasSecondaryAction },
          () => [noted, action]
        )
      }
      const rows = slots.submenu?.()
      const hasRows = firstElement(rows) !== undefined
      const emptyLabel: VNode | null =
        slots.emptyLabel !== undefined || props.emptyLabel != null
          ? h(self, { disabled: true }, () => slots.emptyLabel?.() ?? props.emptyLabel)
          : null
      return h(
        EntrySlot,
        {
          ...mergeOverrides(slotProps?.entry),
          ref: entry,
          role: 'none',
          hasSecondaryAction,
          onKeydown: submenu.handleEntryKeyDown,
          onFocusout: submenu.handleEntryFocusOut,
        },
        () => [
          noted,
          action,
          submenu.isOpen.value
            ? h(
                Submenu,
                {
                  anchor: () => elementOf(entry.value),
                  listId: submenu.listId,
                  labelledBy: rowId,
                },
                () => (hasRows ? rows : emptyLabel)
              )
            : null,
        ]
      )
    }
  },
  {
    name: 'MenuItem',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'as',
        'color',
        'textColor',
        'size',
        'focusVisibleClassName',
        'role',
        'note',
        'shortcut',
        'emptyLabel',
        'id',
        'slotProps',
        'style'
      ),
      disabled: flag,
      selected: flag,
      highlighted: flag,
      multiple: flag,
      dense: flag,
      disableGutters: flag,
      divider: flag,
      autoFocus: flag,
      shouldAnnounceSecondaryAction: flag,
    },
    emits: {
      click: () => true,
      select: () => true,
    },
    slots: {},
  }
)
