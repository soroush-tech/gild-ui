import { resetForTests } from '@umber-style/react/testing'
import { render } from '@testing-library/react'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { Autocomplete } from '../Autocomplete'
import { configure, createCache, rtl } from '../engine'
import { Menu } from '../Menu'
import { MenuItem } from '../MenuItem'
import { NavGroup } from '../NavTree'
import { ThemeProvider } from '../theme/ThemeProvider'
import { Tooltip } from '../Tooltip'
import { SidedComponents } from '../utils/test/SidedComponents'
import { styled } from '@gild-ui/react-core/style/styled'

// In development the engine reports a rule that names a direction under rtl() (it would flip its
// value twice) and a mark no plugin reads. The components that have a side of their own write
// neither, with the plugin or without it.

const page = (
  <div dir="rtl">
    <SidedComponents />
    <NavGroup label="Parts" isCollapsible>
      one
    </NavGroup>
    <Tooltip title="Tip" hasArrow isOpen>
      <button type="button">Anchor</button>
    </Tooltip>
    <Menu isOpen trigger={<button type="button">Open</button>}>
      <MenuItem>One</MenuItem>
    </Menu>
    <Autocomplete options={['Berlin']} aria-label="City" />
  </div>
)

// A rule written by hand under a direction: what the report is about.
const HandWritten = styled('span')({ '[dir="rtl"] &': { marginLeft: 4 } })

const show = (hasPlugin: boolean, element: React.ReactElement) => {
  vi.stubEnv('NODE_ENV', 'development')
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  resetForTests()
  // A cache of its own: the checks of development are decided when a cache is made.
  configure({
    serverTheme: darkTheme,
    cache: createCache({ key: 'gild' }),
    ...(hasPlugin && { plugins: [rtl()] }),
  })
  render(<ThemeProvider theme={darkTheme}>{element}</ThemeProvider>)
  return [...warn.mock.calls, ...error.mock.calls]
    .map((call) => call.map(String).join(' '))
    .filter((text) => text.includes('[rtl]') || text.includes('no plugin reads'))
}

describe.each([false, true])('what development reports, with the plugin: %s', (hasPlugin) => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('is nothing for the components of the library', () => {
    expect(show(hasPlugin, page)).toEqual([])
  })

  it('is the report of a rule written by hand under a direction, with the plugin only', () => {
    expect(show(hasPlugin, <HandWritten />).length > 0).toBe(hasPlugin)
  })
})
