import { useState } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { probe } from '#root/test/probe'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { useColorScope } from '../base'
import { ButtonGroup } from '../ButtonGroup'
import { ToggleButton, ToggleButtonGroup, ToggleButtonGroupContext } from '.'
import type { ToggleButtonValue } from '.'

const { tight } = StyleSheet.create({ tight: { padding: 4 } })
const { primary, secondary } = darkTheme.palette
const lower = (color: string) => color.toLowerCase()

/** Whether a rule of the element's own classes is for the state `pseudo` (`:active`), on the web. */
const hasStateRule = (testId: string, pseudo: string) => {
  const classes = [...(document.querySelector(`[data-testid="${testId}"]`)?.classList ?? [])]
  return [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .some((rule) => classes.some((name) => rule.includes(`.${name}${pseudo}`)))
}

/** The colour of the start edge of a button in a row: the logical edge of each platform. */
const startEdge = (testId: string) =>
  platform.painted(testId)[
    platform.select({ web: 'borderInlineStartColor', native: 'borderStartColor' })
  ]

/**
 * The colour of a button's texts: its own CSS `color`, which they inherit, on the web; the colour of the
 * scope it gives them on a phone.
 */
const textColor = (testId: string, scope: string | undefined) =>
  platform.select({ web: platform.painted(testId).color, native: scope?.toLowerCase() })

/** What tells the screen reader that a toggle is on: `aria-pressed` on the web, a phone's toggle button. */
const stateOf = (testId: string) => {
  const props = platform.hostProps(testId)
  return platform.select<unknown>({
    web: props['aria-pressed'],
    native: { role: props.role, checked: props['aria-checked'] },
  })
}

describe('ToggleButton', () => {
  it('is an outlined button of type `button`, off, in the neutral colours', () => {
    const tone = probe(useColorScope)
    renderThemed(
      <ToggleButton data-testid="toggle" value="bold">
        Bold
        <tone.Probe />
      </ToggleButton>
    )
    expect(platform.hostProps('toggle').type).toBe(
      platform.select({ web: 'button', native: undefined })
    )
    expect(stateOf('toggle')).toEqual(
      platform.select<unknown>({ web: 'false', native: { role: 'togglebutton', checked: false } })
    )
    // The theme's light border, a translucent white, which the web reports as `rgba()`.
    expect(platform.painted('toggle').borderColor).toBe(
      platform.select({
        web: 'rgba(255, 255, 255, 0.1)',
        native: lower(String(darkTheme.border.light)),
      })
    )
    expect(textColor('toggle', tone.last())).toBe(lower(String(darkTheme.text.primary)))
  })

  it('is filled in its colour when selected, a stronger fill while pressed', () => {
    const tone = probe(useColorScope)
    renderThemed(
      <ToggleButton data-testid="toggle" value="bold" isSelected color="secondary">
        Bold
        <tone.Probe />
      </ToggleButton>
    )
    expect(stateOf('toggle')).toEqual(
      platform.select<unknown>({ web: 'true', native: { role: 'togglebutton', checked: true } })
    )
    expect(platform.painted('toggle').borderColor).toBe(lower(secondary.main))
    expect(textColor('toggle', tone.last())).toBe(lower(secondary.main))
    const fill = platform.painted('toggle').backgroundColor
    expect(
      platform.select<() => unknown>({
        web: () => hasStateRule('toggle', ':active'),
        native: () => {
          platform.pressIn('toggle')
          return platform.painted('toggle').backgroundColor
        },
      })()
    ).toEqual(
      platform.select<unknown>({ web: true, native: expect.not.stringMatching(String(fill)) })
    )
    expect(fill).toMatch(/^(rgba|color)\(/)
  })

  it('writes a selected toggle in the neutral colour in that colour', () => {
    const tone = probe(useColorScope)
    renderThemed(
      <ToggleButton data-testid="toggle" value="bold" isSelected>
        Bold
        <tone.Probe />
      </ToggleButton>
    )
    expect(platform.painted('toggle').borderColor).toBe(lower(darkTheme.palette.default.main))
    expect(textColor('toggle', tone.last())).toBe(lower(darkTheme.palette.default.main))
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    renderThemed(<ToggleButton data-testid="toggle" value="bold" isSelected />, {
      ...darkTheme,
      components: { ToggleButton: { defaultProps: { color: 'secondary' } } },
    })
    expect(platform.painted('toggle').borderColor).toBe(lower(secondary.main))
  })

  it('shows no stronger fill while it is disabled', () => {
    renderThemed(<ToggleButton data-testid="toggle" value="bold" isSelected disabled />)
    const fill = platform.painted('toggle').backgroundColor
    expect(
      platform.select<() => unknown>({
        web: () => hasStateRule('toggle', ':active'),
        native: () => {
          platform.pressIn('toggle')
          return platform.painted('toggle').backgroundColor !== fill
        },
      })()
    ).toBe(false)
  })

  it('calls `onClick`, then `onChange` with its value, on a press', () => {
    const calls: unknown[] = []
    renderThemed(
      <ToggleButton
        data-testid="toggle"
        value={3}
        onClick={() => calls.push('click')}
        onChange={(value) => calls.push(value)}
      />
    )
    platform.press('toggle')
    expect(calls).toEqual(['click', 3])
  })

  it('takes the colour of the ButtonGroup around it, and its own before it', () => {
    renderThemed(
      <ButtonGroup color="secondary">
        <ToggleButton data-testid="group" value="a" isSelected />
        <ToggleButton data-testid="own" value="b" isSelected color="primary" />
      </ButtonGroup>
    )
    expect(platform.painted('group').borderColor).toBe(lower(secondary.main))
    expect(platform.painted('own').borderColor).toBe(lower(primary.main))
  })

  it('takes `style` and the looks of `theme.components.ToggleButton`', () => {
    const theme = {
      ...darkTheme,
      components: { ToggleButton: { styleOverrides: { root: { paddingBottom: 5 } } } },
    }
    renderThemed(<ToggleButton data-testid="toggle" value="a" style={tight} />, theme)
    expect(platform.painted('toggle')).toMatchObject({ padding: 4 })
    renderThemed(<ToggleButton data-testid="themed" value="a" />, theme)
    expect(platform.painted('themed').paddingBottom).toBe(5)
  })
})

describe('ToggleButtonGroup', () => {
  /** A group of three toggles, controlled by the test. */
  function Alignment({
    isExclusive,
    orientation,
  }: Readonly<{ isExclusive?: boolean; orientation?: 'horizontal' | 'vertical' }>) {
    const [value, setValue] = useState<ToggleButtonValue | ToggleButtonValue[] | null>(
      isExclusive ? 'left' : []
    )
    return (
      <ToggleButtonGroup
        data-testid="group"
        value={value}
        onChange={setValue}
        isExclusive={isExclusive}
        orientation={orientation}
      >
        <ToggleButton data-testid="left" value="left" />
        <ToggleButton data-testid="center" value="center" />
        <ToggleButton data-testid="right" value="right" />
      </ToggleButtonGroup>
    )
  }

  const checked = (testId: string) =>
    String(
      platform.hostProps(testId)[platform.select({ web: 'aria-pressed', native: 'aria-checked' })]
    )

  it('is a group whose buttons are selected from its value, one at a time when exclusive', () => {
    renderThemed(<Alignment isExclusive />)
    expect(platform.hostProps('group').role).toBe('group')
    expect(['left', 'center', 'right'].map(checked)).toEqual(['true', 'false', 'false'])
    platform.press('center')
    expect(['left', 'center', 'right'].map(checked)).toEqual(['false', 'true', 'false'])
    platform.press('center')
    expect(['left', 'center', 'right'].map(checked)).toEqual(['false', 'false', 'false'])
  })

  it("gives its buttons the theme's defaultProps color when it has none", () => {
    renderThemed(<Alignment isExclusive />, {
      ...darkTheme,
      components: { ToggleButtonGroup: { defaultProps: { color: 'secondary' } } },
    })
    expect(platform.painted('left').borderColor).toBe(lower(secondary.main))
  })

  it('adds and takes out values when not exclusive', () => {
    renderThemed(<Alignment />)
    platform.press('left')
    platform.press('right')
    expect(['left', 'center', 'right'].map(checked)).toEqual(['true', 'false', 'true'])
    platform.press('left')
    expect(['left', 'center', 'right'].map(checked)).toEqual(['false', 'false', 'true'])
  })

  it('draws the start edge of a selected button after the first in its colour, where the seam is', () => {
    renderThemed(<Alignment isExclusive />)
    platform.press('center')
    expect(startEdge('center')).toBe(lower(darkTheme.palette.default.main))
    // An unselected one keeps the seam of outlined buttons: none, its neighbour's border is the seam.
    expect(startEdge('right')).toMatch(/^(transparent|rgba\(0, 0, 0, 0\))$/)
  })

  it('draws the top edge of a selected button in a column', () => {
    renderThemed(<Alignment isExclusive orientation="vertical" />)
    platform.press('right')
    expect(platform.painted('right').borderTopColor).toBe(lower(darkTheme.palette.default.main))
  })

  it('takes the looks of `theme.components.ToggleButtonGroup`, and gives its selection', () => {
    let seen: unknown
    function Reader() {
      return (
        <ToggleButtonGroupContext.Consumer>
          {(context) => {
            seen = context.value
            return null
          }}
        </ToggleButtonGroupContext.Consumer>
      )
    }
    const theme = {
      ...darkTheme,
      components: { ToggleButtonGroup: { styleOverrides: { root: { paddingTop: 3 } } } },
    }
    renderThemed(
      <ToggleButtonGroup data-testid="group" value={['a']} color="primary">
        <Reader />
      </ToggleButtonGroup>,
      theme
    )
    expect(platform.painted('group').paddingTop).toBe(3)
    expect(seen).toEqual(['a'])
  })
})
