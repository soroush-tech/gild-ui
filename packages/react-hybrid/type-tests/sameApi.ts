// The props of every component of `@gild-ui/react-hybrid` are the props of `@gild-ui/react`: one
// declaration (the web's `<Name>.types.ts`), read through the built declarations of both packages. A
// component whose props differ fails to compile here, named in the error.
//
// `style` and `slotProps` are the two members the platform types: a style is an entry of the hybrid
// `StyleSheet`, so their entries differ in kind. What is checked for them is the rest of the shape:
// `style` is an optional member in both, and `slotProps` has the same slots, each with the same
// attributes but its style. The props of the component itself are checked too, by name: the hybrid adds
// none (the engine's `pressed`, `hovered`, `focused`) and drops none (`as`, `ref`).
//
// Every component of every entry the two packages share is a row of `Components`: each component task
// adds its rows.
import type { ComponentProps, ComponentType } from 'react'
import type { ConfigureOptions as WebConfigureOptions } from '@gild-ui/react/engine'
import type { ConfigureOptions as HybridConfigureOptions } from '@gild-ui/react-hybrid/engine'
import type * as WebRoot from '@gild-ui/react'
import type * as HybridRoot from '@gild-ui/react-hybrid'
import type * as WebAccordion from '@gild-ui/react/Accordion'
import type * as HybridAccordion from '@gild-ui/react-hybrid/Accordion'
import type * as WebAlert from '@gild-ui/react/Alert'
import type * as HybridAlert from '@gild-ui/react-hybrid/Alert'
import type * as WebAppBar from '@gild-ui/react/AppBar'
import type * as HybridAppBar from '@gild-ui/react-hybrid/AppBar'
import type * as WebAutocomplete from '@gild-ui/react/Autocomplete'
import type * as HybridAutocomplete from '@gild-ui/react-hybrid/Autocomplete'
import type * as WebAvatar from '@gild-ui/react/Avatar'
import type * as HybridAvatar from '@gild-ui/react-hybrid/Avatar'
import type * as WebBackdrop from '@gild-ui/react/Backdrop'
import type * as HybridBackdrop from '@gild-ui/react-hybrid/Backdrop'
import type * as WebBadge from '@gild-ui/react/Badge'
import type * as HybridBadge from '@gild-ui/react-hybrid/Badge'
import type * as WebBreadcrumbs from '@gild-ui/react/Breadcrumbs'
import type * as HybridBreadcrumbs from '@gild-ui/react-hybrid/Breadcrumbs'
import type * as WebButton from '@gild-ui/react/Button'
import type * as HybridButton from '@gild-ui/react-hybrid/Button'
import type * as WebButtonGroup from '@gild-ui/react/ButtonGroup'
import type * as HybridButtonGroup from '@gild-ui/react-hybrid/ButtonGroup'
import type * as WebCard from '@gild-ui/react/Card'
import type * as HybridCard from '@gild-ui/react-hybrid/Card'
import type * as WebCheckbox from '@gild-ui/react/Checkbox'
import type * as HybridCheckbox from '@gild-ui/react-hybrid/Checkbox'
import type * as WebChip from '@gild-ui/react/Chip'
import type * as HybridChip from '@gild-ui/react-hybrid/Chip'
import type * as WebCircularProgress from '@gild-ui/react/CircularProgress'
import type * as HybridCircularProgress from '@gild-ui/react-hybrid/CircularProgress'
import type * as WebCollapse from '@gild-ui/react/Collapse'
import type * as HybridCollapse from '@gild-ui/react-hybrid/Collapse'
import type * as WebDirection from '@gild-ui/react/Direction'
import type * as HybridDirection from '@gild-ui/react-hybrid/Direction'
import type * as WebDrawer from '@gild-ui/react/Drawer'
import type * as HybridDrawer from '@gild-ui/react-hybrid/Drawer'
import type * as WebFab from '@gild-ui/react/Fab'
import type * as HybridFab from '@gild-ui/react-hybrid/Fab'
import type * as WebFabMenu from '@gild-ui/react/FabMenu'
import type * as HybridFabMenu from '@gild-ui/react-hybrid/FabMenu'
import type * as WebFade from '@gild-ui/react/Fade'
import type * as HybridFade from '@gild-ui/react-hybrid/Fade'
import type * as WebFlex from '@gild-ui/react/Flex'
import type * as HybridFlex from '@gild-ui/react-hybrid/Flex'
import type * as WebFocusTrap from '@gild-ui/react/FocusTrap'
import type * as HybridFocusTrap from '@gild-ui/react-hybrid/FocusTrap'
import type * as WebForm from '@gild-ui/react/Form'
import type * as HybridForm from '@gild-ui/react-hybrid/Form'
import type * as WebFormControl from '@gild-ui/react/FormControl'
import type * as HybridFormControl from '@gild-ui/react-hybrid/FormControl'
import type * as WebFormHelperText from '@gild-ui/react/FormHelperText'
import type * as HybridFormHelperText from '@gild-ui/react-hybrid/FormHelperText'
import type * as WebFormLabel from '@gild-ui/react/FormLabel'
import type * as HybridFormLabel from '@gild-ui/react-hybrid/FormLabel'
import type * as WebGrid from '@gild-ui/react/Grid'
import type * as HybridGrid from '@gild-ui/react-hybrid/Grid'
import type * as WebGrow from '@gild-ui/react/Grow'
import type * as HybridGrow from '@gild-ui/react-hybrid/Grow'
import type * as WebIcon from '@gild-ui/react/Icon'
import type * as HybridIcon from '@gild-ui/react-hybrid/Icon'
import type * as WebImage from '@gild-ui/react/Image'
import type * as HybridImage from '@gild-ui/react-hybrid/Image'
import type * as WebLinearProgress from '@gild-ui/react/LinearProgress'
import type * as HybridLinearProgress from '@gild-ui/react-hybrid/LinearProgress'
import type * as WebLink from '@gild-ui/react/Link'
import type * as HybridLink from '@gild-ui/react-hybrid/Link'
import type * as WebMenu from '@gild-ui/react/Menu'
import type * as HybridMenu from '@gild-ui/react-hybrid/Menu'
import type * as WebMenuItem from '@gild-ui/react/MenuItem'
import type * as HybridMenuItem from '@gild-ui/react-hybrid/MenuItem'
import type * as WebModal from '@gild-ui/react/Modal'
import type * as HybridModal from '@gild-ui/react-hybrid/Modal'
import type * as WebNativeSelect from '@gild-ui/react/NativeSelect'
import type * as HybridNativeSelect from '@gild-ui/react-hybrid/NativeSelect'
import type * as WebNavTree from '@gild-ui/react/NavTree'
import type * as HybridNavTree from '@gild-ui/react-hybrid/NavTree'
import type * as WebNumberInput from '@gild-ui/react/NumberInput'
import type * as HybridNumberInput from '@gild-ui/react-hybrid/NumberInput'
import type * as WebPagination from '@gild-ui/react/Pagination'
import type * as HybridPagination from '@gild-ui/react-hybrid/Pagination'
import type * as WebPaper from '@gild-ui/react/Paper'
import type * as HybridPaper from '@gild-ui/react-hybrid/Paper'
import type * as WebPopover from '@gild-ui/react/Popover'
import type * as HybridPopover from '@gild-ui/react-hybrid/Popover'
import type * as WebPortal from '@gild-ui/react/Portal'
import type * as HybridPortal from '@gild-ui/react-hybrid/Portal'
import type * as WebPressable from '@gild-ui/react/Pressable'
import type * as HybridPressable from '@gild-ui/react-hybrid/Pressable'
import type * as WebQuote from '@gild-ui/react/Quote'
import type * as HybridQuote from '@gild-ui/react-hybrid/Quote'
import type * as WebRadio from '@gild-ui/react/Radio'
import type * as HybridRadio from '@gild-ui/react-hybrid/Radio'
import type * as WebRangeInput from '@gild-ui/react/RangeInput'
import type * as HybridRangeInput from '@gild-ui/react-hybrid/RangeInput'
import type * as WebRating from '@gild-ui/react/Rating'
import type * as HybridRating from '@gild-ui/react-hybrid/Rating'
import type * as WebScrollArea from '@gild-ui/react/ScrollArea'
import type * as HybridScrollArea from '@gild-ui/react-hybrid/ScrollArea'
import type * as WebSelect from '@gild-ui/react/Select'
import type * as HybridSelect from '@gild-ui/react-hybrid/Select'
import type * as WebSidebar from '@gild-ui/react/Sidebar'
import type * as HybridSidebar from '@gild-ui/react-hybrid/Sidebar'
import type * as WebSkeleton from '@gild-ui/react/Skeleton'
import type * as HybridSkeleton from '@gild-ui/react-hybrid/Skeleton'
import type * as WebSlide from '@gild-ui/react/Slide'
import type * as HybridSlide from '@gild-ui/react-hybrid/Slide'
import type * as WebSnackbar from '@gild-ui/react/Snackbar'
import type * as HybridSnackbar from '@gild-ui/react-hybrid/Snackbar'
import type * as WebSwitch from '@gild-ui/react/Switch'
import type * as HybridSwitch from '@gild-ui/react-hybrid/Switch'
import type * as WebTable from '@gild-ui/react/Table'
import type * as HybridTable from '@gild-ui/react-hybrid/Table'
import type * as WebTabs from '@gild-ui/react/Tabs'
import type * as HybridTabs from '@gild-ui/react-hybrid/Tabs'
import type * as WebTextInput from '@gild-ui/react/TextInput'
import type * as HybridTextInput from '@gild-ui/react-hybrid/TextInput'
import type * as WebThemeProvider from '@gild-ui/react/ThemeProvider'
import type * as HybridThemeProvider from '@gild-ui/react-hybrid/ThemeProvider'
import type * as WebToggleButton from '@gild-ui/react/ToggleButton'
import type * as HybridToggleButton from '@gild-ui/react-hybrid/ToggleButton'
import type * as WebTooltip from '@gild-ui/react/Tooltip'
import type * as HybridTooltip from '@gild-ui/react-hybrid/Tooltip'
import type * as WebTransferList from '@gild-ui/react/TransferList'
import type * as HybridTransferList from '@gild-ui/react-hybrid/TransferList'
import type * as WebTypography from '@gild-ui/react/Typography'
import type * as HybridTypography from '@gild-ui/react-hybrid/Typography'
import type * as WebView from '@gild-ui/react/View'
import type * as HybridView from '@gild-ui/react-hybrid/View'
import type * as WebZoom from '@gild-ui/react/Zoom'
import type * as HybridZoom from '@gild-ui/react-hybrid/Zoom'

