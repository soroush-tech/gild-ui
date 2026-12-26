import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Children, cloneElement, createRef, isValidElement, type ReactNode } from 'react'
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, render, cleanup, fireEvent, screen } from '@testing-library/react'
import { ThemeProvider } from './theme/ThemeProvider'
import { Flex } from '@gild-ui/react-core/Flex'
import { Grid } from './Grid'
import { View } from '@gild-ui/react-core/View'
import { type ThemeComponents } from '@gild-ui/shared/theme/themes'
import { catalog } from '@gild-ui/core/catalog'
import { themeWith } from './utils/test/themeWith'
import { mark } from './utils/test/slotMark'
import { overrides } from './utils/test/overrides'
import { getStyleRulesFor } from './utils/test/getStyleRulesFor'
import { markProblems } from './utils/test/markProblems'
import { AppBar } from './AppBar'
import { Avatar } from './Avatar'
import { Backdrop } from './Backdrop'
import { Button } from './Button'
import { ButtonGroup } from './ButtonGroup'
import { Checkbox } from './Checkbox'
import { CircularProgress } from './CircularProgress'
import { ContextMenu } from './Menu/ContextMenu'
import { Drawer } from './Drawer'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { FormLabel } from './FormLabel'
import { Icon } from './Icon'
import { Image } from './Image'
import { LinearProgress } from './LinearProgress'
import { Link } from './Link'
import { Menu } from './Menu/Menu'
import { MenuDivider } from './Menu/MenuDivider'
import { MenuItem } from './MenuItem'
import { MenuList } from './Menu/MenuList'
import { Modal } from './Modal'
import { NativeSelect } from './NativeSelect'
import { Pagination, PaginationItem } from './Pagination'
import { RangeInput } from './RangeInput'
import { NumberInput } from './NumberInput'
import { Rating } from './Rating'
import { Breadcrumbs } from './Breadcrumbs'
import { Paper } from './Paper'
import { Popover } from './Popover'
import { Pressable } from './Pressable'
import { Quote } from './Quote'
import { Radio } from './Radio'
import { Select } from './Select'
import { Sidebar, SidebarItem } from './Sidebar'
import { Skeleton } from './Skeleton'
import { Switch } from './Switch'
import { Table } from './Table/Table'
import { TableBody } from './Table/TableBody'
import { TableCell } from './Table/TableCell'
import { TableContainer } from './Table/TableContainer'
import { TableFooter } from './Table/TableFooter'
import { TableHead } from './Table/TableHead'
import { TablePagination } from './Table/TablePagination'
import { TablePaginationActions } from './Table/TablePaginationActions'
import { TableRow } from './Table/TableRow'
import { TableSortLabel } from './Table/TableSortLabel'
import { TabPanel } from './Tabs/TabPanel'
import { Tab, Tabs, TabContext, TabScrollButton, type TabsActions } from './Tabs'
import { Card } from './Card'
import { FocusTrap } from './FocusTrap'
import { Form } from './Form'
import { TextInput } from './TextInput'
import { ToggleButton } from './ToggleButton/ToggleButton'
import { ToggleButtonGroup } from './ToggleButton/ToggleButtonGroup'
import { TransferList } from './TransferList'
import { Collapse } from './Collapse'
import { NavTree, NavGroup, NavLink } from './NavTree'
import { FabMenu, FabMenuItem } from './FabMenu'
import { ScrollArea } from './ScrollArea'
import { Autocomplete } from './Autocomplete'
import { Tooltip } from './Tooltip'
import { Snackbar } from './Snackbar'
import { Fab } from './Fab'
import { Alert, AlertTitle } from './Alert'
import { Badge } from './Badge'
import { Chip } from './Chip'
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from './Accordion'
import { Typography } from '@gild-ui/react-core/Typography'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

// A declaration no component sets on its own, so a match proves the override applied.
const MARKER = { textIndent: '7px' }

/**
 * Finds the rendered element whose class ends its chain of labels with the given styled
 * `label` (`gild-Typography-Link-<hash>` is a `Link`) - works across portals since it scans
 * the whole document.
 */
function byLabel(label: string): HTMLElement {
  const matcher = new RegExp(`(^|\\s)gild-(?:\\S+-)?${label}-[^-\\s]+(\\s|$)`)
  const match = Array.from(document.body.querySelectorAll<HTMLElement>('*')).find((element) =>
    matcher.test(element.getAttribute('class') ?? '')
  )
  if (!match) throw new Error(`no element rendered with the label "${label}"`)
  return match
}

function makeAnchor() {
  const anchor = document.createElement('button')
  anchor.getBoundingClientRect = () =>
    ({ top: 100, left: 40, width: 120, height: 30, bottom: 130, right: 160 }) as DOMRect
  document.body.appendChild(anchor)
  return anchor
}

interface Case {
  /** `theme.components` key receiving the styleOverrides. */
  name: keyof ThemeComponents
  /** The `styleOverrides` slot under test. */
  slot: string
  /** Engine `label` of the styled element the override must land on. */
  label: string
  ui: ReactNode
  /** Post-render interaction that mounts the slot's element (e.g. opening a menu). */
  open?: () => void
  /** Run before the render, for a component that needs what jsdom does not measure. */
  prepare?: () => void
}

const table = (
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>h</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableCell>c</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell>f</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
)

// Marked, labelled and with two thumbs, so every slot - the marks and their labels, each thumb's
// value label and input - is drawn.
const rangeInput = (
  <RangeInput
    defaultValue={[10, 60]}
    marks={[{ value: 0, label: 'min' }, { value: 100 }]}
    valueLabel="on"
  />
)

// Both buttons drawn, so every slot - the stacked pair and each of them - is.
const numberInput = <NumberInput defaultValue={1} />

