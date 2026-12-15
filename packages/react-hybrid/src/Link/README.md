# Link

A text link: `Typography` as an anchor, in the theme's accent text colour, underlined, written once for
the web and a phone. Client component.

```tsx
import { Link } from '@gild-ui/react-hybrid/Link'

;<Link href="https://example.com">Docs</Link>

// The app's own navigation, on both platforms:
;<Link
  href="/profile"
  onClick={(event) => {
    event.preventDefault()
    navigate('/profile')
  }}
>
  Profile
</Link>
```

The props, slot (`root`) and owner state of the [web's Link](../../../react/src/Link/README.md): an `<a>`
on the web, with `rel="noopener noreferrer"` added for `target="_blank"`.

## On a phone

- It is a text, a link to the screen reader (`role="link"`).
- A press calls `onClick`, then opens `href` in the system (`Linking.openURL`) unless `onClick` called
  `event.preventDefault()`, as a router does with a link on the web. No new prop: the same code
  navigates on both platforms.
- `target` and `rel` are ignored: the system opens the address.
- A phone has no hover: `underline="hover"` draws no underline, as `none`. The hover colour and the
  keyboard's focus ring have no counterpart.
- `underline` falls back on `theme.defaults.linkUnderline`, and `color` on
  `theme.defaults.accentTextColor`.
- **Changed:** `theme.components.Link` styles one text, whatever the underline; `@gild-ui/react-native`
  drew the two underlines with two elements.
