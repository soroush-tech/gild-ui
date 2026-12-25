# Tab

One tab of a `Tabs`, written once for the web and a phone. In a `tablist` it is a `tab` with `aria-selected`
and `aria-controls`, the selected one alone in the web's tab order; in a navigation (`Tabs as="nav"`) a button
or a link, the current one marked. It takes one `icon`, which `iconPosition` places on a side of its label,
with `contextMenuItems` a menu of its own, and with `closeLabel` a close button. Client component.

```tsx
import { Tab, Tabs } from '@gild-ui/react-hybrid/Tabs'

;<Tabs aria-label="Files" defaultValue="index" onTabClose={close}>
  <Tab value="index" label="index.ts" closeLabel="Close index.ts" />
  <Tab
    value="readme"
    label="README.md"
    icon={<Icon name="book" size="sm" />}
    iconPosition="start"
  />
</Tabs>
```

The props, slots (`root`, `label`, `icon`, `contextMenuButton`, `close`), owner state and theme config of the
[web's Tab](../../../../react/src/Tabs/Tab/README.md).

## On a phone

- The tab is the platform's pressable, a `tab` to the screen reader (in a navigation a `button`, a `link`
  with `href`, which a press opens in the system), in a box with its own controls beside it. A text label
  takes the tab's colour and size, on one line (two with `isWrapped`); it is centred.
- A press selects it (after `onClick`); a finger holding it tints it. A disabled tab is off.
- The close button is a named button on the selected tab alone, unseen on the others (see
  [Tabs](../Tabs/README.md)); a long press shows its label. Delete and a middle click are the web's.
- Its menu (`contextMenuItems`) opens by a long press of the tab, where the finger is, over the screens;
  its button is, as the close button, a named button (`contextMenuLabel`) on the selected tab alone. On
  the web the button is the pointer's, hidden from assistive technology, and Shift+F10, the context-menu
  key and a right click open the menu from the tab, as `@gild-ui/react`'s; the row draws it after its
  `tablist`. In the web's menu of the tabs that don't fit, the tab's row opens it as a submenu, whose
  first row chooses the tab.
- `title` is accepted and not used; `className` and `data-*` but `data-testid` are accepted and ignored.