// A component: its props, and the component, on the web and in the hybrid package.
type Components = {
  Accordion: [WebAccordion.AccordionProps, HybridAccordion.AccordionProps]
  AccordionActions: [WebAccordion.AccordionActionsProps, HybridAccordion.AccordionActionsProps]
  AccordionDetails: [WebAccordion.AccordionDetailsProps, HybridAccordion.AccordionDetailsProps]
  AccordionGroup: [WebAccordion.AccordionGroupProps, HybridAccordion.AccordionGroupProps]
  AccordionSummary: [WebAccordion.AccordionSummaryProps, HybridAccordion.AccordionSummaryProps]
  Alert: [WebAlert.AlertProps, HybridAlert.AlertProps]
  AlertTitle: [WebAlert.AlertTitleProps, HybridAlert.AlertTitleProps]
  AppBar: [WebAppBar.AppBarProps, HybridAppBar.AppBarProps]
  Autocomplete: [WebAutocomplete.AutocompleteProps, HybridAutocomplete.AutocompleteProps]
  Avatar: [WebAvatar.AvatarProps, HybridAvatar.AvatarProps]
  Backdrop: [WebBackdrop.BackdropProps, HybridBackdrop.BackdropProps]
  Badge: [WebBadge.BadgeProps, HybridBadge.BadgeProps]
  Breadcrumbs: [WebBreadcrumbs.BreadcrumbsProps, HybridBreadcrumbs.BreadcrumbsProps]
  Button: [WebButton.ButtonProps, HybridButton.ButtonProps]
  ButtonGroup: [WebButtonGroup.ButtonGroupProps, HybridButtonGroup.ButtonGroupProps]
  Card: [WebCard.CardProps, HybridCard.CardProps]
  Checkbox: [WebCheckbox.CheckboxProps, HybridCheckbox.CheckboxProps]
  Chip: [WebChip.ChipProps, HybridChip.ChipProps]
  CircularProgress: [
    WebCircularProgress.CircularProgressProps,
    HybridCircularProgress.CircularProgressProps,
  ]
  Collapse: [WebCollapse.CollapseProps, HybridCollapse.CollapseProps]
  ContextMenu: [WebMenu.ContextMenuProps, HybridMenu.ContextMenuProps]
  Direction: [WebDirection.DirectionProps, HybridDirection.DirectionProps]
  Drawer: [WebDrawer.DrawerProps, HybridDrawer.DrawerProps]
  DrawerToggle: [WebDrawer.DrawerToggleProps, HybridDrawer.DrawerToggleProps]
  Fab: [WebFab.FabProps, HybridFab.FabProps]
  FabMenu: [WebFabMenu.FabMenuProps, HybridFabMenu.FabMenuProps]
  FabMenuItem: [WebFabMenu.FabMenuItemProps, HybridFabMenu.FabMenuItemProps]
  Fade: [WebFade.FadeProps, HybridFade.FadeProps]
  Flex: [WebFlex.FlexProps, HybridFlex.FlexProps]
  FocusTrap: [WebFocusTrap.FocusTrapProps, HybridFocusTrap.FocusTrapProps]
  Form: [WebForm.FormProps, HybridForm.FormProps]
  FormControl: [WebFormControl.FormControlProps, HybridFormControl.FormControlProps]
  FormHelperText: [WebFormHelperText.FormHelperTextProps, HybridFormHelperText.FormHelperTextProps]
  FormLabel: [WebFormLabel.FormLabelProps, HybridFormLabel.FormLabelProps]
  Grid: [WebGrid.GridProps, HybridGrid.GridProps]
  Grow: [WebGrow.GrowProps, HybridGrow.GrowProps]
  Icon: [WebIcon.IconProps, HybridIcon.IconProps]
  Image: [WebImage.ImageProps, HybridImage.ImageProps]
  LinearProgress: [WebLinearProgress.LinearProgressProps, HybridLinearProgress.LinearProgressProps]
  Link: [WebLink.LinkProps, HybridLink.LinkProps]
  Menu: [WebMenu.MenuProps, HybridMenu.MenuProps]
  MenuDivider: [WebMenu.MenuDividerProps, HybridMenu.MenuDividerProps]
  MenuItem: [WebMenuItem.MenuItemProps, HybridMenuItem.MenuItemProps]
  MenuItems: [WebMenu.MenuItemsProps, HybridMenu.MenuItemsProps]
  MenuList: [WebMenu.MenuListProps, HybridMenu.MenuListProps]
  Modal: [WebModal.ModalProps, HybridModal.ModalProps]
  NativeSelect: [WebNativeSelect.NativeSelectProps, HybridNativeSelect.NativeSelectProps]
  NavGroup: [WebNavTree.NavGroupProps, HybridNavTree.NavGroupProps]
  NavLink: [WebNavTree.NavLinkProps, HybridNavTree.NavLinkProps]
  NavTree: [WebNavTree.NavTreeProps, HybridNavTree.NavTreeProps]
  NumberInput: [WebNumberInput.NumberInputProps, HybridNumberInput.NumberInputProps]
  Pagination: [WebPagination.PaginationProps, HybridPagination.PaginationProps]
  PaginationItem: [WebPagination.PaginationItemProps, HybridPagination.PaginationItemProps]
  Paper: [WebPaper.PaperProps, HybridPaper.PaperProps]
  Popover: [WebPopover.PopoverProps, HybridPopover.PopoverProps]
  Portal: [WebPortal.PortalProps, HybridPortal.PortalProps]
  Pressable: [WebPressable.PressableProps, HybridPressable.PressableProps]
  Quote: [WebQuote.QuoteProps, HybridQuote.QuoteProps]
  Radio: [WebRadio.RadioProps, HybridRadio.RadioProps]
  RangeInput: [WebRangeInput.RangeInputProps, HybridRangeInput.RangeInputProps]
  Rating: [WebRating.RatingProps, HybridRating.RatingProps]
  ScrollArea: [WebScrollArea.ScrollAreaProps, HybridScrollArea.ScrollAreaProps]
  Select: [WebSelect.SelectProps, HybridSelect.SelectProps]
  Sidebar: [WebSidebar.SidebarProps, HybridSidebar.SidebarProps]
  SidebarItem: [WebSidebar.SidebarItemProps, HybridSidebar.SidebarItemProps]
  Skeleton: [WebSkeleton.SkeletonProps, HybridSkeleton.SkeletonProps]
  Slide: [WebSlide.SlideProps, HybridSlide.SlideProps]
  Snackbar: [WebSnackbar.SnackbarProps, HybridSnackbar.SnackbarProps]
  Switch: [WebSwitch.SwitchProps, HybridSwitch.SwitchProps]
  Tab: [WebTabs.TabProps, HybridTabs.TabProps]
  TabContext: [WebTabs.TabContextProps, HybridTabs.TabContextProps]
  TabList: [WebTabs.TabListProps, HybridTabs.TabListProps]
  TabPanel: [WebTabs.TabPanelProps, HybridTabs.TabPanelProps]
  TabScrollButton: [WebTabs.TabScrollButtonProps, HybridTabs.TabScrollButtonProps]
  Table: [WebTable.TableProps, HybridTable.TableProps]
  TableBody: [WebTable.TableBodyProps, HybridTable.TableBodyProps]
  TableCell: [WebTable.TableCellProps, HybridTable.TableCellProps]
  TableContainer: [WebTable.TableContainerProps, HybridTable.TableContainerProps]
  TableFooter: [WebTable.TableFooterProps, HybridTable.TableFooterProps]
  TableHead: [WebTable.TableHeadProps, HybridTable.TableHeadProps]
  TablePagination: [WebTable.TablePaginationProps, HybridTable.TablePaginationProps]
  TablePaginationActions: [
    WebTable.TablePaginationActionsProps,
    HybridTable.TablePaginationActionsProps,
  ]
  TableRow: [WebTable.TableRowProps, HybridTable.TableRowProps]
  TableSortLabel: [WebTable.TableSortLabelProps, HybridTable.TableSortLabelProps]
  Tabs: [WebTabs.TabsProps, HybridTabs.TabsProps]
  TextInput: [WebTextInput.TextInputProps, HybridTextInput.TextInputProps]
  ToggleButton: [WebToggleButton.ToggleButtonProps, HybridToggleButton.ToggleButtonProps]
  ToggleButtonGroup: [
    WebToggleButton.ToggleButtonGroupProps,
    HybridToggleButton.ToggleButtonGroupProps,
  ]
  Tooltip: [WebTooltip.TooltipProps, HybridTooltip.TooltipProps]
  TooltipGroup: [WebTooltip.TooltipGroupProps, HybridTooltip.TooltipGroupProps]
  TransferList: [WebTransferList.TransferListProps, HybridTransferList.TransferListProps]
  Typography: [WebTypography.TypographyProps, HybridTypography.TypographyProps]
  View: [WebView.ViewProps, HybridView.ViewProps]
  Zoom: [WebZoom.ZoomProps, HybridZoom.ZoomProps]
}
type Exported = {
  Accordion: [typeof WebAccordion.Accordion, typeof HybridAccordion.Accordion]
  AccordionActions: [typeof WebAccordion.AccordionActions, typeof HybridAccordion.AccordionActions]
  AccordionDetails: [typeof WebAccordion.AccordionDetails, typeof HybridAccordion.AccordionDetails]
  AccordionGroup: [typeof WebAccordion.AccordionGroup, typeof HybridAccordion.AccordionGroup]
  AccordionSummary: [typeof WebAccordion.AccordionSummary, typeof HybridAccordion.AccordionSummary]
  Alert: [typeof WebAlert.Alert, typeof HybridAlert.Alert]
  AlertTitle: [typeof WebAlert.AlertTitle, typeof HybridAlert.AlertTitle]
  AppBar: [typeof WebAppBar.AppBar, typeof HybridAppBar.AppBar]
  Autocomplete: [typeof WebAutocomplete.Autocomplete, typeof HybridAutocomplete.Autocomplete]
  Avatar: [typeof WebAvatar.Avatar, typeof HybridAvatar.Avatar]
  Backdrop: [typeof WebBackdrop.Backdrop, typeof HybridBackdrop.Backdrop]
  Badge: [typeof WebBadge.Badge, typeof HybridBadge.Badge]
  Breadcrumbs: [typeof WebBreadcrumbs.Breadcrumbs, typeof HybridBreadcrumbs.Breadcrumbs]
  Button: [typeof WebButton.Button, typeof HybridButton.Button]
  ButtonGroup: [typeof WebButtonGroup.ButtonGroup, typeof HybridButtonGroup.ButtonGroup]
  Card: [typeof WebCard.Card, typeof HybridCard.Card]
  Checkbox: [typeof WebCheckbox.Checkbox, typeof HybridCheckbox.Checkbox]
  Chip: [typeof WebChip.Chip, typeof HybridChip.Chip]
  CircularProgress: [
    typeof WebCircularProgress.CircularProgress,
    typeof HybridCircularProgress.CircularProgress,
  ]
  Collapse: [typeof WebCollapse.Collapse, typeof HybridCollapse.Collapse]
  ContextMenu: [typeof WebMenu.ContextMenu, typeof HybridMenu.ContextMenu]
  Direction: [typeof WebDirection.Direction, typeof HybridDirection.Direction]
  Drawer: [typeof WebDrawer.Drawer, typeof HybridDrawer.Drawer]
  DrawerToggle: [typeof WebDrawer.DrawerToggle, typeof HybridDrawer.DrawerToggle]
  Fab: [typeof WebFab.Fab, typeof HybridFab.Fab]
  FabMenu: [typeof WebFabMenu.FabMenu, typeof HybridFabMenu.FabMenu]
  FabMenuItem: [typeof WebFabMenu.FabMenuItem, typeof HybridFabMenu.FabMenuItem]
  Fade: [typeof WebFade.Fade, typeof HybridFade.Fade]
  Flex: [typeof WebFlex.Flex, typeof HybridFlex.Flex]
  FocusTrap: [typeof WebFocusTrap.FocusTrap, typeof HybridFocusTrap.FocusTrap]
  Form: [typeof WebForm.Form, typeof HybridForm.Form]
  FormControl: [typeof WebFormControl.FormControl, typeof HybridFormControl.FormControl]
  FormHelperText: [
    typeof WebFormHelperText.FormHelperText,
    typeof HybridFormHelperText.FormHelperText,
  ]
  FormLabel: [typeof WebFormLabel.FormLabel, typeof HybridFormLabel.FormLabel]
  Grid: [typeof WebGrid.Grid, typeof HybridGrid.Grid]
  Grow: [typeof WebGrow.Grow, typeof HybridGrow.Grow]
  Icon: [typeof WebIcon.Icon, typeof HybridIcon.Icon]
  Image: [typeof WebImage.Image, typeof HybridImage.Image]
  LinearProgress: [
    typeof WebLinearProgress.LinearProgress,
    typeof HybridLinearProgress.LinearProgress,
  ]
  Link: [typeof WebLink.Link, typeof HybridLink.Link]
  Menu: [typeof WebMenu.Menu, typeof HybridMenu.Menu]
  MenuDivider: [typeof WebMenu.MenuDivider, typeof HybridMenu.MenuDivider]
  MenuItem: [typeof WebMenuItem.MenuItem, typeof HybridMenuItem.MenuItem]
  MenuItems: [typeof WebMenu.MenuItems, typeof HybridMenu.MenuItems]
  MenuList: [typeof WebMenu.MenuList, typeof HybridMenu.MenuList]
  Modal: [typeof WebModal.Modal, typeof HybridModal.Modal]
  NativeSelect: [typeof WebNativeSelect.NativeSelect, typeof HybridNativeSelect.NativeSelect]
  NavGroup: [typeof WebNavTree.NavGroup, typeof HybridNavTree.NavGroup]
  NavLink: [typeof WebNavTree.NavLink, typeof HybridNavTree.NavLink]
  NavTree: [typeof WebNavTree.NavTree, typeof HybridNavTree.NavTree]
  NumberInput: [typeof WebNumberInput.NumberInput, typeof HybridNumberInput.NumberInput]
  Pagination: [typeof WebPagination.Pagination, typeof HybridPagination.Pagination]
  PaginationItem: [typeof WebPagination.PaginationItem, typeof HybridPagination.PaginationItem]
  Paper: [typeof WebPaper.Paper, typeof HybridPaper.Paper]
  Popover: [typeof WebPopover.Popover, typeof HybridPopover.Popover]
  Portal: [typeof WebPortal.Portal, typeof HybridPortal.Portal]
  Pressable: [typeof WebPressable.Pressable, typeof HybridPressable.Pressable]
  Quote: [typeof WebQuote.Quote, typeof HybridQuote.Quote]
  Radio: [typeof WebRadio.Radio, typeof HybridRadio.Radio]
  RangeInput: [typeof WebRangeInput.RangeInput, typeof HybridRangeInput.RangeInput]
  Rating: [typeof WebRating.Rating, typeof HybridRating.Rating]
  ScrollArea: [typeof WebScrollArea.ScrollArea, typeof HybridScrollArea.ScrollArea]
  Select: [typeof WebSelect.Select, typeof HybridSelect.Select]
  Sidebar: [typeof WebSidebar.Sidebar, typeof HybridSidebar.Sidebar]
  SidebarItem: [typeof WebSidebar.SidebarItem, typeof HybridSidebar.SidebarItem]
  Skeleton: [typeof WebSkeleton.Skeleton, typeof HybridSkeleton.Skeleton]
  Slide: [typeof WebSlide.Slide, typeof HybridSlide.Slide]
  Snackbar: [typeof WebSnackbar.Snackbar, typeof HybridSnackbar.Snackbar]
  Switch: [typeof WebSwitch.Switch, typeof HybridSwitch.Switch]
  Tab: [typeof WebTabs.Tab, typeof HybridTabs.Tab]
  TabContext: [typeof WebTabs.TabContext, typeof HybridTabs.TabContext]
  TabList: [typeof WebTabs.TabList, typeof HybridTabs.TabList]
  TabPanel: [typeof WebTabs.TabPanel, typeof HybridTabs.TabPanel]
  TabScrollButton: [typeof WebTabs.TabScrollButton, typeof HybridTabs.TabScrollButton]
  Table: [typeof WebTable.Table, typeof HybridTable.Table]
  TableBody: [typeof WebTable.TableBody, typeof HybridTable.TableBody]
  TableCell: [typeof WebTable.TableCell, typeof HybridTable.TableCell]
  TableContainer: [typeof WebTable.TableContainer, typeof HybridTable.TableContainer]
  TableFooter: [typeof WebTable.TableFooter, typeof HybridTable.TableFooter]
  TableHead: [typeof WebTable.TableHead, typeof HybridTable.TableHead]
  TablePagination: [typeof WebTable.TablePagination, typeof HybridTable.TablePagination]
  TablePaginationActions: [
    typeof WebTable.TablePaginationActions,
    typeof HybridTable.TablePaginationActions,
  ]
  TableRow: [typeof WebTable.TableRow, typeof HybridTable.TableRow]
  TableSortLabel: [typeof WebTable.TableSortLabel, typeof HybridTable.TableSortLabel]
  Tabs: [typeof WebTabs.Tabs, typeof HybridTabs.Tabs]
  TextInput: [typeof WebTextInput.TextInput, typeof HybridTextInput.TextInput]
  ThemeProvider: [typeof WebThemeProvider.ThemeProvider, typeof HybridThemeProvider.ThemeProvider]
  ToggleButton: [typeof WebToggleButton.ToggleButton, typeof HybridToggleButton.ToggleButton]
  ToggleButtonGroup: [
    typeof WebToggleButton.ToggleButtonGroup,
    typeof HybridToggleButton.ToggleButtonGroup,
  ]
  Tooltip: [typeof WebTooltip.Tooltip, typeof HybridTooltip.Tooltip]
  TooltipGroup: [typeof WebTooltip.TooltipGroup, typeof HybridTooltip.TooltipGroup]
  TransferList: [typeof WebTransferList.TransferList, typeof HybridTransferList.TransferList]
  Typography: [typeof WebTypography.Typography, typeof HybridTypography.Typography]
  View: [typeof WebView.View, typeof HybridView.View]
  Zoom: [typeof WebZoom.Zoom, typeof HybridZoom.Zoom]
}

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
// Each takes the other: for the two copies of one declaration that each package's build carries (the
// provider's props name the theme types each package compiles in).
type Mutual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false

