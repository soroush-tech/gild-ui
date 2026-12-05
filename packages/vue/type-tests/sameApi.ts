// The props of every component of `@gild-ui/vue` are the props of `@gild-ui/react`: the shared
// `*.types.ts` files are one declaration, and the Vue props are derived from them. A line here fails to
// compile when a prop of a component is missing from the other package or its value type differs.
//
// What React has and Vue has another form of is listed, once, below; nothing else may differ:
//   - `children` and the props that are `ReactNode` are slots of the same name (`children` is `default`);
//   - `className` is `class`, and the listeners (`onClick`, ...) are Vue's own, typed from its attributes;
//   - `style` and `slotProps` are typed by each engine's sheet entries, so what is checked for them is the
//     rest of their shape: the same slots, each with the same attributes but its `style`;
//   - `as`, `components`, `inputComponent` and `inputProps` name an element or its attributes, and take a
//     tag or a Vue component, and Vue's attributes;
//   - `TextInput` has `modelValue` for `v-model`, and `Modal` has `update:isOpen` for `v-model:isOpen`.
import type { ReactNode } from 'react'
import type { ButtonProps as WebButton } from '@gild-ui/react/Button'
import type { FlexProps as WebFlex } from '@gild-ui/react/Flex'
import type { ModalProps as WebModal } from '@gild-ui/react/Modal'
import type { TextInputProps as WebTextInput } from '@gild-ui/react/TextInput'
import type { TypographyProps as WebTypography } from '@gild-ui/react/Typography'
import type {
  ViewColorToken as WebViewColorToken,
  ViewOwnerState as WebViewOwnerState,
  ViewProps as WebView,
  ViewSlot as WebViewSlot,
} from '@gild-ui/react/View'
import type { ConfigureOptions as WebConfigureOptions } from '@gild-ui/react/engine'
import type { ThemeProvider as WebThemeProvider } from '@gild-ui/react/ThemeProvider'
import type { ButtonProps as VueButton, ButtonSlots } from '@gild-ui/vue/Button'
import type { FlexProps as VueFlex, FlexSlots } from '@gild-ui/vue/Flex'
import type { ModalEmits, ModalProps as VueModal, ModalSlots } from '@gild-ui/vue/Modal'
import type { TextInputEmits, TextInputProps as VueTextInput } from '@gild-ui/vue/TextInput'
import type { TypographyProps as VueTypography, TypographySlots } from '@gild-ui/vue/Typography'
import type {
  ViewColorToken as VueViewColorToken,
  ViewOwnerState as VueViewOwnerState,
  ViewProps as VueView,
  ViewSlot as VueViewSlot,
  ViewSlots,
} from '@gild-ui/vue/View'
import type { ConfigureOptions as VueConfigureOptions } from '@gild-ui/vue/engine'
import type { ThemeProviderProps as VueThemeProviderProps } from '@gild-ui/vue/ThemeProvider'
import type { Theme } from '@gild-ui/core/theme'

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

// --- The exceptions -----------------------------------------------------------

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

/** The props of `Web` that are `ReactNode`: they are slots in Vue. */
type NodeProps<Web> = {
  // `any` is not a node: `inlist` of RDFa is typed `any`.
  [K in keyof Web]-?: 0 extends 1 & Web[K] ? never : ReactNode extends Web[K] ? K : never
}[keyof Web]

// --- The checks ---------------------------------------------------------------

type Kept<Web, Slots extends PropertyKey> = Omit<
  Web,
  ReactOnly | EngineTyped | ElementTyped | Slots
>

/** Every prop of `Web` that has a Vue form of the same name has it with the same value type. */
type SameProps<Web, Vue, Slots extends PropertyKey> = Equal<
  Kept<Web, Slots>,
  Pick<Vue, keyof Kept<Web, Slots> & keyof Vue>
>

/** The Vue props have nothing that React lacks but the listeners, `class` and what is listed. */
type OnlyAdds<Web, Vue, Listed extends PropertyKey> = [
  Exclude<keyof Vue, keyof Web | Listener | 'class' | Listed>,
] extends [never]
  ? true
  : false

/** The slots are `default` for `children`, and a slot for each other `ReactNode` prop. */
type SlotNames<Web> = Exclude<NodeProps<Web>, 'children'> | 'default'
type SameSlots<Web, Slots extends object> = Equal<SlotNames<Web>, keyof Slots>

