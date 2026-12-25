# Tab

One tab of a `Tabs` row: a label, an icon on any side of it, and - with a `closeLabel` - a close
button of its own, and with `contextMenuItems` a menu of its own.

Client component: its entry carries `'use client'`, so a server component can import and render it.

```tsx
<Tabs aria-label="Views" defaultValue="canvas">
  <Tab value="canvas" label="Canvas" />
  <Tab
    value="system"
    label="Design system"
    icon={<Icon name="folder" size="sm" />}
    iconPosition="start"
  />
</Tabs>
```

The icon is yours, at the size you give it - the tab places it and sizes nothing. Every
label in a row sits on one line: a tab made taller by an icon above its label leaves the
others' labels at its foot, level with its own.

## Props

| Prop               | Type                                    | Default                          | Description                                                                                                                   |
| ------------------ | --------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `value`            | `string \| number`                      | its position                     | What the tab is chosen as.                                                                                                    |
| `label`            | `ReactNode`                             | -                                | The tab's label.                                                                                                              |
| `icon`             | `ReactNode`                             | -                                | The tab's icon, at the size you give it.                                                                                      |
| `iconPosition`     | `'start' \| 'end' \| 'top' \| 'bottom'` | `'top'`                          | Where `icon` sits around the label.                                                                                           |
| `color`            | `keyof Theme['palette']`                | its `Tabs`'                      | The tab's accent - its selected label, outline and indicator, and its hover tint.                                             |
| `textColor`        | `keyof Theme['text']`                   | its `Tabs`'                      | The label's color.                                                                                                            |
| `size`             | `keyof Theme['sizes']`                  | its `Tabs`'                      | Density - the label's font size and side padding; across a row, the row's tallest.                                            |
| `bg`               | `keyof Theme['background']`             | -                                | The tab's ground while unselected.                                                                                            |
| `selectedBg`       | `keyof Theme['background']`             | its `Tabs`' `selectedBg`         | The tab's ground while selected.                                                                                              |
| `borderRadius`     | `keyof Theme['radii']`                  | `'sm'` boxed or enclosed         | Its corner radius - in the enclosed look only the corners away from the divider.                                              |
| `isWrapped`        | `boolean`                               | `false`                          | The label may take two lines.                                                                                                 |
| `disabled`         | `boolean`                               | `false`                          | The tab can't be chosen, and the arrow keys pass it.                                                                          |
| `href`             | `string`                                | -                                | A link, for a navigation of pages.                                                                                            |
| `as`               | `ElementType`                           | `'button'`, or `'a'` with `href` | The element the tab is rendered as.                                                                                           |
| `onClick`          | `(event) => void`                       | -                                | Fired when the tab is pressed.                                                                                                |
| `title`            | `string`                                | -                                | Hover text.                                                                                                                   |
| `closeLabel`       | `string`                                | -                                | Makes the tab closable: its close button's tooltip. Delete closes it from the keys.                                           |
| `contextMenuItems` | `MenuItemData[]`                        | -                                | The rows of the tab's menu, as `Menu` and `ContextMenu` take them (`items`). Its button beside the tab and Shift+F10 open it. |
| `contextMenuLabel` | `string`                                | -                                | The tooltip of the menu's button, and the menu's name.                                                                        |

Like a table cell, a tab takes its row's look and its own value wins: the tab's prop, then what
is set on its `Tabs`, then `theme.components.Tab.defaultProps`, then the row's own default. In the
`underline` look the row's indicator takes the selected tab's `color`.

## Closable tabs

```tsx
<Tabs value={view} onChange={setView} onTabClose={closeTab}>
  <Tab value="canvas" label="Canvas" />
  <Tab value="button" label="Button" closeLabel="Close Button" />
</Tabs>
```

A tab with a `closeLabel` has a ✕ after its label: a button of its own beside the tab, outside
the page's tab order. It shows on the selected tab and under the pointer, and keeps its room on
the others, so nothing shifts when the pointer crosses a tab. A middle click on the tab and
Delete on the focused tab close it too. A tab without a `closeLabel` never closes.

The ✕ is the pointer's: a `tablist` owns tabs alone, so it is hidden from assistive technology,
with `closeLabel` as its tooltip. The keys' way is Delete, which the tab announces
(`aria-keyshortcuts="Delete"`). With `shouldAnnounceClose` on `Tabs` the tab's menu ends with a
Close row named by `closeLabel` (after a divider when it has `contextMenuItems`), so a screen-reader
user finds the close by name: Shift+F10, then Close. A closable tab without `contextMenuItems` gets
that menu too (`aria-haspopup="menu"`, `aria-keyshortcuts="Delete Shift+F10"`), with no ⋮ button: the
pointer has the ✕. The ✕ stays the pointer's either way.

## A menu of the tab's own

```tsx
<Tab
  value="light"
  label="Light"
  contextMenuItems={[
    { value: 'rename', label: 'Rename...', onClick: rename },
    { type: 'divider' },
    { value: 'delete', label: 'Delete', onClick: remove },
  ]}
  contextMenuLabel="Light actions"
/>
```

`contextMenuItems` are the rows of the tab's menu: the entries `Menu`, `ContextMenu` and `MenuItems`
take as `items` - rows (a label, `onClick`, `shortcut`, `startIcon`, `disabled`, `note`, a `submenu`)
and `{ type: 'divider' }`. A chosen row's `onClick` runs and the menu closes. The row draws the menu
after its list of tabs, never inside it: a `tablist` owns tabs alone.

The tab gets a ⋮ button after its label, before its ✕: the pointer's, as the ✕ is - hidden from
assistive technology, outside the page's tab order, `contextMenuLabel` as its tooltip, shown on the
selected tab and under the pointer. A right click on the tab opens the menu at the pointer. From the
keys, Shift+F10 or the context-menu key opens it at the focused tab, which says so
(`aria-haspopup="menu"`, `aria-keyshortcuts="Shift+F10"` - `"Delete Shift+F10"` on a closable tab).
The focus goes into the menu, and back to the tab as it closes; Escape closes it, and so does the
focus leaving it. `contextMenuLabel` also names the menu. With no rows (`[]`) the tab has no menu.

A tab the row puts in its menu of the tabs that don't fit (`overflowBehavior="menu"`) keeps its menu
there, as the submenu of its row: Right, Enter or the pointer opens it, Left or Escape comes back. Its
first row chooses the tab, and the tab's rows follow after a divider.

Something to show beside the label that is not a control - a badge, a count, an unsaved dot - goes in
`label`, which is inside the tab, so it is part of its name:

```tsx
<Tab
  value="inbox"
  label={
    <Badge badgeContent={4} badgeLabel="4 unread">
      Inbox
    </Badge>
  }
/>
```

## Overrides

`style` takes an entry of `StyleSheet.create`, or a list of them with `false`, `null` and `undefined`, and puts it on the root after the component's own styles. `slotProps` takes, for each slot (`root`, `label`, `icon`, `contextMenuButton`, `close`), a `style` of the same kind, a `className`, and `data-*` and `aria-*` attributes. On the root, `style` and `className` come after `slotProps.root`, so they win.

The look goes to the root and the attributes to the main element: `style` and `className` to the root, the box that holds the tab, its menu button and its close button; `data-*` (`data-testid` too) and `aria-*` to the tab itself, the `role="tab"` (a link or button in a navigation). The tab's own `role`, `id`, `aria-selected` and `aria-controls` win over them; `slotProps.root` reaches the box's attributes.
