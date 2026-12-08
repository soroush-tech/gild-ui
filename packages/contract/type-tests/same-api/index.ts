// The props of every component of `@gild-ui/vue` are the props of `@gild-ui/react`, read from the built
// declarations of both: a component's own props are one declaration, in `@gild-ui/shared`, which both
// packages' `<Name>.types.ts` take. A line here fails to compile when a prop of a component is missing
// from the other package or its value type differs.
//
// What React has and Vue has another form of is listed, once, below; nothing else may differ:
//   - `children` and the props that are `ReactNode` are slots of the same name (`children` is `default`);
//   - `className` is `class`, and the listeners (`onClick`, ...) are Vue's own, typed from its attributes;
//   - `style` and `slotProps` are typed by each engine's sheet entries, so what is checked for them is the
//     rest of their shape: the same slots, each with the same attributes but its `style`;
//   - `as`, `components`, `inputComponent` and `inputProps` name an element or its attributes, and take a
//     tag or a Vue component, and Vue's attributes;
//   - `TextInput` has `modelValue` for `v-model`, and `Modal` has `update:isOpen` for `v-model:isOpen`;
//   - the attributes of the element (`HTMLAttributes`, `ButtonHTMLAttributes`) are each framework's own, in
//     its own form (`tabIndex` and `tabindex`, `disabled` a `boolean` and a `Booleanish`): what a component
//     takes from them is not compared, and its own props, typed by the component (`color`), are;
//   - `theme.components` of the built-in theme is typed by each package's own components, so the types
//     that default to that theme (`ConfigureOptions`, as the provider) are compared for the same theme.
import type {
  AnchorHTMLAttributes as WebAnchorAttributes,
  ButtonHTMLAttributes as WebButtonAttributes,
  FormHTMLAttributes as WebFormAttributes,
  HTMLAttributes as WebAttributes,
  ImgHTMLAttributes as WebImgAttributes,
  ReactNode,
  SVGProps as WebSvgAttributes,
  TableHTMLAttributes as WebTableAttributes,
  ThHTMLAttributes as WebThAttributes,
} from 'react'
import type {
  AnchorHTMLAttributes as VueAnchorAttributes,
  ButtonHTMLAttributes as VueButtonAttributes,
  FormHTMLAttributes as VueFormAttributes,
  HTMLAttributes as VueAttributes,
  ImgHTMLAttributes as VueImgAttributes,
  SVGAttributes as VueSvgAttributes,
  TableHTMLAttributes as VueTableAttributes,
  ThHTMLAttributes as VueThAttributes,
} from 'vue'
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
import type { CollapseProps as WebCollapse } from '@gild-ui/react/Collapse'
import type {
  CollapseProps as VueCollapse,
  CollapseSlots,
  CollapseEmits,
} from '@gild-ui/vue/Collapse'
import type { FadeProps as WebFade } from '@gild-ui/react/Fade'
import type { FadeProps as VueFade, FadeSlots, FadeEmits } from '@gild-ui/vue/Fade'
import type { GrowProps as WebGrow } from '@gild-ui/react/Grow'
import type { GrowProps as VueGrow, GrowSlots, GrowEmits } from '@gild-ui/vue/Grow'
import type { SlideProps as WebSlide } from '@gild-ui/react/Slide'
import type { SlideProps as VueSlide, SlideSlots, SlideEmits } from '@gild-ui/vue/Slide'
import type { ZoomProps as WebZoom } from '@gild-ui/react/Zoom'
import type { ZoomProps as VueZoom, ZoomSlots, ZoomEmits } from '@gild-ui/vue/Zoom'
import type { IconProps as WebIcon } from '@gild-ui/react/Icon'
import type { IconProps as VueIcon, IconSlots } from '@gild-ui/vue/Icon'
import type { CircularProgressProps as WebCircularProgress } from '@gild-ui/react/CircularProgress'
import type {
  CircularProgressProps as VueCircularProgress,
  CircularProgressSlots,
} from '@gild-ui/vue/CircularProgress'
import type { LinearProgressProps as WebLinearProgress } from '@gild-ui/react/LinearProgress'
import type {
  LinearProgressProps as VueLinearProgress,
  LinearProgressSlots,
} from '@gild-ui/vue/LinearProgress'
import type { SkeletonProps as WebSkeleton } from '@gild-ui/react/Skeleton'
import type { SkeletonProps as VueSkeleton, SkeletonSlots } from '@gild-ui/vue/Skeleton'
import type { ImageProps as WebImage } from '@gild-ui/react/Image'
import type { ImageProps as VueImage, ImageSlots, ImageEmits } from '@gild-ui/vue/Image'
import type { PaperProps as WebPaper } from '@gild-ui/react/Paper'
import type { PaperProps as VuePaper, PaperSlots } from '@gild-ui/vue/Paper'
import type { AppBarProps as WebAppBar } from '@gild-ui/react/AppBar'
import type { AppBarProps as VueAppBar, AppBarSlots } from '@gild-ui/vue/AppBar'
import type { AvatarProps as WebAvatar } from '@gild-ui/react/Avatar'
import type { AvatarProps as VueAvatar, AvatarSlots } from '@gild-ui/vue/Avatar'
import type { BadgeProps as WebBadge } from '@gild-ui/react/Badge'
import type { BadgeProps as VueBadge, BadgeSlots } from '@gild-ui/vue/Badge'
import type { QuoteProps as WebQuote } from '@gild-ui/react/Quote'
import type { QuoteProps as VueQuote, QuoteSlots } from '@gild-ui/vue/Quote'
import type { BackdropProps as WebBackdrop } from '@gild-ui/react/Backdrop'
import type { BackdropProps as VueBackdrop, BackdropSlots } from '@gild-ui/vue/Backdrop'
import type { PortalProps as WebPortal } from '@gild-ui/react/Portal'
import type { PortalProps as VuePortal, PortalSlots } from '@gild-ui/vue/Portal'
import type { FocusTrapProps as WebFocusTrap } from '@gild-ui/react/FocusTrap'
import type { FocusTrapProps as VueFocusTrap, FocusTrapSlots } from '@gild-ui/vue/FocusTrap'
import type { PressableProps as WebPressable } from '@gild-ui/react/Pressable'
import type {
  PressableProps as VuePressable,
  PressableSlots,
  PressableEmits,
} from '@gild-ui/vue/Pressable'
import type { LinkProps as WebLink } from '@gild-ui/react/Link'
import type { LinkProps as VueLink, LinkSlots } from '@gild-ui/vue/Link'
import type { ButtonGroupProps as WebButtonGroup } from '@gild-ui/react/ButtonGroup'
import type { ButtonGroupProps as VueButtonGroup, ButtonGroupSlots } from '@gild-ui/vue/ButtonGroup'
import type { FabProps as WebFab } from '@gild-ui/react/Fab'
import type { FabProps as VueFab, FabSlots } from '@gild-ui/vue/Fab'
import type { FormProps as WebForm } from '@gild-ui/react/Form'
import type { FormProps as VueForm, FormSlots } from '@gild-ui/vue/Form'
import type { GridProps as WebGrid } from '@gild-ui/react/Grid'
import type { GridProps as VueGrid, GridSlots } from '@gild-ui/vue/Grid'
import type { ScrollAreaProps as WebScrollArea } from '@gild-ui/react/ScrollArea'
import type { ScrollAreaProps as VueScrollArea, ScrollAreaSlots } from '@gild-ui/vue/ScrollArea'
import type {
  AccordionProps as WebAccordion,
  AccordionGroupProps as WebAccordionGroup,
  AccordionSummaryProps as WebAccordionSummary,
  AccordionDetailsProps as WebAccordionDetails,
  AccordionActionsProps as WebAccordionActions,
} from '@gild-ui/react/Accordion'
import type {
  AccordionProps as VueAccordion,
  AccordionSlots,
  AccordionEmits,
  AccordionGroupProps as VueAccordionGroup,
  AccordionGroupSlots,
  AccordionSummaryProps as VueAccordionSummary,
  AccordionSummarySlots,
  AccordionDetailsProps as VueAccordionDetails,
  AccordionDetailsSlots,
  AccordionActionsProps as VueAccordionActions,
  AccordionActionsSlots,
} from '@gild-ui/vue/Accordion'
import type { AlertProps as WebAlert, AlertTitleProps as WebAlertTitle } from '@gild-ui/react/Alert'
import type {
  AlertProps as VueAlert,
  AlertSlots,
  AlertTitleProps as VueAlertTitle,
  AlertTitleSlots,
} from '@gild-ui/vue/Alert'
import type { BreadcrumbsProps as WebBreadcrumbs } from '@gild-ui/react/Breadcrumbs'
import type { BreadcrumbsProps as VueBreadcrumbs, BreadcrumbsSlots } from '@gild-ui/vue/Breadcrumbs'
import type { CardProps as WebCard } from '@gild-ui/react/Card'
import type { CardProps as VueCard, CardSlots } from '@gild-ui/vue/Card'
import type { ChipProps as WebChip } from '@gild-ui/react/Chip'
import type { ChipProps as VueChip, ChipSlots } from '@gild-ui/vue/Chip'
import type {
  PaginationProps as WebPagination,
  PaginationItemProps as WebPaginationItem,
} from '@gild-ui/react/Pagination'
import type {
  PaginationProps as VuePagination,
  PaginationSlots,
  PaginationEmits,
  PaginationItemProps as VuePaginationItem,
  PaginationItemSlots,
} from '@gild-ui/vue/Pagination'
import type {
  FabMenuProps as WebFabMenu,
  FabMenuItemProps as WebFabMenuItem,
} from '@gild-ui/react/FabMenu'
import type {
  FabMenuProps as VueFabMenu,
  FabMenuSlots,
  FabMenuEmits,
  FabMenuItemProps as VueFabMenuItem,
  FabMenuItemSlots,
} from '@gild-ui/vue/FabMenu'
import type {
  NavTreeProps as WebNavTree,
  NavGroupProps as WebNavGroup,
  NavLinkProps as WebNavLink,
} from '@gild-ui/react/NavTree'
import type {
  NavTreeProps as VueNavTree,
  NavTreeSlots,
  NavGroupProps as VueNavGroup,
  NavGroupSlots,
  NavLinkProps as VueNavLink,
  NavLinkSlots,
} from '@gild-ui/vue/NavTree'
import type {
  SidebarProps as WebSidebar,
  SidebarItemProps as WebSidebarItem,
} from '@gild-ui/react/Sidebar'
import type {
  SidebarProps as VueSidebar,
  SidebarSlots,
  SidebarItemProps as VueSidebarItem,
  SidebarItemSlots,
  SidebarItemEmits,
} from '@gild-ui/vue/Sidebar'
import type {
  ToggleButtonProps as WebToggleButton,
  ToggleButtonGroupProps as WebToggleButtonGroup,
} from '@gild-ui/react/ToggleButton'
import type {
  ToggleButtonProps as VueToggleButton,
  ToggleButtonSlots,
  ToggleButtonEmits,
  ToggleButtonGroupProps as VueToggleButtonGroup,
  ToggleButtonGroupSlots,
  ToggleButtonGroupEmits,
} from '@gild-ui/vue/ToggleButton'
import type { FormControlProps as WebFormControl } from '@gild-ui/react/FormControl'
import type { FormControlProps as VueFormControl, FormControlSlots } from '@gild-ui/vue/FormControl'
import type { FormLabelProps as WebFormLabel } from '@gild-ui/react/FormLabel'
import type { FormLabelProps as VueFormLabel, FormLabelSlots } from '@gild-ui/vue/FormLabel'
import type { FormHelperTextProps as WebFormHelperText } from '@gild-ui/react/FormHelperText'
import type {
  FormHelperTextProps as VueFormHelperText,
  FormHelperTextSlots,
} from '@gild-ui/vue/FormHelperText'
import type { PopoverProps as WebPopover } from '@gild-ui/react/Popover'
import type { PopoverProps as VuePopover, PopoverSlots, PopoverEmits } from '@gild-ui/vue/Popover'
import type {
  DrawerProps as WebDrawer,
  DrawerToggleProps as WebDrawerToggle,
} from '@gild-ui/react/Drawer'
import type {
  DrawerProps as VueDrawer,
  DrawerSlots,
  DrawerEmits,
  DrawerToggleProps as VueDrawerToggle,
  DrawerToggleSlots,
} from '@gild-ui/vue/Drawer'
import type { SnackbarProps as WebSnackbar } from '@gild-ui/react/Snackbar'
import type {
  SnackbarProps as VueSnackbar,
  SnackbarSlots,
  SnackbarEmits,
} from '@gild-ui/vue/Snackbar'
import type { CheckboxProps as WebCheckbox } from '@gild-ui/react/Checkbox'
import type {
  CheckboxEmits,
  CheckboxProps as VueCheckbox,
  CheckboxSlots,
} from '@gild-ui/vue/Checkbox'
import type { RadioProps as WebRadio } from '@gild-ui/react/Radio'
import type { RadioEmits, RadioProps as VueRadio, RadioSlots } from '@gild-ui/vue/Radio'
import type { SwitchProps as WebSwitch } from '@gild-ui/react/Switch'
import type { SwitchEmits, SwitchProps as VueSwitch, SwitchSlots } from '@gild-ui/vue/Switch'
import type { NativeSelectProps as WebNativeSelect } from '@gild-ui/react/NativeSelect'
import type {
  NativeSelectEmits,
  NativeSelectProps as VueNativeSelect,
  NativeSelectSlots,
} from '@gild-ui/vue/NativeSelect'
import type { NumberInputProps as WebNumberInput } from '@gild-ui/react/NumberInput'
import type {
  NumberInputEmits,
  NumberInputProps as VueNumberInput,
  NumberInputSlots,
} from '@gild-ui/vue/NumberInput'
import type { RatingProps as WebRating } from '@gild-ui/react/Rating'
import type { RatingEmits, RatingProps as VueRating, RatingSlots } from '@gild-ui/vue/Rating'
import type { RangeInputProps as WebRangeInput } from '@gild-ui/react/RangeInput'
import type {
  RangeInputEmits,
  RangeInputProps as VueRangeInput,
  RangeInputSlots,
} from '@gild-ui/vue/RangeInput'
import type { AutocompleteProps as WebAutocomplete } from '@gild-ui/react/Autocomplete'
import type {
  AutocompleteEmits,
  AutocompleteProps as VueAutocomplete,
  AutocompleteSlots,
} from '@gild-ui/vue/Autocomplete'
import type { TransferListProps as WebTransferList } from '@gild-ui/react/TransferList'
import type {
  TransferListEmits,
  TransferListProps as VueTransferList,
  TransferListSlots,
} from '@gild-ui/vue/TransferList'
import type {
  TooltipProps as WebTooltip,
  TooltipGroupProps as WebTooltipGroup,
} from '@gild-ui/react/Tooltip'
import type {
  TooltipEmits,
  TooltipProps as VueTooltip,
  TooltipSlots,
  TooltipGroupProps as VueTooltipGroup,
  TooltipGroupSlots,
} from '@gild-ui/vue/Tooltip'
import type {
  ContextMenuProps as WebContextMenu,
  MenuDividerProps as WebMenuDivider,
  MenuItemsProps as WebMenuItems,
  MenuListProps as WebMenuList,
  MenuProps as WebMenu,
} from '@gild-ui/react/Menu'
import type {
  ContextMenuEmits,
  ContextMenuProps as VueContextMenu,
  ContextMenuSlots,
  MenuDividerProps as VueMenuDivider,
  MenuDividerSlots,
  MenuEmits,
  MenuItemsProps as VueMenuItems,
  MenuListEmits,
  MenuListProps as VueMenuList,
  MenuListSlots,
  MenuProps as VueMenu,
  MenuSlots,
} from '@gild-ui/vue/Menu'
import type { MenuItemProps as WebMenuItem } from '@gild-ui/react/MenuItem'
import type {
  MenuItemEmits,
  MenuItemProps as VueMenuItem,
  MenuItemSlots,
} from '@gild-ui/vue/MenuItem'
import type {
  TableBodyProps as WebTableBody,
  TableCellProps as WebTableCell,
  TableContainerProps as WebTableContainer,
  TableControlProps as WebTableControl,
  TableFooterProps as WebTableFooter,
  TableHeadProps as WebTableHead,
  TablePaginationActionsProps as WebTablePaginationActions,
  TablePaginationProps as WebTablePagination,
  TableProps as WebTable,
  TableRowProps as WebTableRow,
  TableSortLabelProps as WebTableSortLabel,
} from '@gild-ui/react/Table'
import type {
  TableBodyProps as VueTableBody,
  TableBodySlots,
  TableCellProps as VueTableCell,
  TableCellSlots,
  TableContainerProps as VueTableContainer,
  TableContainerSlots,
  TableControlProps as VueTableControl,
  TableControlSlots,
  TableFooterProps as VueTableFooter,
  TableFooterSlots,
  TableHeadProps as VueTableHead,
  TableHeadSlots,
  TablePaginationActionsEmits,
  TablePaginationActionsProps as VueTablePaginationActions,
  TablePaginationActionsSlots,
  TablePaginationEmits,
  TablePaginationProps as VueTablePagination,
  TablePaginationSlots,
  TableProps as VueTable,
  TableRowProps as VueTableRow,
  TableRowSlots,
  TableSlots,
  TableSortLabelProps as VueTableSortLabel,
  TableSortLabelSlots,
} from '@gild-ui/vue/Table'
import type {
  TabContextProps as WebTabContext,
  TabListProps as WebTabList,
  TabPanelProps as WebTabPanel,
  TabProps as WebTab,
  TabScrollButtonProps as WebTabScrollButton,
  TabsProps as WebTabs,
} from '@gild-ui/react/Tabs'
import type {
  TabContextEmits,
  TabContextProps as VueTabContext,
  TabContextSlots,
  TabEmits,
  TabListEmits,
  TabListProps as VueTabList,
  TabListSlots,
  TabPanelProps as VueTabPanel,
  TabPanelSlots,
  TabProps as VueTab,
  TabScrollButtonEmits,
  TabScrollButtonProps as VueTabScrollButton,
  TabScrollButtonSlots,
  TabSlots,
  TabsEmits,
  TabsProps as VueTabs,
  TabsSlots,
} from '@gild-ui/vue/Tabs'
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

