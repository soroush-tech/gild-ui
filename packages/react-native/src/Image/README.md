# Image

An image with a fallback, as in `@gild-ui/react`: it tries the candidates of `srcSet`, then `src` alone, then `fallback`, and calls `onError` once none loaded. **Client component.**

```tsx
import { Image } from '@gild-ui/react-native/Image'

;<Image
  src="https://example.com/photo.jpg"
  fallback="https://example.com/placeholder.jpg"
  alt="A photo"
  objectFit="cover"
  width={320}
  height={200}
/>
```

Same props and theme slot (`root`) as the [web's](../../../react/src/Image/README.md).

## React Native

- It is the platform `Image`: `src` (or the fallback) is its `source`, `srcSet` its candidates, read as on the web, and `alt` its text for the screen reader. A new `src`, `srcSet` or `fallback` starts again from the first source.
- `onError` is called once, when the last source failed; the platform's error of each source moves to the next.
- `objectFit` is the platform's (`cover`, `contain`, `fill`, `scale-down`); `objectPosition` has no native form.
- The size, the space and `borderRadius` of the theme are real values. A remote image needs a size: the platform does not take one from the file.
- `loading`, `decoding`, `fetchPriority`, `sizes` and the other attributes of an `img` element have no native form. `className` and `data-*` are accepted and ignored; `data-testid` is `testID`.
