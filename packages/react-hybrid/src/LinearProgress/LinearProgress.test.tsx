import { resetForTests } from 'umber-style/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { ColorScope } from '../base/ColorScope'
import { animationOf } from '../../test/animation'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { animated } from '../animated'
import { configure } from '../engine'
import { LinearProgress } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.1 } })
const primary = darkTheme.palette.primary.main.toLowerCase()

/** A test id on every part, through `slotProps`. */
const named = {
  track: { 'data-testid': 'track' },
  dash: { 'data-testid': 'dash' },
  bar: { 'data-testid': 'bar' },
  secondaryBar: { 'data-testid': 'secondary' },
  traveler: { 'data-testid': 'traveler' },
}

const exists = (testId: string) => {
  try {
    platform.hostName(testId)
    return true
  } catch {
    return false
  }
}

/** The colour a part is painted in: `currentColor` on the web, which the browser computes; the colour itself on a phone. */
const paintOf = (testId: string) => String(platform.painted(testId).backgroundColor).toLowerCase()

describe('LinearProgress', () => {
  beforeEach(() => {
    // Without the motion driver a phone's binding says once that the moves are dropped.
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('is an indeterminate progressbar named Loading, as wide as its container and 4 high', () => {
    renderThemed(<LinearProgress data-testid="progress" slotProps={named} />)
    expect(platform.hostName('progress')).toBe(platform.select({ web: 'span', native: 'View' }))
    expect(platform.hostProps('progress')).toMatchObject({
      role: 'progressbar',
      'aria-label': 'Loading',
    })
    expect(platform.hostProps('progress')).not.toHaveProperty('aria-valuenow')
    expect(platform.painted('progress')).toMatchObject({
      position: 'relative',
      overflow: 'hidden',
      width: '100%',
      height: 4,
      ...platform.select<Record<string, unknown>>({ web: { display: 'block' }, native: {} }),
    })
    expect(['track', 'secondary', 'bar'].map(exists)).toEqual([true, true, true])
    expect(['dash', 'traveler'].map(exists)).toEqual([false, false])
    expect(platform.painted('track')).toMatchObject({ position: 'absolute', top: 0, opacity: 0.2 })
  })

  it('paints its parts with the colour of the palette: the `currentColor` of the root on the web', () => {
    renderThemed(<LinearProgress data-testid="progress" color="error" slotProps={named} />)
    const error = darkTheme.palette.error.main.toLowerCase()
    expect(paintOf('bar')).toBe(error)
    expect(paintOf('track')).toBe(error)
    expect(platform.painted('progress').color).toBe(
      platform.select({ web: error, native: undefined })
    )
  })

  it('takes the colour around it for `inherit`: the scope or the text on a phone', () => {
    renderThemed(
      <>
        <LinearProgress color="inherit" slotProps={{ bar: { 'data-testid': 'text' } }} />
        <ColorScope color="#123456">
          <LinearProgress color="inherit" slotProps={{ bar: { 'data-testid': 'scoped' } }} />
        </ColorScope>
      </>
    )
    // The web's parts take the colour of the text around them, which the page gives.
    expect(paintOf('text')).toBe(
      platform.select({ web: '#000000', native: darkTheme.text.initial.toLowerCase() })
    )
    expect(paintOf('scoped')).toBe(platform.select({ web: '#000000', native: '#123456' }))
  })

  it('shows its value, and says it, while determinate', () => {
    renderThemed(
      <LinearProgress
        data-testid="progress"
        variant="determinate"
        value={40}
        easing="ease-out"
        slotProps={named}
      />
    )
    expect(platform.hostProps('progress')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-valuenow': '40', 'aria-valuemin': '0', 'aria-valuemax': '100' },
        native: { 'aria-valuenow': 40, 'aria-valuemin': 0, 'aria-valuemax': 100 },
      })
    )
    expect(exists('secondary')).toBe(false)
    expect(platform.painted('bar')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { width: '100%', transform: 'translateX(-60%)' },
        native: { width: '40%' },
      })
    )
    expect(paintOf('bar')).toBe(primary)
  })

  it('shows a buffer behind its value, with a dotted edge on the web and the faint track on a phone', () => {
    renderThemed(
      <LinearProgress variant="determinate" value={30} buffer valueBuffer={60} slotProps={named} />
    )
    expect(exists('track')).toBe(false)
    expect(platform.painted('dash')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { opacity: 0.3, backgroundSize: '10px 10px' },
        native: { opacity: 0.2, backgroundColor: primary },
      })
    )
    expect(platform.painted('secondary')).toMatchObject({
      opacity: 0.4,
      ...platform.select<Record<string, unknown>>({
        web: { transform: 'translateX(-40%)' },
        native: { width: '60%' },
      }),
    })
  })

  it('sends a segment of its value along the track while spinning', () => {
    renderThemed(<LinearProgress variant="determinate" value={25} spinning slotProps={named} />)
    expect(exists('bar')).toBe(false)
    expect(platform.painted('traveler')).toMatchObject({ position: 'absolute' })
  })

  it('runs its bars while indeterminate or spinning', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, animated })
    renderThemed(
      <>
        <LinearProgress slotProps={named} />
        <LinearProgress
          variant="determinate"
          spinning
          easing="ease"
          slotProps={{ traveler: { 'data-testid': 'carrier' } }}
        />
      </>
    )
    expect(animationOf('bar')).toMatch(/^keyframes-\w+ 2\.1s cubic-bezier/)
    expect(String(animationOf('secondary'))).toMatch(/^keyframes-\w+ 2\.1s/)
    expect(animationOf('carrier')).toMatch(/^keyframes-\w+ 1\.4s ease infinite$/)
  })

  it('turns round for a query, and rounds its ends with `round`', () => {
    renderThemed(
      <>
        <LinearProgress data-testid="query" variant="query" />
        <LinearProgress data-testid="round" round thickness={8} />
      </>
    )
    expect(platform.painted('query').transform).toBe('rotate(180deg)')
    expect(platform.painted('round')).toMatchObject({ borderRadius: 9999, height: 8 })
  })

  it('shows nothing of a value when `max` is 0, and no track without `showTrack`', () => {
    renderThemed(
      <LinearProgress variant="determinate" value={5} max={0} showTrack={false} slotProps={named} />
    )
    expect(exists('track')).toBe(false)
    expect(platform.painted('bar')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { transform: 'translateX(-100%)' },
        native: { width: '0%' },
      })
    )
  })

  it('keeps its own props from the element, and takes the style props and the styles of the slots', () => {
    renderThemed(
      <LinearProgress
        data-testid="progress"
        variant="determinate"
        value={50}
        m={1}
        slotProps={{ ...named, bar: { 'data-testid': 'bar', style: faint } }}
      />
    )
    expect(platform.painted('progress')).toMatchObject({ margin: 8 })
    expect(platform.painted('bar')).toMatchObject({ opacity: 0.1 })
    for (const name of ['variant', 'thickness', 'round', 'easing', 'tone', 'percent'])
      expect(platform.hostProps('bar')).not.toHaveProperty(name)
  })

  it('takes the looks of `theme.components.LinearProgress` on each slot', () => {
    const theme = {
      ...darkTheme,
      components: {
        LinearProgress: {
          styleOverrides: { root: { opacity: 0.5 }, track: { opacity: 0.3 } },
        },
      },
    }
    renderThemed(<LinearProgress data-testid="progress" slotProps={named} />, theme)
    expect(platform.painted('progress')).toMatchObject({ opacity: 0.5 })
    expect(platform.painted('track')).toMatchObject({ opacity: 0.3 })
  })
})
