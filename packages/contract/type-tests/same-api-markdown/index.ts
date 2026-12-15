// `Preview` and `CodeBlock` of `@gild-ui/vue-markdown` have the props of `@gild-ui/react-markdown`. A line
// here fails to compile when a prop is missing from the other package or its value type differs.
//
// What React has and Vue has another form of is listed, once, below; nothing else may differ:
//   - `children` is the default slot (the markdown source of `Preview`, a `string`; the code of `CodeBlock`);
//   - `className` is `class`, and the listeners (`onClick`, ...) are Vue's own, typed from its attributes;
//   - `style` and `slotProps` are typed by each engine's sheet entries, so what is checked for them is the
//     rest of their shape: the same slots, each with the same attributes but its `style`;
//   - `slotProps` of `Preview` has a key for each markdown element, as the web's has, but for `mermaid`
//     (diagrams are not in this release); the value of a key is the props of the primitive that draws it,
//     which `@gild-ui/vue` types as it does `@gild-ui/react`, so the keys are what is checked;
//   - `as`, `components`, `inputComponent` and `inputProps` name an element or its attributes;
//   - the attributes of the element (`HTMLAttributes`) are each framework's own, in its own form (`tabIndex`
//     and `tabindex`): what a component takes from them is not compared, and its own props are.
import type { HTMLAttributes as WebAttributes } from 'react'
import type { HTMLAttributes as VueAttributes } from 'vue'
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
  CodeBlockProps as VueCodeBlock,
  CodeBlockSlot as VueCodeBlockSlot,
  CodeBlockSlots,
  ThemeSyntax as VueThemeSyntax,
} from '@gild-ui/vue-markdown/CodeBlock'
import type {
  PreviewProps as VuePreview,
  PreviewSlotProps as VuePreviewSlots,
  PreviewSlots,
} from '@gild-ui/vue-markdown/Preview'
import type {
  ElementTyped,
  EngineTyped,
  Equal,
  Inherited,
  Listener,
  OptionalStyle,
  ReactOnly,
  RootAttributes,
  SlotAttributes,
  SlotKeys,
} from '../shared/sameApi'

type Kept<Web, Attributes> = Omit<
  Web,
  ReactOnly | EngineTyped | ElementTyped | Inherited<Web, Attributes>
>

/**
 * Every prop of `Web` that has a Vue form of the same name has it with the same value type, but what it
 * takes from React's `Attributes` of its element.
 */
type SameProps<Web, Vue, Attributes = object> = Equal<
  Kept<Web, Attributes>,
  Pick<Vue, keyof Kept<Web, Attributes> & keyof Vue>
>

/** The Vue props have nothing that React lacks but the listeners, `class` and Vue's `Attributes` of the element. */
type OnlyAdds<Web, Vue, Attributes = object> = [
  Exclude<keyof Vue, keyof Web | Listener | 'class' | keyof Attributes>,
] extends [never]
  ? true
  : false

// --- Preview ------------------------------------------------------------------

// The props are `children`, `className`, `slotProps` and `style`; the markdown source is the default slot,
// and `className` is `class`.
export const previewProps: [
  SameProps<WebPreview, VuePreview>,
  OnlyAdds<WebPreview, VuePreview>,
  Equal<keyof WebPreview, 'children' | 'className' | 'slotProps' | 'style'>,
  Equal<keyof PreviewSlots, 'default'>,
  OptionalStyle<VuePreview>,
] = [true, true, true, true, true]

// The elements an app can give props to: the web's, but `mermaid`; and the `root` slot is the same.
export const previewElements: [
  Equal<Exclude<keyof WebPreviewSlots, 'mermaid'>, keyof VuePreviewSlots>,
  Equal<RootAttributes<WebPreview>, RootAttributes<VuePreview>>,
] = [true, true]

// --- CodeBlock ----------------------------------------------------------------

export const codeBlockProps: [
  SameProps<WebCodeBlock, VueCodeBlock, WebAttributes<HTMLElement>>,
  OnlyAdds<WebCodeBlock, VueCodeBlock, VueAttributes>,
  Equal<keyof CodeBlockSlots, 'default'>,
  Equal<SlotKeys<WebCodeBlock>, SlotKeys<VueCodeBlock>>,
  Equal<SlotAttributes<WebCodeBlock>, SlotAttributes<VueCodeBlock>>,
  OptionalStyle<VueCodeBlock>,
] = [true, true, true, true, true, true]

// --- The theme ----------------------------------------------------------------

// The slots `theme.components.CodeBlock` styles, and the tokens of `theme.syntax`, are the same declarations.
export const sameThemeTypes: [
  Equal<WebCodeBlockSlot, VueCodeBlockSlot>,
  Equal<WebThemeSyntax, VueThemeSyntax>,
] = [true, true]
