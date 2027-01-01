import { entryCases, exportList, loadEntries, type Names } from '#contract/entryTests'

const own = exportList('vue')
// The module of each entry: `src/index.ts` and `src/<Name>/index.ts`.
const modules = await loadEntries(own, (file) => import(file))

// What an entry of this package has and `@gild-ui/react` does not: the Vue form of what is React's
// (slots, emits, the props of the provider) and the one engine call that Vue's server render needs.
const added: Record<string, Names> = {
  '.': { values: [], types: ['ThemeProviderProps'] },
  './Accordion': {
    values: [],
    types: [
      'AccordionActionsSlots',
      'AccordionDetailsSlots',
      'AccordionEmits',
      'AccordionGroupSlots',
      'AccordionSlots',
      'AccordionSummarySlots',
    ],
  },
  './Alert': { values: [], types: ['AlertSlots', 'AlertTitleSlots'] },
  './AppBar': { values: [], types: ['AppBarSlots'] },
  './Autocomplete': {
    values: [],
    types: ['AutocompleteEmits', 'AutocompleteOptionSlotProps', 'AutocompleteSlots'],
  },
  './Avatar': { values: [], types: ['AvatarSlots'] },
  './Backdrop': { values: [], types: ['BackdropSlots'] },
  './Badge': { values: [], types: ['BadgeSlots'] },
  './Breadcrumbs': { values: [], types: ['BreadcrumbsSlots'] },
  './Button': { values: [], types: ['ButtonSlots'] },
  './ButtonGroup': { values: [], types: ['ButtonGroupSlots'] },
  './Card': { values: [], types: ['CardSlots'] },
  './Checkbox': { values: [], types: ['CheckboxEmits', 'CheckboxSlots'] },
  './Chip': { values: [], types: ['ChipSlots'] },
  './CircularProgress': { values: [], types: ['CircularProgressSlots'] },
  './Collapse': { values: [], types: ['CollapseEmits', 'CollapseSlots'] },
  './Drawer': { values: [], types: ['DrawerEmits', 'DrawerSlots', 'DrawerToggleSlots'] },
  './Fab': { values: [], types: ['FabSlots'] },
  './FabMenu': { values: [], types: ['FabMenuEmits', 'FabMenuItemSlots', 'FabMenuSlots'] },
  './Fade': { values: [], types: ['FadeEmits', 'FadeSlots'] },
  './Flex': { values: [], types: ['FlexSlots'] },
  './FocusTrap': { values: [], types: ['FocusTrapSlots'] },
  './Form': { values: [], types: ['FormSlots'] },
  './FormControl': { values: [], types: ['FormControlSlots'] },
  './FormHelperText': { values: [], types: ['FormHelperTextSlots'] },
  './FormLabel': { values: [], types: ['FormLabelSlots'] },
  './Grid': { values: [], types: ['GridSlots'] },
  './Grow': { values: [], types: ['GrowEmits', 'GrowSlots'] },
  './Icon': { values: [], types: ['IconSlots'] },
  './Image': { values: [], types: ['ImageEmits', 'ImageSlots'] },
  './LinearProgress': { values: [], types: ['LinearProgressSlots'] },
  './Link': { values: [], types: ['LinkSlots'] },
  './Menu': {
    values: [],
    types: [
      'ContextMenuEmits',
      'ContextMenuSlots',
      'MenuDividerSlots',
      'MenuEmits',
      'MenuListEmits',
      'MenuListSlots',
      'MenuSlots',
    ],
  },
  './MenuItem': { values: [], types: ['MenuItemEmits', 'MenuItemSlots'] },
  './Modal': { values: [], types: ['ModalEmits', 'ModalSlots'] },
  './NativeSelect': { values: [], types: ['NativeSelectEmits', 'NativeSelectSlots'] },
  './NavTree': { values: [], types: ['NavGroupSlots', 'NavLinkSlots', 'NavTreeSlots'] },
  './NumberInput': { values: [], types: ['NumberInputEmits', 'NumberInputSlots'] },
  './Pagination': {
    values: [],
    types: ['PaginationEmits', 'PaginationItemSlots', 'PaginationSlots'],
  },
  './Paper': { values: [], types: ['PaperSlots'] },
  './Popover': { values: [], types: ['PopoverEmits', 'PopoverSlots'] },
  './Portal': { values: [], types: ['PortalSlots'] },
  './Pressable': { values: [], types: ['PressableEmits', 'PressableSlots'] },
  './Quote': { values: [], types: ['QuoteSlots'] },
  './Radio': { values: [], types: ['RadioEmits', 'RadioSlots'] },
  './RangeInput': { values: [], types: ['RangeInputEmits', 'RangeInputSlots'] },
  './Rating': { values: [], types: ['RatingEmits', 'RatingSlots'] },
  './ScrollArea': { values: [], types: ['ScrollAreaSlots'] },
  './Select': { values: [], types: ['SelectEmits', 'SelectSlots'] },
  './Sidebar': { values: [], types: ['SidebarItemEmits', 'SidebarItemSlots', 'SidebarSlots'] },
  './Skeleton': { values: [], types: ['SkeletonSlots'] },
  './Slide': { values: [], types: ['SlideEmits', 'SlideSlots'] },
  './Snackbar': { values: [], types: ['SnackbarEmits', 'SnackbarSlots'] },
  './Switch': { values: [], types: ['SwitchEmits', 'SwitchSlots'] },
  './Table': {
    values: [],
    types: [
      'TableBodySlots',
      'TableCellSlots',
      'TableContainerSlots',
      'TableControlSlotProps',
      'TableControlSlots',
      'TableFooterSlots',
      'TableHeadSlots',
      'TablePaginationActionsEmits',
      'TablePaginationActionsSlots',
      'TablePaginationEmits',
      'TablePaginationSlots',
      'TableRowSlots',
      'TableSlots',
      'TableSortLabelSlots',
    ],
  },
  './Tabs': {
    values: [],
    types: [
      'TabContextEmits',
      'TabContextSlots',
      'TabEmits',
      'TabListEmits',
      'TabListSlots',
      'TabPanelSlots',
      'TabScrollButtonEmits',
      'TabScrollButtonSlots',
      'TabSlots',
      'TabsElements',
      'TabsEmits',
      'TabsSlots',
    ],
  },
  './TextInput': { values: [], types: ['TextInputEmits'] },
  './ThemeProvider': { values: [], types: ['ThemeProviderProps'] },
  './ToggleButton': {
    values: [],
    types: [
      'ToggleButtonEmits',
      'ToggleButtonGroupEmits',
      'ToggleButtonGroupSlots',
      'ToggleButtonSlots',
    ],
  },
  './Tooltip': { values: [], types: ['TooltipElements', 'TooltipEmits', 'TooltipGroupSlots'] },
  './TransferList': { values: [], types: ['TransferListEmits', 'TransferListSlots'] },
  './Typography': { values: [], types: ['TypographySlots'] },
  './View': { values: [], types: ['ViewSlots'] },
  './Zoom': { values: [], types: ['ZoomEmits', 'ZoomSlots'] },
  './engine': { values: ['extractPageStyles'], types: [] },
}

