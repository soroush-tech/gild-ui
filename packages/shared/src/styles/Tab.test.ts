import { describe, expect, it } from 'vitest'
import { alpha, negate } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  tabCloseStyles,
  tabGround,
  tabLabelColor,
  tabLabelStyles,
  tabRadius,
  tabRootStyles,
  tabShouldForwardProp,
  type TabStyleProps,
} from './Tab'
import type { TabsDirection } from './Tabs'

const theme = darkTheme as unknown as StyleTheme
const thin = darkTheme.borderWidths.thin
const main = darkTheme.palette.primary.main
const direction: TabsDirection = {
  dir: (values) => `dir(${values.ltr},${values.rtl})` as never,
  keep: (value) => `keep(${value})` as never,
}
const tab: TabStyleProps = {
  variant: 'underline',
  color: 'primary',
  sizeToken: 'md',
  isSelected: false,
  isDisabled: false,
  isWrapped: false,
  fullWidth: false,
  isVertical: false,
  hasDivider: true,
  lineColor: 'primary',
  rowPaddingTop: darkTheme.sizes.lg.paddingTop,
  rowPaddingBottom: darkTheme.sizes.lg.paddingBottom,
}

describe('the look of a tab', () => {
  it('keeps its look to itself', () => {
    expect(tabShouldForwardProp('isSelected')).toBe(false)
    expect(tabShouldForwardProp('isAnnounced')).toBe(false)
    expect(tabShouldForwardProp('role')).toBe(true)
  })

  it('takes its ground: selected, its own, tinted when tonal, else none', () => {
    const look = { variant: 'underline' as const, isSelected: true, main }
    expect(tabGround(theme, look, 'paper', 'default')).toBe(darkTheme.background.paper)
    expect(tabGround(theme, { ...look, isSelected: false }, 'paper', 'default')).toBe(
      darkTheme.background.default
    )
    expect(tabGround(theme, { ...look, variant: 'tonal' }, undefined, undefined)).toEqual(
      alpha(main, 0.16)
    )
    expect(
      tabGround(theme, { ...look, variant: 'tonal' }, undefined, undefined, (color, opacity) => [
        color,
        opacity,
      ])
    ).toEqual([main, 0.16])
    expect(tabGround(theme, look, undefined, undefined)).toBe('transparent')
  })

  it('takes its corners: its own, a pill when tonal, a little boxed or enclosed, else none', () => {
    expect(tabRadius(theme, 'underline', 'lg')).toBe(darkTheme.radii.lg)
    expect(tabRadius(theme, 'tonal', undefined)).toBe('999px')
    expect(tabRadius(theme, 'tonal', undefined, 999)).toBe(999)
    expect(tabRadius(theme, 'boxed', undefined)).toBe(darkTheme.radii.sm)
    expect(tabRadius(theme, 'enclosed', undefined)).toBe(darkTheme.radii.sm)
    expect(tabRadius(theme, 'underline', undefined)).toBe(0)
  })

  it('colors its label: the accent selected, the text boxed, muted when disabled', () => {
    expect(tabLabelColor(theme, { ...tab, isSelected: true })).toBe(main)
    expect(tabLabelColor(theme, { ...tab, isSelected: true, variant: 'boxed' })).toBe(
      darkTheme.text.primary
    )
    expect(tabLabelColor(theme, { ...tab, textColor: 'secondary' })).toBe(darkTheme.text.secondary)
    expect(tabLabelColor(theme, { ...tab, isDisabled: true })).toBe(darkTheme.text.disabled)
  })
})

describe('the styles of Tab', () => {
  const root = tabRootStyles(direction)

  it('draws the box: a border transparent until selected boxed, and a hover', () => {
    expect(root({ theme, ...tab })).toMatchObject({
      flexGrow: 0,
      flexBasis: 'auto',
      border: `${thin} solid transparent`,
      '&:hover': { backgroundColor: alpha(main, 0.08) },
    })
    expect(
      root({ theme, ...tab, variant: 'boxed', isSelected: true, fullWidth: true })
    ).toMatchObject({
      flexGrow: 1,
      flexBasis: 0,
      border: `${thin} solid ${alpha(main, 0.35)}`,
      '&:hover': { backgroundColor: darkTheme.background.paper },
    })
    expect(root({ theme, ...tab, isDisabled: true })).not.toHaveProperty('&:hover')
  })

  it('outlines a selected enclosed tab, open on the divider side', () => {
    const enclosed = { theme, ...tab, variant: 'enclosed' as const }
    const top = `inset 0 ${thin} 0 ${main}`
    const right = `inset ${negate(thin)} 0 0 ${main}`
    const foot = `inset 0 ${negate(thin)} 0 ${main}`
    const left = `inset ${thin} 0 0 ${main}`
    expect(root({ ...enclosed, isSelected: true })).toMatchObject({
      boxShadow: `keep(${[top, right, left].join(', ')})`,
      borderTopLeftRadius: String(darkTheme.radii.sm),
    })
    expect(root({ ...enclosed, isSelected: true, isVertical: true })).toMatchObject({
      boxShadow: `dir(${[top, foot, left].join(', ')},${[top, foot, right].join(', ')})`,
      borderStartStartRadius: String(darkTheme.radii.sm),
    })
    expect(root(enclosed)).toMatchObject({ boxShadow: foot })
    expect(root({ ...enclosed, hasDivider: false })).toMatchObject({ boxShadow: 'none' })
  })

  it('lays the label out by where its icon sits, in the row padding across a row', () => {
    const sizes = darkTheme.sizes.md
    expect(tabLabelStyles({ theme, ...tab })).toMatchObject({
      gridAutoFlow: 'row',
      alignContent: 'end',
      paddingTop: theme.space[tab.rowPaddingTop],
      whiteSpace: 'nowrap',
      cursor: 'pointer',
    })
    expect(
      tabLabelStyles({
        theme,
        ...tab,
        iconPlacement: 'start',
        isVertical: true,
        isWrapped: true,
        isDisabled: true,
      })
    ).toMatchObject({
      gridAutoFlow: 'column',
      paddingTop: theme.space[sizes.paddingTop],
      paddingBottom: theme.space[sizes.paddingBottom],
      whiteSpace: 'normal',
      cursor: 'default',
    })
    expect(tabLabelStyles({ theme, ...tab, iconPlacement: 'end' })).toMatchObject({
      gridAutoFlow: 'column',
    })
    expect(tabLabelStyles({ theme, ...tab, iconPlacement: 'bottom' })).toMatchObject({
      alignContent: 'start',
    })
  })

  it('shows the close button on the selected tab: unseen or hidden on the others', () => {
    const close = { theme, color: 'primary' as const, isSelected: false, isAnnounced: false }
    expect(tabCloseStyles(close)).toMatchObject({ visibility: 'hidden' })
    expect(tabCloseStyles({ ...close, isSelected: true })).toMatchObject({ visibility: 'visible' })
    expect(tabCloseStyles({ ...close, isAnnounced: true })).toMatchObject({ opacity: 0 })
    expect(tabCloseStyles({ ...close, isAnnounced: true, isSelected: true })).toMatchObject({
      opacity: 1,
    })
  })
})