// Fractional and named, so every slot - the steps of an icon, the "no rating" radio - is drawn.
// Open, with every part, so each styled element is drawn.
const accordion = (
  <AccordionGroup>
    <Accordion defaultExpanded>
      <AccordionSummary>Title</AccordionSummary>
      <AccordionDetails>Body</AccordionDetails>
      <AccordionActions>Save</AccordionActions>
    </Accordion>
  </AccordionGroup>
)
// A chip with an icon, a delete control and a second with an avatar, so every part is drawn.
const chip = (
  <>
    <Chip label="Tag" icon={<span />} onDelete={() => {}} deleteLabel="Remove" />
    <Chip label="Tag" avatar={<span />} />
  </>
)
// A badge with content and a label, so every part is drawn.
const badge = (
  <Badge badgeContent={4} badgeLabel="4 unread">
    <span>Inbox</span>
  </Badge>
)
// An alert with a title, an action and a close control, so every part is drawn.
const alert = (
  <Alert onClose={() => {}} closeLabel="Close" action={<span />}>
    <AlertTitle>Title</AlertTitle>
    Message
  </Alert>
)
// A fab with its root drawn.
const fab = <Fab aria-label="Add">+</Fab>
// An open snackbar with an action, so every part is drawn.
const snackbar = <Snackbar defaultOpen message="Saved" action={<span />} />
// An open tooltip with an arrow, so every part is drawn.
const tooltip = (
  <Tooltip title="Tip" defaultOpen hasArrow>
    <button type="button">Target</button>
  </Tooltip>
)
// Every part drawn, so each styled element is.
const autocomplete = (
  <Autocomplete
    multiple
    options={['a', 'b']}
    defaultValue={['a']}
    clearLabel="Clear"
    aria-label="Letters"
  />
)
// Every part drawn, so each styled element is.
const scrollArea = <ScrollArea>Content</ScrollArea>
// jsdom measures nothing: boxes of 400 in a view of 100 give the area a track and a thumb.
const overflowingBoxes = () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  )
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(400)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(400)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100)
}
// Grouped and open, so the popup and every row of it is drawn.
const groupedAutocomplete = (
  <Autocomplete
    options={['Berlin', 'Lisbon', 'Oslo']}
    aria-label="City"
    openLabel="Open"
    groupBy={(option) => option[0]}
  />
)
const openAutocomplete = () => fireEvent.click(screen.getByRole('button', { name: 'Open' }))
// Every part drawn, so each styled element is.
const fabMenu = (
  <FabMenu aria-label="Create" defaultOpen>
    <FabMenuItem>One</FabMenuItem>
  </FabMenu>
)
// Every part drawn, so each styled element is.
const navTree = (
  <NavTree>
    <NavGroup label="Plain">
      <NavLink href="#a" note="v1" isExternal>
        One
      </NavLink>
    </NavGroup>
    <NavGroup label="Folding" isCollapsible isOpen>
      <NavLink href="#b">Two</NavLink>
    </NavGroup>
  </NavTree>
)
// Open, so the root, the wrapper and the inner box are all drawn.
const collapse = (
  <Collapse isShown shouldAppear={false}>
    Content
  </Collapse>
)
// Both lists with a header, a checked row and a title, so every slot - the count and the icons too - is drawn.
const transferList = (
  <TransferList
    items={[
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]}
    defaultValue={['b']}
    leftLabel="Left"
    rightLabel="Right"
    hasSelectAll
  />
)
const rating = <Rating precision={0.5} max={2} emptyLabelText="None" />

// Collapsed, so every slot - the button and its icon too - is drawn.
const breadcrumbs = (
  <Breadcrumbs maxItems={2} expandLabel="Show path">
    <span>a</span>
    <span>b</span>
    <span>c</span>
  </Breadcrumbs>
)

const tabs = (
  <Tabs startContent={<span>s</span>} endContent={<span>e</span>}>
    <Tab label="t" icon={<span>i</span>} closeLabel="c" contextMenuItems={[{ label: 'a' }]} />
  </Tabs>
)

// A row with room for one tab, so the second goes to the menu. jsdom lays nothing out: the
// sizes are stubbed, then the row measured again.
const overflowAction = createRef<TabsActions>()
const overflowingTabs = (
  <Tabs overflowBehavior="menu" overflowLabel="More" action={overflowAction} defaultValue={0}>
    <Tab label="a" />
    <Tab label="b" closeLabel="Close b" />
  </Tabs>
)
const overflow = () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 100,
    height: 100,
  } as DOMRect)
  act(() => overflowAction.current!.updateOverflow())
}

const tabPanel = (
  <TabContext defaultValue="a">
    <TabPanel value="a">p</TabPanel>
  </TabContext>
)

const tablePagination = (
  <table>
    <tfoot>
      <tr>
        <TablePagination count={100} page={2} rowsPerPage={10} onPageChange={() => {}} />
      </tr>
    </tfoot>
  </table>
)

