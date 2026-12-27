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

| Token         | Checked track                  | Checked thumb                   |
| ------------- | ------------------------------ | ------------------------------- |
| `"default"`   | `theme.palette.default.dark`   | `theme.palette.default.light`   |
| `"primary"`   | `theme.palette.primary.dark`   | `theme.palette.primary.light`   |
| `"secondary"` | `theme.palette.secondary.dark` | `theme.palette.secondary.light` |
| `"success"`   | `theme.palette.success.dark`   | `theme.palette.success.light`   |
| `"error"`     | `theme.palette.error.dark`     | `theme.palette.error.light`     |
| `"info"`      | `theme.palette.info.dark`      | `theme.palette.info.light`      |
| `"warning"`   | `theme.palette.warning.dark`   | `theme.palette.warning.light`   |

A checked switch is drawn in its palette color: its track in `dark`, its thumb in `light`, and its marks
(the thumb's `outside`, the track's `inside`) in `contrastText`, which the palette holds at 4.5:1 on both.
In `lightTheme` and `darkTheme` the `light` thumb holds 3:1 on the `dark` track in every colour, and the
`dark` track 3:1 on every surface.
`hasFixedThumb` and `hasFixedTrack` keep the thumb or the track as they are off (with the track alone
kept, the thumb is `main`).

In the unchecked state, whatever the `color`, the track is `theme.control.track` (3:1 on every surface of `lightTheme` and `darkTheme`) and the thumb `theme.control.thumb` (3:1 on the track), each marked in the other; or the track is `theme.background[bg]` when `bg` is set, edged by a 1px ring of `theme.control.track` so it reads on that surface.

Default: `"default"`, or the theme's `components.Switch.defaultProps.color`.

---

### `hasFixedThumb`

`boolean` - keeps the thumb in `theme.control.thumb` when checked, so only the track changes colour.
In `lightTheme` and `darkTheme` that thumb holds 3:1 on the checked track in every colour: 8.75:1 and
more in `lightTheme`, and in `darkTheme` 3.84:1 (`default`), 3.28:1 (`primary`), 4.61:1 (`secondary`),
4.64:1 (`success`), 4.23:1 (`error`), 4.65:1 (`info`) and 4.65:1 (`warning`).

Default: `false`, or the theme's `components.Switch.defaultProps.hasFixedThumb`.

---

### `hasFixedTrack`

`boolean` - keeps the track in `theme.control.track` when checked (its mark in `theme.control.thumb`),
and the thumb takes the color's `main` (its mark `contrastText`, 4.5:1 on it), so the thumb alone shows
the colour. With `hasFixedThumb` too, the thumb stays `theme.control.thumb` and nothing but its place
shows the state: allowed, but a user who cannot tell left from right, or reads the screen in grey, loses
the colour cue.

| `hasFixedThumb` | `hasFixedTrack` | Checked track         | Checked thumb          |
| --------------- | --------------- | --------------------- | ---------------------- |
| `false`         | `false`         | `palette[color].dark` | `palette[color].light` |
| `true`          | `false`         | `palette[color].dark` | `theme.control.thumb`  |
| `false`         | `true`          | `theme.control.track` | `palette[color].main`  |
| `true`          | `true`          | `theme.control.track` | `theme.control.thumb`  |

With the track alone kept, the `main` thumb reads on `theme.control.track` (`#707070` in both themes)
at, in `lightTheme`, 1.53:1 (`default`), 3.25:1 (`primary`), 1.25:1 (`secondary`), 1.26:1 (`success`),
1.14:1 (`error`), 1.49:1 (`info`) and 1.22:1 (`warning`), and in `darkTheme` at 2.50:1, 3.75:1, 1.85:1,
2.09:1, 1.66:1, 2.15:1 and 2.55:1: under 3:1 but for `primary`, so the thumb's place and colour, not its
contrast with the track, show the state there. A theme that uses `hasFixedTrack` for every Switch may set
`control.track` and the `main` shades 3:1 apart.

Default: `false`, or the theme's `components.Switch.defaultProps.hasFixedTrack`.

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

The `size` prop works for both variants, and `shape` for both. Use `marked` to add ✓/✕ indicators.

Default: `"outside"`.

---

### `shape`

`'pill' | 'rounded'` - the corners, with either variant.

| Value       | Track and thumb                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `"pill"`    | A pill track and a circle thumb.                                                                |
| `"rounded"` | The theme's radius (`defaults.borderRadius`, else `md`, 8px), kept 2px under half of each side. |

A rounded track's corner is the theme's radius, at most half its height less 2px, so a small track still
reads as no pill; an inside thumb's corner is the track's less the gap (concentric, 1px at least), an
outside thumb's the theme's radius, at most half its side less 2px. At the base theme's `md`: inside
tracks 7, 8 and 8px with thumbs of 5, 6 and 6px; outside tracks 4, 6 and 7px with thumbs of 7, 8 and 8px. The keyboard's
focus ring follows the track's corner.

Default: `"pill"`, or the theme's `components.Switch.defaultProps.shape`.

---

### `textColor`

Text color of the label, from `theme.text`. Default: the `textColor` of its `FormControl` or `Form`, else the text around it - so a field's text color reaches the label while the switch's mark keeps its own color. Its own slot, `label`, in `theme.components.Switch`.

---

### `size`

Applies to both variants. Follows `keyof Theme['sizes']` - the same token vocabulary as `Button` and `TextInput`.

| Value  | `outside` track | `outside` thumb | `inside` track | `inside` thumb |
| ------ | --------------- | --------------- | -------------- | -------------- |
| `"sm"` | 30 × 12 px      | 18 px           | 32 × 18 px     | 14 px          |
| `"md"` | 40 × 16 px      | 22 px           | 40 × 22 px     | 18 px          |
| `"lg"` | 46 × 18 px      | 24 px           | 44 × 24 px     | 20 px          |

An inside thumb sits 2px from the track's edge and travels exactly its own width; the marks of an inside track are each centred in the half the thumb leaves, as big as a mark
in the thumb.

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

## Right to left

The switch mirrors with the direction of the page: off, the thumb is at the start of the track (the
right, right to left), on at the end. The thumb is placed from the start edge (`inset-inline-start`) and
moved with the engine's `dir()`, so it is drawn once whether the `rtl()` plugin is on or off; the marks of
an inside track and `edge` follow the direction too.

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
those too, and its `id`, `required` and helper text as the description - an own prop winning. The label
is drawn in the field's text color, else in the text around it. A switch that is off draws its thumb in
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