/**
 * The members `Web` takes from React's attributes of its element, as React types them: they are not
 * compared. A member of the same name that the component types itself (`color`) is its own prop.
 */
type Inherited<Web, Attributes> = {
  [K in keyof Web & keyof Attributes]-?: Equal<Web[K], Attributes[K]> extends true ? K : never
}[keyof Web & keyof Attributes]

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

/**
 * Every prop of `Web` that has a Vue form of the same name has it with the same value type, but what it
 * takes from React's `Attributes` of its element.
 */
type SameProps<Web, Vue, Slots extends PropertyKey, Attributes = object> = Equal<
  Kept<Web, Slots | Inherited<Web, Attributes>>,
  Pick<Vue, keyof Kept<Web, Slots | Inherited<Web, Attributes>> & keyof Vue>
>

/** The Vue props have nothing that React lacks but the listeners, `class`, Vue's `Attributes` of the element and what is listed. */
type OnlyAdds<Web, Vue, Listed extends PropertyKey, Attributes = object> = [
  Exclude<keyof Vue, keyof Web | Listener | 'class' | Listed | keyof Attributes>,
] extends [never]
  ? true
  : false

/**
 * The slots are `default` for `children` (when the component takes any), and a slot for each other
 * `ReactNode` prop, but the members of `Omitted` (no slot in Vue) and with those of `Added`.
 */
type SlotNames<Web, Omitted extends PropertyKey = never> =
  | Exclude<NodeProps<Web>, 'children' | Omitted>
  | ('children' extends Exclude<keyof Web, Omitted> ? 'default' : never)
type SameSlots<
  Web,
  Slots extends object,
  Omitted extends PropertyKey = never,
  Added extends PropertyKey = never,
> = Equal<SlotNames<Web, Omitted> | Added, keyof Slots>

/** The slots of `slotProps`: none for a component whose only slot is its root (it takes no `slotProps`). */
type SlotKeys<Props> = Props extends { slotProps?: infer Slot } ? keyof NonNullable<Slot> : never
/** The slots a theme styles are the same. */
type SameThemeSlots<Web, Vue> = Equal<SlotKeys<Web>, SlotKeys<Vue>>
/** The attributes of a slot other than its style are the same: `className`, `data-*` and `aria-*`. */
type SlotAttributes<Props> = Props extends { slotProps?: infer Slots }
  ? { [S in keyof NonNullable<Slots>]: Omit<NonNullable<NonNullable<Slots>[S]>, 'style'> }
  : never