// What an entry of `@gild-ui/react` has and this one leaves out. The web's own: the engine's server
// style sheet, its cache provider, and the focus, scroll and aria bookkeeping of its modal. The rest
// comes in a later round: `LayoutProvider`, `withStyle`, `withTheme` and the media query hook.
// `DirectionProps` is the engine's, and its Vue form has no type of the props.
const left: Record<string, Names> = {
  '.': {
    values: ['LayoutProvider', 'subtract', 'useMediaQuery', 'withStyle', 'withTheme'],
    types: ['CSSObject', 'DirectionProps', 'LayoutProviderProps'],
  },
  './Direction': { values: [], types: ['DirectionProps'] },
  './engine': { values: ['CacheProvider'], types: [] },
  // The server entry of the web also extracts the CSS of a page with the engine's server style sheet;
  // Vue's is `extractPageStyles` of its `/engine`.
  './server': { values: ['styleServer'], types: [] },
  // React's `TooltipForwardedProps` types the props its child is cloned with; a Vue child is a slot.
  './Tooltip': { values: [], types: ['TooltipForwardedProps'] },
  './Modal': {
    values: ['ModalManager', 'exposeToAria', 'hideFromAria', 'useModal'],
    types: [
      'ManagedModal',
      'ManagedModalProps',
      'ModalManager',
      'UseModalParameters',
      'UseModalReturnValue',
    ],
  },
}

it.each(
  entryCases({
    modules,
    own,
    web: exportList('react'),
    added,
    left,
    leftOut: 'those left for a later round',
  })
)('%s %s', (_entry, _title, check) => check())
