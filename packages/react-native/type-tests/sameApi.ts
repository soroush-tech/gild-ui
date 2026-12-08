// The props of every component of `@gild-ui/react-native` are the props of `@gild-ui/react`: one
// declaration, shared by both packages. A component whose props differ fails to compile here, named in
// the error.
//
// `style` and `slotProps` are the two members the platform types: a style is an entry of the binding's
// `StyleSheet` (a style object on a phone, a class on the web), so their entries differ in kind. What
// is checked for them is the rest of the shape: `style` is an optional member in both, and `slotProps`
// has the same slots, each with the same attributes but its style.
//
// Every component of every entry the two packages share is a row of `Components`. `PortalHost` is a
// phone's alone, and `NativeSelect` the web's alone: neither has a row.
import type { ComponentType } from 'react'
import type { ConfigureOptions as WebConfigureOptions } from '@gild-ui/react/engine'
import type { ConfigureOptions as PhoneConfigureOptions } from '@gild-ui/react-native/engine'
import type * as WebRoot from '@gild-ui/react'
import type * as PhoneRoot from '@gild-ui/react-native'
import type * as WebAccordion from '@gild-ui/react/Accordion'
import type * as PhoneAccordion from '@gild-ui/react-native/Accordion'
import type * as WebAlert from '@gild-ui/react/Alert'
import type * as PhoneAlert from '@gild-ui/react-native/Alert'
import type * as WebAppBar from '@gild-ui/react/AppBar'
import type * as PhoneAppBar from '@gild-ui/react-native/AppBar'
import type * as WebAutocomplete from '@gild-ui/react/Autocomplete'
import type * as PhoneAutocomplete from '@gild-ui/react-native/Autocomplete'
import type * as WebAvatar from '@gild-ui/react/Avatar'
import type * as PhoneAvatar from '@gild-ui/react-native/Avatar'
import type * as WebBackdrop from '@gild-ui/react/Backdrop'
import type * as PhoneBackdrop from '@gild-ui/react-native/Backdrop'
import type * as WebBadge from '@gild-ui/react/Badge'
import type * as PhoneBadge from '@gild-ui/react-native/Badge'
import type * as WebBreadcrumbs from '@gild-ui/react/Breadcrumbs'
import type * as PhoneBreadcrumbs from '@gild-ui/react-native/Breadcrumbs'
import type * as WebButton from '@gild-ui/react/Button'
import type * as PhoneButton from '@gild-ui/react-native/Button'
import type * as WebButtonGroup from '@gild-ui/react/ButtonGroup'
import type * as PhoneButtonGroup from '@gild-ui/react-native/ButtonGroup'
import type * as WebCard from '@gild-ui/react/Card'
import type * as PhoneCard from '@gild-ui/react-native/Card'
import type * as WebCheckbox from '@gild-ui/react/Checkbox'
import type * as PhoneCheckbox from '@gild-ui/react-native/Checkbox'
import type * as WebChip from '@gild-ui/react/Chip'
import type * as PhoneChip from '@gild-ui/react-native/Chip'
import type * as WebCircularProgress from '@gild-ui/react/CircularProgress'
import type * as PhoneCircularProgress from '@gild-ui/react-native/CircularProgress'
import type * as WebCollapse from '@gild-ui/react/Collapse'
import type * as PhoneCollapse from '@gild-ui/react-native/Collapse'
import type * as WebDirection from '@gild-ui/react/Direction'
import type * as PhoneDirection from '@gild-ui/react-native/Direction'
import type * as WebDrawer from '@gild-ui/react/Drawer'
import type * as PhoneDrawer from '@gild-ui/react-native/Drawer'
import type * as WebFab from '@gild-ui/react/Fab'
import type * as PhoneFab from '@gild-ui/react-native/Fab'
import type * as WebFabMenu from '@gild-ui/react/FabMenu'
import type * as PhoneFabMenu from '@gild-ui/react-native/FabMenu'
import type * as WebFade from '@gild-ui/react/Fade'
import type * as PhoneFade from '@gild-ui/react-native/Fade'
import type * as WebFlex from '@gild-ui/react/Flex'
import type * as PhoneFlex from '@gild-ui/react-native/Flex'
import type * as WebFocusTrap from '@gild-ui/react/FocusTrap'
import type * as PhoneFocusTrap from '@gild-ui/react-native/FocusTrap'
import type * as WebForm from '@gild-ui/react/Form'
import type * as PhoneForm from '@gild-ui/react-native/Form'
import type * as WebFormControl from '@gild-ui/react/FormControl'
import type * as PhoneFormControl from '@gild-ui/react-native/FormControl'
import type * as WebFormHelperText from '@gild-ui/react/FormHelperText'
import type * as PhoneFormHelperText from '@gild-ui/react-native/FormHelperText'
import type * as WebFormLabel from '@gild-ui/react/FormLabel'
import type * as PhoneFormLabel from '@gild-ui/react-native/FormLabel'
import type * as WebGrid from '@gild-ui/react/Grid'
import type * as PhoneGrid from '@gild-ui/react-native/Grid'
import type * as WebGrow from '@gild-ui/react/Grow'
import type * as PhoneGrow from '@gild-ui/react-native/Grow'
import type * as WebIcon from '@gild-ui/react/Icon'
import type * as PhoneIcon from '@gild-ui/react-native/Icon'
import type * as WebImage from '@gild-ui/react/Image'
import type * as PhoneImage from '@gild-ui/react-native/Image'
import type * as WebLinearProgress from '@gild-ui/react/LinearProgress'
import type * as PhoneLinearProgress from '@gild-ui/react-native/LinearProgress'
import type * as WebLink from '@gild-ui/react/Link'
import type * as PhoneLink from '@gild-ui/react-native/Link'
import type * as WebMenu from '@gild-ui/react/Menu'
import type * as PhoneMenu from '@gild-ui/react-native/Menu'
import type * as WebMenuItem from '@gild-ui/react/MenuItem'
import type * as PhoneMenuItem from '@gild-ui/react-native/MenuItem'
import type * as WebModal from '@gild-ui/react/Modal'
import type * as PhoneModal from '@gild-ui/react-native/Modal'
import type * as WebNavTree from '@gild-ui/react/NavTree'
import type * as PhoneNavTree from '@gild-ui/react-native/NavTree'
import type * as WebNumberInput from '@gild-ui/react/NumberInput'
import type * as PhoneNumberInput from '@gild-ui/react-native/NumberInput'
import type * as WebPagination from '@gild-ui/react/Pagination'
import type * as PhonePagination from '@gild-ui/react-native/Pagination'
import type * as WebPaper from '@gild-ui/react/Paper'
import type * as PhonePaper from '@gild-ui/react-native/Paper'
import type * as WebPopover from '@gild-ui/react/Popover'
import type * as PhonePopover from '@gild-ui/react-native/Popover'
import type * as WebPortal from '@gild-ui/react/Portal'
import type * as PhonePortal from '@gild-ui/react-native/Portal'
import type * as WebPressable from '@gild-ui/react/Pressable'
import type * as PhonePressable from '@gild-ui/react-native/Pressable'
import type * as WebQuote from '@gild-ui/react/Quote'
import type * as PhoneQuote from '@gild-ui/react-native/Quote'
import type * as WebRadio from '@gild-ui/react/Radio'
import type * as PhoneRadio from '@gild-ui/react-native/Radio'
import type * as WebRangeInput from '@gild-ui/react/RangeInput'
import type * as PhoneRangeInput from '@gild-ui/react-native/RangeInput'
import type * as WebRating from '@gild-ui/react/Rating'
import type * as PhoneRating from '@gild-ui/react-native/Rating'
import type * as WebScrollArea from '@gild-ui/react/ScrollArea'
import type * as PhoneScrollArea from '@gild-ui/react-native/ScrollArea'
import type * as WebSelect from '@gild-ui/react/Select'
import type * as PhoneSelect from '@gild-ui/react-native/Select'
import type * as WebSidebar from '@gild-ui/react/Sidebar'
import type * as PhoneSidebar from '@gild-ui/react-native/Sidebar'
import type * as WebSkeleton from '@gild-ui/react/Skeleton'
import type * as PhoneSkeleton from '@gild-ui/react-native/Skeleton'
import type * as WebSlide from '@gild-ui/react/Slide'
import type * as PhoneSlide from '@gild-ui/react-native/Slide'
import type * as WebSnackbar from '@gild-ui/react/Snackbar'
import type * as PhoneSnackbar from '@gild-ui/react-native/Snackbar'
import type * as WebSwitch from '@gild-ui/react/Switch'
import type * as PhoneSwitch from '@gild-ui/react-native/Switch'
import type * as WebTable from '@gild-ui/react/Table'
import type * as PhoneTable from '@gild-ui/react-native/Table'
import type * as WebTabs from '@gild-ui/react/Tabs'
import type * as PhoneTabs from '@gild-ui/react-native/Tabs'
import type * as WebTextInput from '@gild-ui/react/TextInput'
import type * as PhoneTextInput from '@gild-ui/react-native/TextInput'
import type * as WebToggleButton from '@gild-ui/react/ToggleButton'
import type * as PhoneToggleButton from '@gild-ui/react-native/ToggleButton'
import type * as WebTooltip from '@gild-ui/react/Tooltip'
import type * as PhoneTooltip from '@gild-ui/react-native/Tooltip'
import type * as WebTransferList from '@gild-ui/react/TransferList'
import type * as PhoneTransferList from '@gild-ui/react-native/TransferList'
import type * as WebTypography from '@gild-ui/react/Typography'
import type * as PhoneTypography from '@gild-ui/react-native/Typography'
import type * as WebView from '@gild-ui/react/View'
import type * as PhoneView from '@gild-ui/react-native/View'
import type * as WebZoom from '@gild-ui/react/Zoom'
import type * as PhoneZoom from '@gild-ui/react-native/Zoom'

