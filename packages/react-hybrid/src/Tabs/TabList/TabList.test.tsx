import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { Tab } from '../Tab'
import { TabContext } from '../TabContext'
import { TabList } from '.'

describe('TabList', () => {
  it("is its TabContext's Tabs: it shows its value, chooses through it and tells onChange", () => {
    const onChange = vi.fn()
    renderThemed(
      <TabContext defaultValue="a">
        <TabList aria-label="Sections" data-testid="list" onChange={onChange}>
          <Tab value="a" label="A" data-testid="a" />
          <Tab value="b" label="B" data-testid="b" />
        </TabList>
      </TabContext>
    )
    expect(platform.hostProps('list').role).toBe('tablist')
    expect(String(platform.hostProps('a')['aria-selected'])).toBe('true')
    platform.press('b')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(String(platform.hostProps('b')['aria-selected'])).toBe('true')
  })

  it('must be inside a TabContext', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<TabList aria-label="Sections" />)).toThrow(
      'A TabList must be inside a TabContext.'
    )
  })
})
