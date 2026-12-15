# Button

A button in the theme's variants, colours, sizes and shapes, with icons and a loading indicator, written
once for the web and a phone. Client component.

```tsx
import { Button } from '@gild-ui/react-hybrid/Button'

;<Button variant="outlined" onClick={save}>
  Save
</Button>
```

The props, slots (`root`, `label`, `icon`, `loader`) and owner state of the
[web's Button](../../../react/src/Button/README.md): a `button` on the web (an anchor with `href`), the
platform's `Pressable` on a phone. In a [`ButtonGroup`](../ButtonGroup/README.md) it takes the group's
props and draws its place in it.

## On a phone

- `onClick` is called on a press. The pressed look is the web's `:active`: the dark colour (contained)
  or a tint (outlined and text), none while disabled. **New:** a pointer's hover (the same fills as the
  web) and the keyboard's focus ring (a hardware keyboard's focus) are drawn as on the web.
- With `href` it has `role="link"`; a press calls `onClick` first, then opens the address in the system
  (`Linking.openURL`) unless `onClick` called `event.preventDefault()`. **Changed:** `@gild-ui/react-native`'s
  Button opens it before `onClick`, and always. `target` and `rel` are ignored.
- `disabled` and `loading` disable it and fade it; `loading` says `aria-busy`, and its label stays for the
  screen reader under the indicator.
- **Changed:** the loading indicator is `CircularProgress` on both platforms (the drawing library,
  `react-native-svg`, is needed for a loading button), where `@gild-ui/react-native` shows the platform's
  `ActivityIndicator`. It takes the button's text colour.
- `type` only says whether it submits its [`Form`](../Form/README.md): inside one a press submits it, unless
  `type` is `'button'` or `'reset'` or it has an `href`. `form` and the other attributes of a `button`
  element have no phone form.
- The label is a text: it takes the text size of the size and the `typography` props (`fontWeight`,
  `letterSpacing`, ...), and its colour from the button. What in the content reads the colour around it
  (a `CircularProgress` with `color="inherit"`, the loading indicator) takes the button's text colour, as
  it inherits it on the web. The content is drawn inside that text, as in `@gild-ui/react-native`.
- The content is laid out in a row. Its transitions run when `animated` is configured.
- `className` and `data-*` are accepted and ignored; `data-testid` is `testID`. `cursor` has no
  counterpart on a phone. `style` takes entries of the hybrid `StyleSheet`.

## On the web

- A `button` with no `type` is given `type="submit"`, which is what the browser does with none.
- The loading indicator in the centre is centred by its four sides (`inset: 0`) instead of a translation.
- In a `ButtonGroup`, the button draws its place itself (its corners, its seam) instead of the group's
  child selectors: a `borderRadius` given to a button in a group now wins over the group's corners, and
  a child that is not a `Button` is not joined.