// A component: its props on the web, and on a phone.
type Components = {
  Accordion: [WebAccordion.AccordionProps, PhoneAccordion.AccordionProps]
  AccordionActions: [WebAccordion.AccordionActionsProps, PhoneAccordion.AccordionActionsProps]
  AccordionDetails: [WebAccordion.AccordionDetailsProps, PhoneAccordion.AccordionDetailsProps]
  AccordionGroup: [WebAccordion.AccordionGroupProps, PhoneAccordion.AccordionGroupProps]
  AccordionSummary: [WebAccordion.AccordionSummaryProps, PhoneAccordion.AccordionSummaryProps]
  Alert: [WebAlert.AlertProps, PhoneAlert.AlertProps]
  AlertTitle: [WebAlert.AlertTitleProps, PhoneAlert.AlertTitleProps]
  AppBar: [WebAppBar.AppBarProps, PhoneAppBar.AppBarProps]
  Autocomplete: [WebAutocomplete.AutocompleteProps, PhoneAutocomplete.AutocompleteProps]
  Avatar: [WebAvatar.AvatarProps, PhoneAvatar.AvatarProps]
  Backdrop: [WebBackdrop.BackdropProps, PhoneBackdrop.BackdropProps]
  Badge: [WebBadge.BadgeProps, PhoneBadge.BadgeProps]
  Breadcrumbs: [WebBreadcrumbs.BreadcrumbsProps, PhoneBreadcrumbs.BreadcrumbsProps]
  Button: [WebButton.ButtonProps, PhoneButton.ButtonProps]
  ButtonGroup: [WebButtonGroup.ButtonGroupProps, PhoneButtonGroup.ButtonGroupProps]
  Card: [WebCard.CardProps, PhoneCard.CardProps]
  Checkbox: [WebCheckbox.CheckboxProps, PhoneCheckbox.CheckboxProps]
  Chip: [WebChip.ChipProps, PhoneChip.ChipProps]
  CircularProgress: [
    WebCircularProgress.CircularProgressProps,
    PhoneCircularProgress.CircularProgressProps,
  ]
  Collapse: [WebCollapse.CollapseProps, PhoneCollapse.CollapseProps]
  Direction: [WebDirection.DirectionProps, PhoneDirection.DirectionProps]
  Drawer: [WebDrawer.DrawerProps, PhoneDrawer.DrawerProps]
  DrawerToggle: [WebDrawer.DrawerToggleProps, PhoneDrawer.DrawerToggleProps]
  Fab: [WebFab.FabProps, PhoneFab.FabProps]
  FabMenu: [WebFabMenu.FabMenuProps, PhoneFabMenu.FabMenuProps]
  FabMenuItem: [WebFabMenu.FabMenuItemProps, PhoneFabMenu.FabMenuItemProps]
  Fade: [WebFade.FadeProps, PhoneFade.FadeProps]
  Flex: [WebFlex.FlexProps, PhoneFlex.FlexProps]
  FocusTrap: [WebFocusTrap.FocusTrapProps, PhoneFocusTrap.FocusTrapProps]
  Form: [WebForm.FormProps, PhoneForm.FormProps]
  FormControl: [WebFormControl.FormControlProps, PhoneFormControl.FormControlProps]
  FormHelperText: [WebFormHelperText.FormHelperTextProps, PhoneFormHelperText.FormHelperTextProps]
  FormLabel: [WebFormLabel.FormLabelProps, PhoneFormLabel.FormLabelProps]
  Grid: [WebGrid.GridProps, PhoneGrid.GridProps]
  Grow: [WebGrow.GrowProps, PhoneGrow.GrowProps]
  Icon: [WebIcon.IconProps, PhoneIcon.IconProps]
  Image: [WebImage.ImageProps, PhoneImage.ImageProps]
  LinearProgress: [WebLinearProgress.LinearProgressProps, PhoneLinearProgress.LinearProgressProps]
  Link: [WebLink.LinkProps, PhoneLink.LinkProps]
  ContextMenu: [WebMenu.ContextMenuProps, PhoneMenu.ContextMenuProps]
  Menu: [WebMenu.MenuProps, PhoneMenu.MenuProps]
  MenuDivider: [WebMenu.MenuDividerProps, PhoneMenu.MenuDividerProps]
  MenuItems: [WebMenu.MenuItemsProps, PhoneMenu.MenuItemsProps]
  MenuList: [WebMenu.MenuListProps, PhoneMenu.MenuListProps]
  MenuItem: [WebMenuItem.MenuItemProps, PhoneMenuItem.MenuItemProps]
  Modal: [WebModal.ModalProps, PhoneModal.ModalProps]
  NavGroup: [WebNavTree.NavGroupProps, PhoneNavTree.NavGroupProps]
  NavLink: [WebNavTree.NavLinkProps, PhoneNavTree.NavLinkProps]
  NavTree: [WebNavTree.NavTreeProps, PhoneNavTree.NavTreeProps]
  NumberInput: [WebNumberInput.NumberInputProps, PhoneNumberInput.NumberInputProps]
  Pagination: [WebPagination.PaginationProps, PhonePagination.PaginationProps]
  PaginationItem: [WebPagination.PaginationItemProps, PhonePagination.PaginationItemProps]
  Paper: [WebPaper.PaperProps, PhonePaper.PaperProps]
  Popover: [WebPopover.PopoverProps, PhonePopover.PopoverProps]
  Portal: [WebPortal.PortalProps, PhonePortal.PortalProps]
  Pressable: [WebPressable.PressableProps, PhonePressable.PressableProps]
  Quote: [WebQuote.QuoteProps, PhoneQuote.QuoteProps]
  Radio: [WebRadio.RadioProps, PhoneRadio.RadioProps]
  RangeInput: [WebRangeInput.RangeInputProps, PhoneRangeInput.RangeInputProps]
  Rating: [WebRating.RatingProps, PhoneRating.RatingProps]
  ScrollArea: [WebScrollArea.ScrollAreaProps, PhoneScrollArea.ScrollAreaProps]
  Select: [WebSelect.SelectProps, PhoneSelect.SelectProps]
  Sidebar: [WebSidebar.SidebarProps, PhoneSidebar.SidebarProps]
  SidebarItem: [WebSidebar.SidebarItemProps, PhoneSidebar.SidebarItemProps]
  Skeleton: [WebSkeleton.SkeletonProps, PhoneSkeleton.SkeletonProps]
  Slide: [WebSlide.SlideProps, PhoneSlide.SlideProps]
  Snackbar: [WebSnackbar.SnackbarProps, PhoneSnackbar.SnackbarProps]
  Switch: [WebSwitch.SwitchProps, PhoneSwitch.SwitchProps]
  Table: [WebTable.TableProps, PhoneTable.TableProps]
  TableBody: [WebTable.TableBodyProps, PhoneTable.TableBodyProps]
  TableCell: [WebTable.TableCellProps, PhoneTable.TableCellProps]
  TableContainer: [WebTable.TableContainerProps, PhoneTable.TableContainerProps]
  // Generic over its rows: compared for a row of any shape.
  TableControl: [WebTable.TableControlProps<object>, PhoneTable.TableControlProps<object>]
  TableFooter: [WebTable.TableFooterProps, PhoneTable.TableFooterProps]
  TableHead: [WebTable.TableHeadProps, PhoneTable.TableHeadProps]
  TablePagination: [WebTable.TablePaginationProps, PhoneTable.TablePaginationProps]
  TablePaginationActions: [
    WebTable.TablePaginationActionsProps,
    PhoneTable.TablePaginationActionsProps,
  ]
  TableRow: [WebTable.TableRowProps, PhoneTable.TableRowProps]
  TableSortLabel: [WebTable.TableSortLabelProps, PhoneTable.TableSortLabelProps]
  Tab: [WebTabs.TabProps, PhoneTabs.TabProps]
  TabContext: [WebTabs.TabContextProps, PhoneTabs.TabContextProps]
  TabList: [WebTabs.TabListProps, PhoneTabs.TabListProps]
  TabPanel: [WebTabs.TabPanelProps, PhoneTabs.TabPanelProps]
  TabScrollButton: [WebTabs.TabScrollButtonProps, PhoneTabs.TabScrollButtonProps]
  Tabs: [WebTabs.TabsProps, PhoneTabs.TabsProps]
  TextInput: [WebTextInput.TextInputProps, PhoneTextInput.TextInputProps]
  ToggleButton: [WebToggleButton.ToggleButtonProps, PhoneToggleButton.ToggleButtonProps]
  ToggleButtonGroup: [
    WebToggleButton.ToggleButtonGroupProps,
    PhoneToggleButton.ToggleButtonGroupProps,
  ]
  Tooltip: [WebTooltip.TooltipProps, PhoneTooltip.TooltipProps]
  TooltipGroup: [WebTooltip.TooltipGroupProps, PhoneTooltip.TooltipGroupProps]
  TransferList: [WebTransferList.TransferListProps, PhoneTransferList.TransferListProps]
  Typography: [WebTypography.TypographyProps, PhoneTypography.TypographyProps]
  View: [WebView.ViewProps, PhoneView.ViewProps]
  Zoom: [WebZoom.ZoomProps, PhoneZoom.ZoomProps]
}

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

