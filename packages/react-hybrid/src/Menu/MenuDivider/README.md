# MenuDivider

A `role="separator"` line between groups of rows in a `MenuList`, written once for the web and a phone.
The arrow keys pass over it. Client component.

```tsx
import { MenuDivider, MenuList } from '@gild-ui/react-hybrid/Menu'

;<MenuList>
  <MenuItem>Cut</MenuItem>
  <MenuDivider />
  <MenuItem>Paste</MenuItem>
</MenuList>
```

The props, slot (`root`) and owner state of the
[web's MenuDivider](../../../../react/src/Menu/MenuDivider/README.md).

## On a phone

- A view with a hairline at its top, in the theme's light border colour.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
