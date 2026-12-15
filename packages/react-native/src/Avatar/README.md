# Avatar

A person's picture, as in `@gild-ui/react`: its image (`src`, `srcSet`, `alt`) drawn with the platform `Image`, a `fallback` image when it fails, and its content (initials, an icon) when every image fails or none is given. `variant` (`circular`, `rounded`, `square`), `size` (`theme.avatar`), `ring`, `ringColor`, `ringWidth`, and the slots `root` and `img`. **Client component** (the platform has no server).

```tsx
import { Avatar } from '@gild-ui/react-native/Avatar'

;<Avatar
  src="https://example.com/ann.png"
  fallback="https://example.com/placeholder.png"
  alt="Ann"
  ring
>
  AN
</Avatar>
```

Same props, slots and owner state as the [web's](../../../react/src/Avatar/README.md). This is its own implementation of the same props: a platform `View` that clips a platform `Image`.

## React Native

- The image is the platform `Image`, given `src`, `srcSet` and `alt` (its screen-reader label) as the web's `img` is; `onError` of the platform moves to the `fallback`, then to the content. New sources start over from the first.
- Text given as the content (`AN`) is drawn in a platform `Text`, which a phone needs around text; any other content is drawn as it is.
- `circular` is a radius no avatar reaches, `rounded` is `theme.radii.md` and `square` is `0`, all real values.
- The ring is the platform's outline (`outlineStyle`, `outlineColor`, `outlineWidth`, `outlineOffset`), which React Native draws from 0.77 on its new architecture.
- `theme.components.Avatar` applies to `root` and `img`; `theme.components.Flex` and `View` do not.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