const cases: Case[] = [
  { name: 'AppBar', slot: 'root', label: 'AppBar', ui: <AppBar>x</AppBar> },
  { name: 'Avatar', slot: 'root', label: 'avatar', ui: <Avatar>A</Avatar> },
  { name: 'Backdrop', slot: 'root', label: 'Backdrop', ui: <Backdrop /> },
  {
    name: 'ButtonGroup',
    slot: 'root',
    label: 'ButtonGroup',
    ui: (
      <ButtonGroup>
        <Button>a</Button>
      </ButtonGroup>
    ),
  },
  { name: 'Checkbox', slot: 'root', label: 'Checkbox', ui: <Checkbox /> },
  {
    name: 'CircularProgress',
    slot: 'root',
    label: 'CircularProgress',
    ui: <CircularProgress />,
  },
  { name: 'Drawer', slot: 'root', label: 'Drawer', ui: <Drawer id="drawer">x</Drawer> },
  { name: 'FormControl', slot: 'root', label: 'FormControl', ui: <FormControl>x</FormControl> },
  {
    name: 'FormHelperText',
    slot: 'root',
    label: 'FormHelperText',
    ui: <FormHelperText>h</FormHelperText>,
  },
  { name: 'FormLabel', slot: 'root', label: 'FormLabel', ui: <FormLabel>l</FormLabel> },
  { name: 'Icon', slot: 'root', label: 'icon', ui: <Icon name="external_link" /> },
  { name: 'Image', slot: 'root', label: 'image', ui: <Image src="p.jpg" alt="t" /> },
  { name: 'LinearProgress', slot: 'root', label: 'LinearProgress', ui: <LinearProgress /> },
  { name: 'Link', slot: 'root', label: 'Link', ui: <Link href="/">x</Link> },
  { name: 'MenuItem', slot: 'root', label: 'MenuItem', ui: <MenuItem value="a">A</MenuItem> },
  { name: 'MenuList', slot: 'root', label: 'MenuList', ui: <MenuList /> },
  {
    name: 'ContextMenu',
    slot: 'root',
    label: 'ContextMenu',
    ui: <ContextMenu target={<div>t</div>} />,
  },
  {
    name: 'Menu',
    slot: 'root',
    label: 'Menu',
    ui: <Menu trigger={<button type="button">m</button>} />,
  },
  {
    name: 'MenuDivider',
    slot: 'root',
    label: 'MenuDivider',
    ui: (
      <ul>
        <MenuDivider />
      </ul>
    ),
  },
  {
    name: 'Modal',
    slot: 'root',
    label: 'Modal',
    ui: (
      <Modal isOpen>
        <div>x</div>
      </Modal>
    ),
  },
  {
    name: 'NativeSelect',
    slot: 'root',
    label: 'NativeSelect',
    ui: <NativeSelect options={[{ label: 'Ten', value: 10 }]} defaultValue={10} />,
  },
  { name: 'Pagination', slot: 'root', label: 'PaginationNav', ui: <Pagination count={3} /> },
  { name: 'RangeInput', slot: 'root', label: 'RangeInput', ui: rangeInput },
  { name: 'RangeInput', slot: 'rail', label: 'RangeInputRail', ui: rangeInput },
  { name: 'RangeInput', slot: 'track', label: 'RangeInputTrack', ui: rangeInput },
  { name: 'RangeInput', slot: 'thumb', label: 'RangeInputThumb', ui: rangeInput },
  { name: 'RangeInput', slot: 'mark', label: 'RangeInputMark', ui: rangeInput },
  { name: 'RangeInput', slot: 'markLabel', label: 'RangeInputMarkLabel', ui: rangeInput },
  { name: 'RangeInput', slot: 'valueLabel', label: 'RangeInputValueLabel', ui: rangeInput },
  { name: 'RangeInput', slot: 'input', label: 'RangeInputInput', ui: rangeInput },
  { name: 'NumberInput', slot: 'root', label: 'NumberInput', ui: numberInput },
  { name: 'NumberInput', slot: 'input', label: 'NumberInputInput', ui: numberInput },
  {
    name: 'NumberInput',
    slot: 'content',
    label: 'NumberInputContent',
    ui: <NumberInput startContent="a" />,
  },
  { name: 'NumberInput', slot: 'spinButtons', label: 'NumberInputSpinButtons', ui: numberInput },
  { name: 'NumberInput', slot: 'increment', label: 'NumberInputIncrement', ui: numberInput },
  { name: 'NumberInput', slot: 'decrement', label: 'NumberInputDecrement', ui: numberInput },
  { name: 'Rating', slot: 'root', label: 'Rating', ui: rating },
  { name: 'Rating', slot: 'item', label: 'RatingItem', ui: rating },
  { name: 'Rating', slot: 'icon', label: 'RatingIcon', ui: rating },
  { name: 'Rating', slot: 'decimal', label: 'RatingDecimal', ui: rating },
  { name: 'Rating', slot: 'input', label: 'RatingInput', ui: rating },
  { name: 'Rating', slot: 'text', label: 'RatingText', ui: rating },
  { name: 'Rating', slot: 'emptyLabel', label: 'RatingEmptyLabel', ui: rating },
  { name: 'Breadcrumbs', slot: 'root', label: 'Breadcrumbs', ui: breadcrumbs },
  { name: 'Breadcrumbs', slot: 'list', label: 'BreadcrumbsList', ui: breadcrumbs },
  { name: 'Breadcrumbs', slot: 'item', label: 'BreadcrumbsItem', ui: breadcrumbs },
  { name: 'Breadcrumbs', slot: 'separator', label: 'BreadcrumbsSeparator', ui: breadcrumbs },
  { name: 'Breadcrumbs', slot: 'collapsed', label: 'BreadcrumbsCollapsed', ui: breadcrumbs },
  {
    name: 'Breadcrumbs',
    slot: 'collapsedIcon',
    label: 'BreadcrumbsCollapsedIcon',
    ui: breadcrumbs,
  },
  { name: 'Pagination', slot: 'list', label: 'Pagination', ui: <Pagination count={3} /> },
  {
    name: 'PaginationItem',
    slot: 'root',
    label: 'PaginationItem',
    ui: <PaginationItem type="page" page={1} />,
  },
  {
    name: 'PaginationItem',
    slot: 'ellipsis',
    label: 'PaginationEllipsis',
    ui: <PaginationItem type="start-ellipsis" />,
  },
  { name: 'Paper', slot: 'root', label: 'paper', ui: <Paper>x</Paper> },
  {
    name: 'Popover',
    slot: 'root',
    label: 'Popover',
    ui: (
      <Popover open anchorEl={makeAnchor()}>
        <p>P</p>
      </Popover>
    ),
  },
  { name: 'Pressable', slot: 'root', label: 'Pressable', ui: <Pressable>p</Pressable> },
  { name: 'Tabs', slot: 'root', label: 'Tabs', ui: tabs },
  { name: 'Tab', slot: 'root', label: 'Tab', ui: tabs },
  { name: 'TabPanel', slot: 'root', label: 'TabPanel', ui: tabPanel },
  { name: 'Quote', slot: 'root', label: 'Quote', ui: <Quote>q</Quote> },
  { name: 'Radio', slot: 'root', label: 'Radio', ui: <Radio /> },
  {
    name: 'Select',
    slot: 'root',
    label: 'Select',
    ui: (
      <Select defaultValue={1}>
        <MenuItem value={1}>One</MenuItem>
      </Select>
    ),
  },
  {
    name: 'Sidebar',
    slot: 'root',
    label: 'Sidebar',
    ui: (
      <Sidebar aria-label="Panels" isOpen>
        <SidebarItem icon="folder" label="Directory" />
      </Sidebar>
    ),
  },
  {
    name: 'SidebarItem',
    slot: 'root',
    label: 'SidebarItem',
    ui: (
      <Sidebar aria-label="Panels" isOpen>
        <SidebarItem icon="folder" label="Directory" />
      </Sidebar>
    ),
  },
  {
    name: 'SidebarItem',
    slot: 'pill',
    label: 'SidebarItemPill',
    ui: (
      <Sidebar aria-label="Panels" layout="stacked">
        <SidebarItem icon="folder" label="Directory" />
      </Sidebar>
    ),
  },
  { name: 'Skeleton', slot: 'root', label: 'skeleton', ui: <Skeleton /> },
  { name: 'Switch', slot: 'root', label: 'Switch', ui: <Switch /> },
  { name: 'Table', slot: 'root', label: 'Table', ui: table },
  { name: 'TableBody', slot: 'root', label: 'TableBody', ui: table },
  { name: 'TableCell', slot: 'root', label: 'TableCell', ui: table },
  {
    name: 'TableContainer',
    slot: 'root',
    label: 'TableContainer',
    ui: <TableContainer>x</TableContainer>,
  },
  { name: 'TableFooter', slot: 'root', label: 'TableFooter', ui: table },
  { name: 'TableHead', slot: 'root', label: 'TableHead', ui: table },
  {
    name: 'TablePagination',
    slot: 'root',
    label: 'TablePagination',
    ui: tablePagination,
  },
  {
    name: 'TablePaginationActions',
    slot: 'root',
    label: 'TablePaginationActions',
    ui: (
      <TablePaginationActions
        count={30}
        page={0}
        rowsPerPage={10}
        onPageChange={() => {}}
        getItemAriaLabel={(type) => type}
      />
    ),
  },
  { name: 'TableRow', slot: 'root', label: 'TableRow', ui: table },
  {
    name: 'TableSortLabel',
    slot: 'root',
    label: 'TableSortLabel',
    ui: <TableSortLabel>Name</TableSortLabel>,
  },
  { name: 'TextInput', slot: 'root', label: 'TextInput', ui: <TextInput /> },
  {
    name: 'ToggleButton',
    slot: 'root',
    label: 'ToggleButton',
    ui: <ToggleButton value="b">B</ToggleButton>,
  },
  {
    name: 'ToggleButtonGroup',
    slot: 'root',
    label: 'ToggleButtonGroup',
    ui: (
      <ToggleButtonGroup aria-label="g" value="b" onChange={() => {}}>
        <ToggleButton value="b">B</ToggleButton>
      </ToggleButtonGroup>
    ),
  },
  { name: 'TransferList', slot: 'root', label: 'TransferList', ui: transferList },
  { name: 'TransferList', slot: 'list', label: 'TransferListList', ui: transferList },
  { name: 'TransferList', slot: 'header', label: 'TransferListHeader', ui: transferList },
  { name: 'TransferList', slot: 'title', label: 'TransferListTitle', ui: transferList },
  { name: 'TransferList', slot: 'count', label: 'TransferListCount', ui: transferList },
  { name: 'TransferList', slot: 'items', label: 'TransferListItems', ui: transferList },
  { name: 'TransferList', slot: 'item', label: 'TransferListItem', ui: transferList },
  { name: 'TransferList', slot: 'controls', label: 'TransferListControls', ui: transferList },
  { name: 'TransferList', slot: 'icon', label: 'TransferListIcon', ui: transferList },
  { name: 'Accordion', slot: 'root', label: 'Accordion', ui: accordion },
  { name: 'Accordion', slot: 'region', label: 'AccordionRegion', ui: accordion },
  { name: 'AccordionSummary', slot: 'root', label: 'AccordionSummary', ui: accordion },
  { name: 'AccordionSummary', slot: 'button', label: 'AccordionSummaryButton', ui: accordion },
  { name: 'AccordionSummary', slot: 'content', label: 'AccordionSummaryContent', ui: accordion },
  { name: 'AccordionSummary', slot: 'icon', label: 'AccordionSummaryIcon', ui: accordion },
  { name: 'AccordionDetails', slot: 'root', label: 'AccordionDetails', ui: accordion },
  { name: 'AccordionActions', slot: 'root', label: 'AccordionActions', ui: accordion },
  { name: 'AccordionGroup', slot: 'root', label: 'AccordionGroup', ui: accordion },
  { name: 'Chip', slot: 'root', label: 'Chip', ui: chip },
  { name: 'Chip', slot: 'body', label: 'ChipBody', ui: chip },
  { name: 'Chip', slot: 'label', label: 'ChipLabel', ui: chip },
  { name: 'Chip', slot: 'icon', label: 'ChipIcon', ui: chip },
  { name: 'Chip', slot: 'avatar', label: 'ChipAvatar', ui: chip },
  { name: 'Chip', slot: 'deleteIcon', label: 'ChipDeleteIcon', ui: chip },
  { name: 'Badge', slot: 'root', label: 'Badge', ui: badge },
  { name: 'Badge', slot: 'badge', label: 'BadgeMark', ui: badge },
  { name: 'Badge', slot: 'label', label: 'BadgeLabel', ui: badge },
  { name: 'Alert', slot: 'root', label: 'Alert', ui: alert },
  { name: 'Alert', slot: 'icon', label: 'AlertIcon', ui: alert },
  { name: 'Alert', slot: 'message', label: 'AlertMessage', ui: alert },
  { name: 'Alert', slot: 'action', label: 'AlertAction', ui: alert },
  { name: 'Alert', slot: 'closeButton', label: 'AlertCloseButton', ui: alert },
  { name: 'AlertTitle', slot: 'root', label: 'AlertTitle', ui: alert },
  { name: 'Fab', slot: 'root', label: 'Fab', ui: fab },
  {
    name: 'Fab',
    slot: 'label',
    label: 'FabLabel',
    ui: <Fab variant="extended">Create</Fab>,
  },
  { name: 'Snackbar', slot: 'root', label: 'Snackbar', ui: snackbar },
  { name: 'Snackbar', slot: 'content', label: 'SnackbarContent', ui: snackbar },
  { name: 'Snackbar', slot: 'message', label: 'SnackbarMessage', ui: snackbar },
  { name: 'Snackbar', slot: 'action', label: 'SnackbarAction', ui: snackbar },
  { name: 'Tooltip', slot: 'root', label: 'Tooltip', ui: tooltip },
  { name: 'Tooltip', slot: 'arrow', label: 'TooltipArrow', ui: tooltip },
  { name: 'Autocomplete', slot: 'root', label: 'Autocomplete', ui: autocomplete },
  { name: 'Autocomplete', slot: 'tags', label: 'AutocompleteTags', ui: autocomplete },
  { name: 'Autocomplete', slot: 'input', label: 'AutocompleteInput', ui: autocomplete },
  {
    name: 'Autocomplete',
    slot: 'clearIndicator',
    label: 'AutocompleteClearIndicator',
    ui: autocomplete,
  },
  {
    name: 'Autocomplete',
    slot: 'popupIndicator',
    label: 'AutocompletePopupIndicator',
    ui: autocomplete,
  },
  { name: 'ScrollArea', slot: 'root', label: 'ScrollArea', ui: scrollArea },
  { name: 'ScrollArea', slot: 'viewport', label: 'ScrollAreaViewport', ui: scrollArea },
  {
    name: 'ScrollArea',
    slot: 'track',
    label: 'ScrollAreaTrack',
    ui: scrollArea,
    prepare: overflowingBoxes,
  },
  {
    name: 'ScrollArea',
    slot: 'thumb',
    label: 'ScrollAreaThumb',
    ui: scrollArea,
    prepare: overflowingBoxes,
  },
  {
    name: 'Fab',
    slot: 'labelText',
    label: 'FabLabelText',
    ui: <Fab variant="extended">Create</Fab>,
  },
  ...['popup', 'listbox', 'group', 'groupLabel', 'groupItems', 'option'].map((slot): Case => ({
    name: 'Autocomplete',
    slot,
    label: `Autocomplete${slot[0].toUpperCase()}${slot.slice(1)}`,
    ui: groupedAutocomplete,
    open: openAutocomplete,
  })),
  {
    name: 'Autocomplete',
    slot: 'status',
    label: 'AutocompleteStatus',
    ui: <Autocomplete options={[]} aria-label="City" noOptionsText="Nothing" />,
    open: () => {
      fireEvent.focus(screen.getByRole('combobox'))
      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'x' } })
    },
  },
  { name: 'Button', slot: 'root', label: 'Button', ui: <Button>x</Button> },
  { name: 'Button', slot: 'label', label: 'ButtonLabel', ui: <Button>x</Button> },
  {
    name: 'Button',
    slot: 'icon',
    label: 'ButtonIcon',
    ui: <Button startIcon={<span />}>x</Button>,
  },
  { name: 'Card', slot: 'root', label: 'CardSurface', ui: <Card>x</Card> },
  { name: 'Card', slot: 'title', label: 'CardTitle', ui: <Card title="T">x</Card> },
  { name: 'Card', slot: 'caption', label: 'CardCaption', ui: <Card caption="C">x</Card> },
  { name: 'Card', slot: 'icon', label: 'CardIcon', ui: <Card icon="folder">x</Card> },
  { name: 'FocusTrap', slot: 'root', label: 'FocusTrap', ui: <FocusTrap>x</FocusTrap> },
  { name: 'Form', slot: 'root', label: 'Form', ui: <Form>x</Form> },
  {
    name: 'Sidebar',
    slot: 'rail',
    label: 'SidebarRail',
    ui: (
      <Sidebar aria-label="Panels" isOpen>
        <SidebarItem icon="folder" label="Directory" />
      </Sidebar>
    ),
  },
  {
    name: 'Sidebar',
    slot: 'panel',
    label: 'SidebarPanel',
    ui: (
      <Sidebar aria-label="Panels" isOpen panel={<p>x</p>}>
        <SidebarItem icon="folder" label="Directory" />
      </Sidebar>
    ),
  },
  {
    name: 'TabScrollButton',
    slot: 'root',
    label: 'TabScrollButton',
    ui: <TabScrollButton direction="start" />,
  },
  { name: 'FabMenu', slot: 'root', label: 'FabMenu', ui: fabMenu },
  { name: 'FabMenu', slot: 'list', label: 'FabMenuList', ui: fabMenu },
  { name: 'NavTree', slot: 'root', label: 'NavTree', ui: navTree },
  { name: 'NavGroup', slot: 'root', label: 'NavGroup', ui: navTree },
  { name: 'NavGroup', slot: 'label', label: 'NavGroupLabel', ui: navTree },
  { name: 'NavGroup', slot: 'list', label: 'NavGroupList', ui: navTree },
  { name: 'NavLink', slot: 'root', label: 'NavLink', ui: navTree },
  { name: 'NavLink', slot: 'label', label: 'NavLinkLabel', ui: navTree },
  { name: 'NavLink', slot: 'note', label: 'NavLinkNote', ui: navTree },
  { name: 'Collapse', slot: 'root', label: 'Collapse', ui: collapse },
  { name: 'Collapse', slot: 'wrapper', label: 'CollapseWrapper', ui: collapse },
  { name: 'Collapse', slot: 'inner', label: 'CollapseInner', ui: collapse },
  { name: 'Typography', slot: 'root', label: 'Typography', ui: <Typography>t</Typography> },
  { name: 'View', slot: 'root', label: 'View', ui: <View>v</View> },
  { name: 'Flex', slot: 'root', label: 'flex', ui: <Flex>f</Flex> },
  { name: 'Grid', slot: 'root', label: 'grid', ui: <Grid>g</Grid> },
  { name: 'Avatar', slot: 'img', label: 'AvatarImg', ui: <Avatar src="p.jpg" alt="a" /> },
  {
    name: 'Button',
    slot: 'loader',
    label: 'ButtonLoader',
    ui: (
      <Button loading loadingPosition="center">
        x
      </Button>
    ),
  },
  { name: 'Checkbox', slot: 'input', label: 'CheckboxInput', ui: <Checkbox /> },
  { name: 'Checkbox', slot: 'icon', label: 'CheckboxIcon', ui: <Checkbox /> },
  { name: 'Checkbox', slot: 'label', label: 'CheckboxLabel', ui: <Checkbox>Label</Checkbox> },
  {
    name: 'CircularProgress',
    slot: 'track',
    label: 'CircularProgressTrack',
    ui: <CircularProgress showTrack />,
  },
  {
    name: 'CircularProgress',
    slot: 'circle',
    label: 'CircularProgressCircle',
    ui: <CircularProgress />,
  },
  {
    name: 'LinearProgress',
    slot: 'track',
    label: 'LinearProgressTrack',
    ui: <LinearProgress />,
  },
  {
    name: 'LinearProgress',
    slot: 'dash',
    label: 'LinearProgressDash',
    ui: <LinearProgress variant="determinate" buffer value={30} valueBuffer={50} />,
  },
  {
    name: 'LinearProgress',
    slot: 'bar',
    label: 'LinearProgressBar',
    ui: <LinearProgress variant="determinate" value={40} />,
  },
  {
    name: 'LinearProgress',
    slot: 'traveler',
    label: 'LinearProgressTraveler',
    ui: <LinearProgress variant="determinate" value={40} spinning />,
  },
  {
    name: 'LinearProgress',
    slot: 'segment',
    label: 'LinearProgressSegment',
    ui: <LinearProgress variant="determinate" value={40} spinning />,
  },
  {
    name: 'LinearProgress',
    slot: 'secondaryBar',
    label: 'LinearProgressBarSecondary',
    ui: <LinearProgress />,
  },
  {
    name: 'MenuItem',
    slot: 'check',
    label: 'MenuItemCheck',
    ui: (
      <MenuItem multiple value="a">
        A
      </MenuItem>
    ),
  },
  {
    name: 'MenuItem',
    slot: 'startIcon',
    label: 'MenuItemStartIcon',
    ui: (
      <MenuList>
        <MenuItem shortcut="F2">A</MenuItem>
      </MenuList>
    ),
  },
  {
    name: 'MenuItem',
    slot: 'label',
    label: 'MenuItemLabel',
    ui: (
      <MenuList>
        <MenuItem shortcut="F2">A</MenuItem>
      </MenuList>
    ),
  },
  {
    name: 'MenuItem',
    slot: 'shortcut',
    label: 'MenuItemShortcut',
    ui: (
      <MenuList>
        <MenuItem shortcut="F2">A</MenuItem>
      </MenuList>
    ),
  },
  {
    name: 'MenuItem',
    slot: 'submenuIcon',
    label: 'MenuItemSubmenuIcon',
    ui: (
      <MenuList>
        <MenuItem submenu={null}>A</MenuItem>
      </MenuList>
    ),
  },
  {
    name: 'MenuItem',
    slot: 'secondaryAction',
    label: 'MenuItemSecondaryAction',
    ui: (
      <MenuList>
        <MenuItem secondaryAction={<span>x</span>}>A</MenuItem>
      </MenuList>
    ),
  },
  {
    name: 'MenuItem',
    slot: 'entry',
    label: 'MenuItemEntry',
    ui: (
      <MenuList>
        <MenuItem submenu={null}>A</MenuItem>
      </MenuList>
    ),
  },
  {
    name: 'Menu',
    slot: 'paper',
    label: 'MenuPaper',
    ui: <Menu trigger={<button type="button">m</button>} defaultOpen />,
  },
  {
    name: 'ContextMenu',
    slot: 'paper',
    label: 'ContextMenuPaper',
    ui: <ContextMenu target={<div>t</div>} />,
    open: () => fireEvent.contextMenu(screen.getByText('t')),
  },
  {
    name: 'Menu',
    slot: 'list',
    label: 'MenuListSlot',
    ui: <Menu trigger={<button type="button">m</button>} defaultOpen />,
  },
  {
    name: 'ContextMenu',
    slot: 'list',
    label: 'ContextMenuList',
    ui: <ContextMenu target={<div>t</div>} />,
    open: () => fireEvent.contextMenu(screen.getByText('t')),
  },
  {
    name: 'NativeSelect',
    slot: 'select',
    label: 'NativeSelectSelect',
    ui: <NativeSelect options={[{ label: 'Ten', value: 10 }]} defaultValue={10} />,
  },
  {
    name: 'NativeSelect',
    slot: 'icon',
    label: 'NativeSelectIcon',
    ui: <NativeSelect options={[{ label: 'Ten', value: 10 }]} defaultValue={10} />,
  },
  {
    name: 'Popover',
    slot: 'positioner',
    label: 'PopoverPositioner',
    ui: (
      <Popover open anchorEl={makeAnchor()}>
        <p>P</p>
      </Popover>
    ),
  },
  { name: 'Radio', slot: 'input', label: 'RadioInput', ui: <Radio /> },
  { name: 'Radio', slot: 'icon', label: 'RadioIcon', ui: <Radio /> },
  { name: 'Radio', slot: 'label', label: 'RadioLabel', ui: <Radio>Label</Radio> },
  {
    name: 'Select',
    slot: 'value',
    label: 'SelectValue',
    ui: (
      <Select defaultValue={1}>
        <MenuItem value={1}>One</MenuItem>
      </Select>
    ),
  },
  {
    name: 'Select',
    slot: 'valueArea',
    label: 'SelectValueArea',
    ui: (
      <Select defaultValue={1}>
        <MenuItem value={1}>One</MenuItem>
      </Select>
    ),
  },
  {
    name: 'Select',
    slot: 'valueGhost',
    label: 'SelectValueGhost',
    ui: (
      <Select defaultValue={1}>
        <MenuItem value={1}>One</MenuItem>
      </Select>
    ),
  },
  {
    name: 'Select',
    slot: 'listbox',
    label: 'SelectListbox',
    ui: (
      <Select defaultValue={1}>
        <MenuItem value={1}>One</MenuItem>
      </Select>
    ),
    open: () => fireEvent.click(screen.getByRole('combobox')),
  },
  { name: 'Skeleton', slot: 'content', label: 'SkeletonContent', ui: <Skeleton>t</Skeleton> },
  { name: 'Switch', slot: 'input', label: 'SwitchInput', ui: <Switch /> },
  { name: 'Switch', slot: 'track', label: 'SwitchTrack', ui: <Switch /> },
  { name: 'Switch', slot: 'thumb', label: 'SwitchThumb', ui: <Switch /> },
  { name: 'Switch', slot: 'label', label: 'SwitchLabel', ui: <Switch>Label</Switch> },
  {
    name: 'TableSortLabel',
    slot: 'icon',
    label: 'TableSortLabelIcon',
    ui: <TableSortLabel>Name</TableSortLabel>,
  },
  { name: 'TextInput', slot: 'input', label: 'TextInputInput', ui: <TextInput /> },
  { name: 'Tabs', slot: 'list', label: 'TabsList', ui: tabs },
  { name: 'Tabs', slot: 'indicator', label: 'TabsIndicator', ui: tabs },
  { name: 'Tabs', slot: 'startContent', label: 'TabsStart', ui: tabs },
  { name: 'Tabs', slot: 'endContent', label: 'TabsEnd', ui: tabs },
  {
    name: 'Tabs',
    slot: 'scrollButton',
    label: 'TabScrollButton',
    ui: (
      <Tabs overflowBehavior="scroll" scrollButtons="always">
        <Tab label="t" />
      </Tabs>
    ),
  },
  {
    name: 'Tabs',
    slot: 'overflowButton',
    label: 'TabsOverflowButton',
    ui: overflowingTabs,
    open: overflow,
  },
  {
    name: 'Tabs',
    slot: 'overflowClose',
    label: 'TabsOverflowClose',
    ui: overflowingTabs,
    open: () => {
      overflow()
      fireEvent.click(screen.getByRole('button', { name: 'More' }))
    },
  },
  { name: 'Tab', slot: 'label', label: 'TabLabel', ui: tabs },
  { name: 'Tab', slot: 'icon', label: 'TabIcon', ui: tabs },
  { name: 'Tab', slot: 'contextMenuButton', label: 'TabContextMenuButton', ui: tabs },
  { name: 'Tab', slot: 'close', label: 'TabClose', ui: tabs },
]

