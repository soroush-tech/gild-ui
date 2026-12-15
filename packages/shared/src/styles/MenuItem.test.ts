import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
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
  type MenuItemRootStyleProps,
} from './MenuItem'

const theme = darkTheme as unknown as StyleTheme
const main = darkTheme.palette.primary.main

const row = (props: Partial<MenuItemRootStyleProps> = {}) => ({
  theme,
  color: 'primary' as const,
  sizeToken: 'md' as const,
  selected: false,
  highlighted: false,
  disabled: false,
  dense: false,
  disableGutters: false,
  divider: false,
  isMenu: true,
  ...props,
})

describe('the styles of MenuItem', () => {
  it('keeps its own props off the row and the entry', () => {
    expect(menuItemShouldForwardProp('sizeToken')).toBe(false)
    expect(menuItemShouldForwardProp('isMenu')).toBe(false)
    expect(menuItemShouldForwardProp('id')).toBe(true)
    expect(menuItemEntryShouldForwardProp('hasSecondaryAction')).toBe(false)
    expect(menuItemEntryShouldForwardProp('role')).toBe(true)
  })

  it('lays a row out in a line', () => {
    expect(menuItemBaseStyles(row())).toMatchObject({
      display: 'flex',
      gap: darkTheme.space[1],
      whiteSpace: 'nowrap',
    })
  })

  it('pads it by its size, less above and below when dense, and none at the sides without gutters', () => {
    const size = darkTheme.sizes.md
    expect(menuItemSizeStyles(row())).toEqual({
      paddingTop: darkTheme.space[size.paddingTop],
      paddingBottom: darkTheme.space[size.paddingBottom],
      paddingInlineStart: darkTheme.space[size.paddingLeft],
      paddingInlineEnd: darkTheme.space[size.paddingRight],
      fontSize: darkTheme.fontSizes[size.fontSize],
    })
    expect(menuItemSizeStyles(row({ dense: true, disableGutters: true }))).toMatchObject({
      paddingTop: darkTheme.space[0.5],
      paddingBottom: darkTheme.space[0.5],
      paddingInlineStart: 0,
      paddingInlineEnd: 0,
    })
  })

  it('draws a line under it with divider', () => {
    expect(menuItemDividerStyles(row())).toEqual({})
    expect(menuItemDividerStyles(row({ divider: true }))).toMatchObject({
      borderBottomStyle: 'solid',
      borderBottomColor: darkTheme.border.light,
    })
  })

  it('highlights a menu row by its focus, and greys a disabled one', () => {
    expect(menuItemInteractionStyles(row())).toMatchObject({
      color: main,
      '&:focus': { backgroundColor: alpha(main, 0.12) },
      '&[aria-expanded="true"]': { backgroundColor: alpha(main, 0.12) },
    })
    expect(menuItemInteractionStyles(row({ textColor: 'secondary' }))).toMatchObject({
      color: darkTheme.text.secondary,
    })
    expect(menuItemInteractionStyles(row({ disabled: true }))).toEqual({
      color: darkTheme.text.disabled,
      cursor: 'default',
    })
  })

  it('shades an option by its selection and highlight', () => {
    const option = (props: Partial<MenuItemRootStyleProps>) =>
      menuItemInteractionStyles(row({ isMenu: false, ...props }))
    expect(option({})).toMatchObject({ color: main, backgroundColor: 'transparent' })
    expect(option({ textColor: 'secondary' })).toMatchObject({ color: darkTheme.text.secondary })
    expect(option({ highlighted: true })).toMatchObject({ backgroundColor: alpha(main, 0.12) })
    expect(option({ selected: true })).toMatchObject({
      backgroundColor: alpha(main, 0.16),
      '&:hover': { backgroundColor: alpha(main, 0.24) },
    })
    expect(option({ selected: true, highlighted: true })).toMatchObject({
      backgroundColor: alpha(main, 0.24),
    })
    expect(option({ disabled: true })).toEqual({
      color: darkTheme.text.disabled,
      cursor: 'not-allowed',
      pointerEvents: 'none',
    })
  })

  it('draws its parts', () => {
    expect(menuItemCheckStyles).toMatchObject({ width: '1.125rem' })
    expect(menuItemStartIconStyles({ theme })).toMatchObject({ width: darkTheme.icon.sm })
    expect(menuItemLabelStyles).toEqual({ flex: 1, minWidth: 0 })
    expect(menuItemShortcutStyles({ theme })).toMatchObject({ color: darkTheme.text.secondary })
    expect(menuItemSubmenuIconStyles()({ theme })).toEqual({
      display: 'inline-flex',
      marginInlineStart: darkTheme.space[2],
    })
    expect(menuItemSubmenuIconStyles('flip')({ theme })).toMatchObject({ transform: 'flip' })
    expect(menuItemSubmenuIconTransform).toEqual({ rtl: 'scaleX(-1)' })
    expect(menuItemEntryStyles({ hasSecondaryAction: false })).toEqual({ listStyle: 'none' })
    expect(menuItemEntryStyles({ hasSecondaryAction: true })).toMatchObject({ display: 'flex' })
    expect(menuItemSecondaryActionStyles({ theme })).toMatchObject({
      paddingInlineEnd: darkTheme.space[1],
    })
  })
})

describe('what a row says', () => {
  const state = {
    role: 'menuitem' as const,
    selected: false,
    hasSubmenu: false,
    isSubmenuOpen: false,
    submenuId: 'sub',
    shortcut: undefined,
  }

  it('says nothing of what it has not', () => {
    expect(getMenuItemAria(state)).toEqual({
      'aria-haspopup': undefined,
      'aria-expanded': undefined,
      'aria-controls': undefined,
      'aria-checked': undefined,
      'aria-keyshortcuts': undefined,
    })
  })

  it('names its submenu, its check and its keys', () => {
    expect(
      getMenuItemAria({
        ...state,
        role: 'menuitemcheckbox',
        selected: true,
        hasSubmenu: true,
        isSubmenuOpen: true,
        shortcut: 'Ctrl+S',
      })
    ).toEqual({
      'aria-haspopup': 'menu',
      'aria-expanded': true,
      'aria-controls': 'sub',
      'aria-checked': true,
      'aria-keyshortcuts': 'Ctrl+S',
    })
    expect(
      getMenuItemAria({ ...state, shortcut: 'Ctrl+=', keyShortcuts: 'Control+=' })
    ).toMatchObject({ 'aria-keyshortcuts': 'Control+=' })
  })

  it('ticks a checked radio or checkbox row, and joins class names', () => {
    expect(hasMenuItemTick('menuitem', true)).toBe(false)
    expect(hasMenuItemTick('menuitemradio', true)).toBe(true)
    expect(hasMenuItemTick('menuitemradio', false)).toBe(false)
    expect(joinMenuItemClassNames('a', false, undefined, 'b')).toBe('a b')
    expect(joinMenuItemClassNames(false, undefined)).toBeUndefined()
  })
})