type SameSlotAttributes<Web, Vue> = Equal<SlotAttributes<Web>, SlotAttributes<Vue>>

/** `style` is an optional member in both. */
type OptionalStyle<Props extends { style?: unknown }> = undefined extends Props['style']
  ? true
  : false
/** Vue takes an optional `style` when React takes one, and none when React takes none. */
type SameStyle<Web, Vue> = 'style' extends keyof Web
  ? 'style' extends keyof Vue
    ? undefined extends Vue[keyof Vue & 'style']
      ? true
      : false
    : false
  : 'style' extends keyof Vue
    ? false
    : true

// Every prop, with the members that are slots in Vue named in the third argument.
export const sameProps: [
  SameProps<WebView, VueView, never, WebAttributes<HTMLElement>>,
  SameProps<WebFlex, VueFlex, never, WebAttributes<HTMLElement>>,
  SameProps<WebTypography, VueTypography, never, WebAttributes<HTMLElement>>,
  SameProps<
    WebButton,
    VueButton,
    'startIcon' | 'endIcon' | 'loadingIndicator',
    WebButtonAttributes<HTMLButtonElement>
  >,
  SameProps<WebTextInput, VueTextInput, never>,
  SameProps<WebModal, VueModal, never>,
] = [true, true, true, true, true, true]

// Vue adds nothing but its listeners, `class` and the attributes of the element, and `modelValue`.
export const onlyAdds: [
  OnlyAdds<WebView, VueView, never, VueAttributes>,
  OnlyAdds<WebFlex, VueFlex, never, VueAttributes>,
  OnlyAdds<WebTypography, VueTypography, never, VueAttributes>,
  OnlyAdds<WebButton, VueButton, never, VueButtonAttributes>,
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
  SameStyle<WebModal, VueModal>,
] = [true, true, true, true, true, true, true, true, true, true, true, true, true, true]

// The events: `onChange` and `onClose` of React are the emits of Vue, with the same names.
export const emits: [
  Equal<keyof TextInputEmits, 'change' | 'update:modelValue'>,
  Equal<keyof ModalEmits, 'close' | 'update:isOpen'>,
] = [true, true]

// The types that name a component's parts for the theme, the options of `configure` and the props of
// the provider are the same declarations, given the same theme.
export const sameThemeTypes: [
  Equal<WebViewOwnerState, VueViewOwnerState>,
  Equal<WebViewSlot, VueViewSlot>,
  Equal<WebViewColorToken, VueViewColorToken>,
  Equal<WebConfigureOptions<Theme>, VueConfigureOptions<Theme>>,
  // The provider is generic in its theme on both: the same theme, checked the same way.
  Equal<
    Parameters<typeof WebThemeProvider<Theme>>[0]['theme'],
    VueThemeProviderProps<Theme>['theme']
  >,
  Equal<Parameters<typeof WebThemeProvider>[0]['defaults'], VueThemeProviderProps['defaults']>,
] = [true, true, true, true, true, true]

// --- The components of the second round ------------------------------------------

/** The callbacks of a transition, Vue's emits of the same names. */
type TransitionEmitNames = 'enter' | 'entering' | 'entered' | 'exit' | 'exiting' | 'exited'

/**
 * The members of a component that have a Vue form of their own beyond the rules above, each written once
 * with its reason. Any other difference of an own prop fails.
 */
interface OwnForms {
  /** A prop in Vue too, read for `max`; React types it a node, which Vue's `default` slot draws. */
  Badge: 'badgeContent'
  /** React 19's `ref` prop: in Vue the template ref is the component, its `$el` the element. */
  Fab: 'ref'
  FabMenuItem: 'ref'
  /** The viewport's ref: a Vue `Ref` or a function, as React's takes a React ref. */
  ScrollArea: 'viewportRef'
  /** A component that runs the opening and closing, or the showing and hiding: a Vue component. */
  Accordion: 'transition'
  Snackbar: 'transition'
  /** An imperative handle (`updatePosition`): in Vue, what the component's template ref exposes. */
  Popover: 'action'
  /** The elements of its parts: the button's icon is the `collapsedIcon` slot in Vue. */
  Breadcrumbs: 'slots'
  /** The props of an inner component, in each framework's form. */
  Card: 'captionProps' | 'iconProps' | 'titleProps'
  Sidebar: 'panelProps'
  /** The props of its icon and the attributes of its `<select>`, in each framework's form. */
  NativeSelect: 'iconProps' | 'selectProps'
  /** A mark's label and what the value label says are each framework's nodes. */
  RangeInput: 'marks' | 'formatValueLabel'
  /** What an option's row draws: a function that returns a node in React, the `option` scoped slot in Vue. */
  Autocomplete: 'renderOption'
  /**
   * The element swap takes a component or a tag in Vue (its type is `TooltipElements`: Vue's
   * `TooltipSlots` is its slots), and React 19's `ref` prop is in Vue what the template ref exposes,
   * the `element` the tooltip is about.
   */
  Tooltip: 'slots' | 'ref'
  /** The rows as data: a row's label, icon, shortcut and empty label are each framework's nodes. */
  Menu: 'items'
  ContextMenu: 'items'
  MenuItems: 'items'
  /** What the rows label says: a function that returns each framework's node. */
  TablePagination: 'displayedRowsLabel'
  TableSortLabel: 'iconProps'
  /**
   * An imperative handle (`updateIndicator`, `updateOverflow`): in Vue, what the component's template
   * ref exposes. And the element swap: `slots.scrollButton` is a Vue component (its type is
   * `TabsElements`: Vue's `TabsSlots` is its slots).
   */
  Tabs: 'action' | 'slots'
  TabList: 'action' | 'slots'
}
type OwnForm<Name extends string> = Name extends keyof OwnForms ? OwnForms[Name] : never

/** What Vue adds: the `as` of a router link, and `modelValue` for `v-model`. */
interface VueAdds {
  Checkbox: 'modelValue'
  Radio: 'modelValue'
  Switch: 'modelValue'
  Link: 'as'
  NavLink: 'as'
  Pagination: 'modelValue'
  ToggleButtonGroup: 'modelValue'
  NativeSelect: 'modelValue'
  NumberInput: 'modelValue'
  Rating: 'modelValue'
  RangeInput: 'modelValue'
  Autocomplete: 'modelValue'
  TransferList: 'modelValue'
  Tabs: 'modelValue'
  TabContext: 'modelValue'
}
type VueAdd<Name extends string> = Name extends keyof VueAdds ? VueAdds[Name] : never

/**
 * The React members that are no Vue slot: `children` that a component takes with its element's
 * attributes and draws nothing of (Vue has no `default` slot for it), and Badge's `badgeContent`.
 */
interface NotSlots {
  Badge: 'badgeContent'
  CircularProgress: 'children'
  Icon: 'children'
  Image: 'children'
  LinearProgress: 'children'
  Pagination: 'children'
  PaginationItem: 'children'
  TablePaginationActions: 'children'
}
type NotSlot<Name extends string> = Name extends keyof NotSlots ? NotSlots[Name] : never

export const collapse: [
  SameProps<
    WebCollapse,
    VueCollapse,
    keyof CollapseSlots | OwnForm<'Collapse'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebCollapse, VueCollapse, VueAdd<'Collapse'>, VueAttributes>,
  SameSlots<WebCollapse, CollapseSlots, NotSlot<'Collapse'>>,
  SameThemeSlots<WebCollapse, VueCollapse>,
  SameSlotAttributes<WebCollapse, VueCollapse>,
  SameStyle<WebCollapse, VueCollapse>,
  Equal<keyof CollapseEmits, TransitionEmitNames>,
] = [true, true, true, true, true, true, true]

export const fade: [
  SameProps<WebFade, VueFade, keyof FadeSlots | OwnForm<'Fade'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebFade, VueFade, VueAdd<'Fade'>, VueAttributes>,
  SameSlots<WebFade, FadeSlots, NotSlot<'Fade'>>,
  SameThemeSlots<WebFade, VueFade>,
  SameSlotAttributes<WebFade, VueFade>,
  SameStyle<WebFade, VueFade>,
  Equal<keyof FadeEmits, TransitionEmitNames>,
] = [true, true, true, true, true, true, true]

export const grow: [
  SameProps<WebGrow, VueGrow, keyof GrowSlots | OwnForm<'Grow'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebGrow, VueGrow, VueAdd<'Grow'>, VueAttributes>,
  SameSlots<WebGrow, GrowSlots, NotSlot<'Grow'>>,
  SameThemeSlots<WebGrow, VueGrow>,
  SameSlotAttributes<WebGrow, VueGrow>,
  SameStyle<WebGrow, VueGrow>,
  Equal<keyof GrowEmits, TransitionEmitNames>,
] = [true, true, true, true, true, true, true]

export const slide: [
  SameProps<WebSlide, VueSlide, keyof SlideSlots | OwnForm<'Slide'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebSlide, VueSlide, VueAdd<'Slide'>, VueAttributes>,
  SameSlots<WebSlide, SlideSlots, NotSlot<'Slide'>>,
  SameThemeSlots<WebSlide, VueSlide>,
  SameSlotAttributes<WebSlide, VueSlide>,
  SameStyle<WebSlide, VueSlide>,
  Equal<keyof SlideEmits, TransitionEmitNames>,
] = [true, true, true, true, true, true, true]

export const zoom: [
  SameProps<WebZoom, VueZoom, keyof ZoomSlots | OwnForm<'Zoom'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebZoom, VueZoom, VueAdd<'Zoom'>, VueAttributes>,
  SameSlots<WebZoom, ZoomSlots, NotSlot<'Zoom'>>,
  SameThemeSlots<WebZoom, VueZoom>,
  SameSlotAttributes<WebZoom, VueZoom>,
  SameStyle<WebZoom, VueZoom>,
  Equal<keyof ZoomEmits, TransitionEmitNames>,
] = [true, true, true, true, true, true, true]

export const icon: [
  SameProps<WebIcon, VueIcon, keyof IconSlots | OwnForm<'Icon'>, WebSvgAttributes<SVGSVGElement>>,
  OnlyAdds<WebIcon, VueIcon, VueAdd<'Icon'>, VueSvgAttributes>,
  SameSlots<WebIcon, IconSlots, NotSlot<'Icon'>>,
  SameThemeSlots<WebIcon, VueIcon>,
  SameSlotAttributes<WebIcon, VueIcon>,
  SameStyle<WebIcon, VueIcon>,
] = [true, true, true, true, true, true]