describe('theme.components styleOverrides', () => {
  it.each(cases)(
    '$name applies styleOverrides.$slot',
    ({ name, slot, label, ui, open, prepare }) => {
      const theme = themeWith({ [name]: { styleOverrides: { [slot]: MARKER } } })
      prepare?.()
      render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
      open?.()
      expect(byLabel(label)).toHaveStyle(MARKER)
    }
  )
})

// Every component of the package by its name, from its folder's entry. `next` and `server` are the
// entries of an app's server, which load Next.js and the extraction.
const folders = readdirSync(import.meta.dirname, { withFileTypes: true })
  .filter(
    (entry) =>
      entry.isDirectory() &&
      !['next', 'server'].includes(entry.name) &&
      existsSync(join(import.meta.dirname, entry.name, 'index.ts'))
  )
  .map((entry) => entry.name)
const components = new Map(
  (await Promise.all(folders.map((folder) => import(`./${folder}/index.ts`)))).flatMap((entry) =>
    Object.entries(entry)
  )
)

/** `node` with `props` given to every element of `component` in it. */
function withProps(node: ReactNode, component: unknown, props: object): ReactNode {
  if (Array.isArray(node)) return Children.map(node, (item) => withProps(item, component, props))
  if (!isValidElement<{ children?: ReactNode }>(node)) return node
  const children = withProps(node.props.children, component, props)
  return cloneElement(node, node.type === component ? { ...props, children } : { children })
}

