# TabList

The `Tabs` of a `TabContext`, written once for the web and a phone: it shows the context's value and chooses
through it, and links each tab to its `TabPanel` - the tab `aria-controls` its panel, which is named by the
tab. Everything else is a `Tabs`'. Client component.

```tsx
import { Tab, TabContext, TabList, TabPanel } from '@gild-ui/react-hybrid/Tabs'

;<TabContext defaultValue="a">
  <TabList aria-label="Sections" onChange={track}>
    <Tab value="a" label="First" />
    <Tab value="b" label="Second" />
  </TabList>
  <TabPanel value="a">...</TabPanel>
  <TabPanel value="b">...</TabPanel>
</TabContext>
```

The props of the [web's TabList](../../../../react/src/Tabs/TabList/README.md): a `Tabs`' but `value` and
`defaultValue`, which its `TabContext` holds.

## On a phone

- As [Tabs](../Tabs/README.md). `aria-controls` reaches the tab, which a phone's screen reader does not read.
