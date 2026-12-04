// The props of every component of `@gild-ui/react-native` are the props of `@gild-ui/react`: one
// declaration, shared by both packages. A line here fails to compile when one differs.
//
// `style` and `slotProps` are the two members the platform types: a style is an entry of the binding's
// `StyleSheet` (a style object on a phone, a class on the web), so their entries differ in kind. What
// is checked for them is the rest of the shape: `style` is an optional member in both, and `slotProps`
// has the same slots, each with the same attributes but its style.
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
import type { ButtonProps as PhoneButton } from '@gild-ui/react-native/Button'
import type { FlexProps as PhoneFlex } from '@gild-ui/react-native/Flex'
import type { ModalProps as PhoneModal } from '@gild-ui/react-native/Modal'
import type { TextInputProps as PhoneTextInput } from '@gild-ui/react-native/TextInput'
import type { TypographyProps as PhoneTypography } from '@gild-ui/react-native/Typography'
import type {
  ViewColorToken as PhoneViewColorToken,
  ViewOwnerState as PhoneViewOwnerState,
  ViewProps as PhoneView,
  ViewSlot as PhoneViewSlot,
} from '@gild-ui/react-native/View'
import type { ConfigureOptions as PhoneConfigureOptions } from '@gild-ui/react-native/engine'

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

type PlatformMembers = 'style' | 'slotProps'
type SameProps<Web, Phone> = Equal<Omit<Web, PlatformMembers>, Omit<Phone, PlatformMembers>>
type Slots<Props extends { slotProps?: object }> = keyof NonNullable<Props['slotProps']>
type SameSlots<Web extends { slotProps?: object }, Phone extends { slotProps?: object }> = Equal<
  Slots<Web>,
  Slots<Phone>
>
// The attributes of a slot other than its style are the same: `className`, `data-*` and `aria-*`.
type SlotAttributes<Props extends { slotProps?: Record<string, object | undefined> }> = {
  [S in keyof NonNullable<Props['slotProps']>]: Omit<
    NonNullable<NonNullable<Props['slotProps']>[S]>,
    'style'
  >
}
type SameSlotAttributes<
  Web extends { slotProps?: Record<string, object | undefined> },
  Phone extends { slotProps?: Record<string, object | undefined> },
> = Equal<SlotAttributes<Web>, SlotAttributes<Phone>>

// Optional in both: an object with neither is a valid set of props.
type OptionalStyle<Props extends { style?: unknown }> = undefined extends Props['style']
  ? true
  : false

export const sameProps: [
  SameProps<WebView, PhoneView>,
  SameProps<WebFlex, PhoneFlex>,
  SameProps<WebTypography, PhoneTypography>,
  SameProps<WebButton, PhoneButton>,
  SameProps<WebTextInput, PhoneTextInput>,
  SameProps<WebModal, PhoneModal>,
] = [true, true, true, true, true, true]

export const sameSlots: [
  SameSlots<WebView, PhoneView>,
  SameSlots<WebFlex, PhoneFlex>,
  SameSlots<WebTypography, PhoneTypography>,
  SameSlots<WebButton, PhoneButton>,
  SameSlots<WebTextInput, PhoneTextInput>,
  SameSlots<WebModal, PhoneModal>,
  SameSlotAttributes<WebView, PhoneView>,
  SameSlotAttributes<WebButton, PhoneButton>,
  SameSlotAttributes<WebTextInput, PhoneTextInput>,
] = [true, true, true, true, true, true, true, true, true]

export const optionalStyle: [
  OptionalStyle<PhoneView>,
  OptionalStyle<PhoneFlex>,
  OptionalStyle<PhoneTypography>,
  OptionalStyle<PhoneButton>,
  OptionalStyle<PhoneTextInput>,
  OptionalStyle<PhoneModal>,
] = [true, true, true, true, true, true]

// The types that name a component's parts for the theme are the same declarations.
export const sameThemeTypes: [
  Equal<WebViewOwnerState, PhoneViewOwnerState>,
  Equal<WebViewSlot, PhoneViewSlot>,
  Equal<WebViewColorToken, PhoneViewColorToken>,
  Equal<Omit<WebConfigureOptions, 'plugins'>, Omit<PhoneConfigureOptions, 'plugins'>>,
] = [true, true, true, true]
