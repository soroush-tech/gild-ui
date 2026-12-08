# React hybrid package conventions

`@gild-ui/react-hybrid` is Gild UI written once for the web and React Native, a platform package of the
family ([`../packages.md`](../packages.md)): **the same component names, props, slots, owner states and
themes as [`@gild-ui/react`](../react)**, from one source, on UmberStyle's hybrid entry
(`umber-style/react-hybrid`). It follows [`../packages.md`](../packages.md) (layout, `publishConfig`, 100%
coverage, the lockstep version) and, for what a component is, [`../react/design-system.md`](../react/design-system.md).
`@gild-ui/react` and `@gild-ui/react-native` do not change for it.

## The layout

```
src/
  index.ts                the root
  engine/                 the engine bridge: the one door to the engine (platform pairs allowed)
  base/                   the base elements and the seams (platform pairs allowed)
  style/                  styled.ts, overrides.ts, systemProps.ts
  hooks/                  hooks of the package that are no component's (useDefaultProps)
  <Name>/                 one folder per entry: index.ts, <Name>.tsx, <Name>.styles.ts, README.md, tests
test/                     the test helpers of both runs (platform.ts / platform.native.ts, ...)
type-tests/sameApi.ts     the props of every component against @gild-ui/react's
type-checks/              strictStyles.d.ts: the engine's strict style types, for this package's sources only
```

## Platform files: pairs, in `src/base` and `src/engine` only

- **A platform file is a pair**: `X.ts(x)` for the web and `X.native.ts(x)` for a phone, side by side, in
  `src/base/` or `src/engine/` and nowhere else. Both are annotated with **one declared type**, in
  `src/base/types.ts` or `src/engine/types.ts` (`export const BaseView: Base<BaseViewProps> = ...`), and
  export the same names. `src/platformFiles.test.ts` fails on a `.native` file elsewhere, one with no twin,
  or twins that export different names; the two type checks (`tsc` and `tsc -p tsconfig.native.json`,
  which reads `.native` first) prove the types agree.
- **A module that only one platform needs is a pair too**, the other side doing nothing (`withLayout` is
  the identity on a phone; `warnIfUnconfigured` does nothing there). A run never loads the other platform's
  twin, and every file it loads must be covered, so a web-only helper is never a file of its own: it is a
  pair, or it lives inside its web twin.
- **The tools pick the file.** The native run of the tests and the native build resolve `.native` first;
  the native type check uses `moduleSuffixes`; Metro does the same for an app that reads the sources. The
  published package has no `.native` file: `dist/web` and `dist/native`, picked by the `react-native`
  condition, first in each entry of `publishConfig.exports`.
