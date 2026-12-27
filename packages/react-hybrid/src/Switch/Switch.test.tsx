import { createElement } from 'react'
import { resetForTests } from 'umber-style/testing'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { switchColors, switchMetrics } from '@gild-ui/shared/styles/Switch'
import type { StyleTheme as SharedStyleTheme } from '@gild-ui/shared/theme/themes'
import { controls } from '#root/test/controls'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { configureWithMotion } from '#root/test/transition'
import { configure } from '../engine'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { View } from '../View'
import { Switch } from '.'

const { palette, text } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()
/** The colors `switchColors` gives a switch of `color`, none for the theme's neutral. */
const colors = (color: 'primary' | 'default' = 'default', bg?: 'paper') =>
  switchColors(darkTheme as unknown as SharedStyleTheme, color, bg)

/** The test ids of the slots. */
const slots = {
  root: { 'data-testid': 'root' },
  track: { 'data-testid': 'track' },
  thumb: { 'data-testid': 'thumb' },
  label: { 'data-testid': 'label' },
}

/** The web's rules, as text: the drawing of the input's state is a rule, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** The state a screen reader is told: the input's on the web, `aria-checked` on a phone. */
const told = () =>
  platform.select({
    web: () => (document.querySelector('[data-testid="sw"]') as HTMLInputElement).checked,
    native: () => platform.hostProps('sw')['aria-checked'],
  })()

/** Whether the custom icon of this test id is shown: its box, by the root's selectors on the web, its own style on a phone. */
const isShown = (testId: string) => controls.around(testId).display !== 'none'

