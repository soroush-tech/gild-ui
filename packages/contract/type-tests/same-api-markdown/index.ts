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

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

type Listener = `on${Capitalize<string>}`
/** What React has with no member of the same name in Vue. */
type ReactOnly =
  | 'children'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'suppressContentEditableWarning'
  | 'suppressHydrationWarning'
  | 'defaultChecked'
  | 'defaultValue'
  | Listener
/** The members each engine types by its own sheet entries. */
type EngineTyped = 'style' | 'slotProps'
/** The members that name an element, a component or the attributes of the native element. */
type ElementTyped = 'as' | 'components' | 'inputComponent' | 'inputProps'

/**
 * The members `Web` takes from React's attributes of its element, as React types them: they are not
 * compared. A member of the same name that the component types itself (`color`) is its own prop.
 */
type Inherited<Web, Attributes> = {
  [K in keyof Web & keyof Attributes]-?: Equal<Web[K], Attributes[K]> extends true ? K : never
}[keyof Web & keyof Attributes]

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
