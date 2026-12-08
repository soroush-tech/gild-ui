import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as root from '.'
import * as engine from './engine'
import * as useTheme from './useTheme'
import * as ThemeProvider from './ThemeProvider'
import * as View from './View'
import * as Direction from './Direction'
import * as Flex from './Flex'
import * as Typography from './Typography'
import * as Button from './Button'
import * as TextInput from './TextInput'
import * as Modal from './Modal'
import * as AppBar from './AppBar'
import * as Avatar from './Avatar'
import * as Backdrop from './Backdrop'
import * as Badge from './Badge'
import * as ButtonGroup from './ButtonGroup'
import * as CircularProgress from './CircularProgress'
import * as Collapse from './Collapse'
import * as Fab from './Fab'
import * as Fade from './Fade'
import * as FocusTrap from './FocusTrap'
import * as Form from './Form'
import * as Grid from './Grid'
import * as Grow from './Grow'
import * as Icon from './Icon'
import * as Image from './Image'
import * as LinearProgress from './LinearProgress'
import * as Link from './Link'
import * as Paper from './Paper'
import * as Portal from './Portal'
import * as Pressable from './Pressable'
import * as Quote from './Quote'
import * as ScrollArea from './ScrollArea'
import * as Skeleton from './Skeleton'
import * as Slide from './Slide'
import * as Zoom from './Zoom'
import * as Accordion from './Accordion'
import * as Alert from './Alert'
import * as Breadcrumbs from './Breadcrumbs'
import * as Card from './Card'
import * as Chip from './Chip'
import * as FabMenu from './FabMenu'
import * as NavTree from './NavTree'
import * as Pagination from './Pagination'
import * as Sidebar from './Sidebar'
import * as ToggleButton from './ToggleButton'
import * as Drawer from './Drawer'
import * as FormControl from './FormControl'
import * as FormHelperText from './FormHelperText'
import * as Checkbox from './Checkbox'
import * as Radio from './Radio'
import * as Switch from './Switch'
import * as FormLabel from './FormLabel'
import * as Popover from './Popover'
import * as Snackbar from './Snackbar'
import * as NativeSelect from './NativeSelect'
import * as NumberInput from './NumberInput'
import * as Rating from './Rating'
import * as RangeInput from './RangeInput'
import * as Autocomplete from './Autocomplete'
import * as TransferList from './TransferList'
import * as Tooltip from './Tooltip'
import * as Menu from './Menu'
import * as MenuItem from './MenuItem'
import * as Table from './Table'
import * as Select from './Select'
import * as Tabs from './Tabs'

interface Names {
  values: string[]
  types: string[]
}
const read = (file: string): { entries: Record<string, Names> } =>
  JSON.parse(readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8'))
const web = read('../../contract/exports/react.json').entries
const vue = read('../../contract/exports/vue.json').entries

const entries = {
  '.': root,
  './engine': engine,
  './useTheme': useTheme,
  './ThemeProvider': ThemeProvider,
  './View': View,
  './Direction': Direction,
  './Flex': Flex,
  './Typography': Typography,
  './Button': Button,
  './TextInput': TextInput,
  './Modal': Modal,
  './AppBar': AppBar,
  './Avatar': Avatar,
  './Backdrop': Backdrop,
  './Badge': Badge,
  './ButtonGroup': ButtonGroup,
  './CircularProgress': CircularProgress,
  './Collapse': Collapse,
  './Fab': Fab,
  './Fade': Fade,
  './FocusTrap': FocusTrap,
  './Form': Form,
  './Grid': Grid,
  './Grow': Grow,
  './Icon': Icon,
  './Image': Image,
  './LinearProgress': LinearProgress,
  './Link': Link,
  './Paper': Paper,
  './Portal': Portal,
  './Pressable': Pressable,
  './Quote': Quote,
  './ScrollArea': ScrollArea,
  './Skeleton': Skeleton,
  './Slide': Slide,
  './Zoom': Zoom,
  './Accordion': Accordion,
  './Alert': Alert,
  './Breadcrumbs': Breadcrumbs,
  './Card': Card,
  './Chip': Chip,
  './FabMenu': FabMenu,
  './NavTree': NavTree,
  './Pagination': Pagination,
  './Sidebar': Sidebar,
  './ToggleButton': ToggleButton,
  './Drawer': Drawer,
  './FormControl': FormControl,
  './FormHelperText': FormHelperText,
  './Checkbox': Checkbox,
  './Radio': Radio,
  './Switch': Switch,
  './FormLabel': FormLabel,
  './Popover': Popover,
  './Snackbar': Snackbar,
  './NativeSelect': NativeSelect,
  './NumberInput': NumberInput,
  './Rating': Rating,
  './RangeInput': RangeInput,
  './Autocomplete': Autocomplete,
  './TransferList': TransferList,
  './Tooltip': Tooltip,
  './Menu': Menu,
  './MenuItem': MenuItem,
  './Table': Table,
  './Select': Select,
  './Tabs': Tabs,
}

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
// comes in a later round: `LayoutProvider`, `withStyle`, `withTheme`, the media query hook and
// `useStyleValue`. `DirectionProps` is the engine's, and its Vue form has no type of the props.
const left: Record<string, Names> = {
  '.': {
    values: [
      'LayoutProvider',
      'subtract',
      'useMediaQuery',
      'useStyleValue',
      'withStyle',
      'withTheme',
    ],
    types: ['CSSObject', 'DirectionProps', 'LayoutProviderProps', 'LiveValue'],
  },
  './Direction': { values: [], types: ['DirectionProps'] },
  './engine': { values: ['CacheProvider'], types: [] },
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

const none: Names = { values: [], types: [] }
const without = (names: string[], removed: string[]) =>
  names.filter((name) => !removed.includes(name))

describe.each(Object.entries(entries))('%s', (entry, module) => {
  const own = vue[entry]
  const wanted = web[entry]
  const extra = added[entry] ?? none
  const absent = left[entry] ?? none

  it('exports the values of the contract, and no other', () => {
    expect(Object.keys(module).sort()).toEqual(own.values.toSorted())
  })

  it('has no name that the web entry lacks, but its own forms', () => {
    expect(without(own.values, [...extra.values, ...wanted.values])).toEqual([])
    expect(without(own.types, [...extra.types, ...wanted.types])).toEqual([])
  })

  it('has every name of the web entry, but those left for a later round', () => {
    expect(without(wanted.values, [...absent.values, ...own.values])).toEqual([])
    expect(without(wanted.types, [...absent.types, ...own.types])).toEqual([])
  })
})
