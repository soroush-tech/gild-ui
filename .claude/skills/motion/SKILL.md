---
name: motion
description: How a Gild UI component animates or moves a value - keyframes and transition() of @umber-style/motion, a changing value in one CSS variable with useStyleValue, never a new style value per change. Use when writing or reviewing any component that animates, transitions, or draws a value that changes often (progress, a thumb, an indicator, a position, a size that follows layout, scroll or the pointer), in packages/react, packages/vue, packages/react-hybrid or packages/react-native.
paths: 'packages/{react,vue,react-hybrid,react-native,shared}/**'
metadata:
  internal: true
---

# Motion in Gild UI

## The rule

**A value that changes after the first render never reaches UmberStyle as a new style value.** On the
web the engine turns every distinct style value into a class and a CSS rule, and renders no style
attribute. So `style={{ transform: `translateX(${x}%)` }}`, or a style function that reads a prop that
moves, adds a rule for every value: a progress updated every tick, a thumb dragged, an indicator
following the layout. The rules never go away, the page slows down, and in development the engine's
page check runs after every burst. (soroush.tech's /design/system reached 745 `<style>` elements and 5-7
frames per second before this rule.)

The one thing the engine writes on an element is the variable of a live value. From UmberStyle 0.19 a
`useStyleValue` (or motion's `styleValue`) read by a **styled component** - in its style, a style
function, or a sheet entry given to its `style` - is set on that component's element through the CSSOM
after mount (`el.style.setProperty('--<prefix>-value-...', v)`): the live DOM shows
`style="--...: ..."`, the server HTML has no style attribute, and a write costs about 0.005 ms, where a
change of a rule on `:root` made the browser recheck the whole page (about 6 ms a write on a page of
12,000 elements). The engine keeps the old rule on `:root` in step, the slow write, for a reader it
cannot attach to an element: a `css()` class or `apply()` on a plain element, the `style` of a plain
element (a React or Vue `style` object), a global style or keyframes, a styled component of a component
whose ref does not reach the element that carries the class, and a value read across siblings or
relations (`& + x`, `~`, inside `:is()`, `:where()`, `:has()`). Read a moving value in the style of the
styled element that draws it, and it takes the fast path. That variable is the engine's: it is not a
license for a `style={{ ... }}` of our own.

A styled component of a component (`styled(BaseView)`) gets the same ref a tag gets, and its values are
written on the element that ref reaches. Every base component of `@gild-ui/react-hybrid` forwards its
ref to the element that carries the class, so its live values take the fast path on the web too; a new
base component must do the same, or its values fall back to the slow write.

Every animation and every moving value goes through **`@umber-style/motion`** and **`useStyleValue`**:

| What moves                                                                                     | How                                                                                                                                                 | Writes                            |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| A loop (indeterminate progress, a spinner, a pulse)                                            | `keyframes(...)` + `animation()` of `@umber-style/motion` in the static style                                                                       | one rule, no JavaScript per frame |
| A value from props, animated between values (a determinate progress, a position after a click) | the value in **one CSS variable** with the binding's `useStyleValue`, read by the static style; `transition()` of `@umber-style/motion` animates it | one variable write per change     |
| A value that follows something frame by frame (drag, a spring, scroll, the pointer)            | `useMotionValue` / `useSpringValue` / `useTransformValue` / `useAnimate` of `@umber-style/motion/react`, `/vue` or `/react-native`                  | one variable write per frame      |
| A state that changes rarely and has a few known values (open/closed, a variant, a size)        | an owner state in the style, as usual                                                                                                               | one rule per state, bounded       |

`@umber-style/motion`'s root (`transition`, `animation`, `keyframes` builders, easings) is framework-free:
React, Vue and the hybrid package import it as is. It is pinned at the engine's exact version, like
every `@umber-style/*` package.

## Per package

- **`@gild-ui/react`**: `useRenderedValue` (`src/style/hooks/useRenderedValue.ts`) for a value set
  during render, which keeps a server component a server component; `useLiveValue`
  (`src/style/hooks/useLiveValue.ts`) in a client component that sets the value in an effect (RangeInput,
  ScrollArea, Select, Tooltip). Both are the engine's `useStyleValue` underneath.
- **`@gild-ui/vue`**: `useStyleValue` of `@umber-style/vue` in `setup`, kept in step by a `watchEffect`
  (see `LinearProgress`, `RangeInput`).
- **`@gild-ui/react-hybrid`**: the seams of `src/base` - `useLivePercent`, `useLiveNumber` - a live value
  on the web and the plain value on a phone. A new kind of value gets a new seam there (a platform pair,
  `.types.ts`, a test, `base/index.ts`, a row in `react-hybrid.md`), never a platform branch in a
  component. `transition` comes through `src/engine/styleEngine.ts`, the only importer of the engine.
- **`@gild-ui/react-native`**: a style is an object there, so a new value adds no rule. Write the
  animation with `transition()` / `animation()` of `@umber-style/motion`, but keep a moving value **in
  the style** (a style function reading the prop, as LinearProgress's `transform: [{ scaleX }]` does):
  the binding's animated driver eases it with the style's transition. Animate the `transform` there too,
  never `left`, `width` or `height`, which the platform lays out again on every frame: a part as long as
  its container, scaled and shifted over the stretch it shows (Tabs' indicator, `tabsIndicatorMove` of
  `@gild-ui/shared/dom/tabs`). A phone never mirrors a transform: a move told from the left is kept as
  it is (`keep()`, which the `rtl()` plugin leaves alone), and one that must start where a `left` is laid
  out follows `isLeftMirrored()` (`src/platform/leftSide.ts`). Do **not** move it to `useStyleValue` yet: with
  `configure({ animated })` that is a Reanimated shared value, and setting it jumps - a style's
  `transition()` does not apply to a shared value in UmberStyle 0.19, and easing it would mean
  importing Reanimated (an optional peer) in the package. An SVG prop (`strokeDashoffset` of a `Circle`)
  is not a style and the binding has no animated props: leave it a plain prop. (Both are with the
  engine's maintainer, not in 0.19: a transition that follows a shared value inside the binding,
  then animated props. Revisit this paragraph when they ship.)
- **`@gild-ui/shared`**: a style function takes the live value (`linearProgressShift(live)` gives
  `translateX(calc(${live} - 100%))`), never the raw number, so every platform's style stays one class.

## In app code

An app (a docs demo, a story, the Next fixture, a consumer) never imports `@umber-style/motion`: it imports
the same names from its platform's `/motion` entry - `@gild-ui/react/motion`, `@gild-ui/vue/motion`,
`@gild-ui/react-native/motion`, `@gild-ui/react-hybrid/motion` - which re-exports the motion package's root
(the builders, the easings), its framework hooks (`/react`, `/vue`, `/react-native`, `/react-hybrid`) and the
package's own `keyframes`. `useStyleValue` is on
each root. `@gild-ui/react/motion` is server-capable (no `'use client'` of ours: the hooks come from the
motion package's client module, which has its own; `clientBoundary.test.ts` holds both), so a server
component calls `animation()`, `transition()` and `keyframes`, and a client component calls the hooks.
`@gild-ui/react-hybrid/motion` has one shape per hook on both platforms: a value has `get()` and `set()`, never
`.value`; `useInView(options?)` gives `{ isInView, props }`; the function of `useTransformValue` starts with
`'worklet'` (`umber-style/hybrid-transform` of `pnpm lint` holds it).

Animate `transform` and `opacity` only, on every platform: anything else (`left`, `width`, `height`,
`margin`, `background-position`) lays out or paints on every frame. `umber-style/no-layout-animation` of
`pnpm lint` holds it where it can read the property. A stretch from `left: L` to `right: R` (in parts of
the box) is `translate((L - R) / 2) scale(1 - L - R)` about the middle of a box as long as the whole: both
are linear in the edges, so a transition passes over the same stretches the edges did (commit `8b63b602`,
LinearProgress's bars; Tabs' indicator). A size that must push what follows it (a push Sidebar's rail
width, Collapse's height) is a layout animation no transform replaces: move a grid track instead,
UmberStyle's pattern for it ([soroush-tech/umber-style#293](https://github.com/soroush-tech/umber-style/issues/293)),
which `no-layout-animation` does not report. The element whose size moves is a grid whose track is the
size - a column `gridTemplateColumns: '<width> auto'` (Sidebar's root, `packages/shared/src/styles/Sidebar.ts`),
or one track from `0fr` to `1fr`, the size of its content (Collapse's root,
`packages/shared/src/styles/Collapse.ts`) - with a `transition()` of `grid-template-columns` or
`grid-template-rows`. The element in the track has no size of its own (a least size of `0`, or the
collapsed one); a padding or a border goes on an element inside it, which keeps its size. A track from
`0fr` cuts off at the grid, not at its item: horizontal, the grid is as wide as its content
(`width: max-content`), and its column is narrower than the grid while it moves. Never add a disable
comment or an `allow` for a layout animation; a limitation of the engine goes to UmberStyle.

A phone has no grid: there the size changes at once (the `native` part writes it, with no `transition()` of a
`width` or a `height`), and the platform animates the change of the frame. `useLayoutTransition({ duration,
easing, isOptional: true })` gives the props for it - of `@umber-style/motion/react-native/layout` in
`@gild-ui/react-native`, of `@umber-style/motion/react-hybrid/layout` in `@gild-ui/react-hybrid` (through
`src/engine/styleEngine.ts`): the subpaths that load no animation library, so a component imports no optional
peer. Spread them on each element whose frame changes, the one that gets the new size and the ones it
moves, with one call so they move over one time (Collapse's root; a push Sidebar's root, rail and panel, so
the rail never draws outside the root). The web half gives no props, so the web keeps its grid track; a
phone takes the transition from the app's motion driver, and with none gives no props. `isOptional: true`
always, in a component: an app with no driver is not warned. On a `View` or a `Flex` of ours, whose
`layout` is the page frame, pass `prop: 'layoutTransition'`: the hook returns its value under that name,
and the binding gives it to the platform view as `layout`, whatever the filters (the Sidebar). Test it with
`layoutTransition()` of the test drivers: the size jumps to its value, the props reach the element with a
driver, changed options reach it after mount, and with no driver there are no props and no warning - last
in the file, after the tests that configured a driver, which `resetForTests` forgets.

The reference change is commit `c5a2e0c1` (LinearProgress, CircularProgress in react, vue and
react-hybrid): read its components and tests before writing one.

## Never

```tsx
// ✗ a new class and rule for every value
;<Bar style={{ transform: `translateX(${value - 100}%)` }} />
const barStyles = ({ value }) => ({ transform: `translateX(${value - 100}%)` })
// ✗ a hand-written transition string; use transition() of @umber-style/motion
const arc = { transition: `stroke-dashoffset 0.3s ${easing}` }

// ✓ one variable, one class, animated by the browser
const [offset, setOffset] = useStyleValue('0%')
const barStyles = {
  transform: `translateX(calc(${offset} - 100%))`,
  ...transition({ property: 'transform', duration: 400, easing }),
}
```

A component that positions itself by writing `element.style` from layout code (Popover's anchored
placement) creates no rule and may stay as it is; it is not a pattern for new code.

## Test it

Every component with a moving value has a test that moves it about 20 times and asserts that the
number of the engine's rules and `<style>` elements stays flat and the element's class does not
change, plus that the drawn value is right and that a server render carries it. A test that counts or
compares an element's style attribute ignores `--*` custom properties: those are the engine's live
values; on the web it also asserts the value is the element's own variable (`[...el.style]` is that one
`--gild-value-...` name). Copy the pattern of
`packages/react/src/LinearProgress/LinearProgress.test.tsx` (and its `.browser.test.tsx` in Chromium)
and, for the hybrid package, `packages/react-hybrid/test/written.ts`.

## Review checklist

- [ ] No `style={{ ... }}` with a value that changes after mount, on any element of the component.
- [ ] No style function reads a prop that moves (a value, a position, a size from layout).
- [ ] Loops are keyframes + `animation()`; transitions are `transition()` - no hand-written
      `transition:` / `animation:` strings in new code.
- [ ] The moving value is one CSS variable from `useStyleValue` (through the package's seam).
- [ ] On the web it is read in the style of the styled element that draws it (written on that
      element), not by a `css()` class, a plain element's `style`, a global style or a sibling
      selector (the slow `:root` write).
- [ ] A flat-rule-count test, on the web run for the hybrid package.