/** The slots of `slotProps`: none for a component whose only slot is its root (it takes no `slotProps`). */
type SlotKeys<Props> = Props extends { slotProps?: infer Slot } ? keyof NonNullable<Slot> : never
/** The slots a theme styles are the same. */
type SameThemeSlots<Web, Vue> = Equal<SlotKeys<Web>, SlotKeys<Vue>>
/** The attributes of a slot other than its style are the same: `className`, `data-*` and `aria-*`. */
type SlotAttributes<Props extends { slotProps?: Record<string, object | undefined> }> = {
  [S in keyof NonNullable<Props['slotProps']>]: Omit<
    NonNullable<NonNullable<Props['slotProps']>[S]>,
    'style'
  >
}
type SameSlotAttributes<
  Web extends { slotProps?: Record<string, object | undefined> },
  Vue extends { slotProps?: Record<string, object | undefined> },
> = Equal<SlotAttributes<Web>, SlotAttributes<Vue>>

/** `style` is an optional member in both. */
type OptionalStyle<Props extends { style?: unknown }> = undefined extends Props['style']
  ? true
  : false

// Every prop, with the members that are slots in Vue named in the third argument.
export const sameProps: [
  SameProps<WebView, VueView, never>,
  SameProps<WebFlex, VueFlex, never>,
  SameProps<WebTypography, VueTypography, never>,
  SameProps<WebButton, VueButton, 'startIcon' | 'endIcon' | 'loadingIndicator'>,
  SameProps<WebTextInput, VueTextInput, never>,
  SameProps<WebModal, VueModal, never>,
] = [true, true, true, true, true, true]

// Vue adds nothing but its listeners and `class`, and `modelValue`.
export const onlyAdds: [
  OnlyAdds<WebView, VueView, never>,
  OnlyAdds<WebFlex, VueFlex, never>,
  OnlyAdds<WebTypography, VueTypography, never>,
  OnlyAdds<WebButton, VueButton, never>,
  OnlyAdds<WebTextInput, VueTextInput, 'modelValue'>,
  OnlyAdds<WebModal, VueModal, never>,
] = [true, true, true, true, true, true]

// The `ReactNode` props are the slots, and the slots are all of them.
export const sameSlots: [
  SameSlots<WebView, ViewSlots>,
  SameSlots<WebFlex, FlexSlots>,
  SameSlots<WebTypography, TypographySlots>,
  SameSlots<WebButton, ButtonSlots>,
  SameSlots<WebModal, ModalSlots>,
] = [true, true, true, true, true]

// What a theme styles: the same slots with the same attributes, and `style` optional.
export const sameThemeSlots: [
  SameThemeSlots<WebView, VueView>,
  SameThemeSlots<WebFlex, VueFlex>,
  SameThemeSlots<WebTypography, VueTypography>,
  SameThemeSlots<WebButton, VueButton>,
  SameThemeSlots<WebTextInput, VueTextInput>,
  SameThemeSlots<WebModal, VueModal>,
  SameSlotAttributes<WebButton, VueButton>,
  SameSlotAttributes<WebTextInput, VueTextInput>,
  OptionalStyle<VueView>,
  OptionalStyle<VueFlex>,
  OptionalStyle<VueTypography>,
  OptionalStyle<VueButton>,
  OptionalStyle<VueTextInput>,
  OptionalStyle<VueModal>,
] = [true, true, true, true, true, true, true, true, true, true, true, true, true, true]

// The events: `onChange` and `onClose` of React are the emits of Vue, with the same names.
export const emits: [
  Equal<keyof TextInputEmits, 'change' | 'update:modelValue'>,
  Equal<keyof ModalEmits, 'close' | 'update:isOpen'>,
] = [true, true]

// The types that name a component's parts for the theme, the options of `configure` and the props of
// the provider are the same declarations.
export const sameThemeTypes: [
  Equal<WebViewOwnerState, VueViewOwnerState>,
  Equal<WebViewSlot, VueViewSlot>,
  Equal<WebViewColorToken, VueViewColorToken>,
  Equal<WebConfigureOptions, VueConfigureOptions>,
  // The provider is generic in its theme on both: the same theme, checked the same way.
  Equal<
    Parameters<typeof WebThemeProvider<Theme>>[0]['theme'],
    VueThemeProviderProps<Theme>['theme']
  >,
  Equal<Parameters<typeof WebThemeProvider>[0]['defaults'], VueThemeProviderProps['defaults']>,
] = [true, true, true, true, true, true]