export const circularProgress: [
  SameProps<
    WebCircularProgress,
    VueCircularProgress,
    keyof CircularProgressSlots | OwnForm<'CircularProgress'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebCircularProgress, VueCircularProgress, VueAdd<'CircularProgress'>, VueAttributes>,
  SameSlots<WebCircularProgress, CircularProgressSlots, NotSlot<'CircularProgress'>>,
  SameThemeSlots<WebCircularProgress, VueCircularProgress>,
  SameSlotAttributes<WebCircularProgress, VueCircularProgress>,
  SameStyle<WebCircularProgress, VueCircularProgress>,
] = [true, true, true, true, true, true]

export const linearProgress: [
  SameProps<
    WebLinearProgress,
    VueLinearProgress,
    keyof LinearProgressSlots | OwnForm<'LinearProgress'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebLinearProgress, VueLinearProgress, VueAdd<'LinearProgress'>, VueAttributes>,
  SameSlots<WebLinearProgress, LinearProgressSlots, NotSlot<'LinearProgress'>>,
  SameThemeSlots<WebLinearProgress, VueLinearProgress>,
  SameSlotAttributes<WebLinearProgress, VueLinearProgress>,
  SameStyle<WebLinearProgress, VueLinearProgress>,
] = [true, true, true, true, true, true]

export const skeleton: [
  SameProps<
    WebSkeleton,
    VueSkeleton,
    keyof SkeletonSlots | OwnForm<'Skeleton'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebSkeleton, VueSkeleton, VueAdd<'Skeleton'>, VueAttributes>,
  SameSlots<WebSkeleton, SkeletonSlots, NotSlot<'Skeleton'>>,
  SameThemeSlots<WebSkeleton, VueSkeleton>,
  SameSlotAttributes<WebSkeleton, VueSkeleton>,
  SameStyle<WebSkeleton, VueSkeleton>,
] = [true, true, true, true, true, true]

export const image: [
  SameProps<
    WebImage,
    VueImage,
    keyof ImageSlots | OwnForm<'Image'>,
    WebImgAttributes<HTMLImageElement>
  >,
  OnlyAdds<WebImage, VueImage, VueAdd<'Image'>, VueImgAttributes>,
  SameSlots<WebImage, ImageSlots, NotSlot<'Image'>>,
  SameThemeSlots<WebImage, VueImage>,
  SameSlotAttributes<WebImage, VueImage>,
  SameStyle<WebImage, VueImage>,
  Equal<keyof ImageEmits, 'error'>,
] = [true, true, true, true, true, true, true]

export const paper: [
  SameProps<WebPaper, VuePaper, keyof PaperSlots | OwnForm<'Paper'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebPaper, VuePaper, VueAdd<'Paper'>, VueAttributes>,
  SameSlots<WebPaper, PaperSlots, NotSlot<'Paper'>>,
  SameThemeSlots<WebPaper, VuePaper>,
  SameSlotAttributes<WebPaper, VuePaper>,
  SameStyle<WebPaper, VuePaper>,
] = [true, true, true, true, true, true]

export const appBar: [
  SameProps<
    WebAppBar,
    VueAppBar,
    keyof AppBarSlots | OwnForm<'AppBar'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAppBar, VueAppBar, VueAdd<'AppBar'>, VueAttributes>,
  SameSlots<WebAppBar, AppBarSlots, NotSlot<'AppBar'>>,
  SameThemeSlots<WebAppBar, VueAppBar>,
  SameSlotAttributes<WebAppBar, VueAppBar>,
  SameStyle<WebAppBar, VueAppBar>,
] = [true, true, true, true, true, true]

export const avatar: [
  SameProps<
    WebAvatar,
    VueAvatar,
    keyof AvatarSlots | OwnForm<'Avatar'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAvatar, VueAvatar, VueAdd<'Avatar'>, VueAttributes>,
  SameSlots<WebAvatar, AvatarSlots, NotSlot<'Avatar'>>,
  SameThemeSlots<WebAvatar, VueAvatar>,
  SameSlotAttributes<WebAvatar, VueAvatar>,
  SameStyle<WebAvatar, VueAvatar>,
] = [true, true, true, true, true, true]

export const badge: [
  SameProps<WebBadge, VueBadge, keyof BadgeSlots | OwnForm<'Badge'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebBadge, VueBadge, VueAdd<'Badge'>, VueAttributes>,
  SameSlots<WebBadge, BadgeSlots, NotSlot<'Badge'>>,
  SameThemeSlots<WebBadge, VueBadge>,
  SameSlotAttributes<WebBadge, VueBadge>,
  SameStyle<WebBadge, VueBadge>,
] = [true, true, true, true, true, true]

export const quote: [
  SameProps<WebQuote, VueQuote, keyof QuoteSlots | OwnForm<'Quote'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebQuote, VueQuote, VueAdd<'Quote'>, VueAttributes>,
  SameSlots<WebQuote, QuoteSlots, NotSlot<'Quote'>>,
  SameThemeSlots<WebQuote, VueQuote>,
  SameSlotAttributes<WebQuote, VueQuote>,
  SameStyle<WebQuote, VueQuote>,
] = [true, true, true, true, true, true]

export const backdrop: [
  SameProps<
    WebBackdrop,
    VueBackdrop,
    keyof BackdropSlots | OwnForm<'Backdrop'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebBackdrop, VueBackdrop, VueAdd<'Backdrop'>, VueAttributes>,
  SameSlots<WebBackdrop, BackdropSlots, NotSlot<'Backdrop'>>,
  SameThemeSlots<WebBackdrop, VueBackdrop>,
  SameSlotAttributes<WebBackdrop, VueBackdrop>,
  SameStyle<WebBackdrop, VueBackdrop>,
] = [true, true, true, true, true, true]

export const portal: [
  SameProps<
    WebPortal,
    VuePortal,
    keyof PortalSlots | OwnForm<'Portal'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebPortal, VuePortal, VueAdd<'Portal'>, VueAttributes>,
  SameSlots<WebPortal, PortalSlots, NotSlot<'Portal'>>,
  SameThemeSlots<WebPortal, VuePortal>,
  SameSlotAttributes<WebPortal, VuePortal>,
  SameStyle<WebPortal, VuePortal>,
] = [true, true, true, true, true, true]

export const focusTrap: [
  SameProps<
    WebFocusTrap,
    VueFocusTrap,
    keyof FocusTrapSlots | OwnForm<'FocusTrap'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebFocusTrap, VueFocusTrap, VueAdd<'FocusTrap'>, VueAttributes>,
  SameSlots<WebFocusTrap, FocusTrapSlots, NotSlot<'FocusTrap'>>,
  SameThemeSlots<WebFocusTrap, VueFocusTrap>,
  SameSlotAttributes<WebFocusTrap, VueFocusTrap>,
  SameStyle<WebFocusTrap, VueFocusTrap>,
] = [true, true, true, true, true, true]

export const pressable: [
  SameProps<
    WebPressable,
    VuePressable,
    keyof PressableSlots | OwnForm<'Pressable'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebPressable, VuePressable, VueAdd<'Pressable'>, VueButtonAttributes>,
  SameSlots<WebPressable, PressableSlots, NotSlot<'Pressable'>>,
  SameThemeSlots<WebPressable, VuePressable>,
  SameSlotAttributes<WebPressable, VuePressable>,
  SameStyle<WebPressable, VuePressable>,
  Equal<keyof PressableEmits, 'click' | 'keydown' | 'keyup'>,
] = [true, true, true, true, true, true, true]

export const link: [
  SameProps<
    WebLink,
    VueLink,
    keyof LinkSlots | OwnForm<'Link'>,
    WebAnchorAttributes<HTMLAnchorElement>
  >,
  OnlyAdds<WebLink, VueLink, VueAdd<'Link'>, VueAnchorAttributes>,
  SameSlots<WebLink, LinkSlots, NotSlot<'Link'>>,
  SameThemeSlots<WebLink, VueLink>,
  SameSlotAttributes<WebLink, VueLink>,
  SameStyle<WebLink, VueLink>,
] = [true, true, true, true, true, true]

export const buttonGroup: [
  SameProps<
    WebButtonGroup,
    VueButtonGroup,
    keyof ButtonGroupSlots | OwnForm<'ButtonGroup'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebButtonGroup, VueButtonGroup, VueAdd<'ButtonGroup'>, VueAttributes>,
  SameSlots<WebButtonGroup, ButtonGroupSlots, NotSlot<'ButtonGroup'>>,
  SameThemeSlots<WebButtonGroup, VueButtonGroup>,
  SameSlotAttributes<WebButtonGroup, VueButtonGroup>,
  SameStyle<WebButtonGroup, VueButtonGroup>,
] = [true, true, true, true, true, true]

export const fab: [
  SameProps<
    WebFab,
    VueFab,
    keyof FabSlots | OwnForm<'Fab'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebFab, VueFab, VueAdd<'Fab'>, VueButtonAttributes>,
  SameSlots<WebFab, FabSlots, NotSlot<'Fab'>>,
  SameThemeSlots<WebFab, VueFab>,
  SameSlotAttributes<WebFab, VueFab>,
  SameStyle<WebFab, VueFab>,
] = [true, true, true, true, true, true]

export const form: [
  SameProps<
    WebForm,
    VueForm,
    keyof FormSlots | OwnForm<'Form'>,
    WebFormAttributes<HTMLFormElement>
  >,
  OnlyAdds<WebForm, VueForm, VueAdd<'Form'>, VueFormAttributes>,
  SameSlots<WebForm, FormSlots, NotSlot<'Form'>>,
  SameThemeSlots<WebForm, VueForm>,
  SameSlotAttributes<WebForm, VueForm>,
  SameStyle<WebForm, VueForm>,
] = [true, true, true, true, true, true]

export const grid: [
  SameProps<WebGrid, VueGrid, keyof GridSlots | OwnForm<'Grid'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebGrid, VueGrid, VueAdd<'Grid'>, VueAttributes>,
  SameSlots<WebGrid, GridSlots, NotSlot<'Grid'>>,
  SameThemeSlots<WebGrid, VueGrid>,
  SameSlotAttributes<WebGrid, VueGrid>,
  SameStyle<WebGrid, VueGrid>,
] = [true, true, true, true, true, true]

