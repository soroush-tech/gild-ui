// Type-level test, against the built declarations (`pnpm test:types`): every component prop that
// reads a theme scale takes the key the app's themes add to it, with the one registration and no
// declaration of the key (`themes.ts`): the color `brand-primary`, the size `jumbo`, the radius `blob`,
// the typography variant `display`, and a key on each other scale. A misspelt key is an error.
// A prop typed with the library's own keys only (`keyof ThemePalette`) fails its line here.
import type { AccordionProps, AccordionTransitionProps } from '@gild-ui/react/Accordion'
import type { AlertProps } from '@gild-ui/react/Alert'
import type { AppBarProps } from '@gild-ui/react/AppBar'
import type { AutocompleteProps } from '@gild-ui/react/Autocomplete'
import type { AvatarProps } from '@gild-ui/react/Avatar'
import type { BackdropProps } from '@gild-ui/react/Backdrop'
import type { BadgeProps } from '@gild-ui/react/Badge'
import type { BreadcrumbsProps } from '@gild-ui/react/Breadcrumbs'
import { Button, type ButtonProps } from '@gild-ui/react/Button'
import type { ButtonGroupProps } from '@gild-ui/react/ButtonGroup'
import type { CardProps } from '@gild-ui/react/Card'
import type { CheckboxProps } from '@gild-ui/react/Checkbox'
import { Chip, type ChipProps } from '@gild-ui/react/Chip'
import type { CircularProgressProps } from '@gild-ui/react/CircularProgress'
import type { CollapseProps } from '@gild-ui/react/Collapse'
import type { DrawerToggleProps } from '@gild-ui/react/Drawer'
import type { FabProps } from '@gild-ui/react/Fab'
import type { FabMenuItemProps, FabMenuProps } from '@gild-ui/react/FabMenu'
import type { FadeProps } from '@gild-ui/react/Fade'
import type { FlexProps } from '@gild-ui/react/Flex'
import type { FormProps } from '@gild-ui/react/Form'
import type { FormControlProps } from '@gild-ui/react/FormControl'
import type { FormHelperTextProps } from '@gild-ui/react/FormHelperText'
import type { FormLabelProps } from '@gild-ui/react/FormLabel'
import type { GridProps } from '@gild-ui/react/Grid'
import type { GrowProps } from '@gild-ui/react/Grow'
import type { IconProps } from '@gild-ui/react/Icon'
import type { ImageProps } from '@gild-ui/react/Image'
import type { LinearProgressProps } from '@gild-ui/react/LinearProgress'
import type { LinkProps } from '@gild-ui/react/Link'
import type { ContextMenuProps, MenuListProps, MenuProps } from '@gild-ui/react/Menu'
import type { MenuItemProps } from '@gild-ui/react/MenuItem'
import type { ModalProps } from '@gild-ui/react/Modal'
import type { NativeSelectProps } from '@gild-ui/react/NativeSelect'
import type { NavLinkProps, NavTreeProps } from '@gild-ui/react/NavTree'
import type { NumberInputProps } from '@gild-ui/react/NumberInput'
import type { PaginationItemProps, PaginationProps } from '@gild-ui/react/Pagination'
import type { PaperProps } from '@gild-ui/react/Paper'
import type { PopoverProps } from '@gild-ui/react/Popover'
import type { PressableProps } from '@gild-ui/react/Pressable'
import type { QuoteProps } from '@gild-ui/react/Quote'
import type { RadioProps } from '@gild-ui/react/Radio'
import type { RangeInputProps } from '@gild-ui/react/RangeInput'
import type { RatingProps } from '@gild-ui/react/Rating'
import type { SelectProps } from '@gild-ui/react/Select'
import type { SidebarItemProps, SidebarProps } from '@gild-ui/react/Sidebar'
import type { SkeletonProps } from '@gild-ui/react/Skeleton'
import type { SlideProps } from '@gild-ui/react/Slide'
import type { SnackbarProps } from '@gild-ui/react/Snackbar'
import type { SwitchProps } from '@gild-ui/react/Switch'
import type {
  TableBodyProps,
  TableCellProps,
  TableContainerProps,
  TableFooterProps,
  TableHeadProps,
  TablePaginationActionsProps,
  TablePaginationProps,
  TableProps,
  TableRowProps,
} from '@gild-ui/react/Table'
import type {
  TabListProps,
  TabPanelProps,
  TabProps,
  TabScrollButtonProps,
  TabsProps,
} from '@gild-ui/react/Tabs'
import type { TextInputProps } from '@gild-ui/react/TextInput'
import type { ToggleButtonGroupProps, ToggleButtonProps } from '@gild-ui/react/ToggleButton'
import type { TooltipProps } from '@gild-ui/react/Tooltip'
import type { TransferListProps } from '@gild-ui/react/TransferList'
import { Typography, type TypographyProps } from '@gild-ui/react/Typography'
import { View, type ViewProps } from '@gild-ui/react/View'
import type { ZoomProps } from '@gild-ui/react/Zoom'
import './themes'

