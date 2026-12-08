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
import * as styled from './styled'
import * as animated from './animated'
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

// The animation library is not loaded in the tests: the binding's entry that drives it stands in.
vi.mock('@umber-style/react-native/animated', () => ({ animated: {} }))

interface Names {
  values: string[]
  types: string[]
}
const read = (file: string): { entries: Record<string, Names> } =>
  JSON.parse(readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8'))
const web = read('../../contract/exports/react.json')
const phone = read('../../contract/exports/react-native.json')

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
  './styled': styled,
  './animated': animated,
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

// What an entry of the web has and this one does not. The web's own: the focus, scroll and aria
// bookkeeping of its modal, its engine's style sheet and the cache that writes it.
const left: Record<string, Names> = {
  '.': {
    values: ['Global', 'LayoutProvider', 'useStyleValue'],
    types: ['CSSObject', 'LayoutProviderProps', 'LiveValue'],
  },
  './engine': {
    values: ['CacheProvider', 'createCache', 'globalStyles', 'setNonceSource', 'styleCache'],
    types: ['CachePlugin', 'ThemeRefs'],
  },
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
// What an entry of this package has and the web does not: the plugin types of a phone, the motion
// driver of the animation library, an entry of its own, and the host a phone's portals render into.
const added: Record<string, Names> = {
  './Portal': { values: ['PortalHost'], types: ['PortalHostProps'] },
  './engine': { values: [], types: ['NativeDirection', 'NativePlugin', 'NativePluginContext'] },
  './animated': { values: ['animated'], types: ['AnimatedDriver'] },
}
const without = (names: string[], removed: string[] = []) =>
  names.filter((name) => !removed.includes(name))

describe('the exports', () => {
  it.each(Object.entries(entries))('%s exports what the contract lists', (entry, module) => {
    expect(Object.keys(module).sort()).toEqual(phone.entries[entry].values)
  })

  it.each(Object.keys(entries))(
    '%s has the values of the web entry, but the ones left out',
    (entry) => {
      expect(phone.entries[entry].values.toSorted()).toEqual(
        [
          ...without(web.entries[entry]?.values ?? [], left[entry]?.values),
          ...(added[entry]?.values ?? []),
        ].toSorted()
      )
    }
  )

  it.each(Object.keys(entries))(
    '%s has the types of the web entry, but the ones left out',
    (entry) => {
      expect(phone.entries[entry].types.toSorted()).toEqual(
        [
          ...without(web.entries[entry]?.types ?? [], left[entry]?.types),
          ...(added[entry]?.types ?? []),
        ].toSorted()
      )
    }
  )
})