export const scrollArea: [
  SameProps<
    WebScrollArea,
    VueScrollArea,
    keyof ScrollAreaSlots | OwnForm<'ScrollArea'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebScrollArea, VueScrollArea, VueAdd<'ScrollArea'>, VueAttributes>,
  SameSlots<WebScrollArea, ScrollAreaSlots, NotSlot<'ScrollArea'>>,
  SameThemeSlots<WebScrollArea, VueScrollArea>,
  SameSlotAttributes<WebScrollArea, VueScrollArea>,
  SameStyle<WebScrollArea, VueScrollArea>,
] = [true, true, true, true, true, true]

export const accordion: [
  SameProps<
    WebAccordion,
    VueAccordion,
    keyof AccordionSlots | OwnForm<'Accordion'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAccordion, VueAccordion, VueAdd<'Accordion'>, VueAttributes>,
  SameSlots<WebAccordion, AccordionSlots, NotSlot<'Accordion'>>,
  SameThemeSlots<WebAccordion, VueAccordion>,
  SameSlotAttributes<WebAccordion, VueAccordion>,
  SameStyle<WebAccordion, VueAccordion>,
  Equal<keyof AccordionEmits, 'change' | 'update:isExpanded'>,
] = [true, true, true, true, true, true, true]

export const accordionGroup: [
  SameProps<
    WebAccordionGroup,
    VueAccordionGroup,
    keyof AccordionGroupSlots | OwnForm<'AccordionGroup'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAccordionGroup, VueAccordionGroup, VueAdd<'AccordionGroup'>, VueAttributes>,
  SameSlots<WebAccordionGroup, AccordionGroupSlots, NotSlot<'AccordionGroup'>>,
  SameThemeSlots<WebAccordionGroup, VueAccordionGroup>,
  SameSlotAttributes<WebAccordionGroup, VueAccordionGroup>,
  SameStyle<WebAccordionGroup, VueAccordionGroup>,
] = [true, true, true, true, true, true]

export const accordionSummary: [
  SameProps<
    WebAccordionSummary,
    VueAccordionSummary,
    keyof AccordionSummarySlots | OwnForm<'AccordionSummary'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAccordionSummary, VueAccordionSummary, VueAdd<'AccordionSummary'>, VueAttributes>,
  SameSlots<WebAccordionSummary, AccordionSummarySlots, NotSlot<'AccordionSummary'>>,
  SameThemeSlots<WebAccordionSummary, VueAccordionSummary>,
  SameSlotAttributes<WebAccordionSummary, VueAccordionSummary>,
  SameStyle<WebAccordionSummary, VueAccordionSummary>,
] = [true, true, true, true, true, true]

export const accordionDetails: [
  SameProps<
    WebAccordionDetails,
    VueAccordionDetails,
    keyof AccordionDetailsSlots | OwnForm<'AccordionDetails'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAccordionDetails, VueAccordionDetails, VueAdd<'AccordionDetails'>, VueAttributes>,
  SameSlots<WebAccordionDetails, AccordionDetailsSlots, NotSlot<'AccordionDetails'>>,
  SameThemeSlots<WebAccordionDetails, VueAccordionDetails>,
  SameSlotAttributes<WebAccordionDetails, VueAccordionDetails>,
  SameStyle<WebAccordionDetails, VueAccordionDetails>,
] = [true, true, true, true, true, true]

export const accordionActions: [
  SameProps<
    WebAccordionActions,
    VueAccordionActions,
    keyof AccordionActionsSlots | OwnForm<'AccordionActions'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAccordionActions, VueAccordionActions, VueAdd<'AccordionActions'>, VueAttributes>,
  SameSlots<WebAccordionActions, AccordionActionsSlots, NotSlot<'AccordionActions'>>,
  SameThemeSlots<WebAccordionActions, VueAccordionActions>,
  SameSlotAttributes<WebAccordionActions, VueAccordionActions>,
  SameStyle<WebAccordionActions, VueAccordionActions>,
] = [true, true, true, true, true, true]

export const alert: [
  SameProps<WebAlert, VueAlert, keyof AlertSlots | OwnForm<'Alert'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebAlert, VueAlert, VueAdd<'Alert'>, VueAttributes>,
  SameSlots<WebAlert, AlertSlots, NotSlot<'Alert'>>,
  SameThemeSlots<WebAlert, VueAlert>,
  SameSlotAttributes<WebAlert, VueAlert>,
  SameStyle<WebAlert, VueAlert>,
] = [true, true, true, true, true, true]

export const alertTitle: [
  SameProps<
    WebAlertTitle,
    VueAlertTitle,
    keyof AlertTitleSlots | OwnForm<'AlertTitle'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebAlertTitle, VueAlertTitle, VueAdd<'AlertTitle'>, VueAttributes>,
  SameSlots<WebAlertTitle, AlertTitleSlots, NotSlot<'AlertTitle'>>,
  SameThemeSlots<WebAlertTitle, VueAlertTitle>,
  SameSlotAttributes<WebAlertTitle, VueAlertTitle>,
  SameStyle<WebAlertTitle, VueAlertTitle>,
] = [true, true, true, true, true, true]

export const breadcrumbs: [
  SameProps<
    WebBreadcrumbs,
    VueBreadcrumbs,
    keyof BreadcrumbsSlots | OwnForm<'Breadcrumbs'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebBreadcrumbs, VueBreadcrumbs, VueAdd<'Breadcrumbs'>, VueAttributes>,
  SameSlots<WebBreadcrumbs, BreadcrumbsSlots, NotSlot<'Breadcrumbs'>, 'collapsedIcon'>,
  SameThemeSlots<WebBreadcrumbs, VueBreadcrumbs>,
  SameSlotAttributes<WebBreadcrumbs, VueBreadcrumbs>,
  SameStyle<WebBreadcrumbs, VueBreadcrumbs>,
] = [true, true, true, true, true, true]

export const card: [
  SameProps<WebCard, VueCard, keyof CardSlots | OwnForm<'Card'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebCard, VueCard, VueAdd<'Card'>, VueAttributes>,
  SameSlots<WebCard, CardSlots, NotSlot<'Card'>>,
  SameThemeSlots<WebCard, VueCard>,
  SameSlotAttributes<WebCard, VueCard>,
  SameStyle<WebCard, VueCard>,
] = [true, true, true, true, true, true]

export const chip: [
  SameProps<WebChip, VueChip, keyof ChipSlots | OwnForm<'Chip'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebChip, VueChip, VueAdd<'Chip'>, VueAttributes>,
  SameSlots<WebChip, ChipSlots, NotSlot<'Chip'>>,
  SameThemeSlots<WebChip, VueChip>,
  SameSlotAttributes<WebChip, VueChip>,
  SameStyle<WebChip, VueChip>,
] = [true, true, true, true, true, true]

