# Sidebar

A collapsible vertical icon rail, as in `@gild-ui/react`: collapsed, it shows icon-only `SidebarItem`s; open, each item's label appears next to its icon, drawn away from the anchored edge. `layout="stacked"` makes it a navigation rail (each label under its icon, always shown), and `hasPanel` gives it a second column holding the selected item's `children`. **Client component.**

```tsx
import { Sidebar, SidebarItem } from '@gild-ui/react-native/Sidebar'

;<Sidebar aria-label="Primary" isOpen={isOpen}>
  <SidebarItem
    icon="home"
    label="Home"
    isSelected={route.name === 'Home'}
    onClick={() => navigation.navigate('Home')}
  />
  <SidebarItem
    icon="search"
    label="Search"
    isSelected={route.name === 'Search'}
    onClick={() => navigation.navigate('Search')}
  />
</Sidebar>
```

Same props, slots (`Sidebar`: `root`, `rail`, `panel`; `SidebarItem`: `root`, `pill`) and `SidebarContext` as the web's ([Sidebar](../../../react/src/Sidebar/Sidebar/README.md), [SidebarItem](../../../react/src/Sidebar/SidebarItem/README.md)). This is its own implementation of the same props.

## React Native

- **Navigation is the app's.** A press calls `onClick`, then `onSelect`. An item with `href` is a link to the screen reader and opens its address in the system (`Linking.openURL`) unless `onClick` calls `event.preventDefault()`, as `Link` does: an app's navigation (a stack's `navigate`) takes the press in `onClick` or `onSelect`. `as`, `target` and `rel` are accepted and not used.
- The selection is `aria-selected`, which a phone's screen reader reads; the web's `aria-pressed` and `aria-current` have no phone form. An item that drives the panel is `aria-expanded` too.
- The rail is a row of the platform `View` (`row-reverse` with `anchor="right"`), so it follows `Direction` as the web's flex row does. Its width changes at once, and the labels it has no room for are clipped (`overflow: 'hidden'`). The platform animates the change of the frames it moves - the root, the rail and the panel, over the web's time - with the layout transition of the motion driver given to `configure`; with none, or for a user who asked for less motion, they change at once. The `rem` widths are read as 16 points each.
- **The panel.** A phone has no element to port into: the selected item hands its `children` and `label` to the rail, which draws them in the panel column, named after the label. The content renders in the rail's place in the tree, so it takes the context of the `Sidebar`, not of the item. The panel is drawn only while an item shows its content, as the web's empty panel takes no room. `panel` is drawn in place; `panelProps.as` is accepted and not used.
- The press tint of an item is its pressed state (none for `plain`, a stacked or a disabled item); the hover tints, the focus ring and the transitions of the web have no phone form. A disabled item is faded and takes no press.
- The icon and the label are drawn in the tone of the item - the color's `main` when selected, `text.primary` otherwise - as a phone's view inherits no color. Content that is text (a string or a number) is drawn as the label; any other node as it is.
