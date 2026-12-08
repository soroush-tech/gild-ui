# MenuItems

Menu rows from data, written once for the web and a phone: each entry a `MenuItem` (its label as `label`,
its submenu as more entries) or `{ type: 'divider' }`. It renders the rows JSX children would, so the two
behave alike - inside a `MenuList`, a `Menu` or a `ContextMenu`. Client component.

```tsx
import { MenuItems, MenuList } from '@gild-ui/react-hybrid/Menu'

;<MenuList aria-label="Branches">
  <MenuItems
    items={[
      { value: 'new', label: 'New branch...' },
      { type: 'divider' },
      { label: 'Remote branches', submenu: [], emptyLabel: 'Coming soon' },
    ]}
  />
</MenuList>
```

The props of the [web's MenuItems](../../../../react/src/Menu/MenuItems/README.md).

## On a phone

- The same rows as on the web: see [`MenuItem`](../../MenuItem/README.md).
