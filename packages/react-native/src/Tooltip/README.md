# Tooltip

A short description of one child, as in `@gild-ui/react`, drawn over the screens through the app's [`PortalHost`](../Portal/README.md) and placed beside its child: the side of `placement` (`auto` takes the side with the most room), flipped for want of room, a gap from the child and a margin from the edges. **Client component.**

```tsx
import { Tooltip, TooltipGroup } from '@gild-ui/react-native/Tooltip'
import { Icon } from '@gild-ui/react-native/Icon'
import { Button } from '@gild-ui/react-native/Button'

function Toolbar() {
  return (
    <TooltipGroup>
      <Tooltip title="Starred">
        <Icon name="star" />
      </Tooltip>
      <Tooltip title="Save the file" placement="bottom" hasArrow>
        <Button onClick={save}>Save</Button>
      </Tooltip>
    </TooltipGroup>
  )
}
```

Same props, slots (`root`, `arrow`) and owner state as the [web's](../../../react/src/Tooltip/README.md); the placement, the arrow, the delays and the group are the web's own (`@gild-ui/shared`).

## React Native

- **Decision: it opens on a long press, and on a press of a child that takes none.** A phone has no hover and no keyboard focus: a long press of the child (held `enterTouchDelay`, the `delayLongPress` it is given) opens it, as does a press of a child with no `onClick` or `onPress` of its own (an icon, a label). It closes `leaveTouchDelay` after the finger lifts, or on a press of the tooltip itself. A child that takes presses keeps them: it is given `onLongPress`, `onPressIn` and `onPressOut`, after its own.
- **Decision: drawn into the `PortalHost`, placed by measuring.** The child is wrapped in a view that is measured where it sits in the window (`measureInWindow`), and so is the layer the tooltip is drawn on, which lets every touch through but the tooltip's. The tooltip is hidden until it has been laid out and placed, and placed again when the layer is laid out again (the window turns).
- A title that is text names the child (`aria-label`) - or, with `shouldDescribeChild`, is given it as its `accessibilityHint`, a phone's description. A child that takes no press is reached through its wrapper, which is then the named element. A title that is not text is drawn as it is.
- A `ref` is the measured view round the child, not the child itself.
- `anchorPosition` is a point of the window; at a point, only `isOpen` opens and closes it.
- What a pointer, a keyboard and a document do is accepted and not used: `enterDelay`, `leaveDelay`, `shouldOpenOnHover`, `shouldOpenOnFocus`, `isInteractive`, `isDescriptionPersistent` and `slots`. A phone has no Escape key.
- The arrow is drawn in the tooltip's background, a phone having no `inherit`; right to left, the placement is not mirrored yet.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
