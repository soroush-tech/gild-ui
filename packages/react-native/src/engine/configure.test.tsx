import { render } from '@testing-library/react'
import { resetForTests } from '@umber-style/react-native/testing'
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { useTheme } from '../useTheme'
import { configure } from '.'

const seen: ReturnType<typeof useTheme>[] = []
function Probe() {
  seen.push(useTheme())
  return null
}

beforeEach(() => {
  resetForTests()
  seen.length = 0
})

describe('configure', () => {
  it('gives anything with no provider the theme it was given', () => {
    const brand = createTheme(baseTheme, { palette: { primary: { main: '#112233' } } })
    configure({ serverTheme: brand })
    render(<Probe />)
    expect(seen[0].palette.primary.main).toBe('#112233')
  })

  it('takes the built-in theme without a `serverTheme`', () => {
    configure()
    render(<Probe />)
    expect(seen[0].palette.primary.main).toBe(baseTheme.palette.primary.main)
  })

  it('has the values of its theme as numbers, the letter spacings too', () => {
    configure()
    render(<Probe />)
    expect(seen[0].space[2]).toBe(16)
    expect(seen[0].letterSpacings.normal).toBe(0)
  })

  it('accepts the options of the web and ignores them', () => {
    expect(() => configure({ serverTheme: baseTheme, prefix: 'app' })).not.toThrow()
  })
})
