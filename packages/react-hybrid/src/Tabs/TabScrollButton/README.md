# TabScrollButton

The button that scrolls a row of tabs a view's worth, written once for the web and a phone - a `Tabs` shows
one at each end while its tabs overflow (`overflowBehavior="scroll"`). Out of the tab order and hidden from
assistive technology. A `Tabs` takes another in its place with `slots={{ scrollButton }}`, given these same
props. Client component.

```tsx
import { TabScrollButton, Tabs } from '@gild-ui/react-hybrid/Tabs'

;<Tabs overflowBehavior="scroll" slots={{ scrollButton: TabScrollButton }}>
  ...
</Tabs>
```

The props of the [web's TabScrollButton](../../../../react/src/Tabs/TabScrollButton/README.md).

## On a phone

- It is the platform's pressable with a chevron, hidden from the screen reader (which reaches every tab by
  swiping), tinted while a finger holds it. Hidden (`isHidden`), it keeps its room, unseen, and takes no
  press.
- It gives its room to the tabs unless its row says `shouldShowScrollButtonsOnMobile` (a phone is narrow, as
  a narrow window of the web is); alone, outside a `Tabs`, it is not shown.
- A row's chevron turns right to left; a column's points up and down.
- In an enclosed row its stretch of the divider is its border on the divider's side, in its `color`, laid
  over the row's line (a border on both platforms, as the row's).