/**
 * What 2.2.0 took through `slotProps`: the component, the name of the part, and the slot that part is
 * now - the same name, but for Popover's surface, which the theme has always called `root`.
 */
const FORMER_SLOTS = [
  { component: 'Menu', former: 'list', slot: 'list' },
  { component: 'ContextMenu', former: 'list', slot: 'list' },
  { component: 'Popover', former: 'paper', slot: 'root' },
  { component: 'Tooltip', former: 'root', slot: 'root' },
  { component: 'Tooltip', former: 'arrow', slot: 'arrow' },
  { component: 'Breadcrumbs', former: 'collapsedIcon', slot: 'collapsedIcon' },
]

describe('every slot of the catalog', () => {
  it('has a case above', () => {
    const slots = Object.values(catalog.components).flatMap(({ name, slots }) =>
      (slots ?? []).map((slot) => `${name}.${slot}`)
    )
    const covered = new Set(cases.map(({ name, slot }) => `${name}.${slot}`))
    expect(slots.filter((slot) => !covered.has(slot))).toEqual([])
  })
})

// A component whose only slot is its root draws one element: it takes no `slotProps`, its own
// `style`, `className`, `data-*` and `aria-*` are that element's.
const isSingleElement = (name: string) => catalog.components[name].slots?.join() === 'root'

