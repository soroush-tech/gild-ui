# Sidebar

A collapsible vertical icon rail, written once for the web and a phone: collapsed, it shows icon-only
`SidebarItem`s; open, each item's label appears next to its icon, away from the anchored edge.
`layout="stacked"` makes it a navigation rail (each label under its icon, always shown), and `hasPanel`
gives it a second column that shows the selected item's `children`. Client component.

```tsx
import { Sidebar, SidebarItem } from '@gild-ui/react-hybrid/Sidebar'

;<Sidebar aria-label="Primary" isOpen={isOpen}>
  <SidebarItem
    icon="home"
    label="Home"
    isSelected={page === 'home'}
    onSelect={() => navigate('home')}
  />
  <SidebarItem
    icon="search"
    label="Search"
    isSelected={page === 'search'}
    onSelect={() => navigate('search')}
  />
</Sidebar>
```

The props, slots (`Sidebar`: `root`, `rail`, `panel`; `SidebarItem`: `root`, `pill`), owner states and
`SidebarContext` of the web's [Sidebar](../../../react/src/Sidebar/Sidebar/README.md) and
[SidebarItem](../../../react/src/Sidebar/SidebarItem/README.md). `SidebarContext` is this package's own:
an item reads the `Sidebar` of this package around it.

## The panel

The selected item renders its `children` into the panel, a named `PortalHost` (the panel's `id`) that the
rail draws in its second column; the panel takes no room while no item shows its content, and is named
after the item's `label`. **Changed from `@gild-ui/react`:** the web's empty panel was hidden by `:empty`;
it is now hidden while no item shows its content (`display: none`), as the panel holds the host's element
(a box of `display: contents`, which takes no room of its own).

## On a phone

- **Navigation is the app's.** A press calls `onClick`, then `onSelect`. An item with `href` is a link
  to the screen reader and opens its address in the system (`Linking.openURL`) unless `onClick` called
  `event.preventDefault()`, as a router does with a link on the web. `as`, `target` and `rel` are
  ignored.
- An item is the platform's pressable. Its selection (`aria-pressed`) is a toggle's state on a phone:
  `role="togglebutton"` with `aria-checked`. A link item that passes `aria-current="page"` and
  `aria-pressed={undefined}`, as the web's README says, is a link that is selected (`aria-selected`).
  **Changed from `@gild-ui/react-native`:** a selected item was a button with `aria-selected`. An item
  that drives the panel is `aria-expanded` too.
- The rail is a row of the platform's views (`row-reverse` with `anchor="right"`), so it follows
  `Direction`. Its width changes at once, and the labels it has no room for are clipped (`overflow:
  'hidden'`). The platform animates the change of the frames it moves - the root, the rail and the panel,
  over the web's time - with the layout transition of the motion driver given to `configure`; with none,
  or for a user who asked for less motion, they change at once. The `rem` widths are read as 16 points each.
- **The panel's content renders where the panel is**: on the web it is rendered into the panel from the
  item, and keeps the item's React context; on a phone the named host draws it, under the context of the
  `Sidebar` around the panel, not of the item (as `@gild-ui/react-native` did).
- The press tint of an item is its pressed state (none for `plain`, a stacked or a disabled item), and
  the hover wash follows a pointer; the wash of a stacked item's pill under a hovered row is the web's
  alone. A disabled item is faded and takes no press.
- The icon and the label take the tone of the item - the colour's `main` when selected, `text.primary`
  otherwise - which a phone's views are given, as they inherit no colour; the label takes the size of
  the item (`size`, or the caption's size stacked). Content that is text (a string or a number) is drawn
  as the label; any other node as it is.
- `className` and `data-*` are accepted and not used (`data-testid` is `testID`); `style` and
  `slotProps` take entries of `StyleSheet.create`.
