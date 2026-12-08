# Fab

A floating action button, as in `@gild-ui/react`: the one main action of a screen, circular - its icon - or extended (`variant="extended"`), a pill with its `startIcon` and a label. **Client component.**

```tsx
import { StyleSheet } from '@gild-ui/react-native'
import { Fab } from '@gild-ui/react-native/Fab'

const styles = StyleSheet.create({ corner: { position: 'absolute', end: 16, bottom: 16 } })

;<Fab aria-label="Add" style={styles.corner} onClick={add}>
  <AddIcon />
</Fab>
```

This is its own implementation of the same props: a platform `Pressable` with the look of a contained button.

## React Native

- Its sizes: as tall as an avatar of its `size` (`theme.avatar`), a circle as wide, or a pill; raised on the shadow of elevation 6 (`theme.shadow`, the platform's shadow props and Android's `elevation`). The pressed look is the color's `dark` shade, as a contained button's.
- Its corner placement is the screen's, as on the web, where no position is built in: place it with a style, `position: 'absolute'` and `end` and `bottom`, so it sits in the end corner in both directions (the left one right to left).
- `onClick` is called on a press; `disabled` disables it and fades it.
- `isCollapsed` draws an extended fab as its icon alone, with no animation. Its label is left out, and a label that is text (a string or a number) becomes its `aria-label`, so it keeps its name; with `aria-label` or `aria-labelledby` of its own, those name it.
- The label's text has the color, size, weight and letter spacing of a contained button's label; the web's one line cut with an ellipsis, the hover, the focus ring, the larger touch target and the transitions have no phone form here.
- It is not drawn by `Button`, so `theme.components.Button` does not style it; `theme.components.Fab` does (`root`, `label`, `labelText`).