describe('slotProps on every slot', () => {
  it.each(cases)(
    '$name puts the class, style, data-* and aria-* of the $slot slot on its element',
    ({ name, slot, label, ui, open, prepare }) => {
      prepare?.()
      const props = isSingleElement(name) ? mark(slot) : { slotProps: { [slot]: mark(slot) } }
      render(
        <ThemeProvider theme={themeWith({ [name]: { styleOverrides: { [slot]: MARKER } } })}>
          {withProps(ui, components.get(name), props)}
        </ThemeProvider>
      )
      open?.()
      expect(byLabel(label)).toHaveAttribute('data-mark', slot)
      expect(byLabel(label)).toHaveStyle(MARKER)
      expect(markProblems(slot)).toEqual([])
    }
  )
})

describe('the root of every component', () => {
  it.each(cases.filter(({ name, slot }) => slot === 'root' && !isSingleElement(name)))(
    '$name joins the class name of its props to the one of slotProps.root',
    ({ name, label, ui, open, prepare }) => {
      prepare?.()
      render(
        <ThemeProvider theme={themeWith({ [name]: { styleOverrides: { root: MARKER } } })}>
          {withProps(ui, components.get(name), {
            className: 'own',
            style: overrides.second,
            slotProps: { root: mark('root') },
          })}
        </ThemeProvider>
      )
      open?.()
      expect(byLabel(label)).toHaveClass('own', 'c-root')
    }
  )
})

