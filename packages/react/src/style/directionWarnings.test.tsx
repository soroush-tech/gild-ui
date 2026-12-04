import { resetForTests } from '@umber-style/react/testing'
import { render } from '@testing-library/react'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { baseTheme } from '@gild-ui/core/theme'
import { Autocomplete } from '../Autocomplete'
import { Badge } from '../Badge'
import { Breadcrumbs } from '../Breadcrumbs'
import { configure, createCache, rtl } from '../engine'
import { Icon } from '../Icon'
import { Menu } from '../Menu'
import { MenuList } from '../Menu/MenuList'
import { MenuItem } from '../MenuItem'
import { NavGroup } from '../NavTree'
import { PaginationItem } from '../Pagination'
import { RangeInput } from '../RangeInput'
import { TabScrollButton } from '../Tabs'
import { ThemeProvider } from '../theme/ThemeProvider'
import { Tooltip } from '../Tooltip'
import { TransferList } from '../TransferList'
import { styled } from './styled'

// In development the engine reports a rule that names a direction under rtl() (it would flip its
// value twice) and a mark no plugin reads. The components that have a side of their own write
// neither, with the plugin or without it.

const page = (
  <div dir="rtl">
    <Badge badgeContent={3}>x</Badge>
    <RangeInput aria-label="Volume" marks={[{ value: 10, label: 'ten' }]} valueLabel="on" />
    <Breadcrumbs separator={<Icon name="chevron_right" />}>
      <a href="#one">One</a>
      <a href="#two">Two</a>
    </Breadcrumbs>
    <MenuList aria-label="Branch">
      <MenuItem submenu={[<MenuItem key="main">main</MenuItem>]}>Switch</MenuItem>
    </MenuList>
    <TransferList
      items={[{ value: 'a', label: 'Apple' }]}
      leftLabel="Choices"
      rightLabel="Chosen"
      moveAllRightLabel="Move all right"
      moveRightLabel="Move right"
      moveLeftLabel="Move left"
      moveAllLeftLabel="Move all left"
    />
    <TabScrollButton direction="end" orientation="horizontal" />
    <PaginationItem type="next" />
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
    serverTheme: baseTheme,
    cache: createCache({ key: 'soroush' }),
    ...(hasPlugin && { plugins: [rtl()] }),
  })
  render(<ThemeProvider theme={baseTheme}>{element}</ThemeProvider>)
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
    configure({ serverTheme: baseTheme })
  })

  it('is nothing for the components of the library', () => {
    expect(show(hasPlugin, page)).toEqual([])
  })

  it('is the report of a rule written by hand under a direction, with the plugin only', () => {
    expect(show(hasPlugin, <HandWritten />).length > 0).toBe(hasPlugin)
  })
})