export const pagination: [
  SameProps<
    WebPagination,
    VuePagination,
    keyof PaginationSlots | OwnForm<'Pagination'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebPagination, VuePagination, VueAdd<'Pagination'>, VueAttributes>,
  SameSlots<WebPagination, PaginationSlots, NotSlot<'Pagination'>>,
  SameThemeSlots<WebPagination, VuePagination>,
  SameSlotAttributes<WebPagination, VuePagination>,
  SameStyle<WebPagination, VuePagination>,
  Equal<keyof PaginationEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const paginationItem: [
  SameProps<
    WebPaginationItem,
    VuePaginationItem,
    keyof PaginationItemSlots | OwnForm<'PaginationItem'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebPaginationItem, VuePaginationItem, VueAdd<'PaginationItem'>, VueButtonAttributes>,
  SameSlots<WebPaginationItem, PaginationItemSlots, NotSlot<'PaginationItem'>>,
  SameThemeSlots<WebPaginationItem, VuePaginationItem>,
  SameSlotAttributes<WebPaginationItem, VuePaginationItem>,
  SameStyle<WebPaginationItem, VuePaginationItem>,
] = [true, true, true, true, true, true]

export const fabMenu: [
  SameProps<
    WebFabMenu,
    VueFabMenu,
    keyof FabMenuSlots | OwnForm<'FabMenu'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebFabMenu, VueFabMenu, VueAdd<'FabMenu'>, VueAttributes>,
  SameSlots<WebFabMenu, FabMenuSlots, NotSlot<'FabMenu'>>,
  SameThemeSlots<WebFabMenu, VueFabMenu>,
  SameSlotAttributes<WebFabMenu, VueFabMenu>,
  SameStyle<WebFabMenu, VueFabMenu>,
  Equal<keyof FabMenuEmits, 'open' | 'close' | 'update:isOpen'>,
] = [true, true, true, true, true, true, true]

export const fabMenuItem: [
  SameProps<
    WebFabMenuItem,
    VueFabMenuItem,
    keyof FabMenuItemSlots | OwnForm<'FabMenuItem'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebFabMenuItem, VueFabMenuItem, VueAdd<'FabMenuItem'>, VueButtonAttributes>,
  SameSlots<WebFabMenuItem, FabMenuItemSlots, NotSlot<'FabMenuItem'>>,
  SameThemeSlots<WebFabMenuItem, VueFabMenuItem>,
  SameSlotAttributes<WebFabMenuItem, VueFabMenuItem>,
  SameStyle<WebFabMenuItem, VueFabMenuItem>,
] = [true, true, true, true, true, true]

export const navTree: [
  SameProps<
    WebNavTree,
    VueNavTree,
    keyof NavTreeSlots | OwnForm<'NavTree'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebNavTree, VueNavTree, VueAdd<'NavTree'>, VueAttributes>,
  SameSlots<WebNavTree, NavTreeSlots, NotSlot<'NavTree'>>,
  SameThemeSlots<WebNavTree, VueNavTree>,
  SameSlotAttributes<WebNavTree, VueNavTree>,
  SameStyle<WebNavTree, VueNavTree>,
] = [true, true, true, true, true, true]

export const navGroup: [
  SameProps<
    WebNavGroup,
    VueNavGroup,
    keyof NavGroupSlots | OwnForm<'NavGroup'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebNavGroup, VueNavGroup, VueAdd<'NavGroup'>, VueAttributes>,
  SameSlots<WebNavGroup, NavGroupSlots, NotSlot<'NavGroup'>>,
  SameThemeSlots<WebNavGroup, VueNavGroup>,
  SameSlotAttributes<WebNavGroup, VueNavGroup>,
  SameStyle<WebNavGroup, VueNavGroup>,
] = [true, true, true, true, true, true]

export const navLink: [
  SameProps<
    WebNavLink,
    VueNavLink,
    keyof NavLinkSlots | OwnForm<'NavLink'>,
    WebAnchorAttributes<HTMLAnchorElement>
  >,
  OnlyAdds<WebNavLink, VueNavLink, VueAdd<'NavLink'>, VueAnchorAttributes>,
  SameSlots<WebNavLink, NavLinkSlots, NotSlot<'NavLink'>>,
  SameThemeSlots<WebNavLink, VueNavLink>,
  SameSlotAttributes<WebNavLink, VueNavLink>,
  SameStyle<WebNavLink, VueNavLink>,
] = [true, true, true, true, true, true]

export const sidebar: [
  SameProps<
    WebSidebar,
    VueSidebar,
    keyof SidebarSlots | OwnForm<'Sidebar'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebSidebar, VueSidebar, VueAdd<'Sidebar'>, VueAttributes>,
  SameSlots<WebSidebar, SidebarSlots, NotSlot<'Sidebar'>>,
  SameThemeSlots<WebSidebar, VueSidebar>,
  SameSlotAttributes<WebSidebar, VueSidebar>,
  SameStyle<WebSidebar, VueSidebar>,
] = [true, true, true, true, true, true]

export const sidebarItem: [
  SameProps<
    WebSidebarItem,
    VueSidebarItem,
    keyof SidebarItemSlots | OwnForm<'SidebarItem'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebSidebarItem, VueSidebarItem, VueAdd<'SidebarItem'>, VueButtonAttributes>,
  SameSlots<WebSidebarItem, SidebarItemSlots, NotSlot<'SidebarItem'>>,
  SameThemeSlots<WebSidebarItem, VueSidebarItem>,
  SameSlotAttributes<WebSidebarItem, VueSidebarItem>,
  SameStyle<WebSidebarItem, VueSidebarItem>,
  Equal<keyof SidebarItemEmits, 'click' | 'select'>,
] = [true, true, true, true, true, true, true]

export const toggleButton: [
  SameProps<
    WebToggleButton,
    VueToggleButton,
    keyof ToggleButtonSlots | OwnForm<'ToggleButton'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebToggleButton, VueToggleButton, VueAdd<'ToggleButton'>, VueButtonAttributes>,
  SameSlots<WebToggleButton, ToggleButtonSlots, NotSlot<'ToggleButton'>>,
  SameThemeSlots<WebToggleButton, VueToggleButton>,
  SameSlotAttributes<WebToggleButton, VueToggleButton>,
  SameStyle<WebToggleButton, VueToggleButton>,
  Equal<keyof ToggleButtonEmits, 'change'>,
] = [true, true, true, true, true, true, true]

export const toggleButtonGroup: [
  SameProps<
    WebToggleButtonGroup,
    VueToggleButtonGroup,
    keyof ToggleButtonGroupSlots | OwnForm<'ToggleButtonGroup'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebToggleButtonGroup, VueToggleButtonGroup, VueAdd<'ToggleButtonGroup'>, VueAttributes>,
  SameSlots<WebToggleButtonGroup, ToggleButtonGroupSlots, NotSlot<'ToggleButtonGroup'>>,
  SameThemeSlots<WebToggleButtonGroup, VueToggleButtonGroup>,
  SameSlotAttributes<WebToggleButtonGroup, VueToggleButtonGroup>,
  SameStyle<WebToggleButtonGroup, VueToggleButtonGroup>,
  Equal<keyof ToggleButtonGroupEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const formControl: [
  SameProps<
    WebFormControl,
    VueFormControl,
    keyof FormControlSlots | OwnForm<'FormControl'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebFormControl, VueFormControl, VueAdd<'FormControl'>, VueAttributes>,
  SameSlots<WebFormControl, FormControlSlots, NotSlot<'FormControl'>>,
  SameThemeSlots<WebFormControl, VueFormControl>,
  SameSlotAttributes<WebFormControl, VueFormControl>,
  SameStyle<WebFormControl, VueFormControl>,
] = [true, true, true, true, true, true]

export const formLabel: [
  SameProps<
    WebFormLabel,
    VueFormLabel,
    keyof FormLabelSlots | OwnForm<'FormLabel'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebFormLabel, VueFormLabel, VueAdd<'FormLabel'>, VueAttributes>,
  SameSlots<WebFormLabel, FormLabelSlots, NotSlot<'FormLabel'>>,
  SameThemeSlots<WebFormLabel, VueFormLabel>,
  SameSlotAttributes<WebFormLabel, VueFormLabel>,
  SameStyle<WebFormLabel, VueFormLabel>,
] = [true, true, true, true, true, true]

export const formHelperText: [
  SameProps<
    WebFormHelperText,
    VueFormHelperText,
    keyof FormHelperTextSlots | OwnForm<'FormHelperText'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebFormHelperText, VueFormHelperText, VueAdd<'FormHelperText'>, VueAttributes>,
  SameSlots<WebFormHelperText, FormHelperTextSlots, NotSlot<'FormHelperText'>>,
  SameThemeSlots<WebFormHelperText, VueFormHelperText>,
  SameSlotAttributes<WebFormHelperText, VueFormHelperText>,
  SameStyle<WebFormHelperText, VueFormHelperText>,
] = [true, true, true, true, true, true]

export const popover: [
  SameProps<
    WebPopover,
    VuePopover,
    keyof PopoverSlots | OwnForm<'Popover'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebPopover, VuePopover, VueAdd<'Popover'>, VueAttributes>,
  SameSlots<WebPopover, PopoverSlots, NotSlot<'Popover'>>,
  SameThemeSlots<WebPopover, VuePopover>,
  SameSlotAttributes<WebPopover, VuePopover>,
  SameStyle<WebPopover, VuePopover>,
  Equal<keyof PopoverEmits, 'close' | 'update:open'>,
] = [true, true, true, true, true, true, true]

export const drawer: [
  SameProps<
    WebDrawer,
    VueDrawer,
    keyof DrawerSlots | OwnForm<'Drawer'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebDrawer, VueDrawer, VueAdd<'Drawer'>, VueAttributes>,
  SameSlots<WebDrawer, DrawerSlots, NotSlot<'Drawer'>>,
  SameThemeSlots<WebDrawer, VueDrawer>,
  SameSlotAttributes<WebDrawer, VueDrawer>,
  SameStyle<WebDrawer, VueDrawer>,
  Equal<keyof DrawerEmits, 'close' | 'update:isOpen'>,
] = [true, true, true, true, true, true, true]

export const drawerToggle: [
  SameProps<
    WebDrawerToggle,
    VueDrawerToggle,
    keyof DrawerToggleSlots | OwnForm<'DrawerToggle'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebDrawerToggle, VueDrawerToggle, VueAdd<'DrawerToggle'>, VueButtonAttributes>,
  SameSlots<WebDrawerToggle, DrawerToggleSlots, NotSlot<'DrawerToggle'>>,
  SameThemeSlots<WebDrawerToggle, VueDrawerToggle>,
  SameSlotAttributes<WebDrawerToggle, VueDrawerToggle>,
  SameStyle<WebDrawerToggle, VueDrawerToggle>,
] = [true, true, true, true, true, true]

export const snackbar: [
  SameProps<
    WebSnackbar,
    VueSnackbar,
    keyof SnackbarSlots | OwnForm<'Snackbar'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebSnackbar, VueSnackbar, VueAdd<'Snackbar'>, VueAttributes>,
  SameSlots<WebSnackbar, SnackbarSlots, NotSlot<'Snackbar'>>,
  SameThemeSlots<WebSnackbar, VueSnackbar>,
  SameSlotAttributes<WebSnackbar, VueSnackbar>,
  SameStyle<WebSnackbar, VueSnackbar>,
  Equal<keyof SnackbarEmits, 'close' | 'update:isOpen'>,
] = [true, true, true, true, true, true, true]

export const checkbox: [
  SameProps<
    WebCheckbox,
    VueCheckbox,
    keyof CheckboxSlots | OwnForm<'Checkbox'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebCheckbox, VueCheckbox, VueAdd<'Checkbox'>, VueAttributes>,
  SameSlots<WebCheckbox, CheckboxSlots, NotSlot<'Checkbox'>>,
  SameThemeSlots<WebCheckbox, VueCheckbox>,
  SameSlotAttributes<WebCheckbox, VueCheckbox>,
  SameStyle<WebCheckbox, VueCheckbox>,
  Equal<keyof CheckboxEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const radio: [
  SameProps<WebRadio, VueRadio, keyof RadioSlots | OwnForm<'Radio'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebRadio, VueRadio, VueAdd<'Radio'>, VueAttributes>,
  SameSlots<WebRadio, RadioSlots, NotSlot<'Radio'>>,
  SameThemeSlots<WebRadio, VueRadio>,
  SameSlotAttributes<WebRadio, VueRadio>,
  SameStyle<WebRadio, VueRadio>,
  Equal<keyof RadioEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const switchControl: [
  SameProps<
    WebSwitch,
    VueSwitch,
    keyof SwitchSlots | OwnForm<'Switch'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebSwitch, VueSwitch, VueAdd<'Switch'>, VueAttributes>,
  SameSlots<WebSwitch, SwitchSlots, NotSlot<'Switch'>>,
  SameThemeSlots<WebSwitch, VueSwitch>,
  SameSlotAttributes<WebSwitch, VueSwitch>,
  SameStyle<WebSwitch, VueSwitch>,
  Equal<keyof SwitchEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

// --- The inputs, the tooltip and the menus ------------------------------------------
//
// A member that is text in Vue and any node in React (Tooltip's `title`, the `emptyLabel` of the
// menus, MenuItem's `shortcut`) is a prop and a slot of the same name in Vue: the slot is checked
// with the slots, as any `ReactNode` prop, and the prop is allowed by `OnlyAdds` because React has
// the member. A slot for what React takes as an element it clones (Menu's `trigger`, ContextMenu's
// `target`) or as a function (Autocomplete's `renderOption`) is named in `SameSlots`' last argument.

export const nativeSelect: [
  SameProps<
    WebNativeSelect,
    VueNativeSelect,
    keyof NativeSelectSlots | OwnForm<'NativeSelect'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebNativeSelect, VueNativeSelect, VueAdd<'NativeSelect'>, VueAttributes>,
  SameSlots<WebNativeSelect, NativeSelectSlots, NotSlot<'NativeSelect'>>,
  SameThemeSlots<WebNativeSelect, VueNativeSelect>,
  SameSlotAttributes<WebNativeSelect, VueNativeSelect>,
  SameStyle<WebNativeSelect, VueNativeSelect>,
  Equal<keyof NativeSelectEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const numberInput: [
  SameProps<
    WebNumberInput,
    VueNumberInput,
    keyof NumberInputSlots | OwnForm<'NumberInput'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebNumberInput, VueNumberInput, VueAdd<'NumberInput'>, VueAttributes>,
  SameSlots<WebNumberInput, NumberInputSlots, NotSlot<'NumberInput'>>,
  SameThemeSlots<WebNumberInput, VueNumberInput>,
  SameSlotAttributes<WebNumberInput, VueNumberInput>,
  SameStyle<WebNumberInput, VueNumberInput>,
  Equal<keyof NumberInputEmits, 'change' | 'changeCommitted' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const rating: [
  SameProps<
    WebRating,
    VueRating,
    keyof RatingSlots | OwnForm<'Rating'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebRating, VueRating, VueAdd<'Rating'>, VueAttributes>,
  SameSlots<WebRating, RatingSlots, NotSlot<'Rating'>>,
  SameThemeSlots<WebRating, VueRating>,
  SameSlotAttributes<WebRating, VueRating>,
  SameStyle<WebRating, VueRating>,
  Equal<keyof RatingEmits, 'change' | 'changeActive' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const rangeInput: [
  SameProps<
    WebRangeInput,
    VueRangeInput,
    keyof RangeInputSlots | OwnForm<'RangeInput'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebRangeInput, VueRangeInput, VueAdd<'RangeInput'>, VueAttributes>,
  SameSlots<WebRangeInput, RangeInputSlots, NotSlot<'RangeInput'>>,
  SameThemeSlots<WebRangeInput, VueRangeInput>,
  SameSlotAttributes<WebRangeInput, VueRangeInput>,
  SameStyle<WebRangeInput, VueRangeInput>,
  Equal<keyof RangeInputEmits, 'change' | 'changeCommitted' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

// Generic in its option and in whether it takes many: compared for options that are strings, one
// at a time.
type WebStringAutocomplete = WebAutocomplete<string, false>
type VueStringAutocomplete = VueAutocomplete<string, false>
export const autocomplete: [
  SameProps<
    WebStringAutocomplete,
    VueStringAutocomplete,
    keyof AutocompleteSlots<string> | OwnForm<'Autocomplete'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebStringAutocomplete, VueStringAutocomplete, VueAdd<'Autocomplete'>, VueAttributes>,
  SameSlots<WebStringAutocomplete, AutocompleteSlots<string>, NotSlot<'Autocomplete'>, 'option'>,
  SameThemeSlots<WebStringAutocomplete, VueStringAutocomplete>,
  SameSlotAttributes<WebStringAutocomplete, VueStringAutocomplete>,
  SameStyle<WebStringAutocomplete, VueStringAutocomplete>,
  Equal<
    keyof AutocompleteEmits<string, false>,
    'change' | 'inputChange' | 'update:modelValue' | 'update:inputValue'
  >,
] = [true, true, true, true, true, true, true]

export const transferList: [
  SameProps<
    WebTransferList,
    VueTransferList,
    keyof TransferListSlots | OwnForm<'TransferList'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebTransferList, VueTransferList, VueAdd<'TransferList'>, VueAttributes>,
  SameSlots<WebTransferList, TransferListSlots, NotSlot<'TransferList'>>,
  SameThemeSlots<WebTransferList, VueTransferList>,
  SameSlotAttributes<WebTransferList, VueTransferList>,
  SameStyle<WebTransferList, VueTransferList>,
  Equal<keyof TransferListEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const tooltip: [
  SameProps<
    WebTooltip,
    VueTooltip,
    keyof TooltipSlots | OwnForm<'Tooltip'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebTooltip, VueTooltip, VueAdd<'Tooltip'>, VueAttributes>,
  SameSlots<WebTooltip, TooltipSlots, NotSlot<'Tooltip'>>,
  SameThemeSlots<WebTooltip, VueTooltip>,
  SameSlotAttributes<WebTooltip, VueTooltip>,
  SameStyle<WebTooltip, VueTooltip>,
  Equal<keyof TooltipEmits, 'open' | 'close' | 'update:isOpen'>,
] = [true, true, true, true, true, true, true]

// It renders nothing of its own: it has no element, so no attributes.
export const tooltipGroup: [
  SameProps<WebTooltipGroup, VueTooltipGroup, keyof TooltipGroupSlots | OwnForm<'TooltipGroup'>>,
  OnlyAdds<WebTooltipGroup, VueTooltipGroup, VueAdd<'TooltipGroup'>>,
  SameSlots<WebTooltipGroup, TooltipGroupSlots, NotSlot<'TooltipGroup'>>,
  SameThemeSlots<WebTooltipGroup, VueTooltipGroup>,
  SameStyle<WebTooltipGroup, VueTooltipGroup>,
] = [true, true, true, true, true]

export const menu: [
  SameProps<WebMenu, VueMenu, keyof MenuSlots | OwnForm<'Menu'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebMenu, VueMenu, VueAdd<'Menu'>, VueAttributes>,
  SameSlots<WebMenu, MenuSlots, NotSlot<'Menu'>, 'trigger'>,
  SameThemeSlots<WebMenu, VueMenu>,
  SameSlotAttributes<WebMenu, VueMenu>,
  SameStyle<WebMenu, VueMenu>,
  Equal<keyof MenuEmits, 'open' | 'close' | 'update:isOpen' | 'step' | 'select' | 'keydown'>,
] = [true, true, true, true, true, true, true]

export const contextMenu: [
  SameProps<
    WebContextMenu,
    VueContextMenu,
    keyof ContextMenuSlots | OwnForm<'ContextMenu'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebContextMenu, VueContextMenu, VueAdd<'ContextMenu'>, VueAttributes>,
  SameSlots<WebContextMenu, ContextMenuSlots, NotSlot<'ContextMenu'>, 'target'>,
  SameThemeSlots<WebContextMenu, VueContextMenu>,
  SameSlotAttributes<WebContextMenu, VueContextMenu>,
  SameStyle<WebContextMenu, VueContextMenu>,
  Equal<keyof ContextMenuEmits, 'close' | 'update:isOpen' | 'select' | 'keydown'>,
] = [true, true, true, true, true, true, true]

export const menuList: [
  SameProps<
    WebMenuList,
    VueMenuList,
    keyof MenuListSlots | OwnForm<'MenuList'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebMenuList, VueMenuList, VueAdd<'MenuList'>, VueAttributes>,
  SameSlots<WebMenuList, MenuListSlots, NotSlot<'MenuList'>>,
  SameThemeSlots<WebMenuList, VueMenuList>,
  SameSlotAttributes<WebMenuList, VueMenuList>,
  SameStyle<WebMenuList, VueMenuList>,
  Equal<keyof MenuListEmits, 'select' | 'keydown'>,
] = [true, true, true, true, true, true, true]

// Its rows only, drawn as `MenuItem`s and `MenuDivider`s: no element of its own, and no slots (Vue
// declares none, `Record<never, never>`).
export const menuItems: [
  SameProps<WebMenuItems, VueMenuItems, OwnForm<'MenuItems'>>,
  OnlyAdds<WebMenuItems, VueMenuItems, VueAdd<'MenuItems'>>,
  SameSlots<WebMenuItems, Record<never, never>, NotSlot<'MenuItems'>>,
  SameThemeSlots<WebMenuItems, VueMenuItems>,
  SameStyle<WebMenuItems, VueMenuItems>,
] = [true, true, true, true, true]

export const menuDivider: [
  SameProps<
    WebMenuDivider,
    VueMenuDivider,
    keyof MenuDividerSlots | OwnForm<'MenuDivider'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebMenuDivider, VueMenuDivider, VueAdd<'MenuDivider'>, VueAttributes>,
  SameSlots<WebMenuDivider, MenuDividerSlots, NotSlot<'MenuDivider'>>,
  SameThemeSlots<WebMenuDivider, VueMenuDivider>,
  SameSlotAttributes<WebMenuDivider, VueMenuDivider>,
  SameStyle<WebMenuDivider, VueMenuDivider>,
] = [true, true, true, true, true, true]

export const menuItem: [
  SameProps<
    WebMenuItem,
    VueMenuItem,
    keyof MenuItemSlots | OwnForm<'MenuItem'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebMenuItem, VueMenuItem, VueAdd<'MenuItem'>, VueAttributes>,
  SameSlots<WebMenuItem, MenuItemSlots, NotSlot<'MenuItem'>>,
  SameThemeSlots<WebMenuItem, VueMenuItem>,
  SameSlotAttributes<WebMenuItem, VueMenuItem>,
  SameStyle<WebMenuItem, VueMenuItem>,
  Equal<keyof MenuItemEmits, 'click' | 'select'>,
] = [true, true, true, true, true, true, true]

// --- The table -------------------------------------------------------------------

export const table: [
  SameProps<
    WebTable,
    VueTable,
    keyof TableSlots | OwnForm<'Table'>,
    WebTableAttributes<HTMLTableElement>
  >,
  OnlyAdds<WebTable, VueTable, VueAdd<'Table'>, VueTableAttributes>,
  SameSlots<WebTable, TableSlots, NotSlot<'Table'>>,
  SameThemeSlots<WebTable, VueTable>,
  SameSlotAttributes<WebTable, VueTable>,
  SameStyle<WebTable, VueTable>,
] = [true, true, true, true, true, true]

export const tableHead: [
  SameProps<
    WebTableHead,
    VueTableHead,
    keyof TableHeadSlots | OwnForm<'TableHead'>,
    WebAttributes<HTMLTableSectionElement>
  >,
  OnlyAdds<WebTableHead, VueTableHead, VueAdd<'TableHead'>, VueAttributes>,
  SameSlots<WebTableHead, TableHeadSlots, NotSlot<'TableHead'>>,
  SameThemeSlots<WebTableHead, VueTableHead>,
  SameSlotAttributes<WebTableHead, VueTableHead>,
  SameStyle<WebTableHead, VueTableHead>,
] = [true, true, true, true, true, true]

export const tableBody: [
  SameProps<
    WebTableBody,
    VueTableBody,
    keyof TableBodySlots | OwnForm<'TableBody'>,
    WebAttributes<HTMLTableSectionElement>
  >,
  OnlyAdds<WebTableBody, VueTableBody, VueAdd<'TableBody'>, VueAttributes>,
  SameSlots<WebTableBody, TableBodySlots, NotSlot<'TableBody'>>,
  SameThemeSlots<WebTableBody, VueTableBody>,
  SameSlotAttributes<WebTableBody, VueTableBody>,
  SameStyle<WebTableBody, VueTableBody>,
] = [true, true, true, true, true, true]

export const tableFooter: [
  SameProps<
    WebTableFooter,
    VueTableFooter,
    keyof TableFooterSlots | OwnForm<'TableFooter'>,
    WebAttributes<HTMLTableSectionElement>
  >,
  OnlyAdds<WebTableFooter, VueTableFooter, VueAdd<'TableFooter'>, VueAttributes>,
  SameSlots<WebTableFooter, TableFooterSlots, NotSlot<'TableFooter'>>,
  SameThemeSlots<WebTableFooter, VueTableFooter>,
  SameSlotAttributes<WebTableFooter, VueTableFooter>,
  SameStyle<WebTableFooter, VueTableFooter>,
] = [true, true, true, true, true, true]

export const tableRow: [
  SameProps<
    WebTableRow,
    VueTableRow,
    keyof TableRowSlots | OwnForm<'TableRow'>,
    WebAttributes<HTMLTableRowElement>
  >,
  OnlyAdds<WebTableRow, VueTableRow, VueAdd<'TableRow'>, VueAttributes>,
  SameSlots<WebTableRow, TableRowSlots, NotSlot<'TableRow'>>,
  SameThemeSlots<WebTableRow, VueTableRow>,
  SameSlotAttributes<WebTableRow, VueTableRow>,
  SameStyle<WebTableRow, VueTableRow>,
] = [true, true, true, true, true, true]

export const tableCell: [
  SameProps<
    WebTableCell,
    VueTableCell,
    keyof TableCellSlots | OwnForm<'TableCell'>,
    WebThAttributes<HTMLTableCellElement>
  >,
  OnlyAdds<WebTableCell, VueTableCell, VueAdd<'TableCell'>, VueThAttributes>,
  SameSlots<WebTableCell, TableCellSlots, NotSlot<'TableCell'>>,
  SameThemeSlots<WebTableCell, VueTableCell>,
  SameSlotAttributes<WebTableCell, VueTableCell>,
  SameStyle<WebTableCell, VueTableCell>,
] = [true, true, true, true, true, true]

export const tableContainer: [
  SameProps<
    WebTableContainer,
    VueTableContainer,
    keyof TableContainerSlots | OwnForm<'TableContainer'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebTableContainer, VueTableContainer, VueAdd<'TableContainer'>, VueAttributes>,
  SameSlots<WebTableContainer, TableContainerSlots, NotSlot<'TableContainer'>>,
  SameThemeSlots<WebTableContainer, VueTableContainer>,
  SameSlotAttributes<WebTableContainer, VueTableContainer>,
  SameStyle<WebTableContainer, VueTableContainer>,
] = [true, true, true, true, true, true]

export const tablePagination: [
  SameProps<
    WebTablePagination,
    VueTablePagination,
    keyof TablePaginationSlots | OwnForm<'TablePagination'>,
    WebThAttributes<HTMLTableCellElement>
  >,
  OnlyAdds<WebTablePagination, VueTablePagination, VueAdd<'TablePagination'>, VueThAttributes>,
  SameSlots<WebTablePagination, TablePaginationSlots, NotSlot<'TablePagination'>>,
  SameThemeSlots<WebTablePagination, VueTablePagination>,
  SameSlotAttributes<WebTablePagination, VueTablePagination>,
  SameStyle<WebTablePagination, VueTablePagination>,
  Equal<
    keyof TablePaginationEmits,
    'pageChange' | 'rowsPerPageChange' | 'update:page' | 'update:rowsPerPage'
  >,
] = [true, true, true, true, true, true, true]

export const tablePaginationActions: [
  SameProps<
    WebTablePaginationActions,
    VueTablePaginationActions,
    keyof TablePaginationActionsSlots | OwnForm<'TablePaginationActions'>,
    WebAttributes<HTMLDivElement>
  >,
  OnlyAdds<
    WebTablePaginationActions,
    VueTablePaginationActions,
    VueAdd<'TablePaginationActions'>,
    VueAttributes
  >,
  SameSlots<
    WebTablePaginationActions,
    TablePaginationActionsSlots,
    NotSlot<'TablePaginationActions'>
  >,
  SameThemeSlots<WebTablePaginationActions, VueTablePaginationActions>,
  SameSlotAttributes<WebTablePaginationActions, VueTablePaginationActions>,
  SameStyle<WebTablePaginationActions, VueTablePaginationActions>,
  Equal<keyof TablePaginationActionsEmits, 'pageChange' | 'update:page'>,
] = [true, true, true, true, true, true, true]

export const tableSortLabel: [
  SameProps<
    WebTableSortLabel,
    VueTableSortLabel,
    keyof TableSortLabelSlots | OwnForm<'TableSortLabel'>,
    WebButtonAttributes<HTMLButtonElement>
  >,
  OnlyAdds<WebTableSortLabel, VueTableSortLabel, VueAdd<'TableSortLabel'>, VueButtonAttributes>,
  SameSlots<WebTableSortLabel, TableSortLabelSlots, NotSlot<'TableSortLabel'>>,
  SameThemeSlots<WebTableSortLabel, VueTableSortLabel>,
  SameSlotAttributes<WebTableSortLabel, VueTableSortLabel>,
  SameStyle<WebTableSortLabel, VueTableSortLabel>,
] = [true, true, true, true, true, true]

// Generic in its rows: compared for rows of any type, as Vue types the component. It renders its
// rows only, so it has no attributes; React's `children`, a function of a row, is Vue's `default`
// scoped slot (`{ row, index }`).
type WebAnyTableControl = WebTableControl<unknown>
type VueAnyTableControl = VueTableControl<unknown>
export const tableControl: [
  SameProps<
    WebAnyTableControl,
    VueAnyTableControl,
    keyof TableControlSlots | OwnForm<'TableControl'>
  >,
  OnlyAdds<WebAnyTableControl, VueAnyTableControl, VueAdd<'TableControl'>>,
  SameSlots<WebAnyTableControl, TableControlSlots, NotSlot<'TableControl'>>,
  SameThemeSlots<WebAnyTableControl, VueAnyTableControl>,
  SameStyle<WebAnyTableControl, VueAnyTableControl>,
] = [true, true, true, true, true]

// --- The tabs --------------------------------------------------------------------

export const tabs: [
  SameProps<WebTabs, VueTabs, keyof TabsSlots | OwnForm<'Tabs'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebTabs, VueTabs, VueAdd<'Tabs'>, VueAttributes>,
  SameSlots<WebTabs, TabsSlots, NotSlot<'Tabs'>>,
  SameThemeSlots<WebTabs, VueTabs>,
  SameSlotAttributes<WebTabs, VueTabs>,
  SameStyle<WebTabs, VueTabs>,
  Equal<keyof TabsEmits, 'change' | 'update:modelValue' | 'tabClose'>,
] = [true, true, true, true, true, true, true]

export const tabList: [
  SameProps<
    WebTabList,
    VueTabList,
    keyof TabListSlots | OwnForm<'TabList'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebTabList, VueTabList, VueAdd<'TabList'>, VueAttributes>,
  SameSlots<WebTabList, TabListSlots, NotSlot<'TabList'>>,
  SameThemeSlots<WebTabList, VueTabList>,
  SameSlotAttributes<WebTabList, VueTabList>,
  SameStyle<WebTabList, VueTabList>,
  Equal<keyof TabListEmits, 'change' | 'tabClose'>,
] = [true, true, true, true, true, true, true]

// It provides the value to its tabs and panels and renders nothing of its own: no attributes.
export const tabContext: [
  SameProps<WebTabContext, VueTabContext, keyof TabContextSlots | OwnForm<'TabContext'>>,
  OnlyAdds<WebTabContext, VueTabContext, VueAdd<'TabContext'>>,
  SameSlots<WebTabContext, TabContextSlots, NotSlot<'TabContext'>>,
  SameThemeSlots<WebTabContext, VueTabContext>,
  SameSlotAttributes<WebTabContext, VueTabContext>,
  SameStyle<WebTabContext, VueTabContext>,
  Equal<keyof TabContextEmits, 'change' | 'update:modelValue'>,
] = [true, true, true, true, true, true, true]

export const tab: [
  SameProps<WebTab, VueTab, keyof TabSlots | OwnForm<'Tab'>, WebAttributes<HTMLElement>>,
  OnlyAdds<WebTab, VueTab, VueAdd<'Tab'>, VueAttributes>,
  SameSlots<WebTab, TabSlots, NotSlot<'Tab'>>,
  SameThemeSlots<WebTab, VueTab>,
  SameSlotAttributes<WebTab, VueTab>,
  SameStyle<WebTab, VueTab>,
  Equal<keyof TabEmits, 'click'>,
] = [true, true, true, true, true, true, true]

export const tabPanel: [
  SameProps<
    WebTabPanel,
    VueTabPanel,
    keyof TabPanelSlots | OwnForm<'TabPanel'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebTabPanel, VueTabPanel, VueAdd<'TabPanel'>, VueAttributes>,
  SameSlots<WebTabPanel, TabPanelSlots, NotSlot<'TabPanel'>>,
  SameThemeSlots<WebTabPanel, VueTabPanel>,
  SameSlotAttributes<WebTabPanel, VueTabPanel>,
  SameStyle<WebTabPanel, VueTabPanel>,
] = [true, true, true, true, true, true]

export const tabScrollButton: [
  SameProps<
    WebTabScrollButton,
    VueTabScrollButton,
    keyof TabScrollButtonSlots | OwnForm<'TabScrollButton'>,
    WebAttributes<HTMLElement>
  >,
  OnlyAdds<WebTabScrollButton, VueTabScrollButton, VueAdd<'TabScrollButton'>, VueAttributes>,
  SameSlots<WebTabScrollButton, TabScrollButtonSlots, NotSlot<'TabScrollButton'>>,
  SameThemeSlots<WebTabScrollButton, VueTabScrollButton>,
  SameSlotAttributes<WebTabScrollButton, VueTabScrollButton>,
  SameStyle<WebTabScrollButton, VueTabScrollButton>,
  Equal<keyof TabScrollButtonEmits, 'click'>,
] = [true, true, true, true, true, true, true]