/**
 * Where a component's main element is not its root (design-system.md, "Where props go"): the
 * element with the role, that the user works, which takes the component's `data-*`, `aria-*` and
 * `id` while its root takes `style` and `className`. `main` is the label of that element's styled
 * element, or a function that finds it; `ui` and `open` replace the root case's when the main
 * element needs more to be drawn. `id` marks a component that takes one for its main element.
 * A component left out has one element for both.
 */
interface Place {
  main?: string | (() => Element)
  ui?: ReactNode
  open?: () => void
  id?: boolean
}

const PLACES: Record<string, Place> = {
  AccordionSummary: { main: () => screen.getByRole('button', { name: 'Title' }) },
  Autocomplete: { main: () => screen.getByRole('combobox'), id: true },
  Checkbox: { main: () => screen.getByRole('checkbox'), id: true },
  Chip: { main: 'ChipBody' },
  ContextMenu: {
    main: () => screen.getByRole('menu'),
    open: () => fireEvent.contextMenu(screen.getByText('t')),
    id: true,
  },
  FabMenu: { main: () => screen.getByRole('button', { name: 'Create' }) },
  Menu: {
    main: () => screen.getByRole('menu'),
    ui: <Menu trigger={<button type="button">m</button>} defaultOpen />,
    id: true,
  },
  NativeSelect: { main: () => screen.getByRole('combobox'), id: true },
  NumberInput: { main: () => screen.getByRole('spinbutton'), id: true },
  Radio: { main: () => screen.getByRole('radio'), id: true },
  // Two thumbs: the attributes that name one element go to the first.
  RangeInput: { main: () => screen.getAllByRole('slider')[0], id: true },
  ScrollArea: { main: 'ScrollAreaViewport' },
  Snackbar: { main: 'SnackbarContent' },
  Switch: { main: () => screen.getByRole('switch'), id: true },
  Tab: { main: () => screen.getByRole('tab') },
  Tabs: { main: () => screen.getByRole('tablist'), id: true },
  TextInput: { main: () => screen.getByRole('textbox'), id: true },
  // The child is what the user works, and a parent that clones it (a Menu's trigger) hands it its
  // aria through the tooltip: what the tooltip does not take goes on to the child.
  Tooltip: { main: () => screen.getByText('Target') },
}

