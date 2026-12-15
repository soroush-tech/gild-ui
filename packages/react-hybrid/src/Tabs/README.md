# Tabs

A row of tabs, written once for the web and a phone: the entry `@gild-ui/react-hybrid/Tabs` has `Tabs`,
`Tab`, `TabList`, `TabPanel`, `TabContext` and `TabScrollButton`. By default the row is a `tablist`, the
selected tab marked `aria-selected`; with `as="nav"` the same look is a navigation of buttons or links. The
row can carry content of its own before and after the tabs. Client component.

```tsx
import { Tab, TabContext, TabList, TabPanel, Tabs } from '@gild-ui/react-hybrid/Tabs'

;<Tabs value={value} onChange={setValue} aria-label="Items" overflowBehavior="scroll">
  <Tab value="one" label="Item One" />
  <Tab value="two" label="Item Two" />
  <Tab value="three" label="Item Three" disabled />
</Tabs>

;<TabContext defaultValue="a">
  <TabList aria-label="Sections">
    <Tab value="a" label="First" />
    <Tab value="b" label="Second" closeLabel="Close Second" />
  </TabList>
  <TabPanel value="a">...</TabPanel>
  <TabPanel value="b">...</TabPanel>
</TabContext>
```

The props, slots and owner states of the web's [Tabs](../../../react/src/Tabs/) family. Each member's README
has its props and what a phone does with them:

- [Tabs](./Tabs/README.md): the row of tabs, its indicator, its scroll buttons and its own content.
- [Tab](./Tab/README.md): one tab, with its icon, its action and its close button.
- [TabList](./TabList/README.md): the `Tabs` of a `TabContext`, linked to its panels.
- [TabPanel](./TabPanel/README.md): the content a tab shows.
- [TabContext](./TabContext/README.md): which tab is selected, for a `TabList` and its panels apart.
- [TabScrollButton](./TabScrollButton/README.md): the button that scrolls a row a view's worth.