type PlatformMembers = 'style' | 'slotProps'
// The props a component passes to a part of it (`iconProps`, `titleProps`, ...) have a `style` too, as
// have those of a component it is given to draw a part with (`slots.scrollButton`).
type Part<Value> =
  Value extends ComponentType<infer Props>
    ? ComponentType<Omit<Props, 'style'>>
    : Value extends object
      ? 'style' extends keyof Value
        ? Omit<Value, 'style'>
        : Value
      : Value
type Unstyled<Value> =
  Value extends ComponentType<never>
    ? Part<Value>
    : Value extends (...args: never[]) => unknown
      ? Value
      : Value extends object
        ? 'style' extends keyof Value
          ? Omit<Value, 'style'>
          : { [K in keyof Value]: Part<Value[K]> }
        : Value
type Shape<Props> = { [K in keyof Omit<Props, PlatformMembers>]: Unstyled<Props[K]> }
type SameProps<Web, Phone> = Equal<Shape<Web>, Shape<Phone>>
// The slots of `slotProps`: none for a component whose only slot is its root (it takes no `slotProps`).
type Slots<Props> = Props extends { slotProps?: infer Slot } ? keyof NonNullable<Slot> : never
// The attributes of a slot other than its style are the same: `className`, `data-*` and `aria-*`.
type SlotAttributes<Props> = Props extends { slotProps?: infer Slot }
  ? { [S in keyof NonNullable<Slot>]: Omit<NonNullable<NonNullable<Slot>[S]>, 'style'> }
  : never
