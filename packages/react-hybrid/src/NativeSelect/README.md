# NativeSelect

The platform's own select, written for the web and a phone: the browser's `<select>` on the web, and on a
phone [`Select`](../Select/README.md)'s list, the form a phone gives a choice from a list. Client component.

```tsx
import { NativeSelect } from '@gild-ui/react-hybrid/NativeSelect'

;<NativeSelect
  aria-label="Platform"
  placeholder="Pick a platform"
  options={[
    { value: 'web', label: 'Web' },
    { value: 'android', label: 'Android' },
  ]}
  onChange={(value) => setPlatform(value)}
/>
```

The props, slots (`root`, `select`, `icon`) and owner state of the
[web's NativeSelect](../../../react/src/NativeSelect/README.md). `onChange` is called with the chosen
option's own `value`, a number a number. It takes the field state of the
[`FormControl`](../FormControl/README.md) and `Form` around it.

**Decision: the one component that is two files, one for each platform.** A phone has no `<select>`, and
React Native no picker of its own (the pickers of iOS and Android left its core for a package of the
community, a native module an app would have to link). A choice from a list on a phone is what `Select` draws
there, so this component is a `Select` on a phone, with the same props, rather than a component that does
nothing there.

## On the web

- As in `@gild-ui/react`: the browser's `<select>`, styled, in a frame with an icon at its end. Its value, its
  list and the way it opens are the browser's, and it works with scripts off. The `data-*` and `aria-*`
  attributes and `selectProps` go to the `<select>`; `style`, `className` and the space and width props to the
  frame. A `placeholder` is a disabled, hidden first option, chosen while nothing is.

## On a phone

- A single `Select` with an option (a `MenuItem`) for each of `options`: a field a finger presses, which opens
  the list over the screens, under the field. An app needs a [`PortalHost`](../Portal/README.md) at its root,
  inside its `ThemeProvider`, as `Select` does; without one the list is drawn in place. See `Select`'s "On a
  phone".
- `onChange` is called on a press of an option, where the web's is called on the `<select>`'s change.
- The `root` slot is the field, and the `select` slot the value it shows (`Select`'s `value` slot). The `icon`
  slot has no element of its own. Of `selectProps`, only `aria-label` and `aria-labelledby` are read (the
  component's own win); its other attributes are the `<select>`'s. `aria-describedby` is accepted and not
  used: a phone reads the `FormHelperText` of the field as its hint.
- **Change from `@gild-ui/react-native`:** it had no `NativeSelect`; a screen written once now renders it on
  both platforms.
