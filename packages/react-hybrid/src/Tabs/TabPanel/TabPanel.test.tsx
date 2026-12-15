import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { TabContext } from '../TabContext'
import { TabPanel, type TabPanelProps } from '.'

const { background } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()

const panels = (props: Partial<TabPanelProps> = {}, value = 'a') => (
  <TabContext defaultValue={value}>
    <TabPanel value="a" data-testid="a" {...props}>
      First
    </TabPanel>
    <TabPanel value="b" data-testid="b" {...props}>
      Second
    </TabPanel>
  </TabContext>
)

describe('TabPanel', () => {
  it('is named by its tab; on the web a tabpanel in the tab order', () => {
    renderThemed(panels())
    const props = platform.hostProps('a')
    expect(String(props.id)).toMatch(/-panel-a$/)
    expect(String(props['aria-labelledby'])).toMatch(/-tab-a$/)
    expect(props.role).toBe(platform.select({ web: 'tabpanel', native: undefined }))
    expect(props.tabindex).toBe(platform.select({ web: '0', native: undefined }))
    expect(platform.textOf('a')).toBe('First')
  })

  it('is shown only while its tab is selected, its content kept with shouldKeepMounted', () => {
    const { unmount } = renderThemed(panels())
    expect(platform.painted('b')).toMatchObject({ display: 'none' })
    expect(platform.painted('a')).not.toMatchObject({ display: 'none' })
    expect(platform.hostProps('b').hidden).toBe(platform.select({ web: '', native: undefined }))
    expect(platform.textOf('b')).toBe('')
    unmount()
    renderThemed(panels({ shouldKeepMounted: true }))
    expect(platform.textOf('b')).toBe('Second')
  })

  it('takes a ground, corners and the space props', () => {
    renderThemed(panels({ bg: 'paper', borderRadius: 'md', p: 2 }))
    expect(platform.painted('a')).toMatchObject({
      backgroundColor: hex(background.paper),
      ...platform.select<Record<string, unknown>>({
        web: { paddingTop: 16, borderTopLeftRadius: 8 },
        native: { padding: 16, borderRadius: 8 },
      }),
    })
  })

  it('keeps its content mounted by the theme', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      { TabPanel: { defaultProps: { shouldKeepMounted: true } } }
    )
    renderThemed(panels(), themes.dark)
    expect(platform.textOf('b')).toBe('Second')
  })

  it('must be inside a TabContext', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<TabPanel value="a" />)).toThrow(
      'A TabPanel must be inside a TabContext.'
    )
  })
})
