import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  SELECT_EMPTY_TEXT,
  getEdgeEnabledSelectIndex,
  getNextEnabledSelectIndex,
  getSelectDisplayLabel,
  getSelectInitialHighlight,
  getSelectKeyAction,
  isSelectOptionSelected,
  moveSelectHighlight,
  nextSelectValue,
  resolveSelectValue,
  selectActiveDescendant,
  selectAnchorOrigin,
  selectFormValue,
  selectInitialValue,
  selectListboxStyles,
  selectNativeOptions,
  selectNativeValue,
  selectOptionId,
  selectPopoverShouldForwardProp,
  selectPopoverStyles,
  selectTransformOrigin,
  selectTriggerShouldForwardProp,
  selectTriggerStyles,
  selectTriggerSystemProps,
  selectValueAreaShouldForwardProp,
  selectValueAreaStyles,
  selectValueGhostStyles,
  selectValueStyles,
  type SelectTriggerProps,
} from './Select'

const theme = darkTheme as unknown as StyleTheme
const [base, , borderRadius, border, active, surface, size, layout] = selectTriggerStyles

const trigger = (props: Partial<SelectTriggerProps> = {}) => ({
  theme,
  variant: 'default' as const,
  sizeToken: 'md' as const,
  color: 'primary' as const,
  bg: 'terminal' as const,
  error: false,
  disabled: false,
  fullWidth: false,
  open: false,
  ...props,
})

describe('the styles of Select', () => {
  it('keeps its own props off the trigger, and filters by the platform test', () => {
    expect(selectTriggerShouldForwardProp('open')).toBe(false)
    expect(selectTriggerShouldForwardProp('sizeToken')).toBe(false)
    expect(selectTriggerShouldForwardProp('m')).toBe(false)
    expect(selectTriggerShouldForwardProp('role')).toBe(true)
    expect(selectTriggerShouldForwardProp('role', () => false)).toBe(false)
    expect(selectTriggerSystemProps).toHaveLength(2)
  })

  it('is a focusable flex box whose value follows the text', () => {
    expect(base(trigger())).toMatchObject({
      display: 'inline-flex',
      textAlign: 'start',
      gap: darkTheme.space[1],
    })
  })

  it('rounds the boxed variants only', () => {
    expect(borderRadius(trigger({ borderRadius: 'md' }))).toEqual({
      borderRadius: darkTheme.radii.md,
    })
    expect(borderRadius(trigger({ borderRadius: 'md', variant: 'underline' }))).toEqual({})
    expect(borderRadius(trigger({ borderRadius: 'md', variant: 'text' }))).toEqual({})
    expect(borderRadius(trigger())).toEqual({})
  })

  it('takes its accent and the error color for its border, and the main one open or focused', () => {
    expect(border(trigger())).toEqual({ borderColor: darkTheme.palette.primary.light })
    expect(border(trigger({ error: true }))).toEqual({ borderColor: darkTheme.palette.error.main })
    expect(active(trigger({ open: true }))).toMatchObject({
      borderColor: darkTheme.palette.primary.main,
      '&:focus': { borderColor: darkTheme.palette.primary.main },
    })
    expect(active(trigger({ error: true }))).toMatchObject({
      '&:focus': { borderColor: darkTheme.palette.error.main },
    })
    expect(active(trigger())).not.toHaveProperty('borderColor')
    expect(active(trigger())).toHaveProperty('&:focus-visible')
  })

  it('sets its value in its accent, or its text color, on its background', () => {
    expect(surface(trigger())).toMatchObject({
      backgroundColor: darkTheme.background.terminal,
      color: darkTheme.palette.primary.main,
    })
    expect(surface(trigger({ textColor: 'secondary', variant: 'text' }))).toMatchObject({
      backgroundColor: 'transparent',
      color: darkTheme.text.secondary,
    })
  })

  it('pads itself by its size, at its start and end', () => {
    const { md } = darkTheme.sizes
    expect(size(trigger())).toEqual({
      paddingTop: darkTheme.space[md.paddingTop],
      paddingBottom: darkTheme.space[md.paddingBottom],
      paddingInlineStart: darkTheme.space[md.paddingLeft],
      paddingInlineEnd: darkTheme.space[md.paddingRight],
      fontSize: darkTheme.fontSizes[md.fontSize],
    })
  })

  it('keeps to its start unless full width, and is faded when disabled', () => {
    expect(layout(trigger())).toMatchObject({ alignSelf: 'flex-start' })
    expect(layout(trigger({ fullWidth: true, disabled: true }))).toMatchObject({
      display: 'flex',
      width: '100%',
      opacity: 0.5,
      cursor: 'not-allowed',
    })
  })

  it('reserves the widest label unless autoWidth, and shows its value on one line', () => {
    expect(selectValueAreaShouldForwardProp('autoWidth')).toBe(false)
    expect(selectValueAreaShouldForwardProp('id')).toBe(true)
    expect(selectValueAreaStyles({ autoWidth: false })).toMatchObject({ display: 'inline-grid' })
    expect(selectValueAreaStyles({ autoWidth: true })).toMatchObject({ display: 'block' })
    expect(selectValueGhostStyles).toMatchObject({ height: 0, visibility: 'hidden' })
    expect(selectValueStyles).toMatchObject({ whiteSpace: 'nowrap', textOverflow: 'ellipsis' })
    expect(SELECT_EMPTY_TEXT).toBe('\u200B')
  })

  it('draws its list on the field surface, at least as wide as the trigger', () => {
    expect(['bg', 'surfaceRadius', 'minWidth'].map(selectPopoverShouldForwardProp)).toEqual([
      false,
      false,
      false,
    ])
    expect(selectPopoverShouldForwardProp('open')).toBe(true)
    expect(selectPopoverStyles({ theme, bg: 'paper', minWidth: 120 })).toMatchObject({
      padding: 0,
      backgroundColor: darkTheme.background.paper,
      minWidth: 120,
    })
    expect(selectListboxStyles({ theme })).toMatchObject({
      margin: 0,
      listStyle: 'none',
      maxHeight: '16rem',
    })
    expect(selectAnchorOrigin).toEqual({ vertical: 'bottom', horizontal: 'left' })
    expect(selectTransformOrigin).toEqual({ vertical: 'top', horizontal: 'left' })
  })
})

