# Direction

Lays out what it holds in one direction, `ltr` or `rtl`. Client component.

```tsx
import { Direction } from '@gild-ui/react-hybrid/Direction'

;<Direction dir="rtl">...</Direction>
```

A wrapper with the `dir` attribute on the web; a view with the `direction` style on a phone, which mirrors
its layout. With `rtl()` given to `configure`, what the browser or the platform does not mirror flips too.
