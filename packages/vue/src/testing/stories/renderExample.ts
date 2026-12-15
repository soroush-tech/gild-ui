import { h, type Component, type ConcreteComponent, type VNodeChild } from 'vue'
import type { ExampleNode } from '@gild-ui/core/catalog'
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '../../Accordion'
import { Alert, AlertTitle } from '../../Alert'
import { AppBar } from '../../AppBar'
import { Autocomplete } from '../../Autocomplete'
import { Avatar } from '../../Avatar'
import { Backdrop } from '../../Backdrop'
import { Badge } from '../../Badge'
import { Breadcrumbs } from '../../Breadcrumbs'
import { Button } from '../../Button'
import { ButtonGroup } from '../../ButtonGroup'
import { Card } from '../../Card'
import { Checkbox } from '../../Checkbox'
import { Chip } from '../../Chip'
import { CircularProgress } from '../../CircularProgress'
import { Collapse } from '../../Collapse'
import { Drawer, DrawerToggle } from '../../Drawer'
import { Fab } from '../../Fab'
import { FabMenu, FabMenuItem } from '../../FabMenu'
import { Fade } from '../../Fade'
import { Flex } from '../../Flex'
import { FocusTrap } from '../../FocusTrap'
import { Form } from '../../Form'
import { FormControl } from '../../FormControl'
import { FormHelperText } from '../../FormHelperText'
import { FormLabel } from '../../FormLabel'
import { Grid } from '../../Grid'
import { Grow } from '../../Grow'
import { Icon } from '../../Icon'
import { Image } from '../../Image'
import { LinearProgress } from '../../LinearProgress'
import { Link } from '../../Link'
import { ContextMenu, Menu, MenuDivider, MenuList } from '../../Menu'
import { MenuItem } from '../../MenuItem'
import { Modal } from '../../Modal'
import { NativeSelect } from '../../NativeSelect'
import { NavGroup, NavLink, NavTree } from '../../NavTree'
import { NumberInput } from '../../NumberInput'
import { Pagination, PaginationItem } from '../../Pagination'
import { Paper } from '../../Paper'
import { Popover } from '../../Popover'
import { Portal } from '../../Portal'
import { Pressable } from '../../Pressable'
import { Quote } from '../../Quote'
import { Radio } from '../../Radio'
import { RangeInput } from '../../RangeInput'
import { Rating } from '../../Rating'
import { ScrollArea } from '../../ScrollArea'
import { Select } from '../../Select'
import { Sidebar, SidebarItem } from '../../Sidebar'
import { Skeleton } from '../../Skeleton'
import { Slide } from '../../Slide'
import { Snackbar } from '../../Snackbar'
import { Switch } from '../../Switch'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableControl,
  TableFooter,
  TableHead,
  TablePagination,
  TablePaginationActions,
  TableRow,
  TableSortLabel,
} from '../../Table'
import { Tab, TabContext, TabList, TabPanel, TabScrollButton, Tabs } from '../../Tabs'
import { TextInput } from '../../TextInput'
import { ToggleButton, ToggleButtonGroup } from '../../ToggleButton'
import { Tooltip } from '../../Tooltip'
import { TransferList } from '../../TransferList'
import { Typography } from '../../Typography'
import { View } from '../../View'
import { Zoom } from '../../Zoom'

// Every component a catalog example may name, as `@gild-ui/react`'s stories have them.
const COMPONENTS: Record<string, Component> = {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
  Alert,
  AlertTitle,
  AppBar,
  Autocomplete,
  Avatar,
  Backdrop,
  Badge,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  ContextMenu,
  Drawer,
  DrawerToggle,
  Fab,
  FabMenu,
  FabMenuItem,
  Fade,
  Flex,
  FocusTrap,
  Form,
  FormControl,
  FormHelperText,
  FormLabel,
  Grid,
  Grow,
  Icon,
  Image,
  LinearProgress,
  Link,
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  Modal,
  NativeSelect,
  NavGroup,
  NavLink,
  NavTree,
  NumberInput,
  Pagination,
  PaginationItem,
  Paper,
  Popover,
  Portal,
  Pressable,
  Quote,
  Radio,
  RangeInput,
  Rating,
  ScrollArea,
  Select,
  Sidebar,
  SidebarItem,
  Skeleton,
  Slide,
  Snackbar,
  Switch,
  Tab,
  TabContext,
  TabList,
  TabPanel,
  TabScrollButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableControl,
  TableFooter,
  TableHead,
  TablePagination,
  TablePaginationActions,
  TableRow,
  TableSortLabel,
  Tabs,
  TextInput,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  TransferList,
  Typography,
  View,
  Zoom,
}

/** A catalog node as a vnode - text as itself; its children are the default slot. */
export function renderExample(example: ExampleNode | string): VNodeChild {
  if (typeof example === 'string') return example
  const component = COMPONENTS[example.component]
  if (!component) throw new Error(`renderExample: no component named ${example.component}`)
  const { children } = example
  return h(
    component,
    { ...example.props },
    children.length === 0 ? undefined : { default: () => children.map(renderExample) }
  )
}

/**
 * A story's `args` from a catalog example, as data: its props, and its children as the catalog has
 * them - one text child as text, so a story's `children` control still edits it. Storybook serialises
 * the args, which a vnode cannot be (once drawn it refers back to itself), so `exampleChildren` draws
 * them in the story's render, and `renderChildren` as the default slot.
 */
export function exampleArgs(example: ExampleNode): Record<string, unknown> {
  const { props, children } = example
  if (children.length === 0) return { ...props }
  const isText = children.length === 1 && typeof children[0] === 'string'
  return { ...props, children: isText ? children[0] : children }
}

/** The `children` arg of {@link exampleArgs} as vnodes: text as itself, the catalog's nodes rendered. */
export const exampleChildren = (children: unknown): VNodeChild =>
  Array.isArray(children)
    ? (children as (ExampleNode | string)[]).map(renderExample)
    : (children as VNodeChild)

/**
 * The default render of a story whose args hold `children`, as `@gild-ui/react`'s stories have it: the
 * other args are the component's props and listeners, `children` its default slot. The args are
 * reactive, so a control redraws the story.
 */
export const renderChildren = (component: Component) => (args: Record<string, unknown>) => ({
  render: () => {
    const { children, ...props } = args
    return h(
      component,
      props,
      children === undefined ? undefined : { default: () => exampleChildren(children) }
    )
  },
})

/**
 * A component as the `component` of a story's meta, for its docs page: Storybook types it as a
 * component's options, which a `defineComponent` over a setup function is not (its type is a
 * constructor's).
 */
export const storyComponent = (component: Component): ConcreteComponent =>
  component as ConcreteComponent
