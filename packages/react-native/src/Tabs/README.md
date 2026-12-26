# Tabs

A row of tabs, as in `@gild-ui/react`, with `Tab`, `TabList`, `TabPanel`, `TabContext` and `TabScrollButton`. Each tab is a platform `Pressable`, a `tab` to the screen reader in a `tablist`; the selected one is marked `aria-selected`, with an indicator under it in the underline look. The row can carry content of its own before and after the tabs. **Client component.**

```tsx
import { useState } from 'react'
import { Tab, TabContext, TabList, TabPanel, Tabs } from '@gild-ui/react-native/Tabs'

const [value, setValue] = useState<string | number | null>('one')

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

Same props, slots (`Tabs`: `root`, `list`, `indicator`, `startContent`, `endContent`, `scrollButton`, `overflowButton`, `overflowClose`; `Tab`: `root`, `label`, `icon`, `contextMenuButton`, `close`), owner states and theme configs as the [web's](../../../react/src/Tabs/Tabs/README.md). `TabContext` is the web's own component; the others are implementations of the same props for a phone.

## React Native

- **Decision: the indicator follows the layout.** Each tab tells its row where it was laid out (`onLayout`), and the indicator is a view as long as the list, moved and stretched under the selected tab by that place - the tab itself, its icon and label, as on the web: each tab also tells where it sits in its box, so the line never runs under the buttons beside it (its menu's, a closable tab's close), and spans the whole box until the tab is laid out - with a transform alone (`translateX` and `scaleX`, or `translateY` and `scaleY` beside it down a column, at its end side), which lays nothing out again on a frame. With `configure({ animated })` the engine's motion eases the transform to a new place; without it, it moves at once. It is drawn once the selected tab and the list are laid out.
- **Decision: right to left is the platform's.** A row is laid out from the right in a right-to-left page (`Direction`, or the app's `I18nManager`), and the platform reports each tab's place from the left: the indicator's box is the same from either side and a transform is never mirrored, so its move is kept as it is (`keep()`, which `rtl()` leaves alone) and follows with nothing of its own. A row's scroll buttons turn their chevrons right to left (`dir()`, which `rtl()` of `configure` reads), as every chevron of this package does; a column's point up and down.
- **Decision: a row that does not fit swipes.** `overflowBehavior="scroll"` puts the list in a platform `ScrollView` (horizontal across a row), which brings the selected tab fully into view when it changes or is laid out. `overflowBehavior="menu"` does the same on a phone: a row swipes where a page lists the rest in a menu, so `overflowLabel`, `slotProps.overflowButton` and `slotProps.overflowClose` are accepted and not used. `hasVisibleScrollbar` shows the platform's scroll indicator.
- **Decision: the scroll buttons show only when asked.** The web hides them on narrow screens, where swiping does the job; on a phone they show with `shouldShowScrollButtonsOnMobile` (then by `scrollButtons`, as on the web), each scrolling the row a view's worth. `slots.scrollButton` takes a component of the app's, given the same props.
- **Decision: touch, not keys.** A phone has no keys to walk the tabs with: the arrow keys, Home and End have no form, and `shouldSelectOnFocus` acts only on the focus of a hardware keyboard or a switch device. A press selects a tab (after its `onClick`); a finger holding it tints it.
- **Decision: a closable tab closes by its button.** A phone has no Delete key or middle click, so the close button of the selected tab is always a named button (`closeLabel`) a screen reader finds; `shouldAnnounceClose` adds a Close row to the tab's menu (a long press), as on the web, and leaves the button as it is. On the other tabs it keeps its room, unseen, neither pressed nor read: select a tab to close it.
- **Decision: a tab's menu opens by a long press.** With `contextMenuItems` a long press of the tab opens its menu where the finger is, over the screens, as a `ContextMenu` does on a phone; its button (`contextMenuButton`) is, as the close button, a named button (`contextMenuLabel`) on the selected tab alone, which opens it where it is pressed. A press of a row runs its `onClick` and closes the menu; a press beside it and the back button close it.
- **Decision: a navigation is buttons and links.** With `as="nav"` each tab is a `button` (a `link` with `href`, which a press opens with the platform's `Linking`), its current one marked `aria-selected`: a phone has no `aria-current`.
- **Decision: a panel is a plain view.** A phone has no `tabpanel` role: `TabPanel` is a `View` named by its tab (`aria-labelledby`, the tab's `id`), not laid out while its tab is not selected (`display: 'none'`), its content kept with `shouldKeepMounted`. A tab does not point at its panel (`aria-controls` has no phone form), and the panel takes no focus.
- **The looks are drawn with borders.** The divider is the row's border along its foot (a column's end side), in the accent in the enclosed look, where it runs on under the selected tab, outlined in the accent; a boxed tab's outline and every tab's corners and ground are the web's. `title` is accepted and not used (a phone has no hover). `isWrapped` lets a text label take two lines.
- `action` (`updateIndicator`, `updateOverflow`) does nothing: the platform reports every new layout on its own.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`; `aria-*`, `data-*` and `id` of `Tabs` go to the `tablist` (to the root in a navigation), a `Tab`'s to its `Pressable`.
