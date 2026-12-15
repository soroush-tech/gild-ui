import { darkTheme } from '@gild-ui/core/theme'
import { hostsOf, painted as paintedHost } from '../../../react-native/vitest.react-native'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { ThemeProvider } from '../ThemeProvider'
import { StyleSheet } from '..'
import { NavGroup, NavLink } from '.'

const { faded, raised, tight } = StyleSheet.create({
  faded: { opacity: 0.5 },
  raised: { opacity: 0.75 },
  tight: { opacity: 0.25 },
})

/** The rules the web's engine wrote, as text: a state's look is a rule, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

const slots = {
  label: { 'data-testid': 'label' },
  list: { 'data-testid': 'list' },
}

/** Whether a group that folds is open: its `details` on the web, its summary's `aria-expanded` on a phone. */
const isOpen = () =>
  platform.select({
    web: () => (document.querySelector('[data-testid="group"]') as HTMLDetailsElement).open,
    native: () => platform.hostProps('label')['aria-expanded'],
  })()

const links = (
  <>
    <NavLink href="/install/">Install</NavLink>
    <NavLink href="/usage/">Usage</NavLink>
  </>
)

describe('NavGroup', () => {
  it('is a section named by its heading, over a list of its links', () => {
    renderThemed(
      <NavGroup data-testid="group" label="Get started" slotProps={slots}>
        <NavLink href="/install/">Install</NavLink>
        <NavLink href="/usage/">Usage</NavLink>
      </NavGroup>
    )
    expect(platform.hostName('group')).toBe(platform.select({ web: 'section', native: 'View' }))
    expect(platform.hostName('label')).toBe(platform.select({ web: 'h2', native: 'Text' }))
    expect(platform.hostProps('group')['aria-labelledby']).toBe(platform.hostProps('label').id)
    expect(platform.textOf('label')).toBe('Get started')
    expect(platform.hostName('list')).toBe(platform.select({ web: 'ul', native: 'View' }))
    expect(platform.textOf('list')).toBe('InstallUsage')
    expect(platform.painted('label')).toMatchObject({
      paddingTop: Number.parseFloat(String(darkTheme.space[1])),
      paddingLeft: Number.parseFloat(String(darkTheme.space[2])),
    })
  })

  it('puts each child in an item of its list, and leaves out what renders nothing', () => {
    renderThemed(
      <NavGroup label="Get started" slotProps={slots}>
        {links}
        {null}
        <NavLink href="/more/">More</NavLink>
        Text
      </NavGroup>
    )
    const items = platform.select({
      web: () => [...document.querySelectorAll('[data-testid="list"] > li')].length,
      native: () =>
        document.querySelector('[data-testid="list"]')?.querySelectorAll(':scope > [data-host]')
          .length,
    })()
    expect(items).toBe(3)
  })

  it('folds its links under its name when it is collapsible, closed by default', () => {
    renderThemed(
      <NavGroup data-testid="group" label="More" isCollapsible slotProps={slots}>
        {links}
      </NavGroup>
    )
    expect(platform.hostName('group')).toBe(platform.select({ web: 'details', native: 'View' }))
    expect(platform.hostName('label')).toBe(
      platform.select({ web: 'summary', native: 'Pressable' })
    )
    expect(platform.textOf('label')).toBe('More')
    expect(isOpen()).toBe(false)
    platform.press('label')
    expect(isOpen()).toBe(true)
  })

  it('opens as `isOpen` says, and again when it changes', () => {
    const { rerender } = renderThemed(
      <NavGroup data-testid="group" label="More" isCollapsible isOpen slotProps={slots}>
        {links}
      </NavGroup>
    )
    expect(isOpen()).toBe(true)
    rerender(
      <ThemeProvider theme={darkTheme}>
        <NavGroup data-testid="group" label="More" isCollapsible isOpen={false} slotProps={slots}>
          {links}
        </NavGroup>
      </ThemeProvider>
    )
    expect(isOpen()).toBe(false)
  })

  it('turns its arrow as it opens: by the `details` on the web, by its state on a phone', () => {
    renderThemed(
      <NavGroup label="More" isCollapsible slotProps={slots}>
        {links}
      </NavGroup>
    )
    // The arrow is two sides of a square: on a phone, the last view drawn so.
    const turn = () =>
      platform.select({
        web: () => webRules(),
        native: () =>
          JSON.stringify(
            hostsOf('View')
              .map((props) => paintedHost(props))
              .findLast((style) => style.width === 8 && style.borderBottomWidth === 2)?.transform
          ),
      })()
    expect(turn()).toMatch(/rotate\(45deg\)|"45deg"/)
    platform.press('label')
    expect(turn()).toMatch(
      platform.select({
        web: /details\[open\] > summary > [^{]*\{\s*transform:\s*rotate\(-135deg\)/,
        native: /"-135deg"/,
      })
    )
  })

  it('washes the name of a group that folds on hover, and draws its focus ring', () => {
    renderThemed(
      <NavGroup label="More" isCollapsible slotProps={slots}>
        {links}
      </NavGroup>
    )
    platform.focus('label')
    expect(
      platform.select<unknown>({
        web: /:hover\s*\{\s*background-color:/.test(webRules()),
        native: platform.painted('label'),
      })
    ).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({ outlineWidth: 2, outlineOffset: -2 }),
      })
    )
  })

  it('takes `style`, the overrides of its slots and the looks of `theme.components.NavGroup`', () => {
    const theme = {
      ...darkTheme,
      components: { NavGroup: { styleOverrides: { list: { opacity: 0.1 } } } },
    }
    renderThemed(
      <NavGroup
        data-testid="group"
        label="Get started"
        style={faded}
        slotProps={{
          label: { 'data-testid': 'label', style: raised },
          list: { 'data-testid': 'list' },
          root: { style: tight },
        }}
      >
        {links}
      </NavGroup>,
      theme
    )
    expect(platform.painted('group').opacity).toBe(0.5)
    expect(platform.painted('label').opacity).toBe(0.75)
    expect(platform.painted('list').opacity).toBe(0.1)
  })
})
