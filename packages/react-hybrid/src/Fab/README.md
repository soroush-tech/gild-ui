# Fab

A floating action button, written once for the web and a phone: the one main action of a page,
circular (its icon) or extended (`variant="extended"`), a pill with its `startIcon` and a label. Client
component.

```tsx
import { Fab } from '@gild-ui/react-hybrid/Fab'
import { Icon } from '@gild-ui/react-hybrid/Icon'

;<Fab aria-label="Add" onClick={add}>
  <Icon name="add" color="inherit" />
</Fab>
```

The props, slots (`root`, `label`, `labelText`) and owner state of the
[web's Fab](../../../react/src/Fab/README.md): a contained [`Button`](../Button/README.md) as tall as an
avatar of its `size` (`theme.avatar`), a circle as wide or a pill, raised on the shadow of elevation 6.
Where it floats is the page's: no position is built in. A circular fab must be named (`aria-label` or
`aria-labelledby`). `theme.components.Button` styles it too, then `theme.components.Fab`.

## On a phone

- The shadow is the platform's (iOS's shadow props and Android's `elevation`, from `theme.shadow`). The
  pressed look is the colour's `dark` shade, as a contained button's; the lift under the pointer and the
  larger touch target are the web's.
- `onClick` is called on a press; `disabled` disables it and fades it.
- A circular fab's icon is set in a centred view, and only text (a character or a number) in its label, a
  text: iOS sets a view inside a text on the text's baseline, below the middle of the fab.
- **Changed:** `isCollapsed` keeps the label in the tree, clipped to no width (the web's label stays too),
  so the fab keeps its name from its label, as the platform's pressable names itself from its texts.
  `@gild-ui/react-native` leaves the label out and sets `aria-label` from a text label instead.
- **New:** the label's text is cut to one line with an ellipsis, as on the web; it has the colour, size,
  weight and letter spacing of a contained button's label. Its transitions (the padding as it collapses)
  run when `animated` is configured; the label's width does not move, it is cut at once.
- **New:** a hover under a pointer and the keyboard's focus ring are drawn as a contained button's, and
  `theme.components.Button` styles it, as on the web.
- Place it with a style (`position: 'absolute'`, `end` and `bottom` of an entry of the hybrid
  `StyleSheet`), so it sits in the end corner in both directions.
- What a phone reads differently of a button is [Button's](../Button/README.md#on-a-phone).

## On the web

- A circle's corners are the radius no fab reaches (`9999px`), where `@gild-ui/react` writes `50%`: the
  same circle.
- The label's text is Button's label part, so `theme.components.Button`'s `label` styles it, where
  `@gild-ui/react` wraps the fab's label in Button's.
