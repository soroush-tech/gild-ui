import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { Tab } from '../Tab'
import { TabList } from '../TabList'
import { TabPanel } from '../TabPanel'
import { TabContext, type TabContextProps } from '.'

const linked = (props: Partial<TabContextProps> = {}) => (
  <TabContext {...props}>
    <TabList aria-label="Sections">
      <Tab value="a" label="A" data-testid="tab a" />
      <Tab value="b" label="B" data-testid="tab b" />
    </TabList>
    <TabPanel value="a" data-testid="panel a">
      First
    </TabPanel>
    <TabPanel value="b" data-testid="panel b">
      Second
    </TabPanel>
  </TabContext>
)

describe('TabContext', () => {
  it('links its tabs to its panels, apart in the tree', () => {
    renderThemed(linked({ defaultValue: 'a' }))
    expect(platform.hostProps('tab a')['aria-controls']).toBe(platform.hostProps('panel a').id)
    expect(platform.hostProps('panel a')['aria-labelledby']).toBe(platform.hostProps('tab a').id)
  })

  it('selects with none at first, and tells onChange', () => {
    const onChange = vi.fn()
    renderThemed(linked({ onChange }))
    expect(platform.textOf('panel a')).toBe('')
    platform.press('tab b')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(platform.textOf('panel b')).toBe('Second')
  })

  it('keeps a controlled value until its owner changes it', () => {
    const { rerender } = renderThemed(linked({ value: 'a' }))
    platform.press('tab b')
    expect(platform.textOf('panel a')).toBe('First')
    rerender(linked({ value: 'b' }))
    expect(platform.textOf('panel b')).toBe('Second')
  })
})