// The props of the provider's first form, the one given `themes`.
type SetProps<Provider> = Provider extends {
  (props: infer Props): unknown
  (props: never): unknown
}
  ? Props
  : never

type PlatformMembers = 'style' | 'slotProps'
// The props a component passes to a part of it have a `style` too, as have those of a component it is
// given to draw a part with.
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
type SameProps<Web, Hybrid> = Equal<Shape<Web>, Shape<Hybrid>>
// The slots of `slotProps`: none for a component whose only slot is its root (it takes no `slotProps`).
type Slots<Props> = Props extends { slotProps?: infer Slot } ? keyof NonNullable<Slot> : never
// The attributes of a slot other than its style are the same: `className`, `data-*` and `aria-*`.
type SlotAttributes<Props> = Props extends { slotProps?: infer Slot }
  ? { [S in keyof NonNullable<Slot>]: Omit<NonNullable<NonNullable<Slot>[S]>, 'style'> }
  : never
type SameSlots<Web, Hybrid> =
  Equal<Slots<Web>, Slots<Hybrid>> extends true
    ? Equal<SlotAttributes<Web>, SlotAttributes<Hybrid>>
    : false
// Optional in both, as an object with neither is a valid set of props; or in neither, as `Direction`
// takes none.
type StyleMember<Props> = 'style' extends keyof Props
  ? undefined extends Props['style' & keyof Props]
    ? 'optional'
    : 'required'
  : 'none'
