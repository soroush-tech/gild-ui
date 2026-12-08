# Popover

Positions floating content next to an anchor, portaled above the page. It is built on
[`Modal`](../Modal/README.md), so it inherits the portal, optional backdrop, focus management,
scroll lock, and Escape / click-away close - then adds anchor positioning
(`anchorOrigin` / `transformOrigin` / `marginThreshold`).

Client component: its entry carries `'use client'`, so a server component can import and render it.

```tsx
import { useState } from 'react'
import { Popover } from '@gild-ui/react/Popover'
import { Button } from '@gild-ui/react/Button'

function Example() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <Button onClick={(event) => setAnchor(event.currentTarget)}>Open</Button>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <p>Popover content</p>
      </Popover>
    </>
  )
}
```

## Props

| Prop                                                                                | Type                                                 | Default                                   | Description                                                                                                                                                                      |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`                                                                              | `boolean`                                            | -                                         | If true, the popover is shown. **Required.**                                                                                                                                     |
| `children`                                                                          | `ReactNode`                                          | -                                         | The content of the popover.                                                                                                                                                      |
| `anchorEl`                                                                          | `HTMLElement \| (() => HTMLElement \| null) \| null` | -                                         | Element (or getter) the popover is positioned against.                                                                                                                           |
| `anchorReference`                                                                   | `'anchorEl' \| 'anchorPosition' \| 'none'`           | `'anchorEl'`                              | Which anchor to position against.                                                                                                                                                |
| `anchorPosition`                                                                    | `{ top: number; left: number }`                      | -                                         | Client coordinates used when `anchorReference` is `'anchorPosition'`.                                                                                                            |
| `anchorOrigin`                                                                      | `{ vertical, horizontal }`                           | `{ vertical: 'top', horizontal: 'left' }` | Point on the anchor the popover attaches to. Keywords or px numbers. `left` and `right` are the start and end sides, and a number counts from the start: mirrored right to left. |
| `transformOrigin`                                                                   | `{ vertical, horizontal }`                           | `{ vertical: 'top', horizontal: 'left' }` | Point on the popover that meets the anchor, read as `anchorOrigin` is.                                                                                                           |
| `onClose`                                                                           | `(event, reason) => void`                            | -                                         | Fired on Escape or a click outside the surface (`reason` from `Modal`).                                                                                                          |
| `elevation`                                                                         | `PaperElevation` (0-24)                              | `8`                                       | Shadow depth of the surface.                                                                                                                                                     |
| `marginThreshold`                                                                   | `keyof Theme['space'] \| null`                       | `2` (→ 16px)                              | Minimum gap from the viewport edge, as a spacing token; `null` disables clamping/flipping.                                                                                       |
| `container`                                                                         | `HTMLElement \| (() => HTMLElement \| null) \| null` | -                                         | Portal target passed to `Modal`.                                                                                                                                                 |
| `action`                                                                            | `Ref<PopoverActions>`                                | -                                         | Imperative handle exposing `updatePosition()`.                                                                                                                                   |
| `style`                                                                             | `StyleOverride`                                      | -                                         | Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`.                                                          |
| `slotProps`                                                                         | `{ root?, positioner? }`                             | -                                         | Overrides per slot - `style`, `className`, `data-*` and `aria-*` - for the slots a theme can style.                                                                              |
| `hasBackdrop`                                                                       | `boolean`                                            | `false`                                   | Render a dimmed backdrop. Off by default (invisible click-away via Modal root).                                                                                                  |
| `disableScrollLock`                                                                 | `boolean`                                            | `false`                                   | Disable body scroll-lock; when true the popover re-positions on scroll.                                                                                                          |
| `disableAriaHidden`                                                                 | `boolean`                                            | `false`                                   | Skip `aria-hidden` on background content for non-modal (`aria-activedescendant`) popovers.                                                                                       |
| `shouldAutoFocus` / `shouldTrapFocus` / `shouldEnforceFocus` / `shouldRestoreFocus` | `boolean`                                            | `true`                                    | Focus-management flags forwarded to `Modal`. Set `false` for `aria-activedescendant` patterns.                                                                                   |
| `shouldKeepMounted`                                                                 | `boolean`                                            | `false`                                   | Keep the content mounted while closed.                                                                                                                                           |
| `layer`                                                                             | `keyof Theme['zOrder']`                              | `'modal'`                                 | Stacking layer.                                                                                                                                                                  |

The surface, the slot `root`, is the popover itself: `className`, `data-*` and `aria-*` attributes (a `role` and a name, for one) go there, with `style`.

## Server rendering

The popover is drawn in a `Portal`, which renders nothing on the server: it is absent from server-rendered and prerendered HTML, and mounts on the client when it opens (on a click, hover, focus or key, or when the app sets it open). One that starts open, by its open prop, is still closed in the static HTML and opens on hydration. Its trigger renders on the server as usual.

## Notes

- Positioning is a pure function (`computePopoverPosition`, shared with Vue and React Native): it places the paper so its
  `transformOrigin` meets the anchor's `anchorOrigin`, **flips to the opposite side** when the
  preferred side would overflow the viewport (e.g. opens above the anchor near the bottom edge),
  and clamps within `marginThreshold` as a fallback. This makes the geometry fully unit-testable.
- `left` and `right` in `anchorOrigin` and `transformOrigin` are the start and end sides, and a
  number is measured from the start: in a right-to-left page (the anchor's nearest `dir`), with
  the `rtl()` plugin or without it, the placement, the flip, the clamp and the `transform-origin`
  it grows from are the mirror of left to right. The default, `left` on both, lines the popover's
  start edge up with the anchor's: its right edge, right to left.
- The surface is hidden (opacity 0) until first positioned, so it never flashes at the wrong spot.
- Consumers that keep focus on the trigger (e.g. `Select`'s `aria-activedescendant` listbox) should
  pass the four `should*Focus` flags as `false`.