/** Compiles only when the prop `K` of the props `P` takes the value `V`. */
type Takes<P, K extends keyof P, V extends NonNullable<P[K]>> = V

// A palette color of `theme.palette`, only the app's themes have it.
type Color = 'brand-primary'
export type ColorCases = [
  Takes<AutocompleteProps, 'color', Color>,
  Takes<BadgeProps, 'color', Color>,
  Takes<ButtonGroupProps, 'color', Color>,
  Takes<ButtonProps, 'color', Color>,
  Takes<CheckboxProps, 'color', Color>,
  Takes<ChipProps, 'color', Color>,
  Takes<CircularProgressProps, 'color', Color>,
  Takes<ContextMenuProps, 'color', Color>,
  Takes<DrawerToggleProps, 'color', Color>,
  Takes<FabMenuItemProps, 'color', Color>,
  Takes<FabMenuProps, 'color', Color>,
  Takes<FabProps, 'color', Color>,
  Takes<FormControlProps, 'color', Color>,
  Takes<FormProps, 'color', Color>,
  Takes<LinearProgressProps, 'color', Color>,
  Takes<MenuItemProps, 'color', Color>,
  Takes<MenuListProps, 'color', Color>,
  Takes<MenuProps, 'color', Color>,
  Takes<NativeSelectProps, 'color', Color>,
  Takes<NavLinkProps, 'color', Color>,
  Takes<NavTreeProps, 'color', Color>,
  Takes<NumberInputProps, 'color', Color>,
  Takes<PaginationItemProps, 'color', Color>,
  Takes<PaginationProps, 'color', Color>,
  Takes<PressableProps, 'color', Color>,
  Takes<RadioProps, 'color', Color>,
  Takes<RangeInputProps, 'color', Color>,
  Takes<RatingProps, 'color', Color>,
  Takes<SelectProps, 'color', Color>,
  Takes<SidebarItemProps, 'color', Color>,
  Takes<SwitchProps, 'color', Color>,
  Takes<TabListProps, 'color', Color>,
  Takes<TabProps, 'color', Color>,
  Takes<TabScrollButtonProps, 'color', Color>,
  Takes<TableProps, 'color', Color>,
  Takes<TableRowProps, 'color', Color>,
  Takes<TabsProps, 'color', Color>,
  Takes<TextInputProps, 'color', Color>,
  Takes<ToggleButtonGroupProps, 'color', Color>,
  Takes<ToggleButtonProps, 'color', Color>,
  Takes<TransferListProps, 'color', Color>,
]
// @ts-expect-error -- no theme has a palette color 'brand-primray'
export type MisspeltColor = Takes<AutocompleteProps, 'color', 'brand-primray'>