// The names a component takes: those of its props, and of its element (`as`, `ref`) on the web; `key`
// is React's, on every component.
type Names<C> = C extends (props: infer Props) => unknown ? Exclude<keyof Props, 'key'> : never
// The HTML attribute `color` of the web's `div`: `ViewProps` leaves it out on purpose (a View has
// no text colour), and the type of the web's styled root lets it back in, for View and the components
// whose root is a View of the web (`Flex`, `Grid`, `Quote`).
type WebElementOnly = { View: 'color'; Flex: 'color'; Quote: 'color'; Grid: 'color' }
type WebOnly<C> = C extends keyof WebElementOnly ? WebElementOnly[C] : never

type Every<Rows, Check> = { [C in keyof Rows]: Check }
declare const sameProps: { [C in keyof Components]: SameProps<Components[C][0], Components[C][1]> }
declare const sameSlots: { [C in keyof Components]: SameSlots<Components[C][0], Components[C][1]> }
declare const styleMembers: {
  [C in keyof Components]: [StyleMember<Components[C][0]>, StyleMember<Components[C][1]>]
}
declare const sameNames: {
  [C in keyof Exported]: Equal<Exclude<Names<Exported[C][0]>, WebOnly<C>>, Names<Exported[C][1]>>
}

export const everyProps: Every<Components, true> = sameProps
export const everySlots: Every<Components, true> = sameSlots
export const everyStyle: Every<Components, ['optional', 'optional'] | ['none', 'none']> =
  styleMembers