describe('Switch', () => {
  it('is a hidden checkbox with the role of a switch on the web, and a pressable switch on a phone', () => {
    renderThemed(
      <Switch data-testid="sw" slotProps={slots}>
        Wi-Fi
      </Switch>
    )
    expect(platform.hostName('sw')).toBe(platform.select({ web: 'input', native: 'Pressable' }))
    expect(platform.hostProps('sw')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'checkbox', role: 'switch' },
        native: { role: 'switch', 'aria-checked': false },
      })
    )
    expect(platform.textOf('label')).toBe('Wi-Fi')
  })

  it('toggles on a press, from `defaultChecked`, and tells its change', () => {
    const onChange = vi.fn()
    renderThemed(<Switch data-testid="sw" id="wifi" defaultChecked onChange={onChange} />)
    expect(told()).toBe(true)
    platform.press('sw')
    expect(told()).toBe(false)
    expect(onChange.mock.calls[0][0].target).toMatchObject({ checked: false, id: 'wifi' })
  })

  it('follows `checked`, and toggles on Enter on the web', () => {
    const onChange = vi.fn()
    const { rerender } = renderThemed(
      <Switch data-testid="sw" checked={false} onChange={onChange} />
    )
    platform.keyDown('sw', 'Enter')
    expect(onChange).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    expect(told()).toBe(false)
    rerender(<Switch data-testid="sw" checked onChange={onChange} />)
    expect(told()).toBe(true)
  })

  it('lays the thumb out at the start of its track, and moves it to the end when checked', () => {
    const { thumb, translate } = switchMetrics('md', 'outside')
    renderThemed(<Switch data-testid="sw" slotProps={slots} />)
    expect(platform.painted('thumb')).toMatchObject({ width: thumb, height: thumb })
    platform.press('sw')
    expect(
      platform.select({
        web: () => webRules().includes(`translateX(${translate}px)`),
        native: () => platform.painted('track').justifyContent === 'flex-end',
      })()
    ).toBe(true)
  })

  // iOS draws no shadow outside a view that cuts off its content, and a light thumb on a light page is
  // outlined by its shadow alone: a phone's thumb does not clip (its marks fit inside it).
  it("draws the thumb's shadow, and clips the thumb on the web only", () => {
    renderThemed(<Switch data-testid="sw" slotProps={slots} />)
    expect(platform.painted('thumb').overflow).toBe(
      platform.select({ web: 'hidden', native: undefined })
    )
    platform.select({
      // The controls' thumb shadow: three layers.
      web: () =>
        expect(webRules()).toMatch(/box-shadow: [^;]*0px 2px 1px -1px[^;]*0px 1px 3px 0px/),
      native: () =>
        expect(platform.painted('thumb')).toMatchObject({
          shadowColor: darkTheme.shadow.color.toLowerCase(),
          elevation: 1,
        }),
    })()
  })

  it("draws the colors of its state: the controls' track off, the color on", () => {
    renderThemed(<Switch data-testid="sw" color="primary" slotProps={slots} variant="inside" />)
    const { track, checkedTrack } = colors('primary')
    expect(track).toBe(darkTheme.control.track)
    expect(hex(String(platform.painted('track').backgroundColor))).toBe(hex(track))
    platform.press('sw')
    expect(
      platform.select({
        web: () => webRules().includes('input:checked ~ .sw-track'),
        native: () => platform.painted('track').backgroundColor === hex(checkedTrack),
      })()
    ).toBe(true)
  })

  it("draws a rounded switch in the theme's radius, kept under half of each side", () => {
    renderThemed(<Switch slotProps={slots} variant="inside" shape="rounded" size="sm" />)
    expect(platform.painted('track')).toMatchObject({ width: 32, height: 18 })
    platform.select({
      web: () => {
        expect(webRules()).toMatch(/sw-track[^}]*border-radius: min\(/)
        expect(webRules()).toMatch(/border-radius: max\(1px, calc\(min\(/)
      },
      native: () => {
        expect(platform.painted('track').borderRadius).toBe(7)
        expect(platform.painted('thumb').borderRadius).toBe(5)
      },
    })()
  })

  it('draws a rounded outside switch, its ring as round as its pill', () => {
    renderThemed(<Switch slotProps={slots} shape="rounded" size="lg" />)
    platform.select({
      web: () => expect(webRules()).toMatch(/focus-visible\) \.sw-pill[^}]*border-radius: min\(/),
      native: () => expect(platform.painted('thumb').borderRadius).toBe(8),
    })()
  })

  it('takes a surface for its track with `bg`, and the sizes of its variant', () => {
    renderThemed(<Switch slotProps={slots} variant="inside" size="lg" bg="paper" />)
    const { trackWidth, trackHeight } = switchMetrics('lg', 'inside')
    expect(platform.painted('track')).toMatchObject({
      width: trackWidth,
      height: trackHeight,
      backgroundColor: hex(colors(undefined, 'paper').track),
    })
  })

  it('edges a track in a surface of its own, so it reads on the same surface', () => {
    const { trackEdge, checkedTrack } = colors(undefined, 'paper')
    const { rerender } = renderThemed(
      <Switch data-testid="sw" slotProps={slots} variant="inside" bg="paper" />
    )
    const { thumbStart } = switchMetrics('md', 'inside')
    platform.select({
      // A ring inside the track, which moves nothing; gone once checked.
      web: () => {
        expect(webRules()).toMatch(/box-shadow: inset 0 0 0 1px/)
        expect(webRules()).toMatch(/input:checked ~ \.sw-track[^}]*box-shadow: none/)
      },
      // A border, the thumb drawn in by as much less, in the checked colour once checked.
      native: () => {
        expect(platform.painted('track')).toMatchObject({
          borderWidth: 1,
          borderColor: hex(trackEdge),
        })
        expect(platform.painted('thumb').marginInlineStart).toBe(thumbStart - 1)
        platform.press('sw')
        expect(platform.painted('track').borderColor).toBe(hex(checkedTrack))
      },
    })()
    // Outside, the pill is edged, checked too; a track with no surface has no edge.
    rerender(<Switch data-testid="sw" slotProps={slots} bg="paper" />)
    rerender(<Switch data-testid="sw" slotProps={slots} bg="paper" checked onChange={() => {}} />)
    rerender(<Switch data-testid="sw" slotProps={slots} variant="inside" />)
    platform.select({
      web: () => {},
      native: () => {
        expect(platform.painted('track').borderWidth).toBeUndefined()
        expect(platform.painted('thumb').marginInlineStart).toBe(thumbStart)
      },
    })()
  })

  it('draws a switch with no color checked in palette.default, as any color, and off in the control group', () => {
    const { rerender } = renderThemed(<Switch data-testid="sw" slotProps={slots} defaultChecked />)
    platform.select({
      web: () => {
        // The theme's colours are its CSS variables on the web.
        expect(webRules()).toContain('background-color: var(--gild-palette-default-dark)')
      },
      native: () => {
        expect(platform.painted('thumb').backgroundColor).toBe(hex(palette.default.light))
      },
    })()
    // On, the palette's pair; off, the controls' track and thumb, each marked in the other.
    expect(colors()).toMatchObject({
      checkedTrack: palette.default.dark,
      checkedThumb: palette.default.light,
      trackMark: palette.default.contrastText,
      checkedIcon: palette.default.contrastText,
      track: darkTheme.control.track,
      thumb: darkTheme.control.thumb,
      icon: darkTheme.control.track,
      trackX: darkTheme.control.thumb,
    })
    rerender(<Switch data-testid="sw" slotProps={slots} color="primary" />)
    platform.select({
      web: () => expect(webRules()).toContain('background-color: var(--gild-control-thumb)'),
      native: () =>
        expect(platform.painted('thumb').backgroundColor).toBe(hex(darkTheme.control.thumb)),
    })()
  })

  it('keeps a fixed thumb or track as it is off, given or from the theme', () => {
    const { unmount } = renderThemed(
      <Switch data-testid="sw" slotProps={slots} defaultChecked hasFixedThumb />
    )
    platform.select({
      web: () => expect(webRules()).toContain('background-color: var(--gild-control-thumb)'),
      native: () =>
        expect(platform.painted('thumb').backgroundColor).toBe(hex(darkTheme.control.thumb)),
    })()
    unmount()
    renderThemed(<Switch data-testid="sw" slotProps={slots} defaultChecked />, {
      ...darkTheme,
      components: { Switch: { defaultProps: { hasFixedTrack: true } } },
    })
    platform.select({
      web: () => expect(webRules()).toContain('background-color: var(--gild-control-track)'),
      // With the track alone fixed, the thumb is the color's main.
      native: () =>
        expect(platform.painted('thumb').backgroundColor).toBe(hex(palette.default.main)),
    })()
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    renderThemed(<Switch data-testid="sw" slotProps={slots} defaultChecked />, {
      ...darkTheme,
      components: { Switch: { defaultProps: { color: 'info' } } },
    })
    platform.select({
      web: () => expect(webRules()).toContain('background-color: var(--gild-palette-info-dark)'),
      native: () => expect(platform.painted('thumb').backgroundColor).toBe(hex(palette.info.light)),
    })()
  })

  it('draws marks in the thumb outside, and on the track inside, with `marked`', () => {
    const { rerender } = renderThemed(<Switch slotProps={slots} marked />)
    expect(platform.painted('thumb')).toBeDefined()
    rerender(<Switch slotProps={slots} marked variant="inside" />)
    expect(platform.painted('track')).toMatchObject({ borderRadius: 9999 })
  })

  it('shows its custom icon of the state in the thumb', () => {
    renderThemed(
      <Switch
        data-testid="sw"
        icon={<View data-testid="off" />}
        checkedIcon={<View data-testid="on" />}
      />
    )
    expect([isShown('off'), isShown('on')]).toEqual([true, false])
    platform.press('sw')
    expect([isShown('off'), isShown('on')]).toEqual([false, true])
  })

  it('pulls itself to its start or its end with `edge`', () => {
    renderThemed(
      <>
        <Switch
          data-testid="start"
          edge="start"
          slotProps={{ root: { 'data-testid': 'start-root' } }}
        />
        <Switch data-testid="end" edge="end" slotProps={{ root: { 'data-testid': 'end-root' } }} />
      </>
    )
    const root = (name: string) => platform.select({ web: `${name}-root`, native: name })
    expect(platform.painted(root('start'))).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { marginLeft: -8 },
        native: { marginInlineStart: -8 },
      })
    )
    expect(platform.painted(root('end'))).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { marginRight: -8 },
        native: { marginInlineEnd: -8 },
      })
    )
  })

  it("takes the theme's variant, its field's state, and is named by its FormLabel", () => {
    const theme = createTheme(darkTheme, { defaults: { switchVariant: 'inside' } })
    renderThemed(
      <FormControl id="wifi" disabled textColor="info">
        <FormLabel>Wi-Fi</FormLabel>
        <Switch data-testid="sw" slotProps={slots} />
      </FormControl>,
      theme
    )
    expect(platform.painted('track').height).toBe(switchMetrics('md', 'inside').trackHeight)
    expect(platform.hostProps('sw')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'wifi', disabled: '' },
        native: { disabled: true, 'aria-labelledby': 'wifi-label' },
      })
    )
  })

  it("draws its label in the field text color, else the theme's, and casts a shadow under its thumb", () => {
    renderThemed(
      <>
        <Switch color="secondary" slotProps={{ ...slots, label: { 'data-testid': 'own' } }}>
          Own
        </Switch>
        <Switch textColor="error" slotProps={{ label: { 'data-testid': 'text' } }}>
          Text
        </Switch>
      </>
    )
    expect(platform.painted('own').color).toBe(hex(text.initial))
    expect(platform.painted('text').color).toBe(hex(text.error))
    expect(platform.painted('thumb')).toMatchObject(
      platform.select<Record<string, unknown>>({
        // jsdom computes no `box-shadow`: the web's is `controlThumbShadow`, three layers.
        web: {},
        native: { elevation: 1, shadowRadius: 1 },
      })
    )
  })

  it('takes the looks of `theme.components.Switch`: its input too on the web, which a phone has not', () => {
    const theme = {
      ...darkTheme,
      components: {
        Switch: { styleOverrides: { root: { opacity: 0.5 }, input: { cursor: 'wait' } } },
      },
    }
    renderThemed(<Switch data-testid="sw" slotProps={{ root: { 'data-testid': 'root' } }} />, theme)
    expect(platform.painted(platform.select({ web: 'root', native: 'sw' }))).toMatchObject({
      opacity: 0.5,
    })
    expect(
      platform.select({ web: () => platform.painted('sw').cursor, native: () => 'none' })()
    ).toBe(platform.select({ web: 'wait', native: 'none' }))
  })

  it('renders on a server', () => {
    expect(platform.renderToString(createElement(Switch, { children: 'On' }))).toContain('On')
  })

  // On the web the thumb moves by a transform its transition eases. A phone lays it out at the start or
  // the end of its track, so it follows the direction with no transform, and the platform animates the
  // change of its frame: the layout transition of the motion driver, over the web's time. Last in the
  // file: these configure a driver, which `resetForTests` forgets.
  describe('with the motion driver', () => {
    beforeEach(configureWithMotion)
    afterEach(() => {
      platform.reduceMotion(false)
      resetForTests()
    })

    /** The layout transition the thumb is given for the change of its frame, of `ms`: none on the web. */
    const movedOver = (ms: number) =>
      platform.select({
        web: undefined,
        native: expect.objectContaining({ duration: ms, delay: 0 }),
      })
    const thumbMove = () => platform.hostProps('thumb').layout

    it('moves the thumb as the platform animates its frame, over the time of its variant', () => {
      const { rerender } = renderThemed(<Switch slotProps={slots} />)
      expect(thumbMove()).toEqual(movedOver(150))
      rerender(<Switch slotProps={slots} variant="inside" />)
      expect(thumbMove()).toEqual(movedOver(300))
      // At once for a user who asked for less motion.
      platform.reduceMotion(true)
      rerender(<Switch slotProps={slots} variant="inside" />)
      expect(thumbMove()).toEqual(movedOver(0))
    })

    it('fades the colours of the track and the thumb over the same time, as an animated view from its first render', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      renderThemed(
        <>
          <Switch slotProps={slots} variant="inside" />
          <Switch slotProps={{ thumb: { 'data-testid': 'outside-thumb' } }} />
        </>
      )
      const fade = (ms: number) =>
        platform.select({ web: 'background-color', native: `background-color ${ms}ms ease` })
      const drawn = (testId: string) =>
        platform.select({
          web: () => platform.painted(testId).transitionProperty,
          native: () => platform.painted(testId).transition,
        })()
      expect(drawn('track')).toBe(fade(300))
      // On the web the thumb's transform moves with its colour.
      expect(drawn('thumb')).toBe(
        platform.select({ web: 'transform, background-color', native: fade(300) })
      )
      expect(drawn('outside-thumb')).toBe(
        platform.select({ web: 'transform, background-color', native: fade(150) })
      )
      expect(warn.mock.calls.flat().join('\n')).not.toContain(
        'no object style of the component names one'
      )
      warn.mockRestore()
    })
  })

  describe('with no motion driver', () => {
    beforeEach(() => {
      resetForTests()
      configure({ serverTheme: darkTheme })
    })

    it('moves the thumb at once, with no warning', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      renderThemed(<Switch slotProps={slots} />)
      expect(platform.hostProps('thumb').layout).toBeUndefined()
      expect(warn.mock.calls.flat().join('\n')).not.toContain('useLayoutTransition')
      warn.mockRestore()
    })
  })
})
