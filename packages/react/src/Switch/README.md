# Switch

A sliding toggle control. Supports controlled and uncontrolled usage, six semantic color palettes, two sizes, four visual variants, and custom thumb icons.

Client component: its entry carries `'use client'`, so a server component can import and render it.

**Architecture:** the root element is a `<label>` wrapping a visually-hidden `<input type="checkbox" role="switch">`, a pill-shaped track, and optional label text. Clicking anywhere on the root toggles the switch. All state transitions are driven by CSS - no JavaScript animation.

---

## Props

### `checked`

`boolean` - controlled checked state. Must be paired with `onChange`.

---

### `defaultChecked`

`boolean` - initial checked state for uncontrolled usage. Ignored when `checked` is provided.

Default: `false`.

---

### `disabled`

`boolean` - disables the switch. Applies `opacity: 0.5` and `cursor: not-allowed`.

Default: `false`.

---

### `color`

Track color in the checked state.

| Token         | Checked track                  | Mark on the track (`inside`)           |
| ------------- | ------------------------------ | -------------------------------------- |
| none          | `theme.control.color`          | `theme.background.paper`               |
| `"default"`   | `theme.palette.default.dark`   | `theme.palette.default.contrastText`   |
| `"primary"`   | `theme.palette.primary.dark`   | `theme.palette.primary.contrastText`   |
| `"secondary"` | `theme.palette.secondary.dark` | `theme.palette.secondary.contrastText` |
| `"success"`   | `theme.palette.success.dark`   | `theme.palette.success.contrastText`   |
| `"error"`     | `theme.palette.error.dark`     | `theme.palette.error.contrastText`     |
| `"info"`      | `theme.palette.info.dark`      | `theme.palette.info.contrastText`      |
| `"warning"`   | `theme.palette.warning.dark`   | `theme.palette.warning.contrastText`   |

With no `color` (and no `defaults.neutralColor` in the theme, which takes its place) a switch is drawn in
the selection controls' neutral group, as a Checkbox and a Radio are: its checked track in
`theme.control.color` and its thumb in the neutral's text colour, `theme.palette.default.contrastText`
(8.8:1 on the track in `darkTheme`, 6.8:1 in `lightTheme`), the thumb's mark (`outside`) in
`theme.palette.default.main`. The neutral `default` is drawn as every other color. In `lightTheme`
and `darkTheme` the group's, the neutral and the primary checked tracks hold 3:1 against every surface.

In the unchecked state, the track is `theme.control.track` (3:1 on every surface of `lightTheme` and `darkTheme`, its thumb 3:1 on it), or `theme.background[bg]` when `bg` is set, edged by a 1px ring of `theme.control.track` so it reads on that surface.

Default: none - the selection controls' group, or the theme's `defaults.neutralColor`.

---

### `bg`

`keyof Theme['background']` - background color of the track in the **unchecked** state.

Uses `theme.background` tokens (`default`, `paper`, `elevated`, `overlay`). When not set, the track falls back to `theme.text.disabled`.

The checked-state color is always controlled by the `color` prop.

---

### `variant`

Placement model for the thumb.

| Value       | Style notes                                                    |
| ----------- | -------------------------------------------------------------- |
| `"outside"` | Thumb overflows the track vertically; 4px root padding; 0.15s. |
| `"inside"`  | Thumb contained within the track; no root padding; 0.3s.       |

The `size` prop works for both variants. Use `marked` to add ✓/✕ indicators.

Default: `"outside"`.

---

### `textColor`

Text color of the label, from `theme.text`. Default: the `textColor` of its `FormControl` or `Form`, else the control's `color` - so a field's text color reaches the label while the switch's mark keeps its own color. Its own slot, `label`, in `theme.components.Switch`.

---

### `size`

Applies to both variants. Follows `keyof Theme['sizes']` - the same token vocabulary as `Button` and `TextInput`.

| Value  | `outside` track | `outside` thumb | `inside` track | `inside` thumb |
| ------ | --------------- | --------------- | -------------- | -------------- |
| `"sm"` | 34 × 14 px      | 20 px           | 36 × 20 px     | 16 px          |
| `"md"` | 44 × 18 px      | 24 px           | 46 × 26 px     | 22 px          |
| `"lg"` | 54 × 22 px      | 28 px           | 56 × 32 px     | 28 px          |

Default: `"md"`.

---

### `marked`

`boolean` - shows ✓/✕ state indicators.