export const everyName: Every<Exported, true> = sameNames

// The types that name a component's parts for the theme are the same declarations; so are the props of
// the provider and the options of `configure`, but `animated`, the motion driver a phone alone has.
export const sameThemeTypes: [
  Equal<WebView.ViewOwnerState, HybridView.ViewOwnerState>,
  Equal<WebView.ViewSlot, HybridView.ViewSlot>,
  Equal<WebView.ViewColorToken, HybridView.ViewColorToken>,
  Equal<WebFlex.FlexOwnerState, HybridFlex.FlexOwnerState>,
  Equal<WebTypography.TypographyVariant, HybridTypography.TypographyVariant>,
  Equal<WebConfigureOptions, Omit<HybridConfigureOptions, 'animated'>>,
  Mutual<
    ComponentProps<typeof WebRoot.ThemeProvider>,
    ComponentProps<typeof HybridRoot.ThemeProvider>
  >,
  Equal<WebRoot.ComponentConfig, HybridRoot.ComponentConfig>,
  Equal<
    Omit<NonNullable<WebRoot.SlotProps<'root'>['root']>, 'style'>,
    Omit<NonNullable<HybridRoot.SlotProps<'root'>['root']>, 'style'>
  >,
  // The theme switch: a provider given `themes`, the hook and the script of the head.
  Mutual<SetProps<typeof WebRoot.ThemeProvider>, SetProps<typeof HybridRoot.ThemeProvider>>,
  Equal<typeof WebRoot.useSwitchTheme, typeof HybridRoot.useSwitchTheme>,
  Equal<WebRoot.ThemeScriptProps, HybridRoot.ThemeScriptProps>,
] = [true, true, true, true, true, true, true, true, true, true, true, true]
