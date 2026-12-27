import { describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  chipAccent,
  chipAvatarStyles,
  chipBodyShouldForwardProp,
  chipBodyStyles,
  chipDeleteStyles,
  chipIconStyles,
  chipLabelStyles,
  chipLine,
  chipRadius,
  chipRootStyles,
  chipShouldForwardProp,
  isChipDeleteKey,
  resolveChip,
} from './Chip'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme
const look = {
  theme,
  variant: 'contained',
  color: 'default',
  size: 'md',
  shape: 'pill',
  isDisabled: false,
} as const

describe('the styles of Chip', () => {
  it('resolves its props: the given one, the theme default, then the built-in one', () => {
    expect(resolveChip({}, {})).toEqual({
      variant: 'contained',
      color: 'default',
      size: 'md',
      shape: 'pill',
      borderRadius: undefined,
      deleteLabel: undefined,
    })
    expect(
      resolveChip(
        { color: 'primary' },
        {
          variant: 'outlined',
          color: 'secondary',
          size: 'sm',
          shape: 'rounded',
          borderRadius: 'lg',
          deleteLabel: 'Remove',
        }
      )
    ).toEqual({
      variant: 'outlined',
      color: 'primary',
      size: 'sm',
      shape: 'rounded',
      borderRadius: 'lg',
      deleteLabel: 'Remove',
    })
  })

  it('deletes on Backspace and Delete', () => {
    expect(isChipDeleteKey('Backspace')).toBe(true)
    expect(isChipDeleteKey('Delete')).toBe(true)
    expect(isChipDeleteKey('Enter')).toBe(false)
  })

  it('draws its line and its text from its color and variant', () => {
    expect(chipLine(theme, 'text', 'primary')).toBe('transparent')
    expect(chipLine(theme, 'outlined', 'default')).toBe(darkTheme.border.default)
    expect(chipLine(theme, 'outlined', 'primary')).toBe(darkTheme.palette.primary.main)
    expect(chipAccent(theme, 'default')).toBe(darkTheme.text.initial)
    expect(chipAccent(theme, 'secondary')).toBe(darkTheme.palette.secondary.main)
  })

  it('rounds a pill fully, a square not, and a rounded chip to its radius', () => {
    expect(chipRadius(theme, 'pill')).toBe('9999px')
    expect(chipRadius(theme, 'square')).toBe(0)
    expect(chipRadius(theme, 'rounded')).toBe(darkTheme.radii.md)
    expect(chipRadius(theme, 'rounded', 'lg')).toBe(darkTheme.radii.lg)
    const themed = createTheme(darkTheme, {
      defaults: { borderRadius: 'sm' },
    }) as unknown as StyleTheme
    expect(chipRadius(themed, 'rounded')).toBe(darkTheme.radii.sm)
  })

  it('fills a contained chip with its color, and outlines the others, at its size', () => {
    const size = darkTheme.sizes.md
    expect(chipRootStyles({ ...look, color: 'primary' })).toMatchObject({
      display: 'inline-flex',
      fontSize: darkTheme.fontSizes[size.fontSize],
      paddingTop: darkTheme.space[size.paddingTop],
      paddingLeft: darkTheme.space[size.paddingLeft],
      backgroundColor: darkTheme.palette.primary.main,
      color: darkTheme.palette.primary.contrastText,
      // Its border is its fill: as thick as the others', so selecting a chip moves nothing.
      border: `${darkTheme.borderWidths.thin} solid ${darkTheme.palette.primary.main}`,
    })
    const width = (variant: 'contained' | 'outlined' | 'text') =>
      String(chipRootStyles({ ...look, variant }).border).split(' ')[0]
    expect(new Set([width('contained'), width('outlined'), width('text')]).size).toBe(1)
    expect(chipRootStyles({ ...look, variant: 'outlined' })).toMatchObject({
      backgroundColor: 'transparent',
      color: darkTheme.text.initial,
      border: `${darkTheme.borderWidths.thin} solid ${darkTheme.border.default}`,
    })
    expect(chipRootStyles(look)).not.toHaveProperty('opacity')
    expect(chipRootStyles({ ...look, isDisabled: true })).toMatchObject({
      opacity: 0.5,
      pointerEvents: 'none',
    })
  })

  it('makes the body a pointer when it is clickable', () => {
    expect(chipBodyStyles({ theme, isClickable: true })).toMatchObject({
      gap: darkTheme.space[1],
      cursor: 'pointer',
      '&:focus-visible': { outlineOffset: darkTheme.borderWidths.thin },
    })
    expect(chipBodyStyles({ theme, isClickable: false })).not.toHaveProperty('cursor')
  })

  it('lays out the label, the icon, the avatar and the delete control', () => {
    expect(chipLabelStyles).toEqual({
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    })
    expect(chipIconStyles).toEqual({ display: 'inline-flex', flexShrink: 0 })
    expect(chipAvatarStyles.marginInlineStart).toBe('-0.25em')
    const remove = chipDeleteStyles({ theme })
    expect(remove).toMatchObject({ borderRadius: '50%', opacity: 0.7 })
    expect(String(remove['&:hover'].backgroundColor)).toContain('color-mix')
  })

  it('keeps its own props from the elements', () => {
    expect(chipShouldForwardProp('isDisabled')).toBe(false)
    expect(chipShouldForwardProp('m')).toBe(false)
    expect(chipShouldForwardProp('id')).toBe(true)
    expect(chipBodyShouldForwardProp('isClickable')).toBe(false)
    expect(chipBodyShouldForwardProp('type')).toBe(true)
  })
})
