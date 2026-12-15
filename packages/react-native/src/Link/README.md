# Link

A text link, drawn by the platform `Text`: the props of `Typography`, in the accent text color of the theme, underlined, a link to the screen reader. **Client component.**

```tsx
import { Link } from '@gild-ui/react-native/Link'

;<Link href="https://example.com">Docs</Link>

// The app's own navigation:
;<Link
  href="/profile"
  onClick={(event) => {
    event.preventDefault()
    navigation.navigate('Profile')
  }}
>
  Profile
</Link>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Link/README.md).

## React Native

- **Decision: `Linking`, and the app's navigation through `onClick`.** A press calls `onClick`, then opens `href` in the system (`Linking.openURL`) unless `onClick` called `event.preventDefault()`, as a router does with a link on the web. No new prop: the same code navigates on both platforms.
- `target` and `rel` are ignored: the system opens the address.
- A phone has no hover: `underline="hover"` draws no underline, as `none`. The hover color and the keyboard focus ring have no counterpart.
- `underline` falls back on `theme.defaults.linkUnderline`, and `color` on `theme.defaults.accentTextColor`.
