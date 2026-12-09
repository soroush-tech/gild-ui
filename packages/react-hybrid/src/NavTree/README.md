# NavTree

A tree of links to the pages of a site or the screens of an app: its `NavGroup`s, each with its
`NavLink`s, and any link of its own, written once for the web and a phone. The current page is a pill of
the tree's colour. Client component.

```tsx
import { NavGroup, NavLink, NavTree } from '@gild-ui/react-hybrid/NavTree'

;<NavTree>
  <NavGroup label="Get started">
    <NavLink href="/install/">Installation</NavLink>
    <NavLink href="/usage/" isCurrent>
      Usage
    </NavLink>
  </NavGroup>
  <NavGroup label="More" isCollapsible>
    <NavLink href="https://github.com/soroush-tech" isExternal>
      Source
    </NavLink>
  </NavGroup>
</NavTree>

// The app's own navigation, on both platforms:
;<NavLink
  href="/usage/"
  onClick={(event) => {
    event.preventDefault()
    navigate('/usage/')
  }}
>
  Usage
</NavLink>
```

The props, slots (`NavTree`: `root`; `NavGroup`: `root`, `label`, `list`; `NavLink`: `root`, `label`,
`note`) and owner states of the web's [NavTree](../../../react/src/NavTree/NavTree/README.md),
[NavGroup](../../../react/src/NavTree/NavGroup/README.md) and
[NavLink](../../../react/src/NavTree/NavLink/README.md). On the web it is the same plain markup: anchors,
lists and a `details` for a group that folds, in the server-rendered page and working with scripts off.

## On a phone

- A `NavLink` is the platform's pressable, a link to the screen reader (`role="link"`). A press calls
  `onClick`, then opens `href` in the system (`Linking.openURL`) unless `onClick` called
  `event.preventDefault()`, as a router does with a link on the web: the same code navigates on both
  platforms. `target` and `rel` are ignored; an external link (`isExternal`) still carries its arrow.
- The current link (`isCurrent`) is filled and its name is bold; a phone has no `aria-current`, so its
  screen reader is told the link is selected (`aria-selected`).
- The hover wash of a link and of a group's name is drawn while a finger holds it, as well as under a
  pointer; the keyboard's focus ring is a hardware keyboard's.
- A plain `NavGroup`'s name is a heading (`role="heading"`) over its links, each in a view of its own,
  the web's list item.
- A collapsible group's name is a button to the screen reader, with its `aria-expanded`, over a
  `Collapse` of its links: a phone has no `details`. The reader opens and folds it; a change of `isOpen`
  opens or closes it, as on the web.
- **Changed from `@gild-ui/react-native`:** a collapsible group's arrow is the web's, two sides of a
  square that point down closed and up open, where the phone drew a chevron along the row that turned
  down; it keeps its sides in a mirrored app. The `label` slot is the row on both platforms.
- **Changed from `@gild-ui/react`:** the web's arrow of a collapsible group is an element of its own in
  the `summary` (hidden from the screen reader) in place of a `::after`, and the group's name is in a
  `span` beside it; they look the same.
- `className` and `data-*` are accepted and not used (`data-testid` is `testID`); `style` and
  `slotProps` take entries of `StyleSheet.create`.
