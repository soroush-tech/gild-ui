# Tooltip

A short description of one child, in a `role="tooltip"` over the page, placed beside it and flipped for
want of room, written once for the web and a phone. With `TooltipGroup`. Client component.

```tsx
import { Tooltip } from '@gild-ui/react-hybrid/Tooltip'

;<Tooltip title="Save the file">
  <Button>Save</Button>
</Tooltip>
```

The props, slots (`root`, the surface, and `arrow`) and owner state of the
[web's Tooltip](../../../react/src/Tooltip/README.md), and `TooltipGroup`.

## On both platforms

- It opens and closes after its delays, closes the one of its group still showing, and never takes or
  traps the focus. A text title names the child (`aria-label`) unless it is named already.
- A child that takes no press (a disabled control) is wrapped: the tooltip is placed against the wrapper and
  listens on it. **Change from `@gild-ui/react`:** a press of the wrapper of a disabled control opens the
  tooltip, which closes `leaveTouchDelay` after it shows.
- The arrow's colour is the surface's (`bg`), not inherited.

## On the web

- As in `@gild-ui/react`: hover, keyboard focus (`:focus-visible`) and a touch held `enterTouchDelay` open it;
  the pointer on the tooltip keeps it open; a press of the mouse on the child and Escape close it.
  `shouldDescribeChild` is `aria-describedby`, and `isDescriptionPersistent` a hidden copy of the title.

## On a phone

- A long press opens it (after `enterTouchDelay`, the press's `delayLongPress`), and it closes
  `leaveTouchDelay` after the finger lifts; a pointer device's hover opens it too. A child that is not
  pressable is wrapped in a pressable that a press opens, as in `@gild-ui/react-native`; the wrapper is not
  reached by the screen reader, which goes on to the child.
- The back button is not a tooltip's: it goes on to the screen. A phone has no keyboard focus or mouse press.
- `shouldDescribeChild` gives a text title as the child's hint (`accessibilityHint`), the whole time: a phone
  has no `aria-describedby`. A title that is not text describes nothing. `isDescriptionPersistent` is not read.
- **Change from `@gild-ui/react-native`:** right to left (`I18nManager.isRTL`), `start` and `end` and the
  sides of the placement are mirrored. `slots` are honoured: the element given must render on a phone.
- The surface is drawn into the app's `PortalHost`, placed in its layer from the child measured in the window;
  its text takes the type and colour of the surface from its scope.
