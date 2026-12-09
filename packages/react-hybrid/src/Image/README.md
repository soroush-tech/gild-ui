# Image

An image with a fallback, written once for the web and a phone: it tries the candidates of `srcSet`, then
`src` alone, then `fallback`, and calls `onError` once none loaded. Client component.

```tsx
import { Image } from '@gild-ui/react-hybrid/Image'

;<Image
  src="https://example.com/photo.jpg"
  fallback="https://example.com/placeholder.jpg"
  alt="A photo"
  objectFit="cover"
  width="320px"
  height="200px"
/>
```

The props and slot (`root`) of the [web's Image](../../../react/src/Image/README.md): an `img` on the web.

## On a phone

- It is the platform's image: `src` (or the fallback) is its `source`, `srcSet` its candidates, read as on the
  web, and `alt` its text for the screen reader (`alt=""` hides it from the screen reader). A new `src`,
  `srcSet` or `fallback` starts again from the first source.
- `onError` is called once, when the last source failed; the platform's error of each source moves to the
  next.
- `objectFit` is the platform's (`cover`, `contain`, `fill`, `scale-down`, `none`); `objectPosition` has no
  phone form and is dropped, with a warning in development.
- The size, the space and `borderRadius` of the theme are real values. A remote image needs a size: the
  platform does not take one from the file.
- `loading`, `decoding`, `fetchPriority`, `sizes` and the other attributes of an `img` element
  have no phone form. `className` and `data-*`: as for [View](../View/README.md).
