# TabPanel

The content a tab shows, written once for the web and a phone: named by its tab, which in turn
`aria-controls` it, and shown only while its tab is selected. It sits in a `TabContext` beside the
`TabList`, which links the two. Client component.

```tsx
import { TabPanel } from '@gild-ui/react-hybrid/Tabs'

;<TabPanel value="a" bg="paper" p={2} shouldKeepMounted>
  ...
</TabPanel>
```

The props of the [web's TabPanel](../../../../react/src/Tabs/TabPanel/README.md): its `value`,
`shouldKeepMounted`, a ground (`bg`), corners (`borderRadius`) and the space props.

## On a phone

- **Decision: a panel is a plain view.** A phone has no `tabpanel` role: it is a view named by its tab
  (`aria-labelledby`, the tab's `id`), not laid out while its tab is not selected (`display: 'none'`), its
  content kept with `shouldKeepMounted`. It takes no focus of its own (the web's is in the tab order).
- `className` and `data-*` but `data-testid` are accepted and ignored.