// A text color of `theme.text`, only the app's themes have it.
type TextColor = 'accent'
export type TextColorCases = [
  Takes<AccordionProps, 'textColor', TextColor>,
  Takes<AutocompleteProps, 'textColor', TextColor>,
  Takes<BreadcrumbsProps, 'color', TextColor>,
  Takes<CheckboxProps, 'textColor', TextColor>,
  Takes<ContextMenuProps, 'textColor', TextColor>,
  Takes<FormControlProps, 'textColor', TextColor>,
  Takes<FormHelperTextProps, 'color', TextColor>,
  Takes<FormLabelProps, 'color', TextColor>,
  Takes<FormProps, 'textColor', TextColor>,
  Takes<IconProps, 'color', TextColor>,
  Takes<LinkProps, 'color', TextColor>,
  Takes<MenuItemProps, 'textColor', TextColor>,
  Takes<MenuListProps, 'textColor', TextColor>,
  Takes<MenuProps, 'textColor', TextColor>,
  Takes<NativeSelectProps, 'textColor', TextColor>,
  Takes<NumberInputProps, 'textColor', TextColor>,
  Takes<RadioProps, 'textColor', TextColor>,
  Takes<SelectProps, 'textColor', TextColor>,
  Takes<SnackbarProps, 'textColor', TextColor>,
  Takes<SwitchProps, 'textColor', TextColor>,
  Takes<TabListProps, 'textColor', TextColor>,
  Takes<TabProps, 'textColor', TextColor>,
  Takes<TabScrollButtonProps, 'textColor', TextColor>,
  Takes<TableBodyProps, 'color', TextColor>,
  Takes<TableCellProps, 'color', TextColor>,
  Takes<TableFooterProps, 'color', TextColor>,
  Takes<TableHeadProps, 'color', TextColor>,
  Takes<TablePaginationProps, 'color', TextColor>,
  Takes<TabsProps, 'textColor', TextColor>,
  Takes<TextInputProps, 'textColor', TextColor>,
  Takes<TooltipProps, 'textColor', TextColor>,
  Takes<TransferListProps, 'textColor', TextColor>,
  Takes<TypographyProps, 'color', TextColor>,
]
// @ts-expect-error -- no theme has a text color 'acent'
export type MisspeltTextColor = Takes<AccordionProps, 'textColor', 'acent'>

// A background of `theme.background`, only the app's themes have it.
type Background = 'raised'
export type BackgroundCases = [
  Takes<AccordionProps, 'bg', Background>,
  Takes<AppBarProps, 'color', Background>,
  Takes<AutocompleteProps, 'bg', Background>,
  Takes<AvatarProps, 'bg', Background>,
  Takes<BackdropProps, 'bg', Background>,
  Takes<BreadcrumbsProps, 'bg', Background>,
  Takes<CardProps, 'bg', Background>,
  Takes<FlexProps, 'bg', Background>,
  Takes<FormControlProps, 'bg', Background>,
  Takes<FormHelperTextProps, 'bg', Background>,
  Takes<FormLabelProps, 'bg', Background>,
  Takes<GridProps, 'bg', Background>,
  Takes<LinkProps, 'bg', Background>,
  Takes<NativeSelectProps, 'bg', Background>,
  Takes<NavTreeProps, 'bg', Background>,
  Takes<PaperProps, 'bg', Background>,
  Takes<QuoteProps, 'bg', Background>,
  Takes<SelectProps, 'bg', Background>,
  Takes<SidebarProps, 'bg', Background>,
  Takes<SnackbarProps, 'bg', Background>,
  Takes<SwitchProps, 'bg', Background>,
  Takes<TabListProps, 'bg', Background>,
  Takes<TabListProps, 'selectedBg', Background>,
  Takes<TabPanelProps, 'bg', Background>,
  Takes<TabProps, 'bg', Background>,
  Takes<TabProps, 'selectedBg', Background>,
  Takes<TableBodyProps, 'bg', Background>,
  Takes<TableCellProps, 'bg', Background>,
  Takes<TableContainerProps, 'bg', Background>,
  Takes<TableFooterProps, 'bg', Background>,
  Takes<TableHeadProps, 'bg', Background>,
  Takes<TablePaginationProps, 'bg', Background>,
  Takes<TableProps, 'bg', Background>,
  Takes<TableRowProps, 'bg', Background>,
  Takes<TabsProps, 'bg', Background>,
  Takes<TabsProps, 'selectedBg', Background>,
  Takes<TooltipProps, 'bg', Background>,
  Takes<TypographyProps, 'bg', Background>,
  Takes<ViewProps, 'bg', Background>,
]
// @ts-expect-error -- no theme has a background 'rased'
export type MisspeltBackground = Takes<AccordionProps, 'bg', 'rased'>