- `variant="outside"` - a check mark SVG appears inside the thumb when checked; an ✕ SVG when unchecked. Custom `icon`/`checkedIcon` override the defaults.
- `variant="inside"` - check and ✕ SVG icons are rendered as DOM elements in the track; no thumb icons are injected.

Default: `false`.

---

### `edge`

Applies a negative margin (`-8px`) to counteract the root's horizontal padding on the given side. Use when the switch sits flush against the start or end edge of a layout.

| Value     | Effect               |
| --------- | -------------------- |
| `"start"` | `margin-left: -8px`  |
| `"end"`   | `margin-right: -8px` |
| `false`   | No edge adjustment   |

Default: `false`.

---

### `icon`

`ReactNode` - custom icon rendered inside the thumb for the **unchecked** state. No default icon is shown without this prop.

---

### `checkedIcon`

`ReactNode` - custom icon rendered inside the thumb for the **checked** state. No default icon is shown without this prop.

---

### `onChange`

`(event: ChangeEvent<HTMLInputElement>) => void` - called when the user toggles the switch.

---

### `id`

`string` - forwarded to the underlying `<input>` for external label association and form targeting.

---

### `required`

`boolean` - marks the field as required in a form.

---

### `children`

`ReactNode` - label text rendered next to the track, wrapped in a `<span>`.

---

### `className`

`string` - applied to the root `<label>` element for external styling overrides.

---

### `disableRipple`

`boolean` - accepted for API parity. The design system does not implement ripple, so this prop has no effect.

---

## Styled-system props

### Space - `theme.space` (margin only)

| Prop                              | Shorthand for  |
| --------------------------------- | -------------- |
| `m` `mt` `mr` `mb` `ml` `mx` `my` | margin + sides |

---

## Focus

When the hidden `<input>` receives keyboard focus, a `2px solid currentColor` outline appears on the track via the CSS `:has(input:focus-visible)` selector.

---

## Accessibility

The hidden input carries `role="switch"` for screen reader semantics. `aria-checked` is derived automatically from the native checkbox state.

---

## Examples

```tsx
// Uncontrolled
<Switch>Enable dark mode</Switch>

// Controlled
<Switch checked={isOn} onChange={(e) => setIsOn(e.target.checked)}>
  Notifications
</Switch>

// Colors and sizes
<Switch color="primary" size="sm" />
<Switch color="error" size="lg" />

// Variants
<Switch variant="outside" color="primary" />
<Switch variant="inside" color="primary" />

// Marked - SVG icons in thumb (outside) or CSS marks in track (inside)
<Switch variant="outside" marked color="primary" />
<Switch variant="inside" marked color="primary" />

// Disabled
<Switch disabled>Cannot change</Switch>
<Switch disabled checked onChange={() => {}}>Locked on</Switch>

// Custom thumb icons
<Switch
  icon={<span>🌙</span>}
  checkedIcon={<span>☀️</span>}
  color="primary"
/>

// Edge - flush with layout boundary
<Switch edge="start" color="primary">Flush start</Switch>

// Form usage
<Switch id="notifications" required>Accept notifications</Switch>
```

In a `Form` it takes the form's `size`, `color` and `disabled` state; in a `FormControl`, the field's
those too, and its `id`, `required` and helper text as the description - an own prop winning. With no
`color` the label is drawn in the theme's neutral color for Checkbox, Radio and Switch,
`theme.control.color`; with one, in the palette's `main`. A switch that is off draws its thumb in
`theme.control.thumb`.

## Overriding the CSS

`style` takes an entry of `StyleSheet.create`, or a list of entries with `false`, `null` and `undefined` for a condition that is off, and overrides the CSS of the root. A plain style object is a type error.

`slotProps` takes one object for each slot of `Switch` - `root`, `input`, `track`, `thumb`, `label` - the slots `theme.components.Switch` styles. A slot object holds `style` (an entry or a list, as above), `className` and `data-*` and `aria-*` attributes, and nothing else. A slot's `style` is merged after the slot's own styles and the theme's. For the root, `style` and `slotProps.root.style` are one channel: when both are given, `style` comes last and wins, and the class names are joined.

```tsx
import { StyleSheet } from '@gild-ui/react'

const overrides = StyleSheet.create({ tight: { padding: 0 } })

;<Switch style={overrides.tight} slotProps={{ label: { 'data-testid': 'switch-label' } }} />
```

### Where props go

`style`, `className` and the space props go to the root, the `<label>` around the control. `id`, `data-*` (`data-testid` too) and `aria-*` go to the hidden `role="switch"` input, the element with the role: assistive technology reads its name and state there, and a form or a test reaches it. `slotProps.root` puts an attribute on the label.
