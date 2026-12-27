import { screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { LinearProgress } from '../LinearProgress'
import { toPx } from '../utils/test/toPx'
import { describeRootSlot } from '../utils/test/describeRootSlot'
import { lastColor, overrides } from '../utils/test/overrides'
import { getStyleRules } from '../utils/test/getStyleRules'

describe('LinearProgress', () => {
  // ─── element ─────────────────────────────────────────────────────────────────

  describe('element', () => {
    it('renders a span with role="progressbar"', () => {
      renderWithTheme(<LinearProgress />)
      expect(screen.getByRole('progressbar')).toBeInTheDocument()
      expect(screen.getByRole('progressbar').tagName.toLowerCase()).toBe('span')
    })

    it('renders a track and two bars for the default (indeterminate) variant', () => {
      renderWithTheme(<LinearProgress data-testid="lp" />)
      expect(screen.getByTestId('lp').children).toHaveLength(3)
    })
  })

  // ─── variant ─────────────────────────────────────────────────────────────────

  describe('variant', () => {
    it('indeterminate (default) - produces a different root class than query', () => {
      const { rerender } = renderWithTheme(
        <LinearProgress variant="indeterminate" data-testid="lp" />
      )
      const indClass = screen.getByTestId('lp').getAttribute('class')
      rerender(<LinearProgress variant="query" data-testid="lp" />)
      expect(screen.getByTestId('lp').getAttribute('class')).not.toBe(indClass)
    })

    it('does not forward variant to DOM', () => {
      renderWithTheme(<LinearProgress data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('variant')
    })
  })

  // ─── determinate ─────────────────────────────────────────────────────────────

  describe('determinate', () => {
    it('renders a single bar over the track', () => {
      renderWithTheme(<LinearProgress variant="determinate" value={50} data-testid="lp" />)
      expect(screen.getByTestId('lp').children).toHaveLength(2)
    })

    it('translates the bar according to value', () => {
      renderWithTheme(<LinearProgress variant="determinate" value={50} data-testid="lp" />)
      const bar = screen.getByTestId('lp').children[1]
      expect(bar).toHaveStyle({ transform: 'translateX(-50%)' })
    })

    it('clamps value below min to min (fully hidden bar)', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" value={-20} min={0} max={100} data-testid="lp" />
      )
      const bar = screen.getByTestId('lp').children[1]
      expect(bar).toHaveStyle({ transform: 'translateX(-100%)' })
    })

    it('clamps value above max to max (fully visible bar)', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" value={200} min={0} max={100} data-testid="lp" />
      )
      const bar = screen.getByTestId('lp').children[1]
      expect(bar).toHaveStyle({ transform: 'translateX(0%)' })
    })

    it('sets aria-valuenow, aria-valuemin, aria-valuemax', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" value={75} min={0} max={100} data-testid="lp" />
      )
      const el = screen.getByTestId('lp')
      expect(el).toHaveAttribute('aria-valuenow', '75')
      expect(el).toHaveAttribute('aria-valuemin', '0')
      expect(el).toHaveAttribute('aria-valuemax', '100')
    })

    it('guards against max=0 - no NaN transform, clamped aria-valuenow', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" value={50} min={0} max={0} data-testid="lp" />
      )
      const bar = screen.getByTestId('lp').children[1]
      expect(bar).toHaveStyle({ transform: 'translateX(-100%)' })
      expect(screen.getByTestId('lp')).toHaveAttribute('aria-valuenow', '0')
    })
  })

  // ─── buffer ──────────────────────────────────────────────────────────────────

  describe('buffer', () => {
    it('renders a dashed leading edge and two bars', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" buffer value={30} valueBuffer={60} data-testid="lp" />
      )
      const children = screen.getByTestId('lp').children
      expect(children).toHaveLength(3)
      expect(children[0]).toHaveStyle({ backgroundSize: '10px 10px' })
    })

    it('translates the buffer bar according to valueBuffer and the primary bar according to value', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" buffer value={30} valueBuffer={60} data-testid="lp" />
      )
      const children = screen.getByTestId('lp').children
      expect(children[1]).toHaveStyle({ transform: 'translateX(-40%)' })
      expect(children[2]).toHaveStyle({ transform: 'translateX(-70%)' })
    })

    it('clamps valueBuffer between min and max', () => {
      renderWithTheme(
        <LinearProgress
          variant="determinate"
          buffer
          value={30}
          valueBuffer={250}
          max={100}
          data-testid="lp"
        />
      )
      const bufferBar = screen.getByTestId('lp').children[1]
      expect(bufferBar).toHaveStyle({ transform: 'translateX(0%)' })
    })

    it('has no effect on the indeterminate variant', () => {
      renderWithTheme(<LinearProgress variant="indeterminate" buffer data-testid="lp" />)
      const children = screen.getByTestId('lp').children
      expect(children).toHaveLength(3)
      expect(children[0]).not.toHaveStyle({ backgroundSize: '10px 10px' })
    })

    it('sets aria-valuenow from value', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" buffer value={30} valueBuffer={60} data-testid="lp" />
      )
      expect(screen.getByTestId('lp')).toHaveAttribute('aria-valuenow', '30')
    })

    it('does not forward buffer or valueBuffer to DOM', () => {
      renderWithTheme(
        <LinearProgress variant="determinate" buffer value={30} valueBuffer={60} data-testid="lp" />
      )
      const el = screen.getByTestId('lp')
      expect(el).not.toHaveAttribute('buffer')
      expect(el).not.toHaveAttribute('valueBuffer')
    })
  })

  // ─── a value that changes often ──────────────────────────────────────────────

  describe('a value that changes often', () => {
    // What the engine has written: its rules, and the style elements that hold them.
    const written = () => ({
      rules: getStyleRules().length,
      elements: document.querySelectorAll('style').length,
    })

    it('moves the bar and the buffer bar through CSS variables, writing no rule for a value', () => {
      const { rerender } = renderWithTheme(
        <LinearProgress variant="determinate" buffer value={0} valueBuffer={5} data-testid="lp" />
      )
      const before = written()
      const classes = [...screen.getByTestId('lp').children].map((part) => part.className)
      for (let step = 1; step <= 20; step += 1) {
        rerender(
          <LinearProgress
            variant="determinate"
            buffer
            value={step * 4}
            valueBuffer={step * 5}
            data-testid="lp"
          />
        )
      }
      expect(written()).toEqual(before)
      const children = screen.getByTestId('lp').children
      expect([...children].map((part) => part.className)).toEqual(classes)
      expect(children[1]).toHaveStyle({ transform: 'translateX(0%)' })
      expect(children[2]).toHaveStyle({ transform: 'translateX(-20%)' })
      // The value is written on the bar that reads it: its variable, and nothing else.
      const bar = children[2] as HTMLElement
      expect([...bar.style]).toEqual([expect.stringMatching(/^--gild-value-/)])
      expect(bar.style.getPropertyValue(bar.style[0])).toBe('80%')
    })

    it('sizes the spinning segments through a CSS variable, writing no rule for a value', () => {
      const { rerender } = renderWithTheme(
        <LinearProgress variant="determinate" spinning value={0} data-testid="lp" />
      )
      const before = written()
      for (let step = 1; step <= 20; step += 1) {
        rerender(
          <LinearProgress variant="determinate" spinning value={step * 3} data-testid="lp" />
        )
      }
      expect(written()).toEqual(before)
      const traveler = screen.getByTestId('lp').children[1]
      expect(traveler.children[0]).toHaveStyle({ width: '60%' })
      expect(traveler.children[1]).toHaveStyle({ width: '60%' })
    })

    it('eases the bars to a new value with a transition of the transform', () => {
      renderWithTheme(
        <LinearProgress
          variant="determinate"
          buffer
          value={30}
          valueBuffer={60}
          easing="ease-in"
          data-testid="lp"
        />
      )
      const children = screen.getByTestId('lp').children
      expect(children[1]).toHaveStyle({ transition: 'transform 0.4s ease-in' })
      expect(children[2]).toHaveStyle({ transition: 'transform 0.4s ease-in' })
    })

    it('shows a new value at once with disableTransition: no transition on the bars', () => {
      renderWithTheme(
        <LinearProgress
          variant="determinate"
          buffer
          value={30}
          valueBuffer={60}
          disableTransition
          data-testid="lp"
        />
      )
      const lp = screen.getByTestId('lp')
      const [, buffer, bar] = lp.children
      for (const each of [buffer, bar]) {
        expect(getComputedStyle(each).transition).not.toMatch(/transform/)
        expect(getComputedStyle(each).transform).toMatch(/^translateX\(/)
      }
      expect(lp).not.toHaveAttribute('disableTransition')
      expect(bar).not.toHaveAttribute('disableTransition')
    })
  })

  // ─── indeterminate / query ───────────────────────────────────────────────────

  describe('indeterminate and query', () => {
    it('indeterminate does not set aria-valuenow', () => {
      renderWithTheme(<LinearProgress data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('aria-valuenow')
    })

    it('query does not set aria-valuenow', () => {
      renderWithTheme(<LinearProgress variant="query" data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('aria-valuenow')
    })

    it('query flips the root with rotate(180deg)', () => {
      renderWithTheme(<LinearProgress variant="query" data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ transform: 'rotate(180deg)' })
    })

    // The steps of the animation an element runs, as the document holds them: each offset and its
    // declarations.
    const stepsOf = (element: Element) => {
      const name = getComputedStyle(element).animationName
      const rule = getStyleRules()
        .map((found) => found.parentRule)
        .find((found): found is CSSKeyframesRule => (found as CSSKeyframesRule)?.name === name)
      return Object.fromEntries(
        [...rule!.cssRules].map((step) => {
          const { keyText, style } = step as CSSKeyframeRule
          return [
            keyText,
            Object.fromEntries([...style].map((p) => [p, style.getPropertyValue(p)])),
          ]
        })
      )
    }

    it('moves the bars and the dots of a buffer by a transform and an opacity alone', () => {
      renderWithTheme(
        <>
          <LinearProgress data-testid="lp" />
          <LinearProgress variant="determinate" buffer value={30} data-testid="buffer" />
        </>
      )
      const [, secondary, bar] = screen.getByTestId('lp').children
      const dash = screen.getByTestId('buffer').children[0]
      for (const element of [secondary, bar, dash]) {
        for (const step of Object.values(stepsOf(element))) {
          expect(Object.keys(step).every((p) => p === 'transform' || p === 'opacity')).toBe(true)
        }
      }
      expect(stepsOf(bar)['0%']).toEqual({ transform: 'translateX(-67.5%) scaleX(0.35)' })
      expect(stepsOf(bar)['60%']).toEqual({ transform: 'translateX(95%) scaleX(0.9)' })
      expect(stepsOf(secondary)['0%']).toEqual({ transform: 'translateX(-150%) scaleX(2)' })
      expect(stepsOf(secondary)['60%']).toEqual({ transform: 'translateX(57.5%) scaleX(0.01)' })
      expect(stepsOf(dash)['100%']).toEqual({ opacity: '1', transform: 'translateX(-200px)' })
      expect(bar).toHaveStyle({ left: '0px', width: '100%' })
    })
  })

  // ─── spinning ────────────────────────────────────────────────────────────────

  describe('spinning', () => {
    it('determinate + spinning - renders two travelling segments sized by value', () => {
      renderWithTheme(<LinearProgress variant="determinate" value={50} spinning data-testid="lp" />)
      const traveler = screen.getByTestId('lp').children[1]
      expect(traveler.children).toHaveLength(2)
      expect(traveler.children[0]).toHaveStyle({ width: '50%' })
      expect(traveler.children[1]).toHaveStyle({ width: '50%' })
    })

    it('offsets the wrap-around copy one full track width behind', () => {
      renderWithTheme(<LinearProgress variant="determinate" value={30} spinning data-testid="lp" />)
      const traveler = screen.getByTestId('lp').children[1]
      expect(traveler.children[1]).toHaveStyle({ left: '-100%' })
    })

    it('renders the plain anchored bar when spinning is off', () => {
      renderWithTheme(<LinearProgress variant="determinate" value={50} data-testid="lp" />)
      const bar = screen.getByTestId('lp').children[1]
      expect(bar.children).toHaveLength(0)
      expect(bar).toHaveStyle({ transform: 'translateX(-50%)' })
    })

    it('has no effect on the indeterminate variant', () => {
      renderWithTheme(<LinearProgress variant="indeterminate" spinning data-testid="lp" />)
      const bar = screen.getByTestId('lp').children[2]
      expect(bar.children).toHaveLength(0)
    })

    it('does not forward spinning to DOM', () => {
      renderWithTheme(<LinearProgress spinning data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('spinning')
    })
  })

  // ─── easing ──────────────────────────────────────────────────────────────────

  describe('easing', () => {
    it('changes the determinate bar class when easing changes', () => {
      const { rerender } = renderWithTheme(
        <LinearProgress variant="determinate" value={50} easing="linear" data-testid="lp" />
      )
      const linearClass = screen.getByTestId('lp').children[1].getAttribute('class')
      rerender(
        <LinearProgress variant="determinate" value={50} easing="ease-in-out" data-testid="lp" />
      )
      expect(screen.getByTestId('lp').children[1].getAttribute('class')).not.toBe(linearClass)
    })

    it('does not forward easing to DOM', () => {
      renderWithTheme(<LinearProgress easing="ease" data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('easing')
    })
  })

  // ─── showTrack ───────────────────────────────────────────────────────────────

  describe('showTrack', () => {
    it('renders the track by default and hides it when false', () => {
      const { rerender } = renderWithTheme(
        <LinearProgress variant="determinate" value={50} data-testid="lp" />
      )
      expect(screen.getByTestId('lp').children).toHaveLength(2)
      rerender(
        <LinearProgress variant="determinate" value={50} showTrack={false} data-testid="lp" />
      )
      expect(screen.getByTestId('lp').children).toHaveLength(1)
    })

    it("draws the track in the controls' track, whatever the color", () => {
      renderWithTheme(
        <LinearProgress variant="determinate" value={50} color="error" data-testid="lp" />
      )
      expect(screen.getByTestId('lp').children[0]).toHaveStyle({
        backgroundColor: darkTheme.control.track,
      })
    })

    it('hides the dashed edge in buffer mode when false', () => {
      renderWithTheme(
        <LinearProgress
          variant="determinate"
          buffer
          value={30}
          valueBuffer={60}
          showTrack={false}
          data-testid="lp"
        />
      )
      expect(screen.getByTestId('lp').children).toHaveLength(2)
    })

    it('does not forward showTrack to DOM', () => {
      renderWithTheme(<LinearProgress showTrack data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('showTrack')
    })
  })

  // ─── color ───────────────────────────────────────────────────────────────────

  describe('color', () => {
    it('resolves theme.palette[color].main as CSS color on the root', () => {
      renderWithTheme(<LinearProgress color="primary" data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ color: darkTheme.palette.primary.main })
    })

    it('each color resolves to the correct theme token', () => {
      const colors = ['primary', 'secondary', 'success', 'error', 'info', 'warning'] as const
      colors.forEach((color) => {
        const { unmount } = renderWithTheme(<LinearProgress color={color} data-testid="lp" />)
        expect(screen.getByTestId('lp')).toHaveStyle({ color: darkTheme.palette[color].main })
        unmount()
      })
    })

    it('inherit - produces a different root class than primary', () => {
      const { rerender } = renderWithTheme(<LinearProgress color="primary" data-testid="lp" />)
      const primaryClass = screen.getByTestId('lp').getAttribute('class')
      rerender(<LinearProgress color="inherit" data-testid="lp" />)
      expect(screen.getByTestId('lp').getAttribute('class')).not.toBe(primaryClass)
    })

    it('does not forward color to DOM', () => {
      renderWithTheme(<LinearProgress color="primary" data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('color')
    })
  })

  // ─── thickness ───────────────────────────────────────────────────────────────

  describe('thickness', () => {
    it('defaults to a 4px tall bar', () => {
      renderWithTheme(<LinearProgress data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ height: '4px' })
    })

    it('sets the bar height from a number', () => {
      renderWithTheme(<LinearProgress thickness={8} data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ height: '8px' })
    })

    it('accepts a raw CSS unit string', () => {
      renderWithTheme(<LinearProgress thickness="0.5rem" data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ height: toPx('0.5rem') })
    })

    it('is overridden by the layout height prop', () => {
      renderWithTheme(<LinearProgress thickness={8} height={12} data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ height: '12px' })
    })

    it('does not forward thickness to DOM', () => {
      renderWithTheme(<LinearProgress thickness={8} data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('thickness')
    })
  })

  // ─── round ───────────────────────────────────────────────────────────────────

  describe('round', () => {
    it('rounds the corners into a pill shape', () => {
      renderWithTheme(<LinearProgress round data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ borderRadius: '9999px' })
    })

    it('has square corners by default', () => {
      renderWithTheme(<LinearProgress data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveStyle({ borderRadius: '9999px' })
    })

    it('does not forward round to DOM', () => {
      renderWithTheme(<LinearProgress round data-testid="lp" />)
      expect(screen.getByTestId('lp')).not.toHaveAttribute('round')
    })
  })

  // ─── styled-system props ─────────────────────────────────────────────────────

  describe('styled-system props', () => {
    it('applies margin from the space scale', () => {
      renderWithTheme(<LinearProgress m={2} data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveStyle({ margin: '16px' })
    })

    it('does not forward styled-system props to DOM', () => {
      renderWithTheme(<LinearProgress m={2} height={8} data-testid="lp" />)
      const el = screen.getByTestId('lp')
      expect(el).not.toHaveAttribute('m')
      expect(el).not.toHaveAttribute('height')
    })
  })

  // ─── HTML attribute passthrough ───────────────────────────────────────────────

  describe('HTML attribute passthrough', () => {
    it('forwards className', () => {
      renderWithTheme(<LinearProgress className="custom" data-testid="lp" />)
      expect(screen.getByTestId('lp')).toHaveClass('custom')
    })

    it('forwards data attributes', () => {
      renderWithTheme(<LinearProgress data-testid="my-progress" />)
      expect(screen.getByTestId('my-progress')).toBeInTheDocument()
    })

    it('has a default aria-label of "Loading"', () => {
      renderWithTheme(<LinearProgress />)
      expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeInTheDocument()
    })

    it('forwards aria-label', () => {
      renderWithTheme(<LinearProgress aria-label="uploading" />)
      expect(screen.getByRole('progressbar', { name: 'uploading' })).toBeInTheDocument()
    })
  })
})

describeRootSlot(
  'LinearProgress',
  (props) => <LinearProgress data-testid="root" {...props} />,
  () => screen.getByTestId('root')
)

const mark = (name: string) => ({
  className: `c-${name}`,
  style: overrides.first,
  'data-slot': name,
  'aria-label': name,
})
const slotOf = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!
const expectMarked = (names: string[]) => {
  for (const name of names) {
    expect(slotOf(name)).toHaveClass(`c-${name}`)
    expect(slotOf(name)).toHaveAttribute('aria-label', name)
    expect(lastColor(slotOf(name))).toBe('rgb(1, 2, 3)')
  }
}

describe('LinearProgress slotProps', () => {
  it('marks the track, the secondary bar and the bar', () => {
    renderWithTheme(
      <LinearProgress
        slotProps={{ track: mark('track'), secondaryBar: mark('secondaryBar'), bar: mark('bar') }}
      />
    )
    expectMarked(['track', 'secondaryBar', 'bar'])
  })

  it('marks the dash, and keeps the bar transform beside the style given', () => {
    renderWithTheme(
      <LinearProgress
        variant="determinate"
        value={40}
        buffer
        valueBuffer={70}
        slotProps={{ dash: mark('dash'), secondaryBar: mark('secondaryBar'), bar: mark('bar') }}
      />
    )
    expectMarked(['dash', 'secondaryBar', 'bar'])
    expect(slotOf('bar').className).toContain('c-bar')
  })

  it('marks the traveler and both segments', () => {
    renderWithTheme(
      <LinearProgress
        variant="determinate"
        value={40}
        spinning
        slotProps={{ traveler: mark('traveler'), segment: mark('segment') }}
      />
    )
    expectMarked(['traveler'])
    const segments = document.querySelectorAll('[data-slot="segment"]')
    expect(segments).toHaveLength(2)
    for (const segment of segments) expect(segment).toHaveClass('c-segment')
  })
})