describe('the choice of a Select', () => {
  const options = [
    { value: 'a', label: 'A', disabled: true },
    { value: 'b', label: 'B', disabled: false },
    { value: 2, label: 'Two', disabled: false },
    { value: 'z', label: 'Z', disabled: true },
  ]

  it('starts at its default, or the empty value of its mode, in the shape its mode asks', () => {
    expect(selectInitialValue(undefined, false)).toBe('')
    expect(selectInitialValue(undefined, true)).toEqual([])
    expect(selectInitialValue('b', true)).toBe('b')
    expect(resolveSelectValue(['b'], true)).toEqual(['b'])
    expect(resolveSelectValue('b', true)).toEqual([])
    expect(resolveSelectValue(['b'], false)).toBe('')
    expect(resolveSelectValue('b', false)).toBe('b')
  })

  it('knows a chosen option, and toggles or replaces on a choice', () => {
    expect(isSelectOptionSelected('b', 'b')).toBe(true)
    expect(isSelectOptionSelected(['b', 2], 2)).toBe(true)
    expect(isSelectOptionSelected(['b'], 2)).toBe(false)
    expect(nextSelectValue('b', 2)).toBe(2)
    expect(nextSelectValue(['b'], 2)).toEqual(['b', 2])
    expect(nextSelectValue(['b', 2], 'b')).toEqual([2])
  })

  it('walks the enabled rows, stopping at the edges', () => {
    expect(getNextEnabledSelectIndex(options, 1, 1)).toBe(2)
    expect(getNextEnabledSelectIndex(options, 2, 1)).toBe(2)
    expect(getNextEnabledSelectIndex(options, 1, -1)).toBe(1)
    expect(getEdgeEnabledSelectIndex(options, 'first')).toBe(1)
    expect(getEdgeEnabledSelectIndex(options, 'last')).toBe(2)
    expect(getEdgeEnabledSelectIndex([options[0]], 'last')).toBe(-1)
    expect(moveSelectHighlight(options, 1, 'next')).toBe(2)
    expect(moveSelectHighlight(options, 2, 'previous')).toBe(1)
    expect(moveSelectHighlight(options, -1, 'first')).toBe(1)
    expect(moveSelectHighlight(options, -1, 'last')).toBe(2)
  })

  it('opens on the chosen row of a single select, else on the first enabled', () => {
    expect(getSelectInitialHighlight(options, 2)).toBe(2)
    expect(getSelectInitialHighlight(options, 'a')).toBe(1)
    expect(getSelectInitialHighlight(options, [2])).toBe(1)
  })

  it('shows the chosen label, or the chosen labels in option order, or nothing', () => {
    expect(getSelectDisplayLabel(options, 'b')).toBe('B')
    expect(getSelectDisplayLabel(options, 'x')).toBeNull()
    expect(getSelectDisplayLabel(options, [2, 'b'])).toEqual(['B', ', ', 'Two'])
    expect(getSelectDisplayLabel(options, [])).toBeNull()
  })

  it('sends its value as text, and names its options and the highlighted one', () => {
    expect(selectFormValue(['b', 2])).toBe('b,2')
    expect(selectFormValue(2)).toBe('2')
    expect(selectOptionId('list', 3)).toBe('list-option-3')
    expect(selectActiveDescendant('list', true, 1)).toBe('list-option-1')
    expect(selectActiveDescendant('list', true, -1)).toBeUndefined()
    expect(selectActiveDescendant('list', false, 1)).toBeUndefined()
  })

  it('maps the keys of the trigger to what they do, closed and open', () => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ', 'Escape', 'Tab']
    expect(keys.map((key) => getSelectKeyAction(key, false))).toEqual([
      'open',
      'open',
      undefined,
      undefined,
      'open',
      'open',
      undefined,
      undefined,
    ])
    expect(keys.map((key) => getSelectKeyAction(key, true))).toEqual([
      'next',
      'previous',
      'first',
      'last',
      'choose',
      'choose',
      'close',
      undefined,
    ])
  })

  it('gives the native path text labels and a single value', () => {
    expect(selectNativeOptions([{ value: 1, label: 7, disabled: false }])).toEqual([
      { value: 1, label: '7' },
    ])
    expect(selectNativeValue(['b'])).toBeUndefined()
    expect(selectNativeValue('b')).toBe('b')
    expect(selectNativeValue(undefined)).toBeUndefined()
  })
})
