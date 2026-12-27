import { describe, it, expect, vi, afterEach } from 'vitest'
import type { ReactElement } from 'react'
import { act, createEvent, fireEvent, screen } from '@testing-library/react'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { lastColor, overrides } from '../utils/test/overrides'
import { getStyleRulesFor } from '../utils/test/getStyleRulesFor'
import { mark } from '../utils/test/slotMark'
import { Tab } from './Tab'
import { TabContext } from './TabContext'
import { TabList } from './TabList'
import { TabScrollButton } from './TabScrollButton'
import { Tabs } from './Tabs'

afterEach(() => {
  vi.restoreAllMocks()
})

const rootProps = {
  className: 'own',
  style: [false, null, undefined, overrides.second],
  slotProps: { root: mark('root') },
}

// The root is the box around the tablist: `data-testid` names the tablist.
const root = () => screen.getByRole('tablist').parentElement as HTMLElement

const inTabs = (tab: ReactElement) => <Tabs defaultValue="a">{tab}</Tabs>

const roots: Array<[string, (props: object) => ReactElement]> = [
  ['Tabs', (props) => <Tabs {...props} />],
  [
    'TabList',
    (props) => (
      <TabContext defaultValue="a">
        <TabList {...props} />
      </TabContext>
    ),
  ],
]

describe('the root of the Tabs components takes style and slotProps.root', () => {
  it.each(roots)(
    '%s: the style prop wins over slotProps.root.style, and the classes join',
    (_, view) => {
      renderWithTheme(view(rootProps))
      const target = root()
      expect(target).toHaveClass('c-root', 'own')
      expect(target).toHaveAttribute('data-mark', 'root')
      expect(lastColor(target)).toBe('rgb(4, 5, 6)')
    }
  )

  it.each(roots)('%s: slotProps.root.style alone is applied', (_, view) => {
    renderWithTheme(view({ slotProps: { root: mark('root') } }))
    expect(lastColor(root())).toBe('rgb(1, 2, 3)')
  })

  it.each(roots)(
    '%s: puts its id, data-* and aria-* on the tablist, its style on the root',
    (_, view) => {
      renderWithTheme(
        view({ id: 'views', 'data-testid': 'list', 'aria-label': 'Views', className: 'own' })
      )
      const list = screen.getByRole('tablist', { name: 'Views' })
      expect(list).toHaveAttribute('id', 'views')
      expect(list).toHaveAttribute('data-testid', 'list')
      expect(root()).toHaveClass('own')
      expect(root()).not.toHaveAttribute('id')
      expect(root()).not.toHaveAttribute('data-testid')
    }
  )

  it('Tab: puts style, className and slotProps.root on the box, the style prop winning', () => {
    renderWithTheme(
      inTabs(
        <Tab
          value="a"
          label="One"
          className="own"
          style={overrides.second}
          slotProps={{ root: mark('root') }}
        />
      )
    )
    const box = screen.getByRole('tab').parentElement as HTMLElement
    expect(box).toHaveClass('c-root', 'own')
    expect(box).toHaveAttribute('data-mark', 'root')
    expect(lastColor(box)).toBe('rgb(4, 5, 6)')
  })
})

const expectMarked = (element: Element | null, slot: string) => {
  expect(element).not.toBeNull()
  expect(element).toHaveClass(`c-${slot}`)
  expect(element).toHaveAttribute('data-mark', slot)
  expect(element).toHaveAttribute('aria-description', slot)
  // The slot's own rules may set a colour too, and sit later in the sheet: the entry's rule is what counts.
  expect(getStyleRulesFor(element as Element).map((rule) => rule.style.color)).toContain(
    'rgb(1, 2, 3)'
  )
}

const bySlot = (slot: string) => document.querySelector(`[data-mark="${slot}"]`)

describe('the slots of Tab', () => {
  it('puts each slot on its element', () => {
    renderWithTheme(
      inTabs(
        <Tab
          value="a"
          label="One"
          icon={<i />}
          closeLabel="Close one"
          contextMenuItems={[{ label: 'Rename' }]}
          slotProps={{
            label: mark('label'),
            icon: mark('icon'),
            contextMenuButton: mark('contextMenuButton'),
            close: mark('close'),
          }}
        />
      )
    )
    expectMarked(screen.getByRole('tab'), 'label')
    expectMarked(bySlot('icon'), 'icon')
    expect(bySlot('icon')).toHaveAttribute('aria-hidden', 'true')
    expectMarked(bySlot('contextMenuButton'), 'contextMenuButton')
    expectMarked(bySlot('close'), 'close')
  })
})

