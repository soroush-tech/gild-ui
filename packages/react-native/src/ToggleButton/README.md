# ToggleButton

Toggle buttons, as in `@gild-ui/react`: `ToggleButton`, an outlined `Button` that is on or off, alone or in a `ToggleButtonGroup`, a `ButtonGroup` with single (`isExclusive`) or multiple selection. A selected button is filled with a translucent tone of its color, its label and border in that color (in `default`, a surface tone too faint to read, its label is the theme's text); an unselected one is neutral. The group gives its buttons their selection, and its `color`, `size`, `disabled` and `fullWidth` (a button's own prop wins). **Client component.**

```tsx
import { useState } from 'react'
import { ToggleButton, ToggleButtonGroup } from '@gild-ui/react-native/ToggleButton'

const [platform, setPlatform] = useState<string | number | (string | number)[] | null>('web')

;<ToggleButtonGroup isExclusive value={platform} onChange={setPlatform} aria-label="Platform">
  <ToggleButton value="web">Web</ToggleButton>
  <ToggleButton value="android">Android</ToggleButton>
  <ToggleButton value="ios">iOS</ToggleButton>
</ToggleButtonGroup>
```

Same props, slots (`root` of each) and owner state as the web's ([ToggleButton](../../../react/src/ToggleButton/ToggleButton/README.md), [ToggleButtonGroup](../../../react/src/ToggleButton/ToggleButtonGroup/README.md)). This is its own implementation of the same props, over this package's `Button` and `ButtonGroup`.

## React Native

- A press calls `onClick`, then the group's `onChange` with the next selection (a value or `null` when `isExclusive`, a list otherwise) and the button's `onChange` with its `value`. The group is controlled: the selection changes when the app gives it the new `value`.
- The screen reader hears a toggle: `role="togglebutton"` and `aria-checked` for the state, which the web reports with `aria-pressed` (a phone has none).
- A label that is text (a string or a number) is drawn in a text of the state's color inside the button's label, as a phone's text takes its color from its own element; another content (an icon) is drawn as it is and takes its color from its own props.
- In a group, the group draws the seam between two buttons; a selected button draws its start (or top) edge in its color, where the web's group restores it with a selector.
- The hover of the web has no phone form, and a selected button keeps its fill while a finger holds it (an unselected one darkens as an outlined `Button` does). `value` and `type` are not given to the native view; `type` still says whether the button submits a `Form` (`'button'` by default: it does not).
- `theme.components.ToggleButton` and `theme.components.ToggleButtonGroup` style their roots (`root`); the button is drawn by `Button`, so `theme.components.Button` styles it too, as on the web.