// A border color of `theme.border`, only the app's themes have it.
type BorderColor = 'accent'
export type BorderColorCases = [
  Takes<AppBarProps, 'borderColor', BorderColor>,
  Takes<AvatarProps, 'borderColor', BorderColor>,
  Takes<AvatarProps, 'ringColor', BorderColor>,
  Takes<BackdropProps, 'borderColor', BorderColor>,
  Takes<CardProps, 'borderColor', BorderColor>,
  Takes<FlexProps, 'borderColor', BorderColor>,
  Takes<FormControlProps, 'borderColor', BorderColor>,
  Takes<GridProps, 'borderColor', BorderColor>,
  Takes<NavTreeProps, 'borderColor', BorderColor>,
  Takes<PaperProps, 'borderColor', BorderColor>,
  Takes<QuoteProps, 'borderColor', BorderColor>,
  Takes<SidebarProps, 'borderColor', BorderColor>,
  Takes<TableBodyProps, 'borderColor', BorderColor>,
  Takes<TableCellProps, 'borderColor', BorderColor>,
  Takes<TableContainerProps, 'borderColor', BorderColor>,
  Takes<TableFooterProps, 'borderColor', BorderColor>,
  Takes<TableHeadProps, 'borderColor', BorderColor>,
  Takes<TablePaginationProps, 'borderColor', BorderColor>,
  Takes<TableProps, 'borderColor', BorderColor>,
  Takes<TableRowProps, 'borderColor', BorderColor>,
  Takes<ViewProps, 'borderColor', BorderColor>,
]
// @ts-expect-error -- no theme has a border color 'acent'
export type MisspeltBorderColor = Takes<AppBarProps, 'borderColor', 'acent'>

// A size of `theme.sizes`, only the app's themes have it.
type Size = 'jumbo'
export type SizeCases = [
  Takes<AppBarProps, 'size', Size>,
  Takes<AutocompleteProps, 'size', Size>,
  Takes<ButtonGroupProps, 'size', Size>,
  Takes<ButtonProps, 'size', Size>,
  Takes<CheckboxProps, 'size', Size>,
  Takes<ChipProps, 'size', Size>,
  Takes<ContextMenuProps, 'size', Size>,
  Takes<DrawerToggleProps, 'size', Size>,
  Takes<FabMenuProps, 'size', Size>,
  Takes<FabProps, 'size', Size>,
  Takes<FormControlProps, 'size', Size>,
  Takes<FormProps, 'size', Size>,
  Takes<MenuItemProps, 'size', Size>,
  Takes<MenuListProps, 'size', Size>,
  Takes<MenuProps, 'size', Size>,
  Takes<NativeSelectProps, 'size', Size>,
  Takes<NumberInputProps, 'size', Size>,
  Takes<PaginationItemProps, 'size', Size>,
  Takes<PaginationProps, 'size', Size>,
  Takes<RadioProps, 'size', Size>,
  Takes<RangeInputProps, 'size', Size>,
  Takes<RatingProps, 'size', Size>,
  Takes<SelectProps, 'size', Size>,
  Takes<SidebarItemProps, 'size', Size>,
  Takes<SwitchProps, 'size', Size>,
  Takes<TabListProps, 'size', Size>,
  Takes<TabProps, 'size', Size>,
  Takes<TableCellProps, 'size', Size>,
  Takes<TablePaginationActionsProps, 'size', Size>,
  Takes<TablePaginationProps, 'size', Size>,
  Takes<TableProps, 'size', Size>,
  Takes<TabsProps, 'size', Size>,
  Takes<TextInputProps, 'size', Size>,
  Takes<ToggleButtonGroupProps, 'size', Size>,
  Takes<ToggleButtonProps, 'size', Size>,
  Takes<TransferListProps, 'size', Size>,
]
// @ts-expect-error -- no theme has a size 'jumob'
export type MisspeltSize = Takes<AppBarProps, 'size', 'jumob'>

// A radius of `theme.radii`, only the app's themes have it.
type Radius = 'blob'
export type RadiusCases = [
  Takes<AccordionProps, 'borderRadius', Radius>,
  Takes<AlertProps, 'borderRadius', Radius>,
  Takes<AutocompleteProps, 'borderRadius', Radius>,
  Takes<ButtonGroupProps, 'borderRadius', Radius>,
  Takes<ChipProps, 'borderRadius', Radius>,
  Takes<ContextMenuProps, 'borderRadius', Radius>,
  Takes<ImageProps, 'borderRadius', Radius>,
  Takes<MenuProps, 'borderRadius', Radius>,
  Takes<NativeSelectProps, 'borderRadius', Radius>,
  Takes<SelectProps, 'borderRadius', Radius>,
  Takes<SkeletonProps, 'borderRadius', Radius>,
  Takes<SnackbarProps, 'borderRadius', Radius>,
  Takes<TabPanelProps, 'borderRadius', Radius>,
  Takes<TabProps, 'borderRadius', Radius>,
  Takes<TextInputProps, 'borderRadius', Radius>,
  Takes<TooltipProps, 'borderRadius', Radius>,
  Takes<ViewProps, 'borderRadius', Radius>,
]
// @ts-expect-error -- no theme has a radius 'blbo'
export type MisspeltRadius = Takes<AccordionProps, 'borderRadius', 'blbo'>