describe('the slots of Tabs', () => {
  it('puts the list, indicator and content slots on their elements', () => {
    renderWithTheme(
      <Tabs
        defaultValue="a"
        startContent="start"
        endContent="end"
        slotProps={{
          list: mark('list'),
          indicator: mark('indicator'),
          startContent: mark('startContent'),
          endContent: mark('endContent'),
        }}
      >
        <Tab value="a" label="One" />
      </Tabs>
    )
    expectMarked(screen.getByRole('tablist'), 'list')
    expectMarked(bySlot('indicator'), 'indicator')
    expectMarked(bySlot('startContent'), 'startContent')
    expectMarked(bySlot('endContent'), 'endContent')
  })

  it('puts the scrollButton slot on both scroll buttons', () => {
    renderWithTheme(
      <Tabs
        defaultValue="a"
        overflowBehavior="scroll"
        scrollButtons="always"
        slotProps={{ scrollButton: mark('scrollButton') }}
      >
        <Tab value="a" label="One" />
      </Tabs>
    )
    const buttons = document.querySelectorAll('[data-scroll-direction]')
    expect(buttons).toHaveLength(2)
    buttons.forEach((button) => expectMarked(button, 'scrollButton'))
  })

  it('puts the overflowButton and overflowClose slots on the menu button and its close buttons', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(150)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 100,
      height: 100,
    } as DOMRect)
    renderWithTheme(
      <Tabs
        defaultValue="a"
        overflowBehavior="menu"
        overflowLabel="More tabs"
        onTabClose={() => {}}
        slotProps={{
          overflowButton: mark('overflowButton'),
          overflowClose: mark('overflowClose'),
        }}
      >
        <Tab value="a" label="Alpha" />
        <Tab value="b" label="Beta" closeLabel="Close Beta" />
      </Tabs>
    )
    const list = screen.getByRole('tablist')
    act(() => {
      list.dispatchEvent(createEvent.scroll(list))
      window.dispatchEvent(new Event('resize'))
    })
    const button = screen.getByRole('button', { name: 'More tabs' })
    expectMarked(button, 'overflowButton')
    fireEvent.click(button)
    expectMarked(bySlot('overflowClose'), 'overflowClose')
  })
})

describe('where the props of the Tabs components go', () => {
  it('keeps id, data-* and aria-* on the nav of a navigation, its main element', () => {
    renderWithTheme(
      <Tabs as="nav" id="pages" data-testid="nav" aria-label="Pages" className="own">
        <Tab label="One" />
      </Tabs>
    )
    const nav = screen.getByRole('navigation', { name: 'Pages' })
    expect(nav).toHaveAttribute('id', 'pages')
    expect(nav).toHaveAttribute('data-testid', 'nav')
    expect(nav).toHaveClass('own')
  })

  it("puts a tab's data-* and aria-* on the tab, and keeps its own semantics", () => {
    renderWithTheme(
      inTabs(
        <Tab
          value="a"
          label="One"
          className="own"
          data-mark="tab"
          aria-description="first"
          aria-selected={false}
          slotProps={{ label: { 'data-mark': 'slot' } }}
        />
      )
    )
    const tab = screen.getByRole('tab', { name: 'One' })
    expect(tab).toHaveAttribute('data-mark', 'tab')
    expect(tab).toHaveAttribute('aria-description', 'first')
    expect(tab).toHaveAttribute('aria-selected', 'true')
    expect(tab.parentElement).toHaveClass('own')
    expect(tab.parentElement).not.toHaveAttribute('data-mark')
    expect(tab.parentElement).toHaveAttribute('data-tab-value', 'a')
  })

  it('hands slotProps.scrollButton to a scroll button of its own as props', () => {
    renderWithTheme(
      <Tabs
        defaultValue="a"
        overflowBehavior="scroll"
        scrollButtons="always"
        slots={{ scrollButton: (props) => <TabScrollButton {...props} /> }}
        slotProps={{ scrollButton: mark('scrollButton') }}
      >
        <Tab value="a" label="One" />
      </Tabs>
    )
    const buttons = document.querySelectorAll('[data-scroll-direction]')
    expect(buttons).toHaveLength(2)
    buttons.forEach((button) => expectMarked(button, 'scrollButton'))
  })
})
