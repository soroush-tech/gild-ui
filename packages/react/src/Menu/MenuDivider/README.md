# MenuDivider

A line between groups of rows in a [`MenuList`](../MenuList/README.md), rendered as
`<li role="separator">`. The arrow keys pass over it.

Client component: its entry carries `'use client'`, so a server component can import and render it.

```tsx
import { MenuDivider, MenuList } from '@gild-ui/react/Menu'
import { MenuItem } from '@gild-ui/react/MenuItem'

;<MenuList aria-label="Edit">
  <MenuItem>Cut</MenuItem>
  <MenuItem>Copy</MenuItem>
  <MenuDivider />
  <MenuItem>Select all</MenuItem>
</MenuList>
```

## Props

| Prop        | Type            | Default | Description                                                                        |
| ----------- | --------------- | ------- | ---------------------------------------------------------------------------------- |
| `className` | `string`        | -       | Class on the separator.                                                            |
| `style`     | `StyleOverride` | -       | Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. |

Its only slot is the root, so it takes no `slotProps`: `data-*` and `aria-*` attributes go on the separator too.

## Notes

- The line is `theme.borderWidths.thin` in `theme.border.light`, with `0.5` space above and below.