- **The one exception among components** is `NativeSelect` (#303), a platform pair as a component (a web
  `<select>`, a phone's `Select`), in its own folder.

### Imports by kind of file

| File                                  | May import                                                                                                                                                       |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/engine/styleEngine.ts`           | `umber-style/react-hybrid` (with `src/engine/bridge.ts`, which augments it): the only door to the engine                                                         |
| a web twin (`X.tsx` with a `.native`) | `umber-style/react` (its `styled('div')`, `createCache`, `getEngine`), `react-dom`, `@umber-style/is-prop-valid/react`                                           |
| a `.native` twin                      | `react-native`, `umber-style/react-native`, `umber-style/react-native/animated`, `@umber-style/is-prop-valid/react-native`                                       |
| any source                            | `../engine/styleEngine` for the engine's names, `@umber-style/rtl`, `@gild-ui/core/*`, `@gild-ui/shared/*`, the type-only `<Name>.types` of `packages/react/src` |
| a test                                | `umber-style/testing`, `../../test/*`                                                                                                                            |

The guards of `packages/contract` hold it: `hybrid-sources` (the table, and no `styled('<tag>')` outside the web
twins of `src/base`), `hybrid-builds` (`dist/web` imports nothing of a phone, `dist/native` nothing of the
web's binding or `react-dom`), `react-sources` (only `<Name>.types`, type-only, of `packages/react/src`, and the
runtime modules listed in `HYBRID_REACT_IMPORTS`, each checked to reach no DOM, no engine and no web styling)
and `engine-imports` (no README, doc or story names `umber-style`).

## The engine bridge (`src/engine`)

- `styleEngine.ts` re-exports the engine's names and types and re-types those that hand a style function the
  theme (`styled`, `StyleSheet`, `keyframes`, `Global`) with **`StyleTheme`**: the app's theme with its length
  scales (`space`, `radii`, `fontSizes`, `borderWidths`, `letterSpacings`) typed as numbers
  (`HybridTheme` of `@gild-ui/shared/hybrid/theme`). It configures nothing.
- `bridge.ts` gives the engine's `Register` and `Theme` the same bases as `@gild-ui/react`'s bridge, so one
  registration in `@gild-ui/core/theme` types both packages.
- `configure` (pair): the web's options (`serverTheme`, `cache`, `plugins`) and `animated`. The web gives the
  engine Gild UI's prefixed cache; a phone gives its binding the theme in points and `lengthKeys`, and ignores
  `cache`.
- `ThemeProvider` is one file (`src/ThemeProvider/ThemeProvider.tsx`) over the pairs `platformTheme` (a phone
  reads letter spacings in points) and `servedTheme` (the web's hydration rule; nothing on a phone).

## The base elements and seams (`src/base`)

A component never styles a tag: it styles a **base element**, which is what a tag is on each platform.

| Base                                                                                                          | Web                                                                                                                                                                                 | Phone                                                                                                                                                                                                                                                                       | Props (`src/base/types.ts`, `<seam>.types.ts`)                                                                                                       |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BaseView`                                                                                                    | a `div`, with `onLayout`                                                                                                                                                            | the platform's `View`                                                                                                                                                                                                                                                       | `BaseViewProps` (`as`, `onLayout`)                                                                                                                   |
| `BaseInline`                                                                                                  | a `span` (a box that may sit in a line of text, a paragraph or a button)                                                                                                            | `BaseView` itself                                                                                                                                                                                                                                                           | `BaseViewProps`                                                                                                                                      |
| `BaseText`                                                                                                    | a `span`, with `lines` and `onLayout`; an anchor's `href`, `target` and `rel` with `as="a"`                                                                                         | the platform's `Text`, in `text.initial` unless inside another; `href` opens on a press                                                                                                                                                                                     | `BaseTextProps` (`lines`, `BaseLinkProps`)                                                                                                           |
| `BasePressable`                                                                                               | the element `as` names, else an `a` with `href`, else a `button`; any other element a button to the keyboard (`role`, a tab stop, Enter and Space, `aria-disabled`)                 | the platform's `Pressable` itself: `role` `button` (`link` with `href`), `aria-pressed` as `aria-checked`, `href` opened by `Linking` after `onClick` unless it called `preventDefault()`                                                                                   | `BasePressableProps` (`focusable`, `onPressIn`/`onPressOut` with a `PressEvent`, `BaseLinkProps`)                                                    |
| `BaseImage`                                                                                                   | an `img`, with `fit`                                                                                                                                                                | the platform's `Image`                                                                                                                                                                                                                                                      | `BaseImageProps` (`fit`)                                                                                                                             |
| `BaseTextInput`                                                                                               | an `input` (`as="textarea"`, or the element `host` names); grows with `autoResize`, `minRows`, `maxRows`; `onWheelStep`                                                             | the platform's `TextInput`: keyboard from `type`, `editable`, `onChange` with `event.target.value`, `onKeyDown` with `{ key }` (the return key of a field of one line once, from its submit), `onSubmitEditing`, `onAdjust` for the screen reader's increment and decrement | `BaseTextInputProps` (`host`, `autoResize`, `minRows`, `maxRows`, `inputSize`, `onSubmitEditing`, `onAdjust`, `onWheelStep`, `placeholderTextColor`) |
| `BaseScrollView`                                                                                              | a `div` that scrolls along `axes` (`y`, `x`, `both`; `horizontal` is `x`), with `onLayout`                                                                                          | the platform's `ScrollView` (`both`: one inside the other); `keyboardShouldPersistTaps="handled"` lets a press reach its content while the keyboard is up                                                                                                                   | `BaseScrollViewProps` (`axes`, `hidesScrollbar`, `onScroll` with a `ScrollEvent`, `onContentSizeChange`, `keyboardShouldPersistTaps`)                |
| `BaseSvg`, `BasePath`, `BaseCircle`, `BaseRect`, `BaseLine`, `BasePolyline` (`./Svg`, imported from its file) | an `svg` and its shapes                                                                                                                                                             | the drawing library's (`react-native-svg`, an optional peer)                                                                                                                                                                                                                | `BaseSvgProps` (`currentColor`), `BaseShapeProps` (`Svg.types.ts`)                                                                                   |
| `PortalHost` (`name`), `BasePortal` (`host`)                                                                  | the body of the document (or `container`), in the theme of where it is rendered                                                                                                     | the nearest `PortalHost`, in place with none                                                                                                                                                                                                                                | `PortalHostProps`, `BasePortalProps`                                                                                                                 |
| `FormHost`, `FormSubmitContext`                                                                               | a `form`; the browser submits it                                                                                                                                                    | a view; a control submits it through `FormSubmitContext`                                                                                                                                                                                                                    | `FormHostProps` (`onSubmit`, `noValidate`)                                                                                                           |
| `HiddenInput`                                                                                                 | an `input type="hidden"`                                                                                                                                                            | nothing                                                                                                                                                                                                                                                                     | `HiddenInputProps` (`name`, `value`)                                                                                                                 |
| `BaseHeading`                                                                                                 | the `h1`..`h6` of its `aria-level` (default `2`), which may hold a button                                                                                                           | a view with `role="heading"` (a phone's heading tag is a text, which cannot hold a button)                                                                                                                                                                                  | `BaseHeadingProps` (`aria-level`: `HeadingLevel`)                                                                                                    |
| `BaseSummary` (`./disclosure`)                                                                                | a view, the `summary` of a `details`                                                                                                                                                | the platform's pressable, which reports its press                                                                                                                                                                                                                           | `BaseViewProps`                                                                                                                                      |
| `ControlRoot`                                                                                                 | a `label` around a hidden native `input` (`checkbox`, `radio`, a switch) that holds the state; `themeName` gives the input and the hidden text the theme's slots `input` and `text` | the platform's pressable with the role and `aria-checked`; a press changes it, with `event.target` as an input's                                                                                                                                                            | `ControlRootProps` (`ControlRoot.types.ts`)                                                                                                          |
| `SliderInput`                                                                                                 | a range `input` for one thumb, which the keyboard and the screen reader use                                                                                                         | an adjustable view the screen reader steps                                                                                                                                                                                                                                  | `SliderInputProps` (`SliderInput.types.ts`)                                                                                                          |

On the web a base renders its element unstyled (but `BaseImage` and `FormHost`, styled elements of the
engine, which compose with the styles given them): a class of the engine given to a styled element is
written again, in the layer of overrides. Its own looks (a text's `lines`, a scroll view's overflow) are
`styles` of the web's `platformOptions`, which `styled` writes first, in the component's one rule in the
layer of components. So **a base is always rendered through `styled`**, never as it is in a component.

The seams (each a pair, or a module both platforms share, in `src/base`):

| Seam                                                                                                                                                       | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ColorScope`, `useColorScope`                                                                                                                              | a colour the texts and icons inside take: `color` inherited on the web; a context on a phone, read by a text or a drawing with no colour of its own                                                                                                                                                                                                                                                                                                                                                                                                        |
| `MotionTarget`                                                                                                                                             | what a transition moves: its one child itself on the web, with the move as a style entry; a view around it on a phone (hidden from the screen reader while out)                                                                                                                                                                                                                                                                                                                                                                                            |
| `useWindowSize`                                                                                                                                            | the window's size, followed as it changes (pixels on the web, points on a phone; `0` on a server)                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `useFocusTrap`                                                                                                                                             | focus kept inside an element: the keyboard's on the web (Tab cycles, restored after), the screen reader's on a phone                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `scrollTo`                                                                                                                                                 | scrolls a scroll view to `x`/`y` (from the start edge), animated or not                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `useScrollbarDrag`                                                                                                                                         | the drag of a drawn scrollbar's thumb and the press of its track on the web; nothing on a phone, where the finger scrolls the content                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `useGridTracks`                                                                                                                                            | a grid's items: as they are on the web (CSS grid); rows of flex cells on a phone, from the columns, the spans and the gaps at the window's breakpoint                                                                                                                                                                                                                                                                                                                                                                                                      |
| `elevationStyle`                                                                                                                                           | a surface's shadow: `theme.shadows[n]` on the web, the platform's shadow (iOS's props and Android's `elevation`) on a phone                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `useRovingFocus`, `focusFirstIn`, `useKeyActions` (`./focus`)                                                                                              | the keys of a group move the focus among its items; the focus to the first element a keyboard reaches; keys an element acts on (an action that returns `false` leaves its key to the browser): on the web; nothing on a phone, whose screen reader moves by its own gestures                                                                                                                                                                                                                                                                               |
| `TextScope`, `useTextScopeStyle`                                                                                                                           | the colour and the type (size, line height, family, weight, spacing) the texts inside take: inherited by CSS on the web; a context the outermost text of a phone reads, under its own style                                                                                                                                                                                                                                                                                                                                                                |
| `withTarget`                                                                                                                                               | an event with `target` (and `currentTarget`) of its own, as a form library reads an input's change                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `select`                                                                                                                                                   | the value of this platform, from one for each (`{ web, native }`): a prop or an element one platform alone takes                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `adjustableProps`                                                                                                                                          | makes an element a value a phone's screen reader steps up and down (`role="adjustable"`, `aria-value*`, the actions); nothing on the web, whose keys step its own controls                                                                                                                                                                                                                                                                                                                                                                                 |
| `pointerPreview`                                                                                                                                           | the step under the pointer along a row of steps: the mouse on the web, a finger held on a phone                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `useDrag`                                                                                                                                                  | a press and a drag on an element, wherever the pointer goes: captured on the web, the finger's responder on a phone                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `useLivePercent`                                                                                                                                           | a percent for a style that follows a gesture: a live value of the engine on the web (no rule per value), the percentage on a phone                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `focusSliderInput` (`./sliderFocus`)                                                                                                                       | the keyboard's focus to a `SliderInput`, with no scroll, on the web; nothing on a phone                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `keepFocusProps`                                                                                                                                           | a pressable that leaves the focus where it is (a field's step button): the mouse press held from moving it on the web; none on a phone                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `useAnchoredLayout`, `AnchorLayer` (`./anchoredLayout`)                                                                                                    | places a surface against an anchor or a point: from the boxes of the page on the web; measured in the window on a phone, laid in a view over the layer                                                                                                                                                                                                                                                                                                                                                                                                     |
| `useDismiss`, `useOutsidePress` (`./dismiss`)                                                                                                              | closes the overlay opened last: Escape on the web, the back button on a phone; a press outside on the web                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `useModalScope`, `ModalLayer`                                                                                                                              | a modal's scroll lock, hidden siblings and Escape on the web, drawn in a portal; the platform's own modal on a phone, with a `PortalHost` inside                                                                                                                                                                                                                                                                                                                                                                                                           |
| `usePopoverPanel`, `panelToggleProps`, `PanelLayer` (`./popoverPanel`, `./PanelLayer`)                                                                     | a panel a button shows: the HTML popover on the web (top layer, no script); a state found by the panel's id on a phone, over the screens at its edge, sliding (`Slide`)                                                                                                                                                                                                                                                                                                                                                                                    |
| `useTriggerEvents`, `isTriggerTarget`                                                                                                                      | the handlers of the platform for what a component means by what is done to its trigger (hover, focus, a press, a hold)                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `describeChild`, `nativeRole`                                                                                                                              | describes a child by a text (`aria-describedby` on the web, the hint on a phone); a role of the web as the nearest a phone has                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `useDisclosure`, `BaseSummary` (`./disclosure`)                                                                                                            | content that folds under a summary: a `details` on the web, which folds with scripts off; a pressable summary over a `Collapse` on a phone                                                                                                                                                                                                                                                                                                                                                                                                                 |
| named `PortalHost`                                                                                                                                         | a place, where it stands, for the portals that name it (`host`): a box of `display: contents` on the web, the content in place on a phone                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `useMenuSurfaceKeys`, `useMenuFocusLeave`, `useMenuTriggerKeys`, `useMenuListKeys`, `useMenuRow`, `useContextPress`, `focusNode`, `focusedNode` (`./menu`) | a menu worked by the keyboard and the pointer on the web: Escape and the arrows of its surface, the focus leaving its box (but the focus its own close gives back), Down and Up on its trigger, the arrows, Home, End and type-ahead of its list, a row's focus and the keys of its submenu, a right click or the context-menu key; on a phone a long press opens a context menu and the rest is none, a finger pressing the row it wants. `focusNode` moves the keyboard's focus to a node (or `null`), `focusedNode` tells which has it: the web's alone |
| `MenuLayer`                                                                                                                                                | where a menu's list is drawn: in place, in the menu's own box, on the web; over the screens on a phone, on its layer, over a see-through backdrop whose press closes it, as the back button does                                                                                                                                                                                                                                                                                                                                                           |
| `measureInWindow`, `usePageScroll` (`./measure`)                                                                                                           | an element measured in the window (its box, the size of its content, its direction): at once on the web, when the platform answers on a phone; a scroll of the page under a floating element, on the web alone                                                                                                                                                                                                                                                                                                                                             |
| `useFieldFrame` (`./keepFocus`)                                                                                                                            | the frame around a field (its chips and controls): a press of the mouse in it but on the field leaves the focus in the field, on the web; nothing on a phone, whose finger presses the field or the control itself                                                                                                                                                                                                                                                                                                                                         |
| `scrollIntoView` (`./scrollTo`)                                                                                                                            | brings an element inside a scroll view into view, the nearest way, as the keys walk to it (a highlighted option), on the web; nothing on a phone                                                                                                                                                                                                                                                                                                                                                                                                           |

The style helpers (`src/style`): `onState(name, style)` (a style while `hovered`, `pressed`, `focused` or
`disabled`), `namesStates(...)` (names the states a function style reads, which a phone needs),
`focusRing(color, offset)` (the keyboard's ring), `motionStyle` (`style/motion.ts`, a transition's style),
and `onWeb(parsers)` (style props only the web draws, put in the `web` part). The hooks of transitions are
`useTransition` and `useTransitionTarget` (`src/hooks`).

- **What a phone reads differently is mapped once, in `src/base/platform.native.ts`** (`mapProps`, which the
  engine runs before anything else): `as` with a tag becomes the host of the tag (a heading a text with
  `role="heading"`, `button` a pressable, `img` an image, `input` and `textarea` a text input, any other tag a
  view; the table is `@gild-ui/shared/hybrid/hosts`), `data-testid` is `testID`, `onClick` is `onPress` (and
  makes a view with no `as` pressable), text and numbers among a view's children are wrapped in a text, a text
  field's props are the native ones (`@gild-ui/shared/hybrid/textInput`, `onChange` with `event.target.value`),
  an image's `src`, `alt` and `fit` are `source`, `accessible` and `resizeMode`, `lines` is `numberOfLines`,
  and a key that is `undefined` is left out. A component of its own says none of this.
- **A pressable state needs the platform's `Pressable` itself**: a root that styles `pressed` styles
  `BasePressable`, never a component around it, or the state is lost.
- **A new seam** (a motion target, the window's size, a focus trap, a measure, a press outside, ...) is
  added by the first task that needs it, named as in the design notes and shared by every component that
  needs it: a pair in `src/base`, its declared type in `src/base/types.ts` (or `<seam>.types.ts` beside the
  pair), its own tests, run on both platforms, and a line in `src/base/index.ts`. Never a branch in a
  component.

## Styles

- **The style types are the engine's** (`SharedStyleObject`): what both platforms draw at the top level, and
  what one alone draws in its `web` or `native` part. The package type-checks with the engine's strict style
  types (`type-checks/strictStyles.d.ts`), so a misspelt key or a value one platform lacks is an error;
  `src/style/styleTypes.test.tsx` holds the rule.
- **The engine cannot yet tell everything apart**: a length with a unit (`'10px'`) compiles at the top level,
  and so does a shorthand a phone draws differently. Review holds it: every shorthand becomes longhands,
  every unit string goes in `web`, a `native` value is a number.
- **A state is `at(state('pressed' | 'hovered' | 'focused'), {...})`**, never `'&:hover'`.
- **Arithmetic on a token** is the engine's `multiply`, `add`, `subtract`, `divide` and `negate` (a `calc()`
  on the web, a number on a phone), never `*`, `+` or a string built from tokens (`` `${space} ${space}` ``).
- **Colour** with the engine's `alpha` (from `../engine/styleEngine`): `rgba()` on a phone.
- **Style props** (`p`, `bg`, `width`, ...) keep the web's types; their parsers are given to `styled` through
  `systemParsers` (`src/style/systemProps.ts`). A value a phone does not draw (`display="grid"`, `vw`) is
  dropped there with a development warning, and the README says so.

## `styled` (`src/style/styled.ts`)

`styled(target, options)(...styles)`: the target is a base element, a component of this package or any
component. Options: `name` and `slot` (the looks of `theme.components[name]`, after the component's styles),
`systemProps` (read last of all, so an instance's style props win), `shouldForwardProp` (a component's
filter of `@gild-ui/shared/styles/<Name>`; the platform's test of an attribute is its second argument),
`overridesResolver`, `ownProps` (the component's own names a style-prop parser must not read, like a
component's `size`), and `label`. Styling a component this `styled` made styles its base again: one element
on both platforms, its filters all applied. A root a component exports as it is takes the type
`StyledRoot<Props>` (its props, with `as` and `ref`), never the engine's component type, whose state props
are no part of the API.

## Adding a component (`<Name>`)

1. **Props.** `src/<Name>/index.ts` is `export * from './<Name>'` and
   `export type * from '../../../react/src/<Name>/<Name>.types'`: the web's declaration, type-only. Never
   declare a web prop again. Own props, unions, owner state, slots and filters come from
   `@gild-ui/shared/props/<Name>` and `@gild-ui/shared/styles/<Name>`. A web component with no `.types.ts`
   gets its props declared in `src/<Name>/<Name>.types.ts` of this package, from the shared own props, and a
   row in `type-tests/sameApi.ts` holds them equal.
2. **Logic.** Neutral logic from `@gild-ui/shared/logic/<Name>`; a DOM-free hook or context of
   `packages/react/src` only when it is in `HYBRID_REACT_IMPORTS` of `packages/contract/src/layers.ts` (add the
   line, with its reason); otherwise in `src/hooks/` or the component's folder. Anything that touches the
   document, the window or a native module is a seam in `src/base` (above).
3. **Implementation: `src/<Name>/<Name>.tsx`, one file**, `'use client'` on its first line, built from
   `../base`, other components of this package, `styled` of `../style/styled` and the engine's names of
   `../engine/styleEngine`. No tag string, no `react-native`, no `react-dom`, no `document` or `window`,
   and **no branch on the platform**: every difference is style data (`web` / `native`) or a seam. Defaults
   resolve as on the web: the prop, the group's context, `useDefaultProps('<Name>')`, `themeDefault`, then
   the literal.
4. **Styles: `src/<Name>/<Name>.styles.ts`**, each typed `SharedStyleFunction<StyleTheme, Props>` or
   `SharedStyleObject` (from `../engine/styleEngine`). A shared `@gild-ui/shared/styles/<Name>` function is
   reused only if it type-checks as one; otherwise write the hybrid one here.
5. **The root**: `styled(Base<X> | a component of this package, { name: '<Name>', slot, label,
   shouldForwardProp: <name>ShouldForwardProp, systemProps: systemParsers(<name>SystemProps), ownProps })`.
   Export it as `StyledRoot<<Name>Props>`, or as a function component with the declared props. `style`,
   `className` and `slotProps.<slot>` are merged with `mergeOverrides` of `../style/overrides`, `slotProps.root`
   first.
6. **Tests: `src/<Name>/<Name>.test.tsx`, one file, run on both platforms** (`vitest run` and
   `vitest run --mode native`), each run at 100% on the files it loads. A test reads and acts only through
   `platform` of `../../test/platform` (`hostName`, `hostProps`, `painted`, `textOf`, `press`, `type`,
   `layout`, `renderToString`), renders with `renderThemed` of `../../test/render` and reads a hook with
   `probe` of `../../test/probe`. Expectations differ only through `platform.select({ web, native })`, which
   is also how a test says what a platform alone does. A seam has its own tests in `src/base`.
7. **README: `src/<Name>/README.md`**: the title, one line and "Client component."; the import
   (`import { <Name> } from '@gild-ui/react-hybrid/<Name>'`) and an example; a link to the web's README for
   the props; and a section **On a phone** with every prop or style prop a phone ignores or reads
   differently (start from the "React Native" section of `packages/react-native/src/<Name>/README.md` where
   the behaviour is the same). A change of today's behaviour on either platform is written there and in
   `release-notes/0.2.0.md`. No `umber-style` anywhere in it.
8. **Story: `src/<Name>/<Name>.stories.tsx`**, from `@gild-ui/shared/stories/<Name>` (its docs, controls
   and argTypes), typed with `@storybook/react-vite` as `src/View/View.stories.tsx` is; type-checked and
   linted, excluded from coverage. The Storybook that runs them comes with #327.
9. **Register**: the entry in `exports` and in `publishConfig.exports` (the shape of the other entries:
   `react-native` first, then `import` and `require`), the names in
   `packages/contract/exports/react-hybrid.json`, an entry of `left` or `added` in `src/exports.test.ts` if it
   differs from the web's, the rows in `type-tests/sameApi.ts` (`Components` for each `<X>Props` of the
   entry, `Exported` for each component), and a line in `release-notes/0.2.0.md`.
10. **Gates**: `pnpm lint`, `pnpm format:check`, `pnpm --filter @gild-ui/react-hybrid typecheck` (both
    checks), `test:coverage` (both runs at 100%), `test:types`, `pnpm --filter @gild-ui/contract test`, and
    `pnpm build`.

## Tests

- **One set of test files, two runs.** `vitest run` is the web (jsdom, the web binding); `vitest run --mode
  native` is a phone: `react-native` is the stand-in of `@gild-ui/react-native`'s tests (host components that
  record their props), the hybrid entry is the binding for phones, its animated entry is `test/animated.ts`,
  and `.native` files win. Each writes its coverage to its own folder (`coverage/web`, `coverage/native`) at
  100%, leaving out the other platform's twins; `scripts/merge-lcov.mjs` writes both into
  `coverage/lcov.info`, which CI uploads.
- **Every test starts configured**: `vitest.setup.ts` and `vitest.setup.native.ts` reset the engine
  (`resetForTests` of `umber-style/testing`) and call `configure({ serverTheme: darkTheme })` before each
  test. A test that needs no engine resets it again; a test of a server render without a document says
  `// @vitest-environment node`.
- **The type tests**: `pnpm test:types` builds the family and checks `type-tests/sameApi.ts` against the
  built declarations of both packages.

## Known limits

- **The style types need the types of `react-native`**, on the web too: the engine's shared style types
  read its view, text and image styles. Without them a style one platform alone draws is no longer an error,
  so `react-native` is a peer that is not optional.

- **The types lie in two known places**, as in `@gild-ui/react-native`: `useTheme()` is typed as the web's
  theme (`'16px'`) and gives numbers on a phone; an `onClick` handler is typed with a mouse event and gets the
  press event of a phone, and a `ref` is typed as the web's element.
- **Server rendering on the web** has client components and a server-safe `configure`, but no style
  extraction, `CacheProvider` or nonce yet.
