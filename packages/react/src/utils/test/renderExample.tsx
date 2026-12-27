import { createElement, type ElementType, type ReactNode } from 'react'
import type { ExampleNode } from '#src/catalog/types'
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '#src/Accordion'
import { Chip } from '#src/Chip'
import { Badge } from '#src/Badge'
import { Alert, AlertTitle } from '#src/Alert'
import { Fab } from '#src/Fab'
import { Snackbar } from '#src/Snackbar'
import { Tooltip } from '#src/Tooltip'
import { Autocomplete } from '#src/Autocomplete'
import { ScrollArea } from '#src/ScrollArea'
import { FabMenu, FabMenuItem } from '#src/FabMenu'
import { NavTree, NavGroup, NavLink } from '#src/NavTree'
import { AppBar } from '#src/AppBar'
import { Avatar } from '#src/Avatar'
import { Backdrop } from '#src/Backdrop'
import { Breadcrumbs } from '#src/Breadcrumbs'
import { Button } from '#src/Button'
import { ButtonGroup } from '#src/ButtonGroup'
import { Card } from '#src/Card'
import { Checkbox } from '#src/Checkbox'
import { Collapse } from '#src/Collapse'
import { Fade } from '#src/Fade'
import { Grow } from '#src/Grow'
import { Slide } from '#src/Slide'
import { Zoom } from '#src/Zoom'
import { CircularProgress } from '#src/CircularProgress'
import { ContextMenu } from '#src/Menu/ContextMenu'
import { Drawer, DrawerToggle } from '#src/Drawer'
import { Flex } from '@gild-ui/react-core/Flex'
import { FocusTrap } from '#src/FocusTrap'
import { Form } from '#src/Form'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { FormLabel } from '#src/FormLabel'
import { Grid } from '#src/Grid'
import { Icon } from '#src/Icon'
import { Image } from '#src/Image'
import { RangeInput } from '#src/RangeInput'
import { LinearProgress } from '#src/LinearProgress'
import { Link } from '#src/Link'
import { Menu } from '#src/Menu/Menu'
import { MenuDivider } from '#src/Menu/MenuDivider'
import { MenuItem } from '#src/MenuItem'
import { MenuList } from '#src/Menu/MenuList'
import { Modal } from '#src/Modal'
import { NativeSelect } from '#src/NativeSelect'
import { NumberInput } from '#src/NumberInput'
import { Pagination, PaginationItem } from '#src/Pagination'
import { Paper } from '#src/Paper'
import { Popover } from '#src/Popover'
import { Portal } from '#src/Portal'
import { Pressable } from '#src/Pressable'
import { Quote } from '#src/Quote'
import { Radio } from '#src/Radio'
import { Rating } from '#src/Rating'
import { Select } from '#src/Select'
import { Sidebar, SidebarItem } from '#src/Sidebar'
import { Skeleton } from '#src/Skeleton'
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
import { TabPanel } from '#src/Tabs/TabPanel'
import { Tab, TabContext, TabList, TabScrollButton, Tabs } from '#src/Tabs'
import { TextInput } from '#src/TextInput'
import { ToggleButton, ToggleButtonGroup } from '#src/ToggleButton'
import { TransferList } from '#src/TransferList'
import { Typography } from '@gild-ui/react-core/Typography'
import { View } from '@gild-ui/react-core/View'

// Every component a catalog example may name.
const COMPONENTS: Record<string, ElementType> = {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
  Chip,
  Badge,
  Alert,
  AlertTitle,
  Fab,
  Snackbar,
  Tooltip,
  Autocomplete,
  ScrollArea,
  FabMenu,
  FabMenuItem,
  NavTree,
  NavGroup,
  NavLink,
  AppBar,
  Avatar,
  Backdrop,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Collapse,
  Fade,
  Grow,
  Slide,
  Zoom,
  CircularProgress,
  ContextMenu,
  Drawer,
  DrawerToggle,
  Flex,
  FocusTrap,
  Form,
  FormControl,
  FormHelperText,
  FormLabel,
  Grid,
  Icon,
  Image,
  RangeInput,
  LinearProgress,
  Link,
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  Modal,
  NativeSelect,
  NumberInput,
  Pagination,
  PaginationItem,
  Paper,
  Popover,
  Portal,
  Pressable,
  Quote,
  Radio,
  Rating,
  Select,
  Sidebar,
  SidebarItem,
  Skeleton,
  Switch,
  Tab,
  TabPanel,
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
  TabContext,
  TabList,
  TabScrollButton,
  TextInput,
  ToggleButton,
  ToggleButtonGroup,
  TransferList,
  Typography,
  View,
}

/** A catalog node as an element - text as itself. */
export function renderExample(example: ExampleNode | string, key?: number): ReactNode {
  if (typeof example === 'string') return example
  const component = COMPONENTS[example.component]
  if (!component) throw new Error(`renderExample: no component named ${example.component}`)
  return createElement(component, { key, ...example.props }, ...renderChildren(example.children))
}

const renderChildren = (children: ExampleNode['children']): ReactNode[] =>
  children.map((child, index) => renderExample(child, index))

/**
 * A story's `args` from a catalog example: its props, and its children rendered - one text
 * child as text, so a story's `children` control still edits it.
 */
export function exampleArgs(example: ExampleNode): Record<string, unknown> {
  const { props, children } = example
  if (children.length === 0) return { ...props }
  const isText = children.length === 1 && typeof children[0] === 'string'
  return { ...props, children: isText ? children[0] : renderChildren(children) }
}
