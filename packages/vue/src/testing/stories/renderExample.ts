import { h, type Component, type ConcreteComponent, type VNodeChild } from 'vue'
import type { ExampleNode } from '@gild-ui/core/catalog'
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '#src/Accordion'
import { Alert, AlertTitle } from '#src/Alert'
import { AppBar } from '#src/AppBar'
import { Autocomplete } from '#src/Autocomplete'
import { Avatar } from '#src/Avatar'
import { Backdrop } from '#src/Backdrop'
import { Badge } from '#src/Badge'
import { Breadcrumbs } from '#src/Breadcrumbs'
import { Button } from '#src/Button'
import { ButtonGroup } from '#src/ButtonGroup'
import { Card } from '#src/Card'
import { Checkbox } from '#src/Checkbox'
import { Chip } from '#src/Chip'
import { CircularProgress } from '#src/CircularProgress'
import { Collapse } from '#src/Collapse'
import { Drawer, DrawerToggle } from '#src/Drawer'
import { Fab } from '#src/Fab'
import { FabMenu, FabMenuItem } from '#src/FabMenu'
import { Fade } from '#src/Fade'
import { Flex } from '#src/Flex'
import { FocusTrap } from '#src/FocusTrap'
import { Form } from '#src/Form'
import { FormControl } from '#src/FormControl'
import { FormHelperText } from '#src/FormHelperText'
import { FormLabel } from '#src/FormLabel'
import { Grid } from '#src/Grid'
import { Grow } from '#src/Grow'
import { Icon } from '#src/Icon'
import { Image } from '#src/Image'
import { LinearProgress } from '#src/LinearProgress'
import { Link } from '#src/Link'
import { ContextMenu, Menu, MenuDivider, MenuList } from '#src/Menu'
import { MenuItem } from '#src/MenuItem'
import { Modal } from '#src/Modal'
import { NativeSelect } from '#src/NativeSelect'
import { NavGroup, NavLink, NavTree } from '#src/NavTree'
import { NumberInput } from '#src/NumberInput'
import { Pagination, PaginationItem } from '#src/Pagination'
import { Paper } from '#src/Paper'
import { Popover } from '#src/Popover'
import { Portal } from '#src/Portal'
import { Pressable } from '#src/Pressable'
import { Quote } from '#src/Quote'
import { Radio } from '#src/Radio'
import { RangeInput } from '#src/RangeInput'
import { Rating } from '#src/Rating'
import { ScrollArea } from '#src/ScrollArea'
import { Select } from '#src/Select'
import { Sidebar, SidebarItem } from '#src/Sidebar'
import { Skeleton } from '#src/Skeleton'
import { Slide } from '#src/Slide'
import { Snackbar } from '#src/Snackbar'
import { Switch } from '#src/Switch'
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
} from '#src/Table'
import { Tab, TabContext, TabList, TabPanel, TabScrollButton, Tabs } from '#src/Tabs'
import { TextInput } from '#src/TextInput'
import { ToggleButton, ToggleButtonGroup } from '#src/ToggleButton'
import { Tooltip } from '#src/Tooltip'
import { TransferList } from '#src/TransferList'
import { Typography } from '#src/Typography'
import { View } from '#src/View'
import { Zoom } from '#src/Zoom'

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
