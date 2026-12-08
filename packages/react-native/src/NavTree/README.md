# NavTree

A tree of links to the screens of an app, as in `@gild-ui/react`: its `NavGroup`s, each with its `NavLink`s, and any link of its own. The current one is a pill of the tree's color. **Client component.**

```tsx
import { NavGroup, NavLink, NavTree } from '@gild-ui/react-native/NavTree'

const go = (screen: string) => (event: { preventDefault: () => void }) => {
  event.preventDefault()
  navigation.navigate(screen)
}

;<NavTree>
  <NavGroup label="Get started">
    <NavLink href="/install/" onClick={go('Install')}>
      Installation
    </NavLink>
    <NavLink href="/usage/" isCurrent onClick={go('Usage')}>
      Usage
    </NavLink>
  </NavGroup>
  <NavGroup label="More" isCollapsible>
    <NavLink href="https://github.com/soroush-tech" isExternal>
      Source
    </NavLink>
  </NavGroup>
</NavTree>
```

Same props, slots and owner states as the web's ([NavTree](../../../react/src/NavTree/NavTree/README.md), [NavGroup](../../../react/src/NavTree/NavGroup/README.md), [NavLink](../../../react/src/NavTree/NavLink/README.md)). `NavTree` is the web's own source, a `Flex` column; `NavGroup` and `NavLink` are their own implementations of the same props.

## React Native

- A `NavLink` is a pressable row, a link to the screen reader. A press calls `onClick`, then opens `href` in the system (`Linking.openURL`), as the phone's `Link` does: an app's own navigation takes the press in `onClick` and calls `event.preventDefault()`, and the address is then not opened.
- The current link (`isCurrent`) is filled with the color's tone and its name is bold; a phone has no `aria-current`, so it is `aria-selected`. The web's hover wash is drawn while a finger holds a row. `target` and `rel` have no phone form; an external link (`isExternal`) still carries its arrow.
- A plain `NavGroup`'s name is a heading over its links. A phone has no `details`: a collapsible group's name is a pressable row, a button to the screen reader with its `aria-expanded`, over a `Collapse` of its links. The reader opens and folds it; a change of `isOpen` opens or closes it. Its arrow points along the row closed - to the left in a right-to-left app, with `dir()` of the engine (`configure({ plugins: [rtl()] })`) - and down open.
- The `label` slot of a collapsible group is its row; of a plain one, its heading. Each child of a group is in a view of its own, the web's list item.
- `className` and `data-*` are accepted and not used (`data-testid` is `testID`); `style` and `slotProps` take entries of the engine's `StyleSheet`.
