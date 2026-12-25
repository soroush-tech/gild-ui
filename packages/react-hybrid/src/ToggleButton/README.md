# ToggleButton

Toggle buttons, written once for the web and a phone: `ToggleButton`, an outlined `Button` that is on or
off, alone or in a `ToggleButtonGroup`, a `ButtonGroup` with single (`isExclusive`) or multiple
selection. Client component.

```tsx
import { useState } from 'react'
import { ToggleButton, ToggleButtonGroup } from '@gild-ui/react-hybrid/ToggleButton'

const [platform, setPlatform] = useState<string | number | (string | number)[] | null>('web')

;<ToggleButtonGroup isExclusive value={platform} onChange={setPlatform} aria-label="Platform">
  <ToggleButton value="web">Web</ToggleButton>
  <ToggleButton value="android">Android</ToggleButton>
  <ToggleButton value="ios">iOS</ToggleButton>
</ToggleButtonGroup>
```

The props, slots (`root` of each), owner states and `ToggleButtonGroupContext` of the web's
([ToggleButton](../../../react/src/ToggleButton/ToggleButton/README.md),
[ToggleButtonGroup](../../../react/src/ToggleButton/ToggleButtonGroup/README.md)), over this package's
[`Button`](../Button/README.md) and [`ButtonGroup`](../ButtonGroup/README.md). A selected button is filled
with a translucent tone of its colour, its label and border in that colour (in `default`, a surface tone too
faint to read, its label is the theme's text); an unselected one is neutral.
A press calls `onClick`, then the group's `onChange` with the next selection and the button's `onChange`
with its `value`. A toggle of this package reads only a group of this package.

**Changed on the web:** in a group, a selected button draws its own start (or top) edge in its colour,
where `@gild-ui/react`'s group restores it with a selector on the left edge, the wrong side right to left.

## On a phone

- The screen reader hears a toggle: `role="togglebutton"` and `aria-checked` for the state, which the web
  reports with `aria-pressed` (a phone has none).
- The label takes the colour of the state, whatever its content: a text, or what reads the colour around
  it.
- **New:** a selected button takes its stronger fill under a pointer and while a finger holds it, as on
  the web (`@gild-ui/react-native` keeps its fill).
- `value` and `type` are not given to the native view; `type` still says whether the button submits a
  `Form` (`'button'` by default: it does not).
- What a phone reads differently of a button is [Button's](../Button/README.md#on-a-phone), and of a group
  [ButtonGroup's](../ButtonGroup/README.md#on-a-phone).
