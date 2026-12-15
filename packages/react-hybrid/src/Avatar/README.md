# Avatar

A person's picture, written once for the web and a phone: its image (`src`, `srcSet`, `alt`), a `fallback`
image when it fails, and its content (initials, an icon) when every image fails or none is given, clipped to
its shape. Client component.

```tsx
import { Avatar } from '@gild-ui/react-hybrid/Avatar'

;<Avatar
  src="https://example.com/ann.png"
  fallback="https://example.com/placeholder.png"
  alt="Ann"
  ring
>
  AN
</Avatar>
```

The props, slots (`root`, `img`) and owner state of the [web's Avatar](../../../react/src/Avatar/README.md):
a `Flex` row holding an `img` on the web.

## On a phone

- The root is one view with the style props of `View` and `Flex`; the image is the platform's image, given
  `src`, `srcSet` and `alt` (its text for the screen reader). Its error moves to the `fallback`, then to the
  content. New sources start over from the first.
- Text given as the content (`AN`) is drawn in a text, in the theme's text colour, as a phone needs around
  any text; any other content is drawn as it is.
- `circular` is a radius no avatar reaches (`50%` on the web), `rounded` is `theme.radii.md` and `square` is
  `0`, all real values.
- The ring is the platform's outline (`outlineStyle`, `outlineColor`, `outlineWidth`, `outlineOffset`), which
  React Native draws from 0.77 on its new architecture.
- `theme.components.Avatar` applies to `root` and `img`, and so do `theme.components.Flex` and `View`, below
  it, as on the web.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
