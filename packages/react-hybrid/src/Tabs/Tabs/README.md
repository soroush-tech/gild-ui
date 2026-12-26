# Tabs

A row of tabs, written once for the web and a phone. By default it is a `tablist`: one tab in the web's tab
order, the arrow keys of its orientation moving between tabs (mirrored right to left), Home and End to the
ends, Enter or Space selecting. With `as="nav"` the same look is a navigation of buttons or links, the current
one marked `aria-current="page"`. The row can carry content of its own before and after the tabs. Client
component.

```tsx
import { Tab, TabContext, TabList, TabPanel, Tabs } from '@gild-ui/react-hybrid/Tabs'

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

The props, slots (`root`, `list`, `indicator`, `startContent`, `endContent`, `scrollButton`,
`overflowButton`, `overflowClose`), owner state and theme config of the
[web's Tabs](../../../../react/src/Tabs/Tabs/README.md). The family: `Tab`, `TabContext`, `TabList`,
`TabPanel` and `TabScrollButton`, from the same entry.

## The indicator, the scroll and the menu

Each tab tells its row where it was laid out (`onLayout`), on both platforms, and where its label sits in it:
the indicator is a view placed under the selected tab's label by those places (beside it at its end side, down
a column), not under the buttons beside the label (its menu's, its close), a scrolling row brings the
selected tab into view by it, and a row with a menu fits its tabs by their sizes. On the web a tab is read
again after each render of the row, so a tab that moved without changing its size (one before it grew) moves
the indicator too.

- The indicator is as long as the list, and a transform alone moves and stretches it over the selected tab,
  which lays nothing out again on a frame. It moves to a new place over a short time: on the web (none when
  the user asks for less motion), and on a phone through the engine's motion when `configure({ animated })`
  gives it one, at once without it.
- `overflowBehavior="scroll"` puts the list in a scroll view (sideways across a row), which brings the
  selected tab fully into view when it changes or is laid out (at once on the web, sliding on a phone); each
  scroll button scrolls it a view's worth, smoothly (at once when the user asks for less motion).
- `action.updateIndicator()` reads the layouts again (after a font loaded or a label changed) and places the
  indicator from them; `action.updateOverflow()` reads them again and fits the row again (or reads the
  scroll of a scrolling row). On the web the row and its tabs are read where they now sit; a phone tells each
  change of a layout itself, so its indicator is placed from the layouts it told last, and a phone's row,
  which scrolls, has nothing to fit.

## On a phone

- **Decision: a row that does not fit scrolls.** `overflowBehavior="menu"` scrolls as `"scroll"` does, as in
  `@gild-ui/react-native`: a row swipes where a page lists the rest in a menu, so `overflowLabel`,
  `slotProps.overflowButton` and `slotProps.overflowClose` are accepted and not used.
- **Decision: the scroll buttons show only when asked.** The web hides them on narrow screens, where swiping
  does the job; a phone is one, so they show with `shouldShowScrollButtonsOnMobile` (then by `scrollButtons`,
  as on the web), and with `overflowBehavior="scroll"` alone.
- **Decision: touch, not keys.** A phone has no keys to walk the tabs with: the arrow keys, Home, End and
  Delete have no form, and `shouldSelectOnFocus` acts only on the focus of a hardware keyboard or a switch
  device. A press selects a tab (after its `onClick`); a finger holding it tints it.
- **Decision: a closable tab closes by its button.** A phone has no Delete key or middle click, so the close
  button of the selected tab is always a named button (`closeLabel`) a screen reader finds;
  `shouldAnnounceClose` adds a Close row to the tab's menu (a long press), as on the web, and leaves the
  button as it is. On the other tabs it keeps its room, unseen, neither pressed nor
  read: select a tab to close it. A long press shows its label, as the web's tooltip does.
- **Decision: a navigation is buttons and links.** With `as="nav"` each tab is a `button` (a `link` with
  `href`, which a press opens in the system after `onClick`, unless it called `preventDefault()`), its current
  one marked selected: a phone has no `aria-current`. The root is a `navigation` to the screen reader.
- Right to left is the platform's: the row is laid out from the right, and each tab's place is told from the
  left; the indicator's box is the same from either side, so its move is kept as it is (`keep()`) and follows
  with nothing of its own. A row's scroll buttons turn their chevrons.
- `title` is accepted and not used (a phone has no hover); `isWrapped` lets a text label take two lines (one
  otherwise, ending in an ellipsis). `hasVisibleScrollbar` shows the platform's scroll indicator.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored; `aria-*`, `data-testid`
  and `id` go to the `tablist` (to the root in a navigation), a `Tab`'s to its pressable.

## Changes from today

- **The divider and the enclosed outline are borders on both platforms** (the web drew inset shadows): the
  divider is the row's border along its foot (a column's end side), in the accent in the enclosed look, and
  runs under the row's own content and its buttons too; the selected enclosed tab is outlined in the accent on
  its three other sides, open onto the line it sits on. The line now takes a pixel of its own under the tabs,
  and the indicator sits on it. A `TabScrollButton` draws its stretch of an enclosed divider over the row's
  line, in its `color`.
- **The web:** the arrow keys, Home and End are the package's roving focus (a disabled tab is passed; the
  keys from a focused disabled tab do nothing).
- **A phone** (from `@gild-ui/react-native`): the root of a navigation is a `navigation`; the close button
  shows its label on a long press; the selected enclosed tab is open on the divider's side; a
  `TabScrollButton` alone, outside a `Tabs`, is not shown (as on a narrow window of the web).
