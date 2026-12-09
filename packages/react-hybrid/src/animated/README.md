# animated

The motion driver for `configure({ animated })`. On a phone it runs the transitions and animations of the
styles through `react-native-reanimated`, which the app installs with `react-native-worklets`; without it
a transition changes at once. On the web it is `undefined`: CSS runs the transitions, and the library is
never loaded.

```tsx
import { animated } from '@gild-ui/react-hybrid/animated'
import { configure } from '@gild-ui/react-hybrid/engine'

configure({ serverTheme: themes.light, animated })
```
