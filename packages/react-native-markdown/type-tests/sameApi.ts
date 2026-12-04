// `Preview` and `CodeBlock` of `@gild-ui/react-native-markdown` have the props of `@gild-ui/react-markdown`.
// A line here fails to compile when a prop is missing from the other package or its value type differs.
//
// What differs is listed, once, below; nothing else may:
//   - `style` and `slotProps` are typed by each engine's sheet entries (`@gild-ui/react-native`'s `style` is an
//     entry of its own `StyleSheet`), so what is checked for them is the rest of their shape;
//   - the browser-only props of `CodeBlock` are not missing: it takes the props of `View`, which accepts
//     every attribute of an element and uses those a phone has (`className`, `data-*` and the DOM handlers are
//     accepted and not used), so its props are equal;
//   - `slotProps` of `Preview` has a key for each markdown element, as the web's has, but for `mermaid`
//     (diagrams are not in this release). The value of a key is the props of the primitive that draws the
//     element: where that is `Typography`, `View` or `CodeBlock` it is equal to the web's but for its `style`
//     (`TYPOGRAPHY_KEYS`, `VIEW_KEYS`, `pre`); where the web draws it with a component `@gild-ui/react-native`
//     has not shipped (a link, an image, the parts of a table, the checkbox of a task), the value is a type of
//     this package and only the keys are held equal.
import type {
  PreviewProps as WebPreview,
  PreviewSlotProps as WebPreviewSlots,
} from '@gild-ui/react-markdown/Preview'
import type {
  CodeBlockProps as WebCodeBlock,
  ThemeSyntax as WebThemeSyntax,
} from '@gild-ui/react-markdown/CodeBlock'
import type { CodeBlockSlot as WebCodeBlockSlot } from '@gild-ui/react-markdown'
import type {
  CodeBlockProps as NativeCodeBlock,
  CodeBlockSlot as NativeCodeBlockSlot,
  ThemeSyntax as NativeThemeSyntax,
} from '@gild-ui/react-native-markdown/CodeBlock'
import type {
  PreviewProps as NativePreview,
  PreviewSlotProps as NativePreviewSlots,
} from '@gild-ui/react-native-markdown/Preview'

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

/** The members each engine types by its own sheet entries. */
type EngineTyped = 'style' | 'slotProps'

type Kept<Props> = Omit<Props, EngineTyped>

type SameProps<Web, Native> = Equal<Kept<Web>, Kept<Native>>

type SlotKeys<Props extends { slotProps?: object }> = keyof NonNullable<Props['slotProps']>
type SlotAttributes<Props extends { slotProps?: Record<string, object | undefined> }> = {
  [S in keyof NonNullable<Props['slotProps']>]: Omit<
    NonNullable<NonNullable<Props['slotProps']>[S]>,
    'style'
  >
}
/** The attributes of the `root` slot other than its style. */
type RootAttributes<Props extends { slotProps?: { root?: object } }> = Omit<
  NonNullable<NonNullable<Props['slotProps']>['root']>,
  'style'
>
type OptionalStyle<Props extends { style?: unknown }> = undefined extends Props['style']
  ? true
  : false

/** The value of an element's key in `slotProps`, with its style left out. */
type Element<Slots, Key extends keyof Slots> = Kept<NonNullable<Slots[Key]>>
type SameElement<Key extends Extract<keyof WebPreviewSlots, keyof NativePreviewSlots>> = Equal<
  Element<WebPreviewSlots, Key>,
  Element<NativePreviewSlots, Key>
>

// --- Preview ------------------------------------------------------------------

export const previewProps: [
  SameProps<WebPreview, NativePreview>,
  Equal<keyof WebPreview, keyof NativePreview>,
  Equal<NativePreview['children'], string>,
  OptionalStyle<NativePreview>,
] = [true, true, true, true]

// The elements an app can give props to: the web's, but `mermaid`.
type TYPOGRAPHY_KEYS =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'p'
  | 'strong'
  | 'em'
  | 'li'
  | 'code'
type VIEW_KEYS = 'ul' | 'ol' | 'hr'
export const previewElements: [
  Equal<Exclude<keyof WebPreviewSlots, 'mermaid'>, keyof NativePreviewSlots>,
  Equal<RootAttributes<WebPreview>, RootAttributes<NativePreview>>,
  SameElement<TYPOGRAPHY_KEYS>,
  SameElement<VIEW_KEYS>,
  SameElement<'pre'>,
] = [true, true, true, true, true]

// --- CodeBlock ----------------------------------------------------------------

export const codeBlockProps: [
  SameProps<WebCodeBlock, NativeCodeBlock>,
  Equal<keyof WebCodeBlock, keyof NativeCodeBlock>,
  Equal<SlotKeys<WebCodeBlock>, SlotKeys<NativeCodeBlock>>,
  Equal<SlotAttributes<WebCodeBlock>, SlotAttributes<NativeCodeBlock>>,
  OptionalStyle<NativeCodeBlock>,
] = [true, true, true, true, true]

// --- The theme ----------------------------------------------------------------

// The slots `theme.components.CodeBlock` styles, and the tokens of `theme.syntax`, are the same declarations.
export const sameThemeTypes: [
  Equal<WebCodeBlockSlot, NativeCodeBlockSlot>,
  Equal<WebThemeSyntax, NativeThemeSyntax>,
] = [true, true]
