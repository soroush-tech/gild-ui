# Chip

A compact tag: a label, an optional icon or avatar, and - given `onClick` - a button, and - given
`onDelete` - a delete control. A clickable chip is one tab stop. A deletable one deletes through its
control and through Backspace and Delete on the chip, so the control itself is out of the tab order;
it is a button of its own, not a child of the chip's, so pressing it never clicks the chip.

Client component: its entry carries `'use client'`, so a server component can import and render it.

Every text is yours: the label, and the delete control's name (`deleteLabel`) - no built-in English.

```tsx
import { Chip } from '@gild-ui/react/Chip'

;<Chip label="Design" color="primary" />
;<Chip label="Design" onClick={open} />
;<Chip label="Design" onDelete={remove} deleteLabel="Remove Design" />
```

## Props

| Prop               | Type                                  | Default       | Description                                                  |
| ------------------ | ------------------------------------- | ------------- | ------------------------------------------------------------ |
| `label`            | `ReactNode`                           | -             | What the chip says. A long one truncates with an ellipsis.   |
| `variant`          | `'contained' \| 'outlined' \| 'text'` | `'contained'` | Filled, outlined, or only its text - as `Button`'s.          |
| `color`            | `keyof Theme['palette']`              | `'default'`   | Resolves to `theme.palette`.                                 |
| `size`             | `keyof Theme['sizes']`                | `'md'`        | Resolves against `theme.sizes`.                              |
| `shape`            | `'square' \| 'rounded' \| 'pill'`     | `'pill'`      | The corners: 0, `theme.radii.md`, or fully round.            |
| `borderRadius`     | `keyof Theme['radii']`                | `'md'`        | The radius of a `'rounded'` chip; other shapes ignore it.    |
| `icon`             | `ReactNode`                           | -             | An icon before the label. An `avatar` takes its place.       |
| `avatar`           | `ReactNode`                           | -             | An avatar before the label.                                  |
| `onClick`          | `(event) => void`                     | -             | Makes the chip a button.                                     |
| `onDelete`         | `(event) => void`                     | -             | Shows a delete control, and deletes on Backspace and Delete. |
| `deleteLabel`      | `string`                              | -             | Names the delete control.                                    |
| `disabled`         | `boolean`                             | `false`       | Stays as it is, off.                                         |
| `className`        |                                       |               | On the root.                                                 |
| `data-*`, `aria-*` |                                       |               | On the body - the button, when it is one.                    |

It takes the styled-system space props too.

## Colors

A filled chip is the `main` of its color with the theme's `contrastText` on it, so its contrast is the
theme's. Outlined, it is the color as its border and text; with no color (`'default'`), the theme's
`border.default` and `text.initial`.

## Customization

`theme.components.Chip` styles the `root`, the `body` (what is pressed: a button when clickable), the
`label`, the `icon`, the `avatar` and the `deleteIcon` (the delete control). Its `defaultProps` set
`variant`, `color`, `size`, `shape`, `borderRadius` and `deleteLabel`.

## Accessibility

- A plain chip is text, not focusable. A clickable one is a `button`.
- A chip that only deletes takes the focus, for Backspace and Delete.
- Name the delete control with `deleteLabel`: an icon alone says nothing.
- `Autocomplete` shows its multiple values as chips.

## Overrides

`style` takes an entry of `StyleSheet.create`, or a list of them with `false`, `null` and `undefined`, and overrides the CSS of the root. `slotProps` takes, for each slot (`root`, `body`, `label`, `icon`, `avatar`, `deleteIcon`), a `style` of the same kind, a `className`, and `data-*` and `aria-*` attributes. `slotProps.root` and `style` are one channel: `style` is merged after `slotProps.root.style`, so it wins.

The look goes to the root and the attributes to the main element: `style`, `className` and the space props to the root, the box around the body and the delete control; `data-*` (`data-testid` too) and `aria-*` to the body, the element the user works (the button of a clickable chip). Its own win over `slotProps.body`'s; `slotProps.root` reaches the root's attributes.
