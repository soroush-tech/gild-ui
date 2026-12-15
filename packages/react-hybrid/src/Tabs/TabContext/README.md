# TabContext

Holds which tab is selected for a `TabList` and the `TabPanel`s beside it, written once for the web and a
phone, so the two can sit apart in the tree - the tabs in a header, the panels in the body - and still be
linked. It renders nothing of its own. Client component.

```tsx
import { Tab, TabContext, TabList, TabPanel } from '@gild-ui/react-hybrid/Tabs'

;<TabContext value={value} onChange={setValue}>
  <TabList aria-label="Sections">...</TabList>
  <TabPanel value="a">...</TabPanel>
</TabContext>
```

The props of the [web's TabContext](../../../../react/src/Tabs/TabContext/README.md).

## On a phone

- The same: it holds the value and the ids that link a tab and its panel.
