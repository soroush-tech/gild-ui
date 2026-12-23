# Collapse

Opens and closes its content by its height - or, horizontal, its width. The root is a grid of one
track, which moves from nothing (`0fr`) to the size of the content (`1fr`): the browser moves the
track, so what follows the root moves with it, content that grows keeps showing, and no size is
measured or written. Closed, it keeps `collapsedSize`, and its content is `inert` when that is
nothing. A user who asked for less motion (`prefers-reduced-motion: reduce`) sees it change at once,
and the callbacks still fire.

Client component: its entry carries `'use client'`, so a server component can import and render it.

```tsx
import { Collapse } from '@gild-ui/react/Collapse'

;<Collapse isShown={isOpen}>
  <p>Content that opens and closes.</p>
</Collapse>
```

## Props

| Prop                                 | Type                                   | Default                               | Description                                                       |
| ------------------------------------ | -------------------------------------- | ------------------------------------- | ----------------------------------------------------------------- |
| `children`                           | `ReactNode`                            | -                                     | What opens and closes.                                            |
| `isShown`                            | `boolean`                              | `false`                               | Whether it is open.                                               |
| `shouldAppear`                       | `boolean`                              | `true`                                | Moves on the first render too, when open.                         |
| `shouldMountOnEnter`                 | `boolean`                              | `false`                               | Keeps the content out of the tree until it is first opened.       |
| `shouldUnmountOnExit`                | `boolean`                              | `false`                               | Takes the content out of the tree once it is closed.              |
| `timeout`                            | `number \| { enter, exit }`            | `theme.transitions.duration.standard` | How long it takes, in milliseconds.                               |
| `easing`                             | `keyof Theme['transitions']['easing']` | `'standard'`                          | Which easing of the theme it moves by.                            |
| `collapsedSize`                      | `string \| number`                     | `0`                                   | The height - or width - it keeps when closed. A number is pixels. |
| `orientation`                        | `'vertical' \| 'horizontal'`           | `'vertical'`                          | Which way it opens.                                               |
| `onEnter`, `onEntering`, `onEntered` | `(node: HTMLElement) => void`          | -                                     | Fired before it opens, as it starts to, and when it is open.      |
| `onExit`, `onExiting`, `onExited`    | `(node: HTMLElement) => void`          | -                                     | Fired before it closes, as it starts to, and when it is closed.   |
| `className`, `data-*`, `aria-*`      |                                        |                                       | On the root.                                                      |

## Time and easing

The time and the easing come from `theme.transitions` - `duration` (`short`, `standard`, `long`)
and `easing` (`standard`, `enter`, `exit`) - so a theme changes how everything moves in one place.

## Customization

`theme.components.Collapse` styles the `root` (the grid whose track moves, which cuts off what
overflows it), the `wrapper` that holds the content (its one grid item, no smaller than
`collapsedSize`), and the `inner` box, which keeps the size of the content: put a padding or a
border on `inner`, where it does not follow the moving edge. Its `defaultProps` set `orientation`,
`collapsedSize`, `timeout`, `easing` and `shouldAppear`.

## Accessibility

- Closed with no `collapsedSize`, the wrapper is `inert`, so its content is out of the tab order and
  the accessibility tree, and focus cannot enter it; it is no longer inert as soon as it starts to
  open. With a `collapsedSize` the part it keeps stays reachable.
- Nothing moves for a user who asked for less motion.
- Use `shouldUnmountOnExit` for content that should not exist while it is closed.
- `Accordion` builds its panel on `Collapse`.

## Overrides

`style` takes an entry of `StyleSheet.create`, or a list of them with `false`, `null` and `undefined`, and overrides the CSS of the root. `slotProps` takes, for each slot (`root`, `wrapper`, `inner`), a `style` of the same kind, a `className`, and `data-*` and `aria-*` attributes. `slotProps.root` and `style` are one channel: `style` is merged after `slotProps.root.style`, so it wins.