type SameSlots<Web, Phone> =
  Equal<Slots<Web>, Slots<Phone>> extends true
    ? Equal<SlotAttributes<Web>, SlotAttributes<Phone>>
    : false
// Optional in both, as an object with neither is a valid set of props; or in neither, as `Direction`
// takes none.
type StyleMember<Props> = 'style' extends keyof Props
  ? undefined extends Props['style' & keyof Props]
    ? 'optional'
    : 'required'
  : 'none'

type Every<Check> = { [C in keyof Components]: Check }
declare const sameProps: { [C in keyof Components]: SameProps<Components[C][0], Components[C][1]> }
declare const sameSlots: { [C in keyof Components]: SameSlots<Components[C][0], Components[C][1]> }
declare const styleMembers: {
  [C in keyof Components]: [StyleMember<Components[C][0]>, StyleMember<Components[C][1]>]
}

export const everyProps: Every<true> = sameProps
export const everySlots: Every<true> = sameSlots
export const everyStyle: Every<['optional', 'optional'] | ['none', 'none']> = styleMembers

// The types that name a component's parts for the theme are the same declarations. The options of
// `configure` are too, but the plugins, typed by each binding, and `animated`, the motion driver a phone
// alone has.
export const sameThemeTypes: [
  Equal<WebView.ViewOwnerState, PhoneView.ViewOwnerState>,
  Equal<WebView.ViewSlot, PhoneView.ViewSlot>,
  Equal<WebView.ViewColorToken, PhoneView.ViewColorToken>,
  Equal<Omit<WebConfigureOptions, 'plugins'>, Omit<PhoneConfigureOptions, 'plugins' | 'animated'>>,
  // The theme switch: the provider given `themes`, and the hook.
  Equal<SetForm<typeof WebRoot.ThemeProvider>, SetForm<typeof PhoneRoot.ThemeProvider>>,
  Equal<typeof WebRoot.useSwitchTheme, typeof PhoneRoot.useSwitchTheme>,
] = [true, true, true, true, true, true]

/** The props of the provider's first form, the one given `themes`. */
type SetForm<Provider> = Provider extends {
  (props: infer Props): unknown
  (props: never): unknown
}
  ? Props
  : never