describe('props reach the right element', () => {
  const roots = cases.filter(({ slot }) => slot === 'root')

  // The colour of the element's rules in the overrides layer, where a `style` entry is written: it
  // wins over the component's own layer whatever the order of the sheet. A state (`:hover`) is not
  // the element's colour at rest, so its rules are left out.
  const overrideColor = (element: Element) =>
    getStyleRulesFor(element)
      .filter((rule) => !rule.selectorText.includes(':'))
      .filter((rule) => (rule.parentRule as CSSLayerBlockRule | null)?.name?.endsWith('overrides'))
      .map((rule) => rule.style.color)
      .findLast(Boolean)

  const find = (main: Place['main'], root: HTMLElement) =>
    main === undefined ? root : typeof main === 'string' ? byLabel(main) : main()

  it('draws every component of the catalog', () => {
    const drawn = new Set<string>(roots.map(({ name }) => name))
    expect(Object.keys(catalog.components).filter((name) => !drawn.has(name))).toEqual(
      // They draw no element of their own: a transition, a portal, a context, a group of rows.
      Object.keys(catalog.components).filter((name) => !catalog.components[name].slots?.length)
    )
    expect(Object.keys(PLACES).filter((name) => !drawn.has(name))).toEqual([])
  })

  it.each(roots)(
    '$name puts style and className on its root, and data-*, aria-* and id on its main element',
    ({ name, label, ui, open, prepare }) => {
      const place = PLACES[name] ?? {}
      prepare?.()
      render(
        <ThemeProvider theme={themeWith({ [name]: { styleOverrides: { root: MARKER } } })}>
          {withProps(place.ui ?? ui, components.get(name), {
            className: 'own',
            style: overrides.first,
            'data-smoke': 'yes',
            'aria-description': 'smoke',
            ...(place.id && { id: 'smoke-id' }),
          })}
        </ThemeProvider>
      )
      ;(place.open ?? open)?.()
      const root = byLabel(label)
      const main = find(place.main, root)
      expect({
        rootClass: root.classList.contains('own'),
        rootColor: overrideColor(root),
        mainSmoke: main.getAttribute('data-smoke'),
        mainDescription: main.getAttribute('aria-description'),
        mainId: place.id ? main.id : 'smoke-id',
        // The root of a component with a main element of its own keeps none of them.
        rootSmoke: main === root ? null : root.getAttribute('data-smoke'),
      }).toEqual({
        rootClass: true,
        rootColor: 'rgb(1, 2, 3)',
        mainSmoke: 'yes',
        mainDescription: 'smoke',
        mainId: 'smoke-id',
        rootSmoke: null,
      })
    }
  )
})

describe('the slots of 2.2.0', () => {
  it.each(FORMER_SLOTS)(
    '$component.$former is the slot $slot, which a case above draws',
    ({ component, former, slot }) => {
      const declared = catalog.components[component].slots ?? []
      expect(declared).toContain(slot)
      expect(declared.includes(former)).toBe(former === slot)
      expect(cases.some((one) => one.name === component && one.slot === slot)).toBe(true)
    }
  )
})
