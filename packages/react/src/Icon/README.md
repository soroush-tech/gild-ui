# Icon

Renders a themeable SVG icon from the central registry. Consumers pass a `name`; `Icon` maps the name to the icon's drawing, which is written once for React, Vue and React Native.

Server component: it renders in a React Server Component, with no client code.

```tsx
import { Icon } from '@gild-ui/react/Icon'
;<Icon name="hub" color="primary" size="2rem" />
```

## How color works

The styled `svg` sets `fill: currentColor` and maps the `color` prop to `theme.text`. Because a CSS `fill` rule overrides an SVG's baked `fill="#hex"` presentation attribute, filled icons recolour through the theme **without editing the asset files**. Stroke-based icons rely on their paths keeping an explicit `fill="none"` - otherwise they'd inherit `currentColor` and render as filled blobs (see below).

## Adding an icon

The icons are data, in `packages/shared/src/icons/icons.ts`: each is the attributes of its `svg` and the shapes inside it, with the attribute names of the DOM (`stroke-width`). React, Vue and React Native draw the same entry, so the package has no bundler SVG pipeline and consumers need no loader setup.

1. Add an entry to `iconData`, keyed by its name: `filled(viewBox, fill, d)` for an icon of one filled path, `stroked(...shapes)` for an icon of 2-unit strokes on the 24-unit grid, or the `svg` attributes and `shapes` of the asset as they are.
2. Keep `fill="none"` on every shape of a stroked icon that has an area (a path, rect, circle or polyline) - otherwise it inherits `currentColor` and renders as a filled blob.

The `name` prop is typed from the registry keys (`IconName`), so new icons get autocomplete and type-checking automatically. The tests of `icons.ts` check every entry and the `fill="none"` contract, and `Icon.test.tsx` renders every registry entry, so a bad entry fails the suite instead of shipping.

## Props

| Prop    | Type                                       | Default           | Description                                                               |
| ------- | ------------------------------------------ | ----------------- | ------------------------------------------------------------------------- |
| `name`  | `IconName`                                 | -                 | Registry key of the icon to render (required).                            |
| `color` | `keyof Theme['text']`                      | `'primary'`       | Icon colour - resolves from `theme.text`, applied via `currentColor`.     |
| `size`  | `'sm' \| 'md' \| 'lg' \| string \| number` | `'lg'` (`1.5rem`) | Both width and height (icons are square): a theme icon size, or a length. |

Also accepts `LayoutProps`, `SpaceProps`, and any passthrough SVG attribute (`className`, `data-*`, `aria-*`). Renders `aria-hidden` by default - pass `aria-hidden={false}` and an `aria-label` for meaningful icons.