// A border width of `theme.borderWidths`, only the app's themes have it.
type BorderWidth = 'heavy'
export type BorderWidthCases = [
  Takes<AvatarProps, 'ringWidth', BorderWidth>,
  Takes<PaperProps, 'borderWidth', BorderWidth>,
  Takes<ViewProps, 'borderWidth', BorderWidth>,
]
// @ts-expect-error -- no theme has a border width 'hevy'
export type MisspeltBorderWidth = Takes<AvatarProps, 'ringWidth', 'hevy'>

// A space key of `theme.space`, only the app's themes have it.
type Space = 'huge'
export type SpaceCases = [
  Takes<ButtonProps, 'gap', Space>,
  Takes<ContextMenuProps, 'marginThreshold', Space>,
  Takes<MenuProps, 'marginThreshold', Space>,
  Takes<PopoverProps, 'marginThreshold', Space>,
]
// @ts-expect-error -- no theme has a space key 'hueg'
export type MisspeltSpace = Takes<ButtonProps, 'gap', 'hueg'>

// A layer of `theme.zOrder`, only the app's themes have it.
type Layer = 'popup'
export type LayerCases = [
  Takes<AutocompleteProps, 'layer', Layer>,
  Takes<ContextMenuProps, 'layer', Layer>,
  Takes<MenuProps, 'layer', Layer>,
  Takes<ModalProps, 'layer', Layer>,
  Takes<PopoverProps, 'layer', Layer>,
  Takes<SnackbarProps, 'layer', Layer>,
  Takes<TooltipProps, 'layer', Layer>,
]
// @ts-expect-error -- no theme has a layer 'popop'
export type MisspeltLayer = Takes<AutocompleteProps, 'layer', 'popop'>

// An avatar size of `theme.avatar`, only the app's themes have it.
type AvatarSize = 'xxl'
export type AvatarSizeCases = [Takes<AvatarProps, 'size', AvatarSize>]
// @ts-expect-error -- no theme has an avatar size 'xxxl'
export type MisspeltAvatarSize = Takes<AvatarProps, 'size', 'xxxl'>

// An easing of `theme.transitions.easing`, only the app's themes have it.
type Easing = 'bounce'
export type EasingCases = [
  Takes<AccordionTransitionProps, 'easing', Easing>,
  Takes<CollapseProps, 'easing', Easing>,
  Takes<FadeProps, 'easing', Easing>,
  Takes<GrowProps, 'easing', Easing>,
  Takes<SlideProps, 'easing', Easing>,
  Takes<ZoomProps, 'easing', Easing>,
]
// @ts-expect-error -- no theme has an easing 'bonuce'
export type MisspeltEasing = Takes<AccordionTransitionProps, 'easing', 'bonuce'>

// A typography variant of `theme.typography`, only the app's themes have it.
type Typography = 'display'
export type TypographyCases = [
  Takes<BreadcrumbsProps, 'typography', Typography>,
  Takes<FormHelperTextProps, 'variant', Typography>,
  Takes<FormLabelProps, 'variant', Typography>,
  Takes<LinkProps, 'variant', Typography>,
  Takes<TypographyProps, 'variant', Typography>,
]
// @ts-expect-error -- no theme has a typography variant 'dsplay'
export type MisspeltTypography = Takes<BreadcrumbsProps, 'typography', 'dsplay'>

// The same keys, written as an app writes them.
export const button = (
  <Button color="brand-primary" size="jumbo" variant="glass" gap="huge">
    Go
  </Button>
)
export const chip = <Chip color="brand-primary" size="jumbo" shape="rounded" borderRadius="blob" />
export const view = <View bg="raised" color="accent" borderColor="accent" borderRadius="blob" />
export const text = <Typography variant="display">Title</Typography>
// @ts-expect-error -- no theme has a palette color `brand-primray`
export const misspeltButton = <Button color="brand-primray">Go</Button>
// @ts-expect-error -- no theme has a palette color `brand-primray`
export const misspeltChip = <Chip color="brand-primray" />
