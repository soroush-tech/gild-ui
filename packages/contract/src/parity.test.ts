// @vitest-environment jsdom
// The markup of each component of `@gild-ui/vue` is the markup of `@gild-ui/react` for the same props:
// the same elements, attributes and classes (a class name is made from the CSS it holds, so equal
// classes are equal styles). Both are rendered on a server, `@gild-ui/react` with `react-dom/server` and
// `@gild-ui/vue` with `vue/server-renderer`, and the two documents are compared as trees.
import { act, createElement, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToString as renderReact } from 'react-dom/server'
import { createApp, createSSRApp, h, nextTick, type VNodeChild } from 'vue'
import { renderToString as renderVue } from 'vue/server-renderer'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { configure as configureReact } from '@gild-ui/react/engine'
import { ThemeProvider as ReactThemeProvider } from '@gild-ui/react/ThemeProvider'
import { Button as ReactButton } from '@gild-ui/react/Button'
import { Flex as ReactFlex } from '@gild-ui/react/Flex'
import { Modal as ReactModal } from '@gild-ui/react/Modal'
import { TextInput as ReactTextInput } from '@gild-ui/react/TextInput'
import { Typography as ReactTypography } from '@gild-ui/react/Typography'
import { View as ReactView } from '@gild-ui/react/View'
import { configure as configureVue } from '@gild-ui/vue/engine'
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { Button } from '@gild-ui/vue/Button'
import { Flex } from '@gild-ui/vue/Flex'
import { Modal } from '@gild-ui/vue/Modal'
import { TextInput } from '@gild-ui/vue/TextInput'
import { Typography } from '@gild-ui/vue/Typography'
import { View } from '@gild-ui/vue/View'
import { StyleSheet as ReactStyleSheet } from '@gild-ui/react'
import { Backdrop as ReactBackdrop } from '@gild-ui/react/Backdrop'
import { Collapse as ReactCollapse } from '@gild-ui/react/Collapse'
import { Fade as ReactFade } from '@gild-ui/react/Fade'
import { FocusTrap as ReactFocusTrap } from '@gild-ui/react/FocusTrap'
import { Form as ReactForm } from '@gild-ui/react/Form'
import { Grid as ReactGrid } from '@gild-ui/react/Grid'
import { Grow as ReactGrow } from '@gild-ui/react/Grow'
import { Link as ReactLink } from '@gild-ui/react/Link'
import { Pressable as ReactPressable } from '@gild-ui/react/Pressable'
import { Slide as ReactSlide } from '@gild-ui/react/Slide'
import { Zoom as ReactZoom } from '@gild-ui/react/Zoom'
import { StyleSheet as VueStyleSheet } from '@gild-ui/vue'
import { Backdrop } from '@gild-ui/vue/Backdrop'
import { Collapse } from '@gild-ui/vue/Collapse'
import { Fade } from '@gild-ui/vue/Fade'
import { FocusTrap } from '@gild-ui/vue/FocusTrap'
import { Form } from '@gild-ui/vue/Form'
import { Grid } from '@gild-ui/vue/Grid'
import { Grow } from '@gild-ui/vue/Grow'
import { Link } from '@gild-ui/vue/Link'
import { Pressable } from '@gild-ui/vue/Pressable'
import { Slide } from '@gild-ui/vue/Slide'
import { Zoom } from '@gild-ui/vue/Zoom'
import { Icon as ReactIcon } from '@gild-ui/react/Icon'
import { CircularProgress as ReactCircularProgress } from '@gild-ui/react/CircularProgress'
import { LinearProgress as ReactLinearProgress } from '@gild-ui/react/LinearProgress'
import { Skeleton as ReactSkeleton } from '@gild-ui/react/Skeleton'
import { Image as ReactImage } from '@gild-ui/react/Image'
import { Paper as ReactPaper } from '@gild-ui/react/Paper'
import { AppBar as ReactAppBar } from '@gild-ui/react/AppBar'
import { Avatar as ReactAvatar } from '@gild-ui/react/Avatar'
import { Badge as ReactBadge } from '@gild-ui/react/Badge'
import { Quote as ReactQuote } from '@gild-ui/react/Quote'
import { ButtonGroup as ReactButtonGroup } from '@gild-ui/react/ButtonGroup'
import { Fab as ReactFab } from '@gild-ui/react/Fab'
import { ScrollArea as ReactScrollArea } from '@gild-ui/react/ScrollArea'
import { Icon } from '@gild-ui/vue/Icon'
import { CircularProgress } from '@gild-ui/vue/CircularProgress'
import { LinearProgress } from '@gild-ui/vue/LinearProgress'
import { Skeleton } from '@gild-ui/vue/Skeleton'
import { Image } from '@gild-ui/vue/Image'
import { Paper } from '@gild-ui/vue/Paper'
import { AppBar } from '@gild-ui/vue/AppBar'
import { Avatar } from '@gild-ui/vue/Avatar'
import { Badge } from '@gild-ui/vue/Badge'
import { Quote } from '@gild-ui/vue/Quote'
import { ButtonGroup } from '@gild-ui/vue/ButtonGroup'
import { Fab } from '@gild-ui/vue/Fab'
import { ScrollArea } from '@gild-ui/vue/ScrollArea'
import {
  Accordion as ReactAccordion,
  AccordionActions as ReactAccordionActions,
  AccordionDetails as ReactAccordionDetails,
  AccordionGroup as ReactAccordionGroup,
  AccordionSummary as ReactAccordionSummary,
} from '@gild-ui/react/Accordion'
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '@gild-ui/vue/Accordion'
import { Alert as ReactAlert, AlertTitle as ReactAlertTitle } from '@gild-ui/react/Alert'
import { Alert, AlertTitle } from '@gild-ui/vue/Alert'
import { Breadcrumbs as ReactBreadcrumbs } from '@gild-ui/react/Breadcrumbs'
import { Card as ReactCard } from '@gild-ui/react/Card'
import { Chip as ReactChip } from '@gild-ui/react/Chip'
import { Breadcrumbs } from '@gild-ui/vue/Breadcrumbs'
import { Card } from '@gild-ui/vue/Card'
import { Chip } from '@gild-ui/vue/Chip'
import {
  Pagination as ReactPagination,
  PaginationItem as ReactPaginationItem,
} from '@gild-ui/react/Pagination'
import { FabMenu as ReactFabMenu, FabMenuItem as ReactFabMenuItem } from '@gild-ui/react/FabMenu'
import { Pagination, PaginationItem } from '@gild-ui/vue/Pagination'
import { FabMenu, FabMenuItem } from '@gild-ui/vue/FabMenu'
import {
  NavGroup as ReactNavGroup,
  NavLink as ReactNavLink,
  NavTree as ReactNavTree,
} from '@gild-ui/react/NavTree'
import { Sidebar as ReactSidebar, SidebarItem as ReactSidebarItem } from '@gild-ui/react/Sidebar'
import {
  ToggleButton as ReactToggleButton,
  ToggleButtonGroup as ReactToggleButtonGroup,
} from '@gild-ui/react/ToggleButton'
import { NavGroup, NavLink, NavTree } from '@gild-ui/vue/NavTree'
import { Sidebar, SidebarItem } from '@gild-ui/vue/Sidebar'
import { ToggleButton, ToggleButtonGroup } from '@gild-ui/vue/ToggleButton'
import { FormControl as ReactFormControl } from '@gild-ui/react/FormControl'
import { FormLabel as ReactFormLabel } from '@gild-ui/react/FormLabel'
import { FormHelperText as ReactFormHelperText } from '@gild-ui/react/FormHelperText'
import { Drawer as ReactDrawer, DrawerToggle as ReactDrawerToggle } from '@gild-ui/react/Drawer'
import { FormControl } from '@gild-ui/vue/FormControl'
import { FormLabel } from '@gild-ui/vue/FormLabel'
import { FormHelperText } from '@gild-ui/vue/FormHelperText'
import { Drawer, DrawerToggle } from '@gild-ui/vue/Drawer'
import { Checkbox as ReactCheckbox } from '@gild-ui/react/Checkbox'
import { Radio as ReactRadio } from '@gild-ui/react/Radio'
import { Switch as ReactSwitch } from '@gild-ui/react/Switch'
import { Checkbox } from '@gild-ui/vue/Checkbox'
import { Radio } from '@gild-ui/vue/Radio'
import { Switch } from '@gild-ui/vue/Switch'
import { NativeSelect as ReactNativeSelect } from '@gild-ui/react/NativeSelect'
import { NumberInput as ReactNumberInput } from '@gild-ui/react/NumberInput'
import { Rating as ReactRating } from '@gild-ui/react/Rating'
import { RangeInput as ReactRangeInput } from '@gild-ui/react/RangeInput'
import { Autocomplete as ReactAutocomplete } from '@gild-ui/react/Autocomplete'
import { TransferList as ReactTransferList } from '@gild-ui/react/TransferList'
import { Tooltip as ReactTooltip } from '@gild-ui/react/Tooltip'
import {
  ContextMenu as ReactContextMenu,
  Menu as ReactMenu,
  MenuDivider as ReactMenuDivider,
  MenuList as ReactMenuList,
} from '@gild-ui/react/Menu'
import { MenuItem as ReactMenuItem } from '@gild-ui/react/MenuItem'
import { NativeSelect } from '@gild-ui/vue/NativeSelect'
import { NumberInput } from '@gild-ui/vue/NumberInput'
import { Rating } from '@gild-ui/vue/Rating'
import { RangeInput } from '@gild-ui/vue/RangeInput'
import { Autocomplete } from '@gild-ui/vue/Autocomplete'
import { TransferList } from '@gild-ui/vue/TransferList'
import { Tooltip } from '@gild-ui/vue/Tooltip'
import { ContextMenu, Menu, MenuDivider, MenuList } from '@gild-ui/vue/Menu'
import { MenuItem } from '@gild-ui/vue/MenuItem'
import {
  Table as ReactTable,
  TableBody as ReactTableBody,
  TableCell as ReactTableCell,
  TableContainer as ReactTableContainer,
  TableControl as ReactTableControl,
  TableFooter as ReactTableFooter,
  TableHead as ReactTableHead,
  TablePagination as ReactTablePagination,
  TableRow as ReactTableRow,
  TableSortLabel as ReactTableSortLabel,
} from '@gild-ui/react/Table'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableControl,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
} from '@gild-ui/vue/Table'
import {
  Tab as ReactTab,
  TabContext as ReactTabContext,
  TabList as ReactTabList,
  TabPanel as ReactTabPanel,
  TabScrollButton as ReactTabScrollButton,
  Tabs as ReactTabs,
} from '@gild-ui/react/Tabs'
import { Tab, TabContext, TabList, TabPanel, TabScrollButton, Tabs } from '@gild-ui/vue/Tabs'

configureReact({ serverTheme: darkTheme })
configureVue({ serverTheme: darkTheme })

// A document as a string that does not depend on how it was written: comments dropped, attributes and
// classes sorted. What one renderer writes and the other does not is dropped: the
// `<link rel="preload" as="image">` React writes on a server before an image, the empty `class` Vue
// writes on an element that has no styles, and the `;` Vue's renderer ends an inline `style` with. The
// ids each renderer makes (`useId`) are its own: each id is named by the order it appears in, and so
// is each reference to it (`aria-controls`, `aria-labelledby`, `for`), so a reference still has to
// name the element it names in the other. So are the variables of the live values (a thumb's place,
// an arrow's offset): a class whose rules read one is named by its rules, each such variable named
// by the order it appears in, so the rules are still compared, and so is the value a browser's engine
// writes on the element that reads one (`style="--gild-value-...: -8px"`).
const liveVariable = /--gild-value-[\w-]+/g
const hashOf = (text: string): string =>
  Array.from(text)
    .reduce((hash, character) => (Math.imul(hash, 31) + character.charCodeAt(0)) | 0, 0)
    .toString(36)

const normalized = (html: string): string => {
  const root = document.createElement('div')
  root.innerHTML = html
  const ids = new Map(
    Array.from(root.querySelectorAll('[id]'), (element, index) => [element.id, `id-${index}`])
  )
  const rules = Array.from(document.styleSheets).flatMap((sheet) =>
    Array.from(sheet.cssRules, (rule) => rule.cssText)
  )
  const liveRules = rules.filter((rule) => rule.search(liveVariable) !== -1)
  const variables = new Map<string, string>()
  const liveName = (variable: string): string => {
    if (!variables.has(variable)) variables.set(variable, `--live-${variables.size}`)
    return variables.get(variable)!
  }
  const liveClass = (className: string): string => {
    const selector = new RegExp(String.raw`\.${className}(?![\w-])`)
    if (!liveRules.some((rule) => selector.test(rule))) return className
    const named = rules
      .filter((rule) => selector.test(rule))
      .join('\n')
      .replaceAll(liveVariable, liveName)
      .replaceAll(className, 'live')
    return `${className.replace(/-[^-]+$/, '')}-live-${hashOf(named)}`
  }
  const write = (node: Node): string => {
    if (node instanceof Text) return node.data
    if (!(node instanceof Element)) return ''
    if (node.localName === 'link' && node.getAttribute('rel') === 'preload') return ''
    // By name: the classes name the variables they read before the style that sets them.
    const attributes = Array.from(node.attributes)
      .sort((one, other) => one.name.localeCompare(other.name))
      .filter(({ name, value }) => name !== 'class' || value.trim() !== '')
      .map(({ name, value }) => {
        if (name === 'class') return `class="${value.split(/\s+/).map(liveClass).sort().join(' ')}"`
        if (name === 'style')
          return `style="${value.replace(/;\s*$/, '').replaceAll(liveVariable, liveName)}"`
        return `${name}="${value
          .split(' ')
          .map((token) => ids.get(token) ?? token)
          .join(' ')}"`
      })
      .sort()
      .join(' ')
    const children = Array.from(node.childNodes).map(write).join('')
    return `<${node.localName} ${attributes}>${children}</${node.localName}>`
  }
  return Array.from(root.childNodes).map(write).join('')
}

const web = (element: ReactNode) =>
  normalized(renderReact(createElement(ReactThemeProvider, { theme: darkTheme }, element)))

const vue = async (content: () => VNodeChild) =>
  normalized(
    await renderVue(createSSRApp({ render: () => h(ThemeProvider, { theme: darkTheme }, content) }))
  )

// The pairs of the same component with the same props: `props` for both, and the content as text.
// An attribute the props of a component do not name: spread, so that it is not an excess property.
const dataX = { 'data-x': '1' }
// One style entry of each engine: the same CSS, so the same class name.
const webSheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
const vueSheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
// The attributes of a slot: a class name and `data-*` and `aria-*` attributes.
const slot = (name: string) => ({ className: name, 'data-slot': name, 'aria-details': name })
// A table's rows, and a sort map and a page of them, as the hooks of each package make them.
const people = [
  { name: 'Ann', age: 31 },
  { name: 'Bob', age: 25 },
  { name: 'Cyd', age: 47 },
  { name: 'Dee', age: 38 },
  { name: 'Eve', age: 19 },
]
const peopleSort = {
  name: { isActive: false, direction: 'asc' as const, onClick: () => {} },
  age: { isActive: true, direction: 'desc' as const, onClick: () => {} },
}
const noPageChange = () => {}
// The looks a theme gives the table and its sections.
const tableTheme = createTheme(darkTheme, {
  components: {
    Table: { styleOverrides: { root: { letterSpacing: '1px' } }, defaultProps: { size: 'sm' } },
    TableHead: { styleOverrides: { root: { opacity: 0.9 } } },
    TableBody: { styleOverrides: { root: { opacity: 0.8 } } },
    TableRow: { styleOverrides: { root: { opacity: 0.7 } } },
    TableCell: { styleOverrides: { root: { opacity: 0.6 } } },
  },
})
// The items of a transfer list, one of them disabled.
const transferItems = [
  { value: 'a', label: 'Ann' },
  { value: 'b', label: 'Bob' },
  { value: 'c', label: 'Cyd', disabled: true },
]

const cases: ReadonlyArray<{
  name: string
  web: () => ReactNode
  vue: () => VNodeChild
}> = [
  {
    name: 'View',
    web: () => createElement(ReactView, { m: 2, bg: 'paper', ...dataX }, 'content'),
    vue: () => h(View, { m: 2, bg: 'paper', 'data-x': '1' }, () => 'content'),
  },
  {
    name: 'View with a shorthand after its longhand, and before it',
    web: () =>
      createElement(
        ReactFlex,
        { mx: 1, m: 2 },
        createElement(ReactView, { m: 2, mx: 1 }, 'content')
      ),
    vue: () => h(Flex, { mx: 1, m: 2 }, () => h(View, { m: 2, mx: 1 }, () => 'content')),
  },
  {
    name: 'Flex',
    web: () => createElement(ReactFlex, { flexDirection: 'row', gap: 2, p: 1 }, 'content'),
    vue: () => h(Flex, { flexDirection: 'row', gap: 2, p: 1 }, () => 'content'),
  },
  {
    name: 'Typography',
    web: () =>
      createElement(
        ReactTypography,
        { variant: 'h2', color: 'primary', gutterBottom: true },
        'content'
      ),
    vue: () =>
      h(Typography, { variant: 'h2', color: 'primary', gutterBottom: true }, () => 'content'),
  },
  {
    name: 'Typography as',
    web: () =>
      createElement(ReactTypography, { as: 'span', noWrap: true, align: 'center' }, 'content'),
    vue: () => h(Typography, { as: 'span', noWrap: true, align: 'center' }, () => 'content'),
  },
  {
    name: 'Button',
    web: () => createElement(ReactButton, { 'aria-label': 'go' }, 'Go'),
    vue: () => h(Button, { 'aria-label': 'go' }, () => 'Go'),
  },
  {
    name: 'Button with style props',
    web: () =>
      createElement(ReactButton, { m: 3, width: '50%', fontWeight: 'normal', minWidth: 10 }, 'Go'),
    vue: () => h(Button, { m: 3, width: '50%', fontWeight: 'normal', minWidth: 10 }, () => 'Go'),
  },
  {
    name: 'Button outlined with icons',
    web: () =>
      createElement(
        ReactButton,
        {
          variant: 'outlined',
          color: 'secondary',
          size: 'lg',
          shape: 'pill',
          fullWidth: true,
          startIcon: 'a',
          endIcon: 'b',
        },
        'Go'
      ),
    vue: () =>
      h(
        Button,
        { variant: 'outlined', color: 'secondary', size: 'lg', shape: 'pill', fullWidth: true },
        { default: () => 'Go', startIcon: () => 'a', endIcon: () => 'b' }
      ),
  },
  {
    name: 'Button as a link',
    web: () => createElement(ReactButton, { variant: 'text', href: '/x', target: '_blank' }, 'Go'),
    vue: () => h(Button, { variant: 'text', href: '/x', target: '_blank' }, () => 'Go'),
  },
  {
    name: 'Button loading',
    web: () => createElement(ReactButton, { loading: true }, 'Go'),
    vue: () => h(Button, { loading: true }, () => 'Go'),
  },
  {
    name: 'Button loading at the start',
    web: () => createElement(ReactButton, { loading: true, loadingPosition: 'start' }, 'Go'),
    vue: () => h(Button, { loading: true, loadingPosition: 'start' }, () => 'Go'),
  },
  {
    name: 'TextInput',
    web: () => createElement(ReactTextInput, { placeholder: 'p', name: 'n', 'data-testid': 't' }),
    vue: () => h(TextInput, { placeholder: 'p', name: 'n', 'data-testid': 't' }),
  },
  {
    name: 'TextInput outlined with a value',
    web: () =>
      createElement(ReactTextInput, {
        variant: 'outlined',
        value: 'v',
        readOnly: true,
        error: true,
        fullWidth: true,
        required: true,
        size: 'sm',
        id: 'i',
      }),
    vue: () =>
      h(TextInput, {
        variant: 'outlined',
        value: 'v',
        readOnly: true,
        error: true,
        fullWidth: true,
        required: true,
        size: 'sm',
        id: 'i',
      }),
  },
  {
    name: 'TextInput multiline',
    web: () => createElement(ReactTextInput, { rows: 3, value: 'v', disabled: true }),
    vue: () => h(TextInput, { rows: 3, value: 'v', disabled: true }),
  },
  {
    name: 'Modal',
    web: () =>
      createElement(ReactModal, {
        isOpen: true,
        shouldUsePortal: false,
        children: createElement('p', null, 'content'),
      }),
    vue: () => h(Modal, { isOpen: true, shouldUsePortal: false }, () => h('p', 'content')),
  },
  {
    name: 'Modal without a backdrop, scrolling the body',
    web: () =>
      createElement(ReactModal, {
        isOpen: true,
        shouldUsePortal: false,
        hasBackdrop: false,
        scroll: 'body',
        children: createElement('p', null, 'content'),
      }),
    vue: () =>
      h(Modal, { isOpen: true, shouldUsePortal: false, hasBackdrop: false, scroll: 'body' }, () =>
        h('p', 'content')
      ),
  },
  {
    name: 'Modal with a class and attributes on its root',
    web: () =>
      createElement(ReactModal, {
        isOpen: true,
        shouldUsePortal: false,
        className: 'mine',
        'data-mark': 'm',
        'aria-description': 'd',
        children: createElement('p', null, 'content'),
      } as Parameters<typeof ReactModal>[0]),
    vue: () =>
      h(
        Modal,
        {
          isOpen: true,
          shouldUsePortal: false,
          class: 'mine',
          'data-mark': 'm',
          'aria-description': 'd',
        },
        () => h('p', 'content')
      ),
  },
  {
    name: 'Collapse closed',
    web: () => createElement(ReactCollapse, null, createElement('p', null, 'content')),
    vue: () => h(Collapse, null, () => h('p', 'content')),
  },
  {
    name: 'Collapse shown',
    web: () => createElement(ReactCollapse, { isShown: true }, createElement('p', null, 'content')),
    vue: () => h(Collapse, { isShown: true }, () => h('p', 'content')),
  },
  {
    name: 'Collapse shown at once',
    web: () =>
      createElement(
        ReactCollapse,
        { isShown: true, shouldAppear: false },
        createElement('p', null, 'content')
      ),
    vue: () => h(Collapse, { isShown: true, shouldAppear: false }, () => h('p', 'content')),
  },
  {
    name: 'Collapse unmounted until shown',
    web: () =>
      createElement(
        ReactCollapse,
        { shouldMountOnEnter: true },
        createElement('p', null, 'content')
      ),
    vue: () => h(Collapse, { shouldMountOnEnter: true }, () => h('p', 'content')),
  },
  {
    name: 'Collapse horizontal with a collapsed size',
    web: () =>
      createElement(
        ReactCollapse,
        { orientation: 'horizontal', collapsedSize: 40 },
        createElement('p', null, 'content')
      ),
    vue: () =>
      h(Collapse, { orientation: 'horizontal', collapsedSize: 40 }, () => h('p', 'content')),
  },
  {
    name: 'Collapse with slotProps, a class, a style and attributes',
    web: () =>
      createElement(
        ReactCollapse,
        {
          isShown: true,
          className: 'mine',
          style: webSheet.mark,
          'aria-label': 'more',
          ...dataX,
          slotProps: {
            wrapper: { className: 'w', 'data-w': '1' },
            inner: { className: 'i', 'aria-describedby': 'd' },
          },
        },
        createElement('p', null, 'content')
      ),
    vue: () =>
      h(
        Collapse,
        {
          isShown: true,
          class: 'mine',
          style: vueSheet.mark,
          'aria-label': 'more',
          'data-x': '1',
          slotProps: {
            wrapper: { className: 'w', 'data-w': '1' },
            inner: { className: 'i', 'aria-describedby': 'd' },
          },
        },
        () => h('p', 'content')
      ),
  },
  {
    name: 'Fade hidden',
    web: () => createElement(ReactFade, null, createElement('div', null, 'content')),
    vue: () => h(Fade, null, () => h('div', 'content')),
  },
  {
    name: 'Fade shown',
    web: () => createElement(ReactFade, { isShown: true }, createElement('div', null, 'content')),
    vue: () => h(Fade, { isShown: true }, () => h('div', 'content')),
  },
  {
    name: 'Fade shown, not appearing, with a timeout and an easing',
    web: () =>
      createElement(
        ReactFade,
        { isShown: true, shouldAppear: false, timeout: 100, easing: 'enter' },
        createElement('div', { className: 'child' }, 'content')
      ),
    vue: () =>
      h(Fade, { isShown: true, shouldAppear: false, timeout: 100, easing: 'enter' }, () =>
        h('div', { class: 'child' }, 'content')
      ),
  },
  {
    name: 'Fade unmounted until shown',
    web: () =>
      createElement(ReactFade, { shouldMountOnEnter: true }, createElement('div', null, 'content')),
    vue: () => h(Fade, { shouldMountOnEnter: true }, () => h('div', 'content')),
  },
  {
    name: 'Fade around a View',
    web: () =>
      createElement(ReactFade, { isShown: true }, createElement(ReactView, { p: 2 }, 'content')),
    vue: () => h(Fade, { isShown: true }, () => h(View, { p: 2 }, () => 'content')),
  },
  {
    name: 'Grow hidden',
    web: () => createElement(ReactGrow, null, createElement('div', null, 'content')),
    vue: () => h(Grow, null, () => h('div', 'content')),
  },
  {
    name: 'Grow shown',
    web: () => createElement(ReactGrow, { isShown: true }, createElement('div', null, 'content')),
    vue: () => h(Grow, { isShown: true }, () => h('div', 'content')),
  },
  {
    name: 'Grow shown at once',
    web: () =>
      createElement(
        ReactGrow,
        { isShown: true, shouldAppear: false },
        createElement('div', null, 'content')
      ),
    vue: () => h(Grow, { isShown: true, shouldAppear: false }, () => h('div', 'content')),
  },
  {
    name: 'Slide hidden',
    web: () => createElement(ReactSlide, null, createElement('div', null, 'content')),
    vue: () => h(Slide, null, () => h('div', 'content')),
  },
  {
    name: 'Slide shown',
    web: () => createElement(ReactSlide, { isShown: true }, createElement('div', null, 'content')),
    vue: () => h(Slide, { isShown: true }, () => h('div', 'content')),
  },
  {
    name: 'Slide hidden, from the left',
    web: () =>
      createElement(ReactSlide, { direction: 'left' }, createElement('div', null, 'content')),
    vue: () => h(Slide, { direction: 'left' }, () => h('div', 'content')),
  },
  {
    name: 'Slide shown at once',
    web: () =>
      createElement(
        ReactSlide,
        { isShown: true, shouldAppear: false },
        createElement('div', null, 'content')
      ),
    vue: () => h(Slide, { isShown: true, shouldAppear: false }, () => h('div', 'content')),
  },
  {
    name: 'Slide shown, up',
    web: () =>
      createElement(
        ReactSlide,
        { isShown: true, direction: 'up' },
        createElement('div', null, 'content')
      ),
    vue: () => h(Slide, { isShown: true, direction: 'up' }, () => h('div', 'content')),
  },
  {
    name: 'Zoom hidden',
    web: () => createElement(ReactZoom, null, createElement('div', null, 'content')),
    vue: () => h(Zoom, null, () => h('div', 'content')),
  },
  {
    name: 'Zoom shown',
    web: () => createElement(ReactZoom, { isShown: true }, createElement('div', null, 'content')),
    vue: () => h(Zoom, { isShown: true }, () => h('div', 'content')),
  },
  {
    name: 'Zoom shown at once',
    web: () =>
      createElement(
        ReactZoom,
        { isShown: true, shouldAppear: false },
        createElement('div', null, 'content')
      ),
    vue: () => h(Zoom, { isShown: true, shouldAppear: false }, () => h('div', 'content')),
  },
  {
    name: 'FocusTrap',
    web: () => createElement(ReactFocusTrap, null, createElement('button', null, 'go')),
    vue: () => h(FocusTrap, null, () => h('button', 'go')),
  },
  {
    name: 'FocusTrap off, with a class and attributes',
    web: () =>
      createElement(
        ReactFocusTrap,
        { isEnabled: false, className: 'mine', 'aria-label': 'trap', ...dataX },
        createElement('button', null, 'go')
      ),
    vue: () =>
      h(FocusTrap, { isEnabled: false, class: 'mine', 'aria-label': 'trap', 'data-x': '1' }, () =>
        h('button', 'go')
      ),
  },
  {
    name: 'Backdrop',
    web: () => createElement(ReactBackdrop, { 'aria-hidden': true }),
    vue: () => h(Backdrop, { 'aria-hidden': 'true' }),
  },
  {
    name: 'Backdrop with a background, a class, a style and content',
    web: () =>
      createElement(
        ReactBackdrop,
        { bg: 'paper', className: 'mine', style: webSheet.mark, ...dataX },
        'content'
      ),
    vue: () =>
      h(
        Backdrop,
        { bg: 'paper', class: 'mine', style: vueSheet.mark, 'data-x': '1' },
        () => 'content'
      ),
  },
  {
    name: 'Pressable',
    web: () => createElement(ReactPressable, { 'aria-label': 'open' }, 'content'),
    vue: () => h(Pressable, { 'aria-label': 'open' }, () => 'content'),
  },
  {
    name: 'Pressable as a button',
    web: () => createElement(ReactPressable, { as: 'button' }, 'content'),
    vue: () => h(Pressable, { as: 'button' }, () => 'content'),
  },
  {
    name: 'Pressable as a link in a new tab',
    web: () => createElement(ReactPressable, { href: '/x', target: '_blank' }, 'content'),
    vue: () => h(Pressable, { href: '/x', target: '_blank' }, () => 'content'),
  },
  {
    name: 'Pressable disabled',
    web: () => createElement(ReactPressable, { disabled: true }, 'content'),
    vue: () => h(Pressable, { disabled: true }, () => 'content'),
  },
  {
    name: 'Pressable with highlight feedback, a color, style props and a class',
    web: () =>
      createElement(
        ReactPressable,
        {
          feedback: 'highlight',
          color: 'secondary',
          p: 2,
          className: 'mine',
          style: webSheet.mark,
        },
        'content'
      ),
    vue: () =>
      h(
        Pressable,
        { feedback: 'highlight', color: 'secondary', p: 2, class: 'mine', style: vueSheet.mark },
        () => 'content'
      ),
  },
  {
    name: 'Pressable with opacity feedback',
    web: () =>
      createElement(ReactPressable, { feedback: 'opacity', activeOpacity: 0.4 }, 'content'),
    vue: () => h(Pressable, { feedback: 'opacity', activeOpacity: 0.4 }, () => 'content'),
  },
  {
    name: 'Link',
    web: () => createElement(ReactLink, { href: '/x' }, 'Docs'),
    vue: () => h(Link, { href: '/x' }, () => 'Docs'),
  },
  {
    name: 'Link in a new tab, underlined on hover',
    web: () =>
      createElement(ReactLink, { href: '/x', target: '_blank', underline: 'hover' }, 'Docs'),
    vue: () => h(Link, { href: '/x', target: '_blank', underline: 'hover' }, () => 'Docs'),
  },
  {
    name: 'Link with a rel, no underline, a variant, a color, a class and a style',
    web: () =>
      createElement(
        ReactLink,
        {
          href: '/x',
          target: '_blank',
          rel: 'me',
          underline: 'none',
          variant: 'body2',
          color: 'secondary',
          className: 'mine',
          style: webSheet.mark,
          ...dataX,
        },
        'Docs'
      ),
    vue: () =>
      h(
        Link,
        {
          href: '/x',
          target: '_blank',
          rel: 'me',
          underline: 'none',
          variant: 'body2',
          color: 'secondary',
          class: 'mine',
          style: vueSheet.mark,
          'data-x': '1',
        },
        () => 'Docs'
      ),
  },
  {
    name: 'Form',
    web: () => createElement(ReactForm, null, createElement('input', { name: 'n' })),
    vue: () => h(Form, null, () => h('input', { name: 'n' })),
  },
  {
    name: 'Form with its defaults, attributes, a class and a style',
    web: () =>
      createElement(
        ReactForm,
        {
          size: 'sm',
          color: 'secondary',
          disabled: true,
          fullWidth: true,
          noValidate: true,
          id: 'f',
          className: 'mine',
          style: webSheet.mark,
          'aria-label': 'form',
          ...dataX,
        },
        createElement('input', { name: 'n' })
      ),
    vue: () =>
      h(
        Form,
        {
          size: 'sm',
          color: 'secondary',
          disabled: true,
          fullWidth: true,
          noValidate: true,
          id: 'f',
          class: 'mine',
          style: vueSheet.mark,
          'aria-label': 'form',
          'data-x': '1',
        },
        () => h('input', { name: 'n' })
      ),
  },
  {
    name: 'Grid',
    web: () =>
      createElement(
        ReactGrid,
        { gridTemplateColumns: '1fr 2fr', gap: 2, alignItems: 'center' },
        createElement(ReactView, null, 'a'),
        createElement(ReactView, null, 'b')
      ),
    vue: () =>
      h(Grid, { gridTemplateColumns: '1fr 2fr', gap: 2, alignItems: 'center' }, () => [
        h(View, null, () => 'a'),
        h(View, null, () => 'b'),
      ]),
  },
  {
    name: 'Grid on the layout of the theme, with spans',
    web: () =>
      createElement(
        ReactGrid,
        { layout: true },
        createElement(ReactView, { span: { xs: 'full', md: 8 } }, 'main'),
        createElement(ReactView, { span: 4 }, 'aside')
      ),
    vue: () =>
      h(Grid, { layout: true }, () => [
        h(View, { span: { xs: 'full', md: 8 } }, () => 'main'),
        h(View, { span: 4 }, () => 'aside'),
      ]),
  },
  {
    name: 'Grid on a layout of its own, with a class and a style',
    web: () =>
      createElement(
        ReactGrid,
        {
          layout: { lg: { columns: 16 } },
          columnGap: 3,
          className: 'mine',
          style: webSheet.mark,
          ...dataX,
        },
        'content'
      ),
    vue: () =>
      h(
        Grid,
        {
          layout: { lg: { columns: 16 } },
          columnGap: 3,
          class: 'mine',
          style: vueSheet.mark,
          'data-x': '1',
        },
        () => 'content'
      ),
  },
  {
    name: 'Icon',
    web: () => createElement(ReactIcon, { name: 'hub' }),
    vue: () => h(Icon, { name: 'hub' }),
  },
  {
    name: 'Icon with a color, a size, style props and attributes',
    web: () =>
      createElement(ReactIcon, {
        name: 'close',
        color: 'primary',
        size: 'lg',
        m: 1,
        className: 'mine',
        style: webSheet.mark,
        'aria-label': 'Close',
        ...dataX,
      }),
    vue: () =>
      h(Icon, {
        name: 'close',
        color: 'primary',
        size: 'lg',
        m: 1,
        class: 'mine',
        style: vueSheet.mark,
        'aria-label': 'Close',
        'data-x': '1',
      }),
  },
  {
    name: 'Icon of a length',
    web: () => createElement(ReactIcon, { name: 'hub', size: 20 }),
    vue: () => h(Icon, { name: 'hub', size: 20 }),
  },
  {
    name: 'CircularProgress',
    web: () => createElement(ReactCircularProgress),
    vue: () => h(CircularProgress),
  },
  {
    name: 'CircularProgress determinate with a track',
    web: () =>
      createElement(ReactCircularProgress, {
        variant: 'determinate',
        value: 60,
        color: 'secondary',
        size: 48,
        thickness: 4,
        showTrack: true,
        spinning: true,
        easing: 'ease-in-out',
      }),
    vue: () =>
      h(CircularProgress, {
        variant: 'determinate',
        value: 60,
        color: 'secondary',
        size: 48,
        thickness: 4,
        showTrack: true,
        spinning: true,
        easing: 'ease-in-out',
      }),
  },
  {
    name: 'CircularProgress with its slots, a class, a style and attributes',
    web: () =>
      createElement(ReactCircularProgress, {
        disableShrink: true,
        showTrack: true,
        color: 'inherit',
        className: 'mine',
        style: webSheet.mark,
        'aria-label': 'Saving',
        ...dataX,
        slotProps: { root: slot('root'), track: slot('track'), circle: slot('circle') },
      }),
    vue: () =>
      h(CircularProgress, {
        disableShrink: true,
        showTrack: true,
        color: 'inherit',
        class: 'mine',
        style: vueSheet.mark,
        'aria-label': 'Saving',
        'data-x': '1',
        slotProps: { root: slot('root'), track: slot('track'), circle: slot('circle') },
      }),
  },
  {
    name: 'LinearProgress',
    web: () => createElement(ReactLinearProgress),
    vue: () => h(LinearProgress),
  },
  {
    name: 'LinearProgress determinate, rounded, with a track',
    web: () =>
      createElement(ReactLinearProgress, {
        variant: 'determinate',
        value: 30,
        color: 'secondary',
        thickness: 6,
        round: true,
        showTrack: true,
      }),
    vue: () =>
      h(LinearProgress, {
        variant: 'determinate',
        value: 30,
        color: 'secondary',
        thickness: 6,
        round: true,
        showTrack: true,
      }),
  },
  {
    name: 'LinearProgress with a buffer',
    web: () =>
      createElement(ReactLinearProgress, {
        variant: 'determinate',
        value: 30,
        buffer: true,
        valueBuffer: 60,
      }),
    vue: () =>
      h(LinearProgress, { variant: 'determinate', value: 30, buffer: true, valueBuffer: 60 }),
  },
  {
    name: 'LinearProgress query',
    web: () => createElement(ReactLinearProgress, { variant: 'query', spinning: true }),
    vue: () => h(LinearProgress, { variant: 'query', spinning: true }),
  },
  {
    name: 'LinearProgress with its slots, a class, a style and attributes',
    web: () =>
      createElement(ReactLinearProgress, {
        className: 'mine',
        style: webSheet.mark,
        'aria-label': 'Saving',
        ...dataX,
        slotProps: {
          root: slot('root'),
          track: slot('track'),
          dash: slot('dash'),
          bar: slot('bar'),
          traveler: slot('traveler'),
          segment: slot('segment'),
          secondaryBar: slot('secondaryBar'),
        },
      }),
    vue: () =>
      h(LinearProgress, {
        class: 'mine',
        style: vueSheet.mark,
        'aria-label': 'Saving',
        'data-x': '1',
        slotProps: {
          root: slot('root'),
          track: slot('track'),
          dash: slot('dash'),
          bar: slot('bar'),
          traveler: slot('traveler'),
          segment: slot('segment'),
          secondaryBar: slot('secondaryBar'),
        },
      }),
  },
  {
    name: 'Skeleton',
    web: () => createElement(ReactSkeleton),
    vue: () => h(Skeleton),
  },
  {
    name: 'Skeleton circular, sized, without animation',
    web: () =>
      createElement(ReactSkeleton, {
        variant: 'circular',
        width: 40,
        height: 40,
        animation: false,
      }),
    vue: () => h(Skeleton, { variant: 'circular', width: 40, height: 40, animation: false }),
  },
  {
    name: 'Skeleton rectangular with a wave and a radius',
    web: () =>
      createElement(ReactSkeleton, {
        variant: 'rectangular',
        animation: 'wave',
        borderRadius: 'md',
        width: '50%',
      }),
    vue: () =>
      h(Skeleton, { variant: 'rectangular', animation: 'wave', borderRadius: 'md', width: '50%' }),
  },
  {
    name: 'Skeleton with content, its slots, a class, a style and attributes',
    web: () =>
      createElement(
        ReactSkeleton,
        {
          className: 'mine',
          style: webSheet.mark,
          ...dataX,
          slotProps: { root: slot('root'), content: slot('content') },
        },
        'content'
      ),
    vue: () =>
      h(
        Skeleton,
        {
          class: 'mine',
          style: vueSheet.mark,
          'data-x': '1',
          slotProps: { root: slot('root'), content: slot('content') },
        },
        () => 'content'
      ),
  },
  {
    name: 'Image',
    web: () => createElement(ReactImage, { src: '/a.png', alt: 'a' }),
    vue: () => h(Image, { src: '/a.png', alt: 'a' }),
  },
  {
    name: 'Image with a fallback, a radius, style props and attributes',
    web: () =>
      createElement(ReactImage, {
        src: '/a.png',
        alt: 'a',
        fallback: '/b.png',
        borderRadius: 'md',
        objectFit: 'cover',
        width: 120,
        m: 1,
        loading: 'lazy',
        className: 'mine',
        style: webSheet.mark,
        ...dataX,
      }),
    vue: () =>
      h(Image, {
        src: '/a.png',
        alt: 'a',
        fallback: '/b.png',
        borderRadius: 'md',
        objectFit: 'cover',
        width: 120,
        m: 1,
        loading: 'lazy',
        class: 'mine',
        style: vueSheet.mark,
        'data-x': '1',
      }),
  },
  {
    name: 'Paper',
    web: () => createElement(ReactPaper, null, 'content'),
    vue: () => h(Paper, null, () => 'content'),
  },
  {
    name: 'Paper with an elevation, a border, style props and attributes',
    web: () =>
      createElement(
        ReactPaper,
        {
          elevation: 3,
          borderColor: 'default',
          borderWidth: 'thin',
          p: 2,
          as: 'section',
          className: 'mine',
          style: webSheet.mark,
          ...dataX,
        },
        'content'
      ),
    vue: () =>
      h(
        Paper,
        {
          elevation: 3,
          borderColor: 'default',
          borderWidth: 'thin',
          p: 2,
          as: 'section',
          class: 'mine',
          style: vueSheet.mark,
          'data-x': '1',
        },
        () => 'content'
      ),
  },
  {
    name: 'AppBar',
    web: () => createElement(ReactAppBar, null, 'content'),
    vue: () => h(AppBar, null, () => 'content'),
  },
  {
    name: 'AppBar of a size, sticky, blurred, with a color',
    web: () =>
      createElement(
        ReactAppBar,
        { size: 'lg', position: 'sticky', blur: true, color: 'paper', elevation: 2 },
        'content'
      ),
    vue: () =>
      h(
        AppBar,
        { size: 'lg', position: 'sticky', blur: true, color: 'paper', elevation: 2 },
        () => 'content'
      ),
  },
  {
    name: 'AppBar with a class, a style and attributes',
    web: () =>
      createElement(
        ReactAppBar,
        { size: 'sm', className: 'mine', style: webSheet.mark, 'aria-label': 'Top', ...dataX },
        'content'
      ),
    vue: () =>
      h(
        AppBar,
        { size: 'sm', class: 'mine', style: vueSheet.mark, 'aria-label': 'Top', 'data-x': '1' },
        () => 'content'
      ),
  },
  {
    name: 'Avatar',
    web: () => createElement(ReactAvatar, null, 'AB'),
    vue: () => h(Avatar, null, () => 'AB'),
  },
  {
    name: 'Avatar with an image, a ring and its slots',
    web: () =>
      createElement(ReactAvatar, {
        src: '/a.png',
        srcSet: '/a.png 1x, /a2.png 2x',
        alt: 'A',
        variant: 'rounded',
        size: 'lg',
        ring: true,
        ringColor: 'default',
        ringWidth: 'thick',
        className: 'mine',
        style: webSheet.mark,
        ...dataX,
        slotProps: { root: slot('root'), img: slot('img') },
      }),
    vue: () =>
      h(Avatar, {
        src: '/a.png',
        srcSet: '/a.png 1x, /a2.png 2x',
        alt: 'A',
        variant: 'rounded',
        size: 'lg',
        ring: true,
        ringColor: 'default',
        ringWidth: 'thick',
        class: 'mine',
        style: vueSheet.mark,
        'data-x': '1',
        slotProps: { root: slot('root'), img: slot('img') },
      }),
  },
  {
    name: 'Avatar square, small',
    web: () => createElement(ReactAvatar, { variant: 'square', size: 'sm' }, 'C'),
    vue: () => h(Avatar, { variant: 'square', size: 'sm' }, () => 'C'),
  },
  {
    name: 'Badge',
    web: () => createElement(ReactBadge, { badgeContent: 4 }, 'content'),
    vue: () => h(Badge, { badgeContent: 4 }, () => 'content'),
  },
  {
    name: 'Badge past its max, of a color, at the bottom start',
    web: () =>
      createElement(
        ReactBadge,
        {
          badgeContent: 120,
          max: 99,
          color: 'secondary',
          anchorOrigin: { vertical: 'bottom', horizontal: 'start' },
          overlap: 'circular',
        },
        'content'
      ),
    vue: () =>
      h(
        Badge,
        {
          badgeContent: 120,
          max: 99,
          color: 'secondary',
          anchorOrigin: { vertical: 'bottom', horizontal: 'start' },
          overlap: 'circular',
        },
        () => 'content'
      ),
  },
  {
    name: 'Badge dot, and a zero shown',
    web: () => createElement(ReactBadge, { variant: 'dot', badgeContent: 0, shouldShowZero: true }),
    vue: () => h(Badge, { variant: 'dot', badgeContent: 0, shouldShowZero: true }),
  },
  {
    name: 'Badge hidden',
    web: () => createElement(ReactBadge, { badgeContent: 3, isHidden: true }, 'content'),
    vue: () => h(Badge, { badgeContent: 3, isHidden: true }, () => 'content'),
  },
  {
    name: 'Badge with its slots, a class, a style and attributes',
    web: () =>
      createElement(
        ReactBadge,
        {
          badgeContent: 2,
          className: 'mine',
          style: webSheet.mark,
          'data-testid': 't',
          slotProps: { root: slot('root'), badge: slot('badge'), label: slot('label') },
        },
        createElement('span', null, 'content')
      ),
    vue: () =>
      h(
        Badge,
        {
          badgeContent: 2,
          class: 'mine',
          style: vueSheet.mark,
          'data-testid': 't',
          slotProps: { root: slot('root'), badge: slot('badge'), label: slot('label') },
        },
        () => h('span', 'content')
      ),
  },
  {
    name: 'Quote',
    web: () => createElement(ReactQuote, null, 'content'),
    vue: () => h(Quote, null, () => 'content'),
  },
  {
    name: 'Quote with style props, a class, a style and attributes',
    web: () =>
      createElement(
        ReactQuote,
        { m: 2, className: 'mine', style: webSheet.mark, ...dataX },
        'content'
      ),
    vue: () =>
      h(Quote, { m: 2, class: 'mine', style: vueSheet.mark, 'data-x': '1' }, () => 'content'),
  },
  {
    name: 'ButtonGroup',
    web: () =>
      createElement(
        ReactButtonGroup,
        { 'aria-label': 'group' },
        createElement(ReactButton, null, 'One'),
        createElement(ReactButton, null, 'Two')
      ),
    vue: () =>
      h(ButtonGroup, { 'aria-label': 'group' }, () => [
        h(Button, null, () => 'One'),
        h(Button, null, () => 'Two'),
      ]),
  },
  {
    name: 'ButtonGroup vertical, outlined, of a size and a color',
    web: () =>
      createElement(
        ReactButtonGroup,
        {
          orientation: 'vertical',
          variant: 'outlined',
          color: 'secondary',
          size: 'lg',
          borderRadius: 'md',
          fullWidth: true,
        },
        createElement(ReactButton, null, 'One'),
        createElement(ReactButton, null, 'Two')
      ),
    vue: () =>
      h(
        ButtonGroup,
        {
          orientation: 'vertical',
          variant: 'outlined',
          color: 'secondary',
          size: 'lg',
          borderRadius: 'md',
          fullWidth: true,
        },
        () => [h(Button, null, () => 'One'), h(Button, null, () => 'Two')]
      ),
  },
  {
    name: 'ButtonGroup disabled, with a class, a style and attributes',
    web: () =>
      createElement(
        ReactButtonGroup,
        { disabled: true, as: 'nav', className: 'mine', style: webSheet.mark, ...dataX },
        createElement(ReactButton, null, 'One'),
        createElement(ReactButton, null, 'Two')
      ),
    vue: () =>
      h(
        ButtonGroup,
        { disabled: true, as: 'nav', class: 'mine', style: vueSheet.mark, 'data-x': '1' },
        () => [h(Button, null, () => 'One'), h(Button, null, () => 'Two')]
      ),
  },
  {
    name: 'Fab',
    web: () => createElement(ReactFab, { 'aria-label': 'add' }, 'a'),
    vue: () => h(Fab, { 'aria-label': 'add' }, () => 'a'),
  },
  {
    name: 'Fab extended with an icon, of a size and a color',
    web: () =>
      createElement(
        ReactFab,
        { variant: 'extended', startIcon: 'i', size: 'lg', color: 'secondary' },
        'Add'
      ),
    vue: () =>
      h(
        Fab,
        { variant: 'extended', size: 'lg', color: 'secondary' },
        { default: () => 'Add', startIcon: () => 'i' }
      ),
  },
  {
    name: 'Fab extended, collapsed, with its slots, a class, a style and attributes',
    web: () =>
      createElement(
        ReactFab,
        {
          variant: 'extended',
          isCollapsed: true,
          disabled: true,
          className: 'mine',
          style: webSheet.mark,
          ...dataX,
          slotProps: { root: slot('root'), label: slot('label'), labelText: slot('labelText') },
        },
        'Add'
      ),
    vue: () =>
      h(
        Fab,
        {
          variant: 'extended',
          isCollapsed: true,
          disabled: true,
          class: 'mine',
          style: vueSheet.mark,
          'data-x': '1',
          slotProps: { root: slot('root'), label: slot('label'), labelText: slot('labelText') },
        },
        () => 'Add'
      ),
  },
  {
    name: 'ScrollArea',
    web: () => createElement(ReactScrollArea, null, 'content'),
    vue: () => h(ScrollArea, null, () => 'content'),
  },
  {
    name: 'ScrollArea on both axes, named, in the tab order',
    web: () =>
      createElement(
        ReactScrollArea,
        { axes: 'both', tabIndex: 0, 'aria-label': 'list', 'data-testid': 't' },
        'content'
      ),
    vue: () =>
      h(
        ScrollArea,
        { axes: 'both', tabIndex: 0, 'aria-label': 'list', 'data-testid': 't' },
        () => 'content'
      ),
  },
  {
    name: 'ScrollArea with its slots, a class and a style',
    web: () =>
      createElement(
        ReactScrollArea,
        {
          axes: 'x',
          className: 'mine',
          style: webSheet.mark,
          slotProps: {
            root: slot('root'),
            viewport: slot('viewport'),
            track: slot('track'),
            thumb: slot('thumb'),
          },
        },
        'content'
      ),
    vue: () =>
      h(
        ScrollArea,
        {
          axes: 'x',
          class: 'mine',
          style: vueSheet.mark,
          slotProps: {
            root: slot('root'),
            viewport: slot('viewport'),
            track: slot('track'),
            thumb: slot('thumb'),
          },
        },
        () => 'content'
      ),
  },
  {
    name: 'Accordion with its summary, details and actions',
    web: () =>
      createElement(
        ReactAccordion,
        null,
        createElement(ReactAccordionSummary, null, 'Title'),
        createElement(ReactAccordionDetails, null, 'Body'),
        createElement(ReactAccordionActions, null, 'Act')
      ),
    vue: () =>
      h(Accordion, null, () => [
        h(AccordionSummary, null, () => 'Title'),
        h(AccordionDetails, null, () => 'Body'),
        h(AccordionActions, null, () => 'Act'),
      ]),
  },
  {
    name: 'Accordion expanded, disabled, with gutters and its looks',
    web: () =>
      createElement(
        ReactAccordion,
        {
          defaultExpanded: true,
          disabled: true,
          hasGutters: true,
          borderRadius: 'md',
          bg: 'paper',
          textColor: 'secondary',
          m: 2,
        },
        createElement(ReactAccordionSummary, { headingLevel: 2 }, 'Title'),
        createElement(ReactAccordionDetails, null, 'Body')
      ),
    vue: () =>
      h(
        Accordion,
        {
          defaultExpanded: true,
          disabled: true,
          hasGutters: true,
          borderRadius: 'md',
          bg: 'paper',
          textColor: 'secondary',
          m: 2,
        },
        () => [
          h(AccordionSummary, { headingLevel: 2 }, () => 'Title'),
          h(AccordionDetails, null, () => 'Body'),
        ]
      ),
  },
  {
    name: 'Accordion with classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactAccordion,
        {
          className: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          isExpanded: true,
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            region: { className: 'region', 'aria-description': 'd' },
          },
        },
        createElement(
          ReactAccordionSummary,
          {
            className: 'summary',
            expandIcon: '+',
            slotProps: {
              button: { className: 'button', 'data-b': 'b' },
              content: { className: 'content' },
              icon: { className: 'icon', 'aria-description': 'i' },
            },
            ...dataX,
          },
          'Title'
        ),
        createElement(ReactAccordionDetails, { className: 'details', ...dataX }, 'Body'),
        createElement(ReactAccordionActions, { className: 'actions', ...dataX }, 'Act')
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        Accordion,
        {
          class: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          isExpanded: true,
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            region: { className: 'region', 'aria-description': 'd' },
          },
        },
        () => [
          h(
            AccordionSummary,
            {
              class: 'summary',
              slotProps: {
                button: { className: 'button', 'data-b': 'b' },
                content: { className: 'content' },
                icon: { className: 'icon', 'aria-description': 'i' },
              },
              'data-x': '1',
            },
            { default: () => 'Title', expandIcon: () => '+' }
          ),
          h(AccordionDetails, { class: 'details', 'data-x': '1' }, () => 'Body'),
          h(AccordionActions, { class: 'actions', 'data-x': '1' }, () => 'Act'),
        ]
      )
    },
  },
  {
    name: 'AccordionGroup attached and exclusive',
    web: () =>
      createElement(
        ReactAccordionGroup,
        { variant: 'attached', isExclusive: true, className: 'group', p: 1, ...dataX },
        createElement(
          ReactAccordion,
          null,
          createElement(ReactAccordionSummary, null, 'One'),
          createElement(ReactAccordionDetails, null, 'Body one')
        ),
        createElement(
          ReactAccordion,
          { defaultExpanded: true },
          createElement(ReactAccordionSummary, null, 'Two'),
          createElement(ReactAccordionDetails, null, 'Body two')
        )
      ),
    vue: () =>
      h(
        AccordionGroup,
        { variant: 'attached', isExclusive: true, class: 'group', p: 1, 'data-x': '1' },
        () => [
          h(Accordion, null, () => [
            h(AccordionSummary, null, () => 'One'),
            h(AccordionDetails, null, () => 'Body one'),
          ]),
          h(Accordion, { defaultExpanded: true }, () => [
            h(AccordionSummary, null, () => 'Two'),
            h(AccordionDetails, null, () => 'Body two'),
          ]),
        ]
      ),
  },
  {
    name: 'AccordionGroup separated',
    web: () =>
      createElement(
        ReactAccordionGroup,
        null,
        createElement(ReactAccordion, null, createElement(ReactAccordionSummary, null, 'One'))
      ),
    vue: () =>
      h(AccordionGroup, null, () =>
        h(Accordion, null, () => h(AccordionSummary, null, () => 'One'))
      ),
  },
  {
    name: 'Alert',
    web: () => createElement(ReactAlert, null, 'Saved'),
    vue: () => h(Alert, null, () => 'Saved'),
  },
  {
    name: 'Alert with a title, contained, as a status, with its looks',
    web: () =>
      createElement(
        ReactAlert,
        { severity: 'success', variant: 'contained', role: 'status', borderRadius: 'lg', m: 1 },
        createElement(ReactAlertTitle, { className: 'title', ...dataX }, 'Done'),
        'Saved'
      ),
    vue: () =>
      h(
        Alert,
        { severity: 'success', variant: 'contained', role: 'status', borderRadius: 'lg', m: 1 },
        () => [h(AlertTitle, { class: 'title', 'data-x': '1' }, () => 'Done'), 'Saved']
      ),
  },
  {
    name: 'Alert outlined, with no icon, and an action',
    web: () =>
      createElement(
        ReactAlert,
        { severity: 'warning', variant: 'outlined', icon: false, action: 'Undo' },
        'Careful'
      ),
    vue: () =>
      h(
        Alert,
        { severity: 'warning', variant: 'outlined', icon: false },
        { default: () => 'Careful', action: () => 'Undo' }
      ),
  },
  {
    name: 'Alert with its own icon and a close control',
    web: () =>
      createElement(
        ReactAlert,
        { severity: 'error', icon: '!', onClose: () => {}, closeLabel: 'Dismiss' },
        'Failed'
      ),
    vue: () =>
      h(
        Alert,
        { severity: 'error', onClose: () => {}, closeLabel: 'Dismiss' },
        { default: () => 'Failed', icon: () => '!' }
      ),
  },
  {
    name: 'Alert with classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactAlert,
        {
          className: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          onClose: () => {},
          action: 'Undo',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            icon: { className: 'icon', 'aria-description': 'i' },
            message: { className: 'message', 'data-m': 'm' },
            action: { className: 'action' },
            closeButton: { className: 'close', 'data-c': 'c' },
          },
          ...dataX,
        },
        'Saved'
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        Alert,
        {
          class: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          onClose: () => {},
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            icon: { className: 'icon', 'aria-description': 'i' },
            message: { className: 'message', 'data-m': 'm' },
            action: { className: 'action' },
            closeButton: { className: 'close', 'data-c': 'c' },
          },
          'data-x': '1',
        },
        { default: () => 'Saved', action: () => 'Undo' }
      )
    },
  },
  {
    name: 'Breadcrumbs',
    web: () =>
      createElement(
        ReactBreadcrumbs,
        null,
        createElement('a', { href: '/' }, 'Home'),
        createElement('a', { href: '/docs' }, 'Docs'),
        createElement('span', { 'aria-current': 'page' }, 'Here')
      ),
    vue: () =>
      h(Breadcrumbs, null, () => [
        h('a', { href: '/' }, 'Home'),
        h('a', { href: '/docs' }, 'Docs'),
        h('span', { 'aria-current': 'page' }, 'Here'),
      ]),
  },
  {
    name: 'Breadcrumbs collapsed, with a separator of text, a type and a color',
    web: () =>
      createElement(
        ReactBreadcrumbs,
        {
          separator: '>',
          maxItems: 2,
          itemsBeforeCollapse: 1,
          itemsAfterCollapse: 1,
          expandLabel: 'Show path',
          typography: 'body2',
          color: 'secondary',
        },
        createElement('a', { href: '/' }, 'Home'),
        createElement('a', { href: '/a' }, 'A'),
        createElement('a', { href: '/b' }, 'B'),
        createElement('span', null, 'Here')
      ),
    vue: () =>
      h(
        Breadcrumbs,
        {
          separator: '>',
          maxItems: 2,
          itemsBeforeCollapse: 1,
          itemsAfterCollapse: 1,
          expandLabel: 'Show path',
          typography: 'body2',
          color: 'secondary',
        },
        () => [
          h('a', { href: '/' }, 'Home'),
          h('a', { href: '/a' }, 'A'),
          h('a', { href: '/b' }, 'B'),
          h('span', 'Here'),
        ]
      ),
  },
  {
    name: 'Breadcrumbs with a separator of content, classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactBreadcrumbs,
        {
          separator: createElement('b', null, '|'),
          maxItems: 2,
          className: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          'aria-label': 'Trail',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            list: { className: 'list' },
            item: { className: 'item', 'data-i': 'i' },
            separator: { className: 'separator', 'aria-description': 's' },
            collapsed: { className: 'collapsed' },
            collapsedIcon: { className: 'collapsedIcon' },
          },
        },
        createElement('a', { href: '/' }, 'Home'),
        createElement('a', { href: '/a' }, 'A'),
        createElement('span', null, 'Here')
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        Breadcrumbs,
        {
          maxItems: 2,
          class: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          'aria-label': 'Trail',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            list: { className: 'list' },
            item: { className: 'item', 'data-i': 'i' },
            separator: { className: 'separator', 'aria-description': 's' },
            collapsed: { className: 'collapsed' },
            collapsedIcon: { className: 'collapsedIcon' },
          },
        },
        {
          default: () => [
            h('a', { href: '/' }, 'Home'),
            h('a', { href: '/a' }, 'A'),
            h('span', 'Here'),
          ],
          separator: () => h('b', '|'),
        }
      )
    },
  },
  {
    name: 'Card',
    web: () => createElement(ReactCard, null, 'Body'),
    vue: () => h(Card, null, () => 'Body'),
  },
  {
    name: 'Card with an icon, a title of text and a caption, each variant',
    web: () =>
      createElement(
        ReactCard,
        { variant: 'bracketBox', icon: 'hub', title: 'Title', caption: 'Caption', p: 3 },
        'Body'
      ),
    vue: () =>
      h(
        Card,
        { variant: 'bracketBox', icon: 'hub', title: 'Title', caption: 'Caption', p: 3 },
        () => 'Body'
      ),
  },
  {
    name: 'Card interactive, with a title of content and the props of its parts',
    web: () =>
      createElement(
        ReactCard,
        {
          variant: 'interactive',
          icon: 'hub',
          title: createElement('h2', null, 'Title'),
          caption: 'Caption',
          iconProps: { color: 'secondary', size: 20 },
          captionProps: { variant: 'body2', className: 'captioned' },
          elevation: 2,
        },
        'Body'
      ),
    vue: () =>
      h(
        Card,
        {
          variant: 'interactive',
          icon: 'hub',
          caption: 'Caption',
          iconProps: { color: 'secondary', size: 20 },
          captionProps: { variant: 'body2', class: 'captioned' },
          elevation: 2,
        },
        { default: () => 'Body', title: () => h('h2', 'Title') }
      ),
  },
  {
    name: 'Card with classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactCard,
        {
          icon: 'hub',
          title: 'Title',
          caption: 'Caption',
          titleProps: { color: 'secondary' },
          className: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            title: { className: 'title', 'aria-description': 't' },
            caption: { className: 'caption' },
            icon: { className: 'icon', 'data-i': 'i' },
          },
          ...dataX,
        },
        'Body'
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        Card,
        {
          icon: 'hub',
          title: 'Title',
          caption: 'Caption',
          titleProps: { color: 'secondary' },
          class: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            title: { className: 'title', 'aria-description': 't' },
            caption: { className: 'caption' },
            icon: { className: 'icon', 'data-i': 'i' },
          },
          'data-x': '1',
        },
        () => 'Body'
      )
    },
  },
  {
    name: 'Chip',
    web: () => createElement(ReactChip, { label: 'Tag' }),
    vue: () => h(Chip, { label: 'Tag' }),
  },
  {
    name: 'Chip outlined, small, pill, of a color, with an icon',
    web: () =>
      createElement(ReactChip, {
        label: 'Tag',
        variant: 'outlined',
        size: 'sm',
        shape: 'pill',
        color: 'secondary',
        icon: '*',
        m: 1,
      }),
    vue: () =>
      h(
        Chip,
        { label: 'Tag', variant: 'outlined', size: 'sm', shape: 'pill', color: 'secondary', m: 1 },
        { icon: () => '*' }
      ),
  },
  {
    name: 'Chip that is pressed and deleted, with an avatar',
    web: () =>
      createElement(ReactChip, {
        label: 'Tag',
        variant: 'text',
        size: 'lg',
        borderRadius: 'md',
        avatar: 'A',
        deleteLabel: 'Remove',
        onClick: () => {},
        onDelete: () => {},
      }),
    vue: () =>
      h(
        Chip,
        {
          label: 'Tag',
          variant: 'text',
          size: 'lg',
          borderRadius: 'md',
          deleteLabel: 'Remove',
          onClick: () => {},
          onDelete: () => {},
        },
        { avatar: () => 'A' }
      ),
  },
  {
    name: 'Chip disabled, with a label of content, classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(ReactChip, {
        label: createElement('b', null, 'Tag'),
        icon: '*',
        disabled: true,
        onDelete: () => {},
        className: 'mine',
        style: sheet.mark,
        'data-testid': 't',
        'aria-description': 'd',
        slotProps: {
          root: { className: 'root', 'data-root': 'r' },
          body: { className: 'body', 'data-b': 'b' },
          label: { className: 'label' },
          icon: { className: 'icon', 'aria-description': 'i' },
          deleteIcon: { className: 'delete' },
        },
      } as Parameters<typeof ReactChip>[0])
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        Chip,
        {
          disabled: true,
          onDelete: () => {},
          class: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          'aria-description': 'd',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            body: { className: 'body', 'data-b': 'b' },
            label: { className: 'label' },
            icon: { className: 'icon', 'aria-description': 'i' },
            deleteIcon: { className: 'delete' },
          },
        },
        { label: () => h('b', 'Tag'), icon: () => '*' }
      )
    },
  },
  {
    name: 'Pagination',
    web: () => createElement(ReactPagination, { count: 10 }),
    vue: () => h(Pagination, { count: 10 }),
  },
  {
    name: 'Pagination at a page, with its ends, outlined, rounded, small, of a color',
    web: () =>
      createElement(ReactPagination, {
        count: 20,
        page: 10,
        siblingCount: 2,
        boundaryCount: 2,
        shouldShowFirstButton: true,
        shouldShowLastButton: true,
        variant: 'outlined',
        shape: 'rounded',
        size: 'sm',
        color: 'secondary',
        m: 1,
      }),
    vue: () =>
      h(Pagination, {
        count: 20,
        page: 10,
        siblingCount: 2,
        boundaryCount: 2,
        shouldShowFirstButton: true,
        shouldShowLastButton: true,
        variant: 'outlined',
        shape: 'rounded',
        size: 'sm',
        color: 'secondary',
        m: 1,
      }),
  },
  {
    name: 'Pagination disabled, without its arrows, with its own labels',
    web: () =>
      createElement(ReactPagination, {
        count: 3,
        defaultPage: 2,
        disabled: true,
        shouldHidePrevButton: true,
        shouldHideNextButton: true,
        getItemAriaLabel: (type, page, isSelected) => `${type} ${page} ${isSelected}`,
      }),
    vue: () =>
      h(Pagination, {
        count: 3,
        defaultPage: 2,
        disabled: true,
        shouldHidePrevButton: true,
        shouldHideNextButton: true,
        getItemAriaLabel: (type: string, page: number | null, isSelected: boolean) =>
          `${type} ${page} ${isSelected}`,
      }),
  },
  {
    name: 'Pagination with classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(ReactPagination, {
        count: 5,
        className: 'mine',
        style: sheet.mark,
        'aria-label': 'Pages',
        'data-testid': 't',
        slotProps: {
          root: { className: 'root', 'data-root': 'r' },
          list: { className: 'list', 'aria-description': 'l' },
        },
        ...dataX,
      })
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(Pagination, {
        count: 5,
        class: 'mine',
        style: sheet.mark,
        'aria-label': 'Pages',
        'data-testid': 't',
        slotProps: {
          root: { className: 'root', 'data-root': 'r' },
          list: { className: 'list', 'aria-description': 'l' },
        },
        'data-x': '1',
      })
    },
  },
  {
    name: 'PaginationItem of each type',
    web: () =>
      createElement(
        'div',
        null,
        createElement(ReactPaginationItem, { type: 'page', page: 3, isSelected: true }),
        createElement(ReactPaginationItem, { type: 'next', disabled: true }),
        createElement(ReactPaginationItem, {
          type: 'end-ellipsis',
          slotProps: { ellipsis: { className: 'ellipsis', 'data-e': 'e' } },
        }),
        createElement(ReactPaginationItem, {
          type: 'page',
          page: 4,
          variant: 'outlined',
          shape: 'rounded',
          size: 'lg',
          color: 'secondary',
          className: 'item',
          'aria-label': 'Page 4',
          slotProps: { root: { className: 'root', 'data-root': 'r' } },
        })
      ),
    vue: () =>
      h('div', null, [
        h(PaginationItem, { type: 'page', isSelected: true }, { page: () => '3' }),
        h(PaginationItem, { type: 'next', disabled: true }),
        h(PaginationItem, {
          type: 'end-ellipsis',
          slotProps: { ellipsis: { className: 'ellipsis', 'data-e': 'e' } },
        }),
        h(
          PaginationItem,
          {
            type: 'page',
            variant: 'outlined',
            shape: 'rounded',
            size: 'lg',
            color: 'secondary',
            class: 'item',
            'aria-label': 'Page 4',
            slotProps: { root: { className: 'root', 'data-root': 'r' } },
          },
          { page: () => '4' }
        ),
      ]),
  },
  {
    name: 'FabMenu closed',
    web: () =>
      createElement(
        ReactFabMenu,
        { 'aria-label': 'Actions' },
        createElement(ReactFabMenuItem, { icon: '+' }, 'Add')
      ),
    vue: () =>
      h(FabMenu, { 'aria-label': 'Actions' }, () =>
        h(FabMenuItem, null, { default: () => 'Add', icon: () => '+' })
      ),
  },
  {
    name: 'FabMenu open, extended, down at the start, of a color and size, with its icons',
    web: () =>
      createElement(
        ReactFabMenu,
        {
          defaultOpen: true,
          direction: 'down',
          align: 'start',
          color: 'secondary',
          size: 'sm',
          label: 'Create',
          icon: '+',
          closeIcon: 'x',
          m: 2,
        },
        createElement(ReactFabMenuItem, { icon: 'a' }, 'One'),
        createElement(ReactFabMenuItem, { color: 'primary', disabled: true }, 'Two')
      ),
    vue: () =>
      h(
        FabMenu,
        {
          defaultOpen: true,
          direction: 'down',
          align: 'start',
          color: 'secondary',
          size: 'sm',
          m: 2,
        },
        {
          default: () => [
            h(FabMenuItem, null, { default: () => 'One', icon: () => 'a' }),
            h(FabMenuItem, { color: 'primary', disabled: true }, () => 'Two'),
          ],
          label: () => 'Create',
          icon: () => '+',
          closeIcon: () => 'x',
        }
      ),
  },
  {
    name: 'FabMenu with classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactFabMenu,
        {
          isOpen: true,
          'aria-label': 'Actions',
          className: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            list: { className: 'list', 'aria-description': 'l' },
          },
          ...dataX,
        },
        createElement(ReactFabMenuItem, { className: 'item', ...dataX }, 'Add')
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        FabMenu,
        {
          isOpen: true,
          'aria-label': 'Actions',
          class: 'mine',
          style: sheet.mark,
          'data-testid': 't',
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            list: { className: 'list', 'aria-description': 'l' },
          },
          'data-x': '1',
        },
        () => h(FabMenuItem, { class: 'item', 'data-x': '1' }, () => 'Add')
      )
    },
  },
  {
    name: 'NavTree with a group and its links',
    web: () =>
      createElement(
        ReactNavTree,
        null,
        createElement(
          ReactNavGroup,
          { label: 'Guides' },
          createElement(ReactNavLink, { href: '/a', isCurrent: true }, 'Start'),
          createElement(ReactNavLink, { href: '/b', note: 'new' }, 'Theming')
        )
      ),
    vue: () =>
      h(NavTree, null, () =>
        h(NavGroup, null, {
          label: () => 'Guides',
          default: () => [
            h(NavLink, { href: '/a', isCurrent: true }, () => 'Start'),
            h(NavLink, { href: '/b' }, { default: () => 'Theming', note: () => 'new' }),
          ],
        })
      ),
  },
  {
    name: 'NavTree of a color, with a collapsible group open and an external link',
    web: () =>
      createElement(
        ReactNavTree,
        { color: 'secondary', gap: 2, p: 1 },
        createElement(
          ReactNavGroup,
          { label: 'More', isCollapsible: true, isOpen: true },
          createElement(ReactNavLink, { href: 'https://x.test', isExternal: true }, 'Out'),
          createElement(ReactNavLink, { href: '/c', color: 'primary' }, 'In')
        ),
        createElement(
          ReactNavGroup,
          { label: 'Closed', isCollapsible: true },
          createElement(ReactNavLink, { href: '/d' }, 'Hidden')
        )
      ),
    vue: () =>
      h(NavTree, { color: 'secondary', gap: 2, p: 1 }, () => [
        h(
          NavGroup,
          { isCollapsible: true, isOpen: true },
          {
            label: () => 'More',
            default: () => [
              h(NavLink, { href: 'https://x.test', isExternal: true }, () => 'Out'),
              h(NavLink, { href: '/c', color: 'primary' }, () => 'In'),
            ],
          }
        ),
        h(
          NavGroup,
          { isCollapsible: true },
          { label: () => 'Closed', default: () => h(NavLink, { href: '/d' }, () => 'Hidden') }
        ),
      ]),
  },
  {
    name: 'NavTree with classes, attributes and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactNavTree,
        { className: 'tree', style: sheet.mark, ...dataX },
        createElement(
          ReactNavGroup,
          {
            label: 'Guides',
            className: 'group',
            style: sheet.mark,
            'data-g': 'g',
            slotProps: {
              root: { className: 'root', 'data-root': 'r' },
              label: { className: 'label', 'aria-description': 'l' },
              list: { className: 'list' },
            },
          } as Parameters<typeof ReactNavGroup>[0],
          createElement(ReactNavLink, {
            href: '/a',
            note: 'new',
            className: 'link',
            style: sheet.mark,
            target: '_self',
            'aria-description': 'a',
            slotProps: {
              root: { className: 'root', 'data-root': 'r' },
              label: { className: 'label' },
              note: { className: 'note', 'data-n': 'n' },
            },
            children: 'Start',
          } as Parameters<typeof ReactNavLink>[0])
        )
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(NavTree, { class: 'tree', style: sheet.mark, 'data-x': '1' }, () =>
        h(
          NavGroup,
          {
            class: 'group',
            style: sheet.mark,
            'data-g': 'g',
            slotProps: {
              root: { className: 'root', 'data-root': 'r' },
              label: { className: 'label', 'aria-description': 'l' },
              list: { className: 'list' },
            },
          },
          {
            label: () => 'Guides',
            default: () =>
              h(
                NavLink,
                {
                  href: '/a',
                  class: 'link',
                  style: sheet.mark,
                  target: '_self',
                  'aria-description': 'a',
                  slotProps: {
                    root: { className: 'root', 'data-root': 'r' },
                    label: { className: 'label' },
                    note: { className: 'note', 'data-n': 'n' },
                  },
                },
                { default: () => 'Start', note: () => 'new' }
              ),
          }
        )
      )
    },
  },
  {
    name: 'Sidebar with its items',
    web: () =>
      createElement(
        ReactSidebar,
        { 'aria-label': 'Main' },
        createElement(ReactSidebarItem, { icon: 'hub', label: 'Home', isSelected: true }),
        createElement(ReactSidebarItem, { icon: 'hub', label: 'Docs', href: '/docs' })
      ),
    vue: () =>
      h(Sidebar, { 'aria-label': 'Main' }, () => [
        h(SidebarItem, { icon: 'hub', label: 'Home', isSelected: true }),
        h(SidebarItem, { icon: 'hub', label: 'Docs', href: '/docs' }),
      ]),
  },
  {
    name: 'Sidebar open, stacked, at the right, of a variant and widths',
    web: () =>
      createElement(
        ReactSidebar,
        {
          'aria-label': 'Main',
          isOpen: true,
          layout: 'stacked',
          stackedWidth: '20rem',
          anchor: 'right',
          variant: 'outlined',
          expandedWidth: '16rem',
          collapsedWidth: '4rem',
        },
        createElement(ReactSidebarItem, { icon: 'hub', label: 'Home', size: 'lg' }, 'Home page'),
        createElement(ReactSidebarItem, {
          icon: 'hub',
          label: 'Off',
          variant: 'plain',
          disabled: true,
        })
      ),
    vue: () =>
      h(
        Sidebar,
        {
          'aria-label': 'Main',
          isOpen: true,
          layout: 'stacked',
          stackedWidth: '20rem',
          anchor: 'right',
          variant: 'outlined',
          expandedWidth: '16rem',
          collapsedWidth: '4rem',
        },
        () => [
          h(SidebarItem, { icon: 'hub', label: 'Home', size: 'lg' }, () => 'Home page'),
          h(SidebarItem, { icon: 'hub', label: 'Off', variant: 'plain', disabled: true }),
        ]
      ),
  },
  {
    name: 'Sidebar with a panel in place, the props of the panel, and slot overrides',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactSidebar,
        {
          'aria-label': 'Main',
          panel: createElement('p', null, 'Panel'),
          panelWidth: '12rem',
          panelProps: { className: 'panelled', p: 2 },
          className: 'mine',
          style: sheet.mark,
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            rail: { className: 'rail', 'aria-description': 'r' },
            panel: { className: 'panel', 'data-p': 'p' },
          },
          ...dataX,
        },
        createElement(ReactSidebarItem, {
          icon: 'hub',
          label: 'Home',
          isSelected: true,
          className: 'item',
          style: sheet.mark,
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            pill: { className: 'pill', 'data-pill': 'p' },
          },
        })
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        Sidebar,
        {
          'aria-label': 'Main',
          panelWidth: '12rem',
          panelProps: { class: 'panelled', p: 2 },
          class: 'mine',
          style: sheet.mark,
          slotProps: {
            root: { className: 'root', 'data-root': 'r' },
            rail: { className: 'rail', 'aria-description': 'r' },
            panel: { className: 'panel', 'data-p': 'p' },
          },
          'data-x': '1',
        },
        {
          default: () =>
            h(SidebarItem, {
              icon: 'hub',
              label: 'Home',
              isSelected: true,
              class: 'item',
              style: sheet.mark,
              slotProps: {
                root: { className: 'root', 'data-root': 'r' },
                pill: { className: 'pill', 'data-pill': 'p' },
              },
            }),
          panel: () => h('p', 'Panel'),
        }
      )
    },
  },
  {
    name: 'Sidebar with a panel its items port into',
    web: () =>
      createElement(
        ReactSidebar,
        { 'aria-label': 'Main', hasPanel: true },
        createElement(
          ReactSidebarItem,
          { icon: 'hub', label: 'Home', isSelected: true },
          'Home page'
        )
      ),
    vue: () =>
      h(Sidebar, { 'aria-label': 'Main', hasPanel: true }, () =>
        h(SidebarItem, { icon: 'hub', label: 'Home', isSelected: true }, () => 'Home page')
      ),
  },
  {
    name: 'ToggleButton',
    web: () => createElement(ReactToggleButton, { value: 'a' }, 'A'),
    vue: () => h(ToggleButton, { value: 'a' }, () => 'A'),
  },
  {
    name: 'ToggleButton selected, of a color and size, with icons, classes and attributes',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactToggleButton,
        {
          value: 1,
          isSelected: true,
          color: 'secondary',
          size: 'sm',
          startIcon: '<',
          endIcon: '>',
          className: 'mine',
          style: sheet.mark,
          id: 'b',
          'aria-label': 'One',
          ...dataX,
        },
        'One'
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        ToggleButton,
        {
          value: 1,
          isSelected: true,
          color: 'secondary',
          size: 'sm',
          class: 'mine',
          style: sheet.mark,
          id: 'b',
          'aria-label': 'One',
          'data-x': '1',
        },
        { default: () => 'One', startIcon: () => '<', endIcon: () => '>' }
      )
    },
  },
  {
    name: 'ToggleButtonGroup exclusive, with its value',
    web: () =>
      createElement(
        ReactToggleButtonGroup,
        { value: 'b', isExclusive: true, 'aria-label': 'Align' },
        createElement(ReactToggleButton, { value: 'a' }, 'A'),
        createElement(ReactToggleButton, { value: 'b' }, 'B')
      ),
    vue: () =>
      h(ToggleButtonGroup, { value: 'b', isExclusive: true, 'aria-label': 'Align' }, () => [
        h(ToggleButton, { value: 'a' }, () => 'A'),
        h(ToggleButton, { value: 'b' }, () => 'B'),
      ]),
  },
  {
    name: 'ToggleButtonGroup of many, vertical, of a color and size, disabled, full width',
    web: () => {
      const sheet = ReactStyleSheet.create({ mark: { opacity: 0.5 } })
      return createElement(
        ReactToggleButtonGroup,
        {
          value: ['a', 'c'],
          orientation: 'vertical',
          color: 'secondary',
          size: 'lg',
          borderRadius: 'md',
          disabled: true,
          fullWidth: true,
          className: 'mine',
          style: sheet.mark,
          'aria-label': 'Styles',
          ...dataX,
        },
        createElement(ReactToggleButton, { value: 'a' }, 'A'),
        createElement(ReactToggleButton, { value: 'b', isSelected: true }, 'B'),
        createElement(ReactToggleButton, { value: 'c' }, 'C')
      )
    },
    vue: () => {
      const sheet = VueStyleSheet.create({ mark: { opacity: 0.5 } })
      return h(
        ToggleButtonGroup,
        {
          value: ['a', 'c'],
          orientation: 'vertical',
          color: 'secondary',
          size: 'lg',
          borderRadius: 'md',
          disabled: true,
          fullWidth: true,
          class: 'mine',
          style: sheet.mark,
          'aria-label': 'Styles',
          'data-x': '1',
        },
        () => [
          h(ToggleButton, { value: 'a' }, () => 'A'),
          h(ToggleButton, { value: 'b', isSelected: true }, () => 'B'),
          h(ToggleButton, { value: 'c' }, () => 'C'),
        ]
      )
    },
  },
  {
    name: 'FormControl around a label, a text input and a helper text',
    web: () =>
      createElement(
        ReactFormControl,
        { id: 'email', required: true },
        createElement(ReactFormLabel, null, 'Email'),
        createElement(ReactTextInput, { placeholder: 'me' }),
        createElement(ReactFormHelperText, null, 'Help')
      ),
    vue: () =>
      h(FormControl, { id: 'email', required: true }, () => [
        h(FormLabel, null, () => 'Email'),
        h(TextInput, { placeholder: 'me' }),
        h(FormHelperText, null, () => 'Help'),
      ]),
  },
  {
    name: 'FormControl full width, in error, with its size and colors',
    web: () =>
      createElement(
        ReactFormControl,
        {
          id: 'f',
          error: true,
          fullWidth: true,
          size: 'lg',
          color: 'secondary',
          textColor: 'primary',
        },
        createElement(ReactFormLabel, null, 'Name'),
        createElement(ReactTextInput, { variant: 'outlined' }),
        createElement(ReactFormHelperText, null, 'Wrong')
      ),
    vue: () =>
      h(
        FormControl,
        {
          id: 'f',
          error: true,
          fullWidth: true,
          size: 'lg',
          color: 'secondary',
          textColor: 'primary',
        },
        () => [
          h(FormLabel, null, () => 'Name'),
          h(TextInput, { variant: 'outlined' }),
          h(FormHelperText, null, () => 'Wrong'),
        ]
      ),
  },
  {
    name: 'FormControl disabled, with a class, style, style props and attributes',
    web: () =>
      createElement(
        ReactFormControl,
        {
          id: 'g',
          disabled: true,
          m: 2,
          className: 'mine',
          style: webSheet.mark,
          'aria-label': 'field',
          ...dataX,
        },
        createElement(ReactTextInput, null)
      ),
    vue: () =>
      h(
        FormControl,
        {
          id: 'g',
          disabled: true,
          m: 2,
          class: 'mine',
          style: vueSheet.mark,
          'aria-label': 'field',
          'data-x': '1',
        },
        () => h(TextInput)
      ),
  },
  {
    name: 'FormLabel on its own',
    web: () => createElement(ReactFormLabel, { htmlFor: 'x' }, 'Label'),
    vue: () => h(FormLabel, { htmlFor: 'x' }, () => 'Label'),
  },
  {
    name: 'FormLabel required, colored, with a class, style and attributes',
    web: () =>
      createElement(
        ReactFormLabel,
        {
          id: 'l',
          required: true,
          color: 'secondary',
          className: 'mine',
          style: webSheet.mark,
          'aria-details': 'd',
          ...dataX,
        },
        'Label'
      ),
    vue: () =>
      h(
        FormLabel,
        {
          id: 'l',
          required: true,
          color: 'secondary',
          class: 'mine',
          style: vueSheet.mark,
          'aria-details': 'd',
          'data-x': '1',
        },
        () => 'Label'
      ),
  },
  {
    name: 'FormHelperText on its own',
    web: () => createElement(ReactFormHelperText, null, 'Help'),
    vue: () => h(FormHelperText, null, () => 'Help'),
  },
  {
    name: 'FormHelperText in error, with a class, style and attributes',
    web: () =>
      createElement(
        ReactFormHelperText,
        {
          id: 'h',
          error: true,
          className: 'mine',
          style: webSheet.mark,
          'aria-details': 'd',
          ...dataX,
        },
        'Wrong'
      ),
    vue: () =>
      h(
        FormHelperText,
        {
          id: 'h',
          error: true,
          class: 'mine',
          style: vueSheet.mark,
          'aria-details': 'd',
          'data-x': '1',
        },
        () => 'Wrong'
      ),
  },
  {
    name: 'FormHelperText colored',
    web: () => createElement(ReactFormHelperText, { color: 'primary', role: 'note' }, 'Help'),
    vue: () => h(FormHelperText, { color: 'primary', role: 'note' }, () => 'Help'),
  },
  {
    name: 'Drawer with its toggle',
    web: () =>
      createElement(
        ReactFlex,
        null,
        createElement(ReactDrawerToggle, { drawer: 'nav' }, 'Menu'),
        createElement(ReactDrawer, { id: 'nav' }, createElement('p', null, 'content'))
      ),
    vue: () =>
      h(Flex, null, () => [
        h(DrawerToggle, { drawer: 'nav' }, () => 'Menu'),
        h(Drawer, { id: 'nav' }, () => h('p', 'content')),
      ]),
  },
  {
    name: 'Drawer from the right, without a backdrop, at an elevation, with a class, style and attributes',
    web: () =>
      createElement(
        ReactDrawer,
        {
          id: 'side',
          anchor: 'right',
          hasBackdrop: false,
          elevation: 8,
          transitionDuration: 300,
          className: 'mine',
          style: webSheet.mark,
          'aria-label': 'panel',
          ...dataX,
        } as Parameters<typeof ReactDrawer>[0],
        createElement('p', null, 'content')
      ),
    vue: () =>
      h(
        Drawer,
        {
          id: 'side',
          anchor: 'right',
          hasBackdrop: false,
          elevation: 8,
          transitionDuration: 300,
          class: 'mine',
          style: vueSheet.mark,
          'aria-label': 'panel',
          'data-x': '1',
        },
        () => h('p', 'content')
      ),
  },
  {
    name: 'Drawer from the bottom, open',
    web: () =>
      createElement(
        ReactDrawer,
        { id: 'b', anchor: 'bottom', isOpen: true },
        createElement('p', null, 'c')
      ),
    vue: () => h(Drawer, { id: 'b', anchor: 'bottom', isOpen: true }, () => h('p', 'c')),
  },
  {
    name: 'DrawerToggle that hides, outlined, with a class and attributes',
    web: () =>
      createElement(
        ReactDrawerToggle,
        {
          drawer: 'nav',
          action: 'hide',
          variant: 'outlined',
          className: 'mine',
          'aria-label': 'close',
          ...dataX,
        },
        'Close'
      ),
    vue: () =>
      h(
        DrawerToggle,
        {
          drawer: 'nav',
          action: 'hide',
          variant: 'outlined',
          class: 'mine',
          'aria-label': 'close',
          'data-x': '1',
        },
        () => 'Close'
      ),
  },
  {
    name: 'Checkbox with a label',
    web: () => createElement(ReactCheckbox, { id: 'c', name: 'n', value: 'v' }, 'Accept'),
    vue: () => h(Checkbox, { id: 'c', name: 'n', value: 'v' }, () => 'Accept'),
  },
  {
    name: 'Checkbox checked, colored, sized and full width',
    web: () =>
      createElement(ReactCheckbox, {
        id: 'c',
        checked: true,
        color: 'secondary',
        size: 'lg',
        fullWidth: true,
        required: true,
        readOnly: true,
      } as Parameters<typeof ReactCheckbox>[0]),
    vue: () =>
      h(Checkbox, {
        id: 'c',
        checked: true,
        color: 'secondary',
        size: 'lg',
        fullWidth: true,
        required: true,
        readonly: true,
      }),
  },
  {
    name: 'Checkbox indeterminate and disabled, with its own icons',
    web: () =>
      createElement(ReactCheckbox, {
        id: 'c',
        indeterminate: true,
        disabled: true,
        icon: 'o',
        checkedIcon: 'x',
      }),
    vue: () =>
      h(
        Checkbox,
        { id: 'c', indeterminate: true, disabled: true },
        { icon: () => 'o', checkedIcon: () => 'x' }
      ),
  },
  {
    name: 'Checkbox with a class, a style, attributes and slotProps',
    web: () =>
      createElement(
        ReactCheckbox,
        {
          id: 'c',
          className: 'mine',
          style: webSheet.mark,
          m: 2,
          textColor: 'secondary',
          slotProps: {
            root: slot('root'),
            input: slot('input'),
            icon: slot('icon'),
            label: slot('label'),
          },
          ...dataX,
        },
        'Accept'
      ),
    vue: () =>
      h(
        Checkbox,
        {
          id: 'c',
          class: 'mine',
          style: vueSheet.mark,
          m: 2,
          textColor: 'secondary',
          slotProps: {
            root: slot('root'),
            input: slot('input'),
            icon: slot('icon'),
            label: slot('label'),
          },
          'data-x': '1',
        },
        () => 'Accept'
      ),
  },
  {
    name: 'Radio with a label',
    web: () => createElement(ReactRadio, { id: 'r', name: 'n', value: 'a' }, 'A'),
    vue: () => h(Radio, { id: 'r', name: 'n', value: 'a' }, () => 'A'),
  },
  {
    name: 'Radio checked, colored, sized and disabled, with its own icons',
    web: () =>
      createElement(ReactRadio, {
        id: 'r',
        checked: true,
        color: 'secondary',
        size: 'sm',
        disabled: true,
        icon: 'o',
        checkedIcon: 'x',
      }),
    vue: () =>
      h(
        Radio,
        { id: 'r', checked: true, color: 'secondary', size: 'sm', disabled: true },
        { icon: () => 'o', checkedIcon: () => 'x' }
      ),
  },
  {
    name: 'Radio with a class, a style, attributes and slotProps',
    web: () =>
      createElement(
        ReactRadio,
        {
          id: 'r',
          className: 'mine',
          style: webSheet.mark,
          required: true,
          slotProps: {
            root: slot('root'),
            input: slot('input'),
            icon: slot('icon'),
            label: slot('label'),
          },
          ...dataX,
        },
        'A'
      ),
    vue: () =>
      h(
        Radio,
        {
          id: 'r',
          class: 'mine',
          style: vueSheet.mark,
          required: true,
          slotProps: {
            root: slot('root'),
            input: slot('input'),
            icon: slot('icon'),
            label: slot('label'),
          },
          'data-x': '1',
        },
        () => 'A'
      ),
  },
  {
    name: 'Switch with a label',
    web: () => createElement(ReactSwitch, { id: 's' }, 'On'),
    vue: () => h(Switch, { id: 's' }, () => 'On'),
  },
  {
    name: 'Switch checked, colored, sized, of a variant and an edge',
    web: () =>
      createElement(ReactSwitch, {
        id: 's',
        checked: true,
        color: 'secondary',
        size: 'lg',
        variant: 'inside',
        edge: 'end',
        marked: true,
        disableRipple: true,
      } as Parameters<typeof ReactSwitch>[0]),
    vue: () =>
      h(Switch, {
        id: 's',
        checked: true,
        color: 'secondary',
        size: 'lg',
        variant: 'inside',
        edge: 'end',
        marked: true,
        disableRipple: true,
      }),
  },
  {
    name: 'Switch disabled with its own icons, a class, a style, attributes and slotProps',
    web: () =>
      createElement(
        ReactSwitch,
        {
          id: 's',
          disabled: true,
          icon: 'o',
          checkedIcon: 'x',
          className: 'mine',
          style: webSheet.mark,
          slotProps: {
            root: slot('root'),
            input: slot('input'),
            track: slot('track'),
            thumb: slot('thumb'),
            label: slot('label'),
          },
          ...dataX,
        },
        'On'
      ),
    vue: () =>
      h(
        Switch,
        {
          id: 's',
          disabled: true,
          class: 'mine',
          style: vueSheet.mark,
          slotProps: {
            root: slot('root'),
            input: slot('input'),
            track: slot('track'),
            thumb: slot('thumb'),
            label: slot('label'),
          },
          'data-x': '1',
        },
        { default: () => 'On', icon: () => 'o', checkedIcon: () => 'x' }
      ),
  },
  {
    name: 'NumberInput',
    web: () => createElement(ReactNumberInput, { id: 'n', defaultValue: 3, 'aria-label': 'Count' }),
    vue: () => h(NumberInput, { id: 'n', defaultValue: 3, 'aria-label': 'Count' }),
  },
  {
    name: 'NumberInput with its step buttons at the sides',
    web: () =>
      createElement(ReactNumberInput, {
        id: 'n',
        value: 5,
        min: 0,
        max: 10,
        spinButtons: 'sides',
        incrementLabel: 'More',
        decrementLabel: 'Less',
      }),
    vue: () =>
      h(NumberInput, {
        id: 'n',
        value: 5,
        min: 0,
        max: 10,
        spinButtons: 'sides',
        incrementLabel: 'More',
        decrementLabel: 'Less',
      }),
  },
  {
    name: 'Rating with a name',
    web: () => createElement(ReactRating, { name: 'stars', defaultValue: 2 }),
    vue: () => h(Rating, { name: 'stars', defaultValue: 2 }),
  },
  {
    name: 'Rating in halves',
    web: () => createElement(ReactRating, { name: 'half', value: 2.5, precision: 0.5, max: 3 }),
    vue: () => h(Rating, { name: 'half', value: 2.5, precision: 0.5, max: 3 }),
  },
  {
    name: 'Rating read-only',
    web: () => createElement(ReactRating, { value: 4, readOnly: true, color: 'secondary' }),
    vue: () => h(Rating, { value: 4, readOnly: true, color: 'secondary' }),
  },
  {
    name: 'RangeInput with two thumbs and marks',
    web: () =>
      createElement(ReactRangeInput, {
        id: 'r',
        value: [20, 60],
        marks: [{ value: 0, label: 'Low' }, { value: 50 }, { value: 100, label: 'High' }],
        valueLabel: 'on',
        getAriaLabel: (index: number) => `Thumb ${index}`,
      }),
    vue: () =>
      h(RangeInput, {
        id: 'r',
        value: [20, 60],
        marks: [{ value: 0, label: 'Low' }, { value: 50 }, { value: 100, label: 'High' }],
        valueLabel: 'on',
        getAriaLabel: (index: number) => `Thumb ${index}`,
      }),
  },
  {
    name: 'RangeInput vertical',
    web: () =>
      createElement(ReactRangeInput, {
        id: 'r',
        defaultValue: 30,
        orientation: 'vertical',
        step: 10,
        marks: true,
        'aria-label': 'Volume',
      } as Parameters<typeof ReactRangeInput>[0]),
    vue: () =>
      h(RangeInput, {
        id: 'r',
        defaultValue: 30,
        orientation: 'vertical',
        step: 10,
        marks: true,
        'aria-label': 'Volume',
      }),
  },
  {
    name: 'NativeSelect with a placeholder',
    web: () =>
      createElement(ReactNativeSelect, {
        id: 's',
        placeholder: 'Pick one',
        options: [
          { label: 'One', value: 1 },
          { label: 'Two', value: 2 },
        ],
      }),
    vue: () =>
      h(NativeSelect, {
        id: 's',
        placeholder: 'Pick one',
        options: [
          { label: 'One', value: 1 },
          { label: 'Two', value: 2 },
        ],
      }),
  },
  {
    name: 'NativeSelect with a value',
    web: () =>
      createElement(ReactNativeSelect, {
        id: 's',
        name: 'n',
        value: 'b',
        variant: 'outlined',
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b' },
        ],
      }),
    vue: () =>
      h(NativeSelect, {
        id: 's',
        name: 'n',
        value: 'b',
        variant: 'outlined',
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b' },
        ],
      }),
  },
  {
    name: 'TextInput in a disabled, required FormControl, with a label and a helper text',
    web: () =>
      createElement(
        ReactFormControl,
        { id: 'field', disabled: true, required: true, size: 'sm' },
        createElement(ReactFormLabel, null, 'Name'),
        createElement(ReactTextInput, { placeholder: 'me', variant: 'outlined' }),
        createElement(ReactFormHelperText, null, 'Help')
      ),
    vue: () =>
      h(FormControl, { id: 'field', disabled: true, required: true, size: 'sm' }, () => [
        h(FormLabel, null, () => 'Name'),
        h(TextInput, { placeholder: 'me', variant: 'outlined' }),
        h(FormHelperText, null, () => 'Help'),
      ]),
  },
  {
    name: 'Autocomplete closed, with a value and the labels of its buttons',
    web: () =>
      createElement(ReactAutocomplete, {
        id: 'a',
        options: ['Red', 'Green', 'Blue'],
        defaultValue: 'Green',
        clearLabel: 'Empty',
        openLabel: 'Show',
        placeholder: 'Color',
        'aria-label': 'Color',
      }),
    vue: () =>
      h(Autocomplete, {
        id: 'a',
        options: ['Red', 'Green', 'Blue'],
        defaultValue: 'Green',
        clearLabel: 'Empty',
        openLabel: 'Show',
        placeholder: 'Color',
        'aria-label': 'Color',
      }),
  },
  {
    name: 'Autocomplete of many, with chips',
    web: () =>
      createElement(ReactAutocomplete<string, true>, {
        id: 'a',
        multiple: true,
        options: ['Red', 'Green', 'Blue'],
        defaultValue: ['Red', 'Blue'],
        getRemoveLabel: (label: string) => `Drop ${label}`,
        variant: 'outlined',
      }),
    vue: () =>
      h(Autocomplete, {
        id: 'a',
        multiple: true,
        options: ['Red', 'Green', 'Blue'],
        defaultValue: ['Red', 'Blue'],
        getRemoveLabel: (label: string) => `Drop ${label}`,
        variant: 'outlined',
      }),
  },
  {
    name: 'Autocomplete in a FormControl, with a label and a helper text',
    web: () =>
      createElement(
        ReactFormControl,
        { id: 'city', required: true, error: true },
        createElement(ReactFormLabel, null, 'City'),
        createElement(ReactAutocomplete, { options: ['Oslo', 'Rome'] }),
        createElement(ReactFormHelperText, null, 'Pick one')
      ),
    vue: () =>
      h(FormControl, { id: 'city', required: true, error: true }, () => [
        h(FormLabel, null, () => 'City'),
        h(Autocomplete, { options: ['Oslo', 'Rome'] }),
        h(FormHelperText, null, () => 'Pick one'),
      ]),
  },
  {
    name: 'TransferList',
    web: () =>
      createElement(ReactTransferList, {
        id: 't',
        items: transferItems,
        'aria-label': 'People',
      }),
    vue: () => h(TransferList, { id: 't', items: transferItems, 'aria-label': 'People' }),
  },
  {
    name: 'TransferList with select-all boxes, the move-all buttons and a value',
    web: () =>
      createElement(ReactTransferList, {
        id: 't',
        items: transferItems,
        hasSelectAll: true,
        shouldShowMoveAll: true,
        defaultValue: ['b'],
        leftLabel: 'Out',
        rightLabel: 'In',
      }),
    vue: () =>
      h(TransferList, {
        id: 't',
        items: transferItems,
        hasSelectAll: true,
        shouldShowMoveAll: true,
        defaultValue: ['b'],
        leftLabel: 'Out',
        rightLabel: 'In',
      }),
  },
  {
    name: 'TransferList disabled and in error',
    web: () =>
      createElement(ReactTransferList, {
        id: 't',
        items: transferItems,
        disabled: true,
        error: true,
        color: 'secondary',
      }),
    vue: () =>
      h(TransferList, {
        id: 't',
        items: transferItems,
        disabled: true,
        error: true,
        color: 'secondary',
      }),
  },
  {
    name: 'MenuList with a radio row, a shortcut, an icon, a disabled row with a note and an action',
    web: () =>
      createElement(
        ReactMenuList,
        { 'aria-label': 'Actions', id: 'list' },
        createElement(
          ReactMenuItem,
          { value: 'grid', role: 'menuitemradio', selected: true },
          'Grid'
        ),
        createElement(ReactMenuItem, { value: 'copy', shortcut: 'Ctrl+C' }, 'Copy'),
        createElement(ReactMenuItem, { value: 'paste', startIcon: 'i' }, 'Paste'),
        createElement(ReactMenuDivider, null),
        createElement(ReactMenuItem, { value: 'cut', disabled: true, note: 'Soon' }, 'Cut'),
        createElement(
          ReactMenuItem,
          {
            value: 'tab',
            secondaryAction: createElement('button', { type: 'button', tabIndex: -1 }, 'x'),
          },
          'Tab'
        )
      ),
    vue: () =>
      h(MenuList, { 'aria-label': 'Actions', id: 'list' }, () => [
        h(MenuItem, { value: 'grid', role: 'menuitemradio', selected: true }, () => 'Grid'),
        h(MenuItem, { value: 'copy', shortcut: 'Ctrl+C' }, () => 'Copy'),
        h(MenuItem, { value: 'paste' }, { default: () => 'Paste', startIcon: () => 'i' }),
        h(MenuDivider),
        h(MenuItem, { value: 'cut', disabled: true, note: 'Soon' }, () => 'Cut'),
        h(
          MenuItem,
          { value: 'tab' },
          {
            default: () => 'Tab',
            secondaryAction: () => h('button', { type: 'button', tabindex: -1 }, 'x'),
          }
        ),
      ]),
  },
  {
    name: 'MenuItem as a chosen option',
    web: () => createElement(ReactMenuItem, { value: 'a', selected: true }, 'A'),
    vue: () => h(MenuItem, { value: 'a', selected: true }, () => 'A'),
  },
  {
    name: 'MenuItem as a chosen option of many',
    web: () =>
      createElement(
        ReactMenuItem,
        { value: 'b', selected: true, multiple: true, dense: true },
        'B'
      ),
    vue: () => h(MenuItem, { value: 'b', selected: true, multiple: true, dense: true }, () => 'B'),
  },
  {
    name: 'Table with a sticky header, a sorted column, a chosen row, ellipsis cells and a footer that pages',
    web: () =>
      createElement(
        ReactTable,
        {
          size: 'sm',
          hasStickyHeader: true,
          align: 'center',
          color: 'secondary',
          borderRadius: 'md',
          'aria-label': 'People',
        },
        createElement(
          ReactTableHead,
          null,
          createElement(
            ReactTableRow,
            null,
            createElement(ReactTableCell, null, 'Name'),
            createElement(
              ReactTableCell,
              { sortDirection: 'desc', align: 'right' },
              createElement(ReactTableSortLabel, { isActive: true, direction: 'desc' }, 'Age')
            )
          )
        ),
        createElement(
          ReactTableBody,
          null,
          createElement(
            ReactTableRow,
            { isSelected: true, isHoverable: true },
            createElement(ReactTableCell, { hasEllipsis: true }, 'Ann'),
            createElement(ReactTableCell, { align: 'right' }, '31')
          ),
          createElement(
            ReactTableRow,
            { isHoverable: true },
            createElement(ReactTableCell, { hasEllipsis: true }, 'Bob'),
            createElement(ReactTableCell, { align: 'right' }, '25')
          )
        ),
        createElement(
          ReactTableFooter,
          null,
          createElement(
            ReactTableRow,
            null,
            createElement(ReactTablePagination, {
              count: 57,
              page: 1,
              rowsPerPage: 10,
              onPageChange: noPageChange,
              shouldShowFirstButton: true,
              shouldShowLastButton: true,
            })
          )
        )
      ),
    vue: () =>
      h(
        Table,
        {
          size: 'sm',
          hasStickyHeader: true,
          align: 'center',
          color: 'secondary',
          borderRadius: 'md',
          'aria-label': 'People',
        },
        () => [
          h(TableHead, null, () =>
            h(TableRow, null, () => [
              h(TableCell, null, () => 'Name'),
              h(TableCell, { sortDirection: 'desc', align: 'right' }, () =>
                h(TableSortLabel, { isActive: true, direction: 'desc' }, () => 'Age')
              ),
            ])
          ),
          h(TableBody, null, () => [
            h(TableRow, { isSelected: true, isHoverable: true }, () => [
              h(TableCell, { hasEllipsis: true }, () => 'Ann'),
              h(TableCell, { align: 'right' }, () => '31'),
            ]),
            h(TableRow, { isHoverable: true }, () => [
              h(TableCell, { hasEllipsis: true }, () => 'Bob'),
              h(TableCell, { align: 'right' }, () => '25'),
            ]),
          ]),
          h(TableFooter, null, () =>
            h(TableRow, null, () =>
              h(TablePagination, {
                count: 57,
                page: 1,
                rowsPerPage: 10,
                shouldShowFirstButton: true,
                shouldShowLastButton: true,
              })
            )
          ),
        ]
      ),
  },
  {
    name: 'TableContainer with a most height',
    web: () =>
      createElement(
        ReactTableContainer,
        { maxHeight: 200 },
        createElement(ReactTable, null, createElement(ReactTableBody, null))
      ),
    vue: () => h(TableContainer, { maxHeight: 200 }, () => h(Table, null, () => h(TableBody))),
  },
  {
    name: 'TablePagination of an unknown count',
    web: () =>
      createElement(ReactTablePagination, {
        count: -1,
        page: 2,
        rowsPerPage: 5,
        onPageChange: noPageChange,
      }),
    vue: () => h(TablePagination, { count: -1, page: 2, rowsPerPage: 5 }),
  },
  {
    name: 'TablePagination with one size, its own labels, disabled, over three columns, with a class and style',
    web: () =>
      createElement(ReactTablePagination, {
        count: 30,
        page: 0,
        rowsPerPage: 10,
        onPageChange: noPageChange,
        rowsPerPageOptions: [10],
        displayedRowsLabel: ({ from, to, count }) => `${from}-${to} in ${count}`,
        getItemAriaLabel: (type) => `Go ${type}`,
        disabled: true,
        colSpan: 3,
        className: 'mine',
        style: webSheet.mark,
        ...dataX,
      }),
    vue: () =>
      h(TablePagination, {
        count: 30,
        page: 0,
        rowsPerPage: 10,
        rowsPerPageOptions: [10],
        displayedRowsLabel: ({ from, to, count }: { from: number; to: number; count: number }) =>
          `${from}-${to} in ${count}`,
        getItemAriaLabel: (type: string) => `Go ${type}`,
        disabled: true,
        colSpan: 3,
        class: 'mine',
        style: vueSheet.mark,
        'data-x': '1',
      }),
  },
  {
    name: 'TablePagination with sizes to choose and its own label for them',
    web: () =>
      createElement(ReactTablePagination, {
        count: 100,
        page: 0,
        rowsPerPage: 25,
        onPageChange: noPageChange,
        rowsPerPageOptions: [10, 25, { label: 'All', value: -1 }],
        rowsPerPageLabel: 'Rows',
      }),
    vue: () =>
      h(
        TablePagination,
        {
          count: 100,
          page: 0,
          rowsPerPage: 25,
          rowsPerPageOptions: [10, 25, { label: 'All', value: -1 }],
        },
        { rowsPerPageLabel: () => 'Rows' }
      ),
  },
  {
    name: 'TableSortLabel with a class, a style, attributes and slotProps',
    web: () =>
      createElement(
        ReactTableSortLabel,
        {
          isActive: true,
          direction: 'asc',
          className: 'mine',
          style: webSheet.mark,
          slotProps: { root: slot('root'), icon: slot('icon') },
          iconProps: { size: 'sm' },
          ...dataX,
        },
        'Name'
      ),
    vue: () =>
      h(
        TableSortLabel,
        {
          isActive: true,
          direction: 'asc',
          class: 'mine',
          style: vueSheet.mark,
          slotProps: { root: slot('root'), icon: slot('icon') },
          iconProps: { size: 'sm' },
          'data-x': '1',
        },
        () => 'Name'
      ),
  },
  {
    name: 'TableSortLabel inactive, its icon hidden',
    web: () => createElement(ReactTableSortLabel, { shouldHideSortIcon: true }, 'Name'),
    vue: () => h(TableSortLabel, { shouldHideSortIcon: true }, () => 'Name'),
  },
  {
    name: 'TableCell alone: a head cell outside a table',
    web: () => createElement(ReactTableCell, { variant: 'head' }, 'H'),
    vue: () => h(TableCell, { variant: 'head' }, () => 'H'),
  },
  {
    name: 'TableCell alone: a row header without padding, and as another element',
    web: () =>
      createElement(
        ReactFlex,
        null,
        createElement(ReactTableCell, { scope: 'row', cellPadding: 'none' }, 'R'),
        createElement(ReactTableCell, { as: 'div' }, 'D')
      ),
    vue: () =>
      h(Flex, null, () => [
        h(TableCell, { scope: 'row', cellPadding: 'none' }, () => 'R'),
        h(TableCell, { as: 'div' }, () => 'D'),
      ]),
  },
  {
    name: 'TableControl sorting and paging its rows',
    web: () =>
      createElement(
        ReactTable,
        null,
        createElement(
          ReactTableBody,
          null,
          createElement(
            ReactTableControl<(typeof people)[number], 'name' | 'age'>,
            { data: people, sort: peopleSort, pagination: { page: 1, rowsPerPage: 2 } },
            (row, index) =>
              createElement(
                ReactTableRow,
                { key: row.name, 'data-index': index },
                createElement(ReactTableCell, null, row.name),
                createElement(ReactTableCell, null, String(row.age))
              )
          )
        )
      ),
    vue: () =>
      h(Table, null, () =>
        h(TableBody, null, () =>
          h(
            TableControl,
            { data: people, sort: peopleSort, pagination: { page: 1, rowsPerPage: 2 } },
            {
              default: ({ row, index }: { row: (typeof people)[number]; index: number }) =>
                h(TableRow, { key: row.name, 'data-index': index }, () => [
                  h(TableCell, null, () => row.name),
                  h(TableCell, null, () => String(row.age)),
                ]),
            }
          )
        )
      ),
  },
  {
    name: 'Table and its sections styled by the theme',
    web: () =>
      createElement(
        ReactThemeProvider,
        { theme: tableTheme },
        createElement(
          ReactTable,
          null,
          createElement(
            ReactTableHead,
            null,
            createElement(ReactTableRow, null, createElement(ReactTableCell, null, 'H'))
          ),
          createElement(
            ReactTableBody,
            null,
            createElement(ReactTableRow, null, createElement(ReactTableCell, null, 'B'))
          )
        )
      ),
    vue: () =>
      h(ThemeProvider, { theme: tableTheme }, () =>
        h(Table, null, () => [
          h(TableHead, null, () => h(TableRow, null, () => h(TableCell, null, () => 'H'))),
          h(TableBody, null, () => h(TableRow, null, () => h(TableCell, null, () => 'B'))),
        ])
      ),
  },
  {
    name: 'Tabs uncontrolled, with a disabled tab',
    web: () =>
      createElement(
        ReactTabs,
        { defaultValue: 'b', 'aria-label': 'Sections' } as Parameters<typeof ReactTabs>[0],
        createElement(ReactTab, { value: 'a', label: 'A' }),
        createElement(ReactTab, { value: 'b', label: 'B' }),
        createElement(ReactTab, { value: 'c', label: 'C', disabled: true })
      ),
    vue: () =>
      h(Tabs, { defaultValue: 'b', 'aria-label': 'Sections' }, () => [
        h(Tab, { value: 'a', label: 'A' }),
        h(Tab, { value: 'b', label: 'B' }),
        h(Tab, { value: 'c', label: 'C', disabled: true }),
      ]),
  },
  {
    name: 'TabContext with a TabList and its panels, one kept mounted',
    web: () =>
      createElement(
        ReactTabContext,
        { defaultValue: 1 },
        createElement(
          ReactTabList,
          null,
          createElement(ReactTab, { value: 1, label: 'One' }),
          createElement(ReactTab, { value: 2, label: 'Two' })
        ),
        createElement(ReactTabPanel, { value: 1 }, 'First'),
        createElement(ReactTabPanel, { value: 2, shouldKeepMounted: true, p: 2 }, 'Second')
      ),
    vue: () =>
      h(TabContext, { defaultValue: 1 }, () => [
        h(TabList, null, () => [
          h(Tab, { value: 1, label: 'One' }),
          h(Tab, { value: 2, label: 'Two' }),
        ]),
        h(TabPanel, { value: 1 }, () => 'First'),
        h(TabPanel, { value: 2, shouldKeepMounted: true, p: 2 }, () => 'Second'),
      ]),
  },
  {
    name: 'Tabs enclosed, closable, with icons and a secondary action',
    web: () =>
      createElement(
        ReactTabs,
        {
          value: 'x',
          variant: 'enclosed',
          shouldAnnounceClose: true,
          onTabClose: () => {},
        },
        createElement(ReactTab, { value: 'x', label: 'X', icon: 'i', closeLabel: 'Close X' }),
        createElement(ReactTab, {
          value: 'y',
          label: 'Y',
          iconPosition: 'start',
          icon: 'j',
          contextMenuItems: [{ label: 'Pin' }],
          contextMenuLabel: 'Y actions',
        })
      ),
    vue: () =>
      h(
        Tabs,
        { value: 'x', variant: 'enclosed', shouldAnnounceClose: true, onTabClose: () => {} },
        () => [
          h(Tab, { value: 'x', label: 'X', closeLabel: 'Close X' }, { icon: () => 'i' }),
          h(
            Tab,
            {
              value: 'y',
              label: 'Y',
              iconPosition: 'start',
              contextMenuItems: [{ label: 'Pin' }],
              contextMenuLabel: 'Y actions',
            },
            { icon: () => 'j' }
          ),
        ]
      ),
  },
  {
    name: 'Tabs as a navigation, boxed, of links',
    web: () =>
      createElement(
        ReactTabs,
        { as: 'nav', variant: 'boxed', value: '/a', 'aria-label': 'Site' } as Parameters<
          typeof ReactTabs
        >[0],
        createElement(ReactTab, { value: '/a', label: 'A', href: '/a' }),
        createElement(ReactTab, { value: '/b', label: 'B', href: '/b' })
      ),
    vue: () =>
      h(Tabs, { as: 'nav', variant: 'boxed', value: '/a', 'aria-label': 'Site' }, () => [
        h(Tab, { value: '/a', label: 'A', href: '/a' }),
        h(Tab, { value: '/b', label: 'B', href: '/b' }),
      ]),
  },
  {
    name: 'Tabs tonal, vertical, centered and full width, with content at both ends and slotProps',
    web: () =>
      createElement(
        ReactTabs,
        {
          value: 0,
          variant: 'tonal',
          orientation: 'vertical',
          isCentered: true,
          fullWidth: true,
          startContent: 's',
          endContent: 'e',
          className: 'mine',
          style: webSheet.mark,
          slotProps: { root: slot('root'), list: slot('list'), indicator: slot('indicator') },
          'data-testid': 't',
        },
        createElement(ReactTab, { value: 0, label: 'Zero', slotProps: { label: slot('label') } }),
        createElement(ReactTab, { value: 1, label: 'One' })
      ),
    vue: () =>
      h(
        Tabs,
        {
          value: 0,
          variant: 'tonal',
          orientation: 'vertical',
          isCentered: true,
          fullWidth: true,
          class: 'mine',
          style: vueSheet.mark,
          slotProps: { root: slot('root'), list: slot('list'), indicator: slot('indicator') },
          'data-testid': 't',
        },
        {
          default: () => [
            h(Tab, { value: 0, label: 'Zero', slotProps: { label: slot('label') } }),
            h(Tab, { value: 1, label: 'One' }),
          ],
          startContent: () => 's',
          endContent: () => 'e',
        }
      ),
  },
  {
    name: 'Tabs that scroll, their buttons always shown',
    web: () =>
      createElement(
        ReactTabs,
        { value: 'a', overflowBehavior: 'scroll', scrollButtons: 'always' } as Parameters<
          typeof ReactTabs
        >[0],
        createElement(ReactTab, { value: 'a', label: 'A' }),
        createElement(ReactTab, { value: 'b', label: 'B' })
      ),
    vue: () =>
      h(Tabs, { value: 'a', overflowBehavior: 'scroll', scrollButtons: 'always' }, () => [
        h(Tab, { value: 'a', label: 'A' }),
        h(Tab, { value: 'b', label: 'B' }),
      ]),
  },
  {
    name: 'Tabs closable without announcing it, an icon below, a tab as a div',
    web: () =>
      createElement(
        ReactTabs,
        { value: 'a', onTabClose: () => {} },
        createElement(ReactTab, {
          value: 'a',
          label: 'A',
          icon: 'i',
          iconPosition: 'bottom',
          closeLabel: 'Close A',
          as: 'div',
        })
      ),
    vue: () =>
      h(Tabs, { value: 'a', onTabClose: () => {} }, () =>
        h(
          Tab,
          { value: 'a', label: 'A', iconPosition: 'bottom', closeLabel: 'Close A', as: 'div' },
          { icon: () => 'i' }
        )
      ),
  },
  {
    name: 'TabScrollButton on its own',
    web: () =>
      createElement(ReactTabScrollButton, {
        direction: 'end',
        orientation: 'vertical',
        disabled: true,
        color: 'secondary',
        'data-testid': 'b',
      }),
    vue: () =>
      h(TabScrollButton, {
        direction: 'end',
        orientation: 'vertical',
        disabled: true,
        color: 'secondary',
        'data-testid': 'b',
      }),
  },
]

describe('the markup of @gild-ui/react', () => {
  it.each(cases)('$name', async ({ web: webCase, vue: vueCase }) => {
    expect(await vue(vueCase)).toBe(web(webCase()))
  })
})

// What a server cannot draw - a portal's content: an open menu, tooltip or list - is compared as a
// browser draws it: each mounted in the document, with what it put in the body beside its own
// element, after `interact` (a key on the field) and the updates it makes.
const mounted = async (mount: (container: HTMLElement) => Promise<() => Promise<void>>) => {
  const before = new Set(Array.from(document.body.children))
  const container = document.body.appendChild(document.createElement('div'))
  const unmount = await mount(container)
  const html = Array.from(document.body.children, (element) => {
    if (before.has(element)) return ''
    return element === container ? element.innerHTML : element.outerHTML
  }).join('')
  await unmount()
  container.remove()
  return normalized(html)
}

const mountedWeb = (element: ReactNode, interact?: (container: HTMLElement) => void) =>
  mounted(async (container) => {
    const root = createRoot(container)
    await act(async () =>
      root.render(createElement(ReactThemeProvider, { theme: darkTheme }, element))
    )
    if (interact) await act(async () => interact(container))
    return async () => act(async () => root.unmount())
  })

const mountedVue = (content: () => VNodeChild, interact?: (container: HTMLElement) => void) =>
  mounted(async (container) => {
    const app = createApp({ render: () => h(ThemeProvider, { theme: darkTheme }, content) })
    app.mount(container)
    await nextTick()
    if (interact) {
      interact(container)
      await nextTick()
    }
    return async () => app.unmount()
  })

// A key pressed on the `role="combobox"` field.
const pressOnField = (key: string) => (container: HTMLElement) => {
  container
    .querySelector('[role="combobox"]')!
    .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
}

const mountedCases: ReadonlyArray<{
  name: string
  web: () => ReactNode
  vue: () => VNodeChild
  interact?: (container: HTMLElement) => void
}> = [
  {
    name: 'Autocomplete open after ArrowDown, its options in groups',
    web: () =>
      createElement(ReactAutocomplete, {
        id: 'a',
        options: ['Ant', 'Bee', 'Cat'],
        groupBy: (option: string) => (option === 'Cat' ? 'Mammals' : 'Insects'),
        defaultValue: 'Bee',
        'aria-label': 'Animal',
      }),
    vue: () =>
      h(Autocomplete, {
        id: 'a',
        options: ['Ant', 'Bee', 'Cat'],
        groupBy: (option: string) => (option === 'Cat' ? 'Mammals' : 'Insects'),
        defaultValue: 'Bee',
        'aria-label': 'Animal',
      }),
    interact: pressOnField('ArrowDown'),
  },
  {
    name: 'Autocomplete of many open after ArrowDown',
    web: () =>
      createElement(ReactAutocomplete<string, true>, {
        id: 'a',
        multiple: true,
        options: ['Ant', 'Bee'],
        defaultValue: ['Ant'],
      }),
    vue: () =>
      h(Autocomplete, { id: 'a', multiple: true, options: ['Ant', 'Bee'], defaultValue: ['Ant'] }),
    interact: pressOnField('ArrowDown'),
  },
  {
    name: 'Autocomplete open with no options',
    web: () =>
      createElement(ReactAutocomplete, { id: 'a', options: [], noOptionsText: 'Nothing here' }),
    vue: () => h(Autocomplete, { id: 'a', options: [], noOptionsText: 'Nothing here' }),
    interact: pressOnField('ArrowDown'),
  },
  {
    name: 'Autocomplete open while loading',
    web: () =>
      createElement(ReactAutocomplete, {
        id: 'a',
        options: [],
        isLoading: true,
        loadingText: 'Wait',
      }),
    vue: () => h(Autocomplete, { id: 'a', options: [], isLoading: true, loadingText: 'Wait' }),
    interact: pressOnField('ArrowDown'),
  },
  {
    name: 'Tooltip open with an arrow, describing its child, its description kept',
    web: () =>
      createElement(
        ReactTooltip,
        {
          title: 'Saves the file',
          defaultOpen: true,
          shouldDescribeChild: true,
          isDescriptionPersistent: true,
          hasArrow: true,
          'data-testid': 'tip',
        },
        createElement('button', { type: 'button' }, 'Save')
      ),
    vue: () =>
      h(
        Tooltip,
        {
          title: 'Saves the file',
          defaultOpen: true,
          shouldDescribeChild: true,
          isDescriptionPersistent: true,
          hasArrow: true,
          'data-testid': 'tip',
        },
        () => h('button', { type: 'button' }, 'Save')
      ),
  },
  {
    name: 'Tooltip open at the start, without an arrow',
    web: () =>
      createElement(
        ReactTooltip,
        { title: 'Back', defaultOpen: true, placement: 'left', hasArrow: false },
        createElement('button', { type: 'button' }, '<')
      ),
    vue: () =>
      h(Tooltip, { title: 'Back', defaultOpen: true, placement: 'left', hasArrow: false }, () =>
        h('button', { type: 'button' }, '<')
      ),
  },
  {
    name: 'Menu open, with rows, a divider and its trigger',
    web: () =>
      createElement(
        ReactMenu,
        {
          trigger: createElement(ReactButton, null, 'File'),
          defaultOpen: true,
          'data-testid': 'menu',
        },
        createElement(ReactMenuItem, { value: 'new' }, 'New'),
        createElement(ReactMenuDivider, null),
        createElement(ReactMenuItem, { value: 'quit', shortcut: 'Ctrl+Q' }, 'Quit')
      ),
    vue: () =>
      h(
        Menu,
        { defaultOpen: true, 'data-testid': 'menu' },
        {
          trigger: () => h(Button, null, () => 'File'),
          default: () => [
            h(MenuItem, { value: 'new' }, () => 'New'),
            h(MenuDivider),
            h(MenuItem, { value: 'quit', shortcut: 'Ctrl+Q' }, () => 'Quit'),
          ],
        }
      ),
  },
  {
    name: 'Menu open and empty, with its label',
    web: () =>
      createElement(ReactMenu, {
        trigger: createElement(ReactButton, null, 'Recent'),
        isOpen: true,
        emptyLabel: 'Nothing yet',
        align: 'end',
      }),
    vue: () =>
      h(
        Menu,
        { isOpen: true, emptyLabel: 'Nothing yet', align: 'end' },
        { trigger: () => h(Button, null, () => 'Recent') }
      ),
  },
  {
    name: 'ContextMenu open at a point',
    web: () =>
      createElement(
        ReactContextMenu,
        { isOpen: true, anchorPosition: { top: 40, left: 60 }, 'aria-label': 'Edit' },
        createElement(ReactMenuItem, { value: 'copy' }, 'Copy'),
        createElement(ReactMenuItem, { value: 'paste', disabled: true }, 'Paste')
      ),
    vue: () =>
      h(
        ContextMenu,
        { isOpen: true, anchorPosition: { top: 40, left: 60 }, 'aria-label': 'Edit' },
        () => [
          h(MenuItem, { value: 'copy' }, () => 'Copy'),
          h(MenuItem, { value: 'paste', disabled: true }, () => 'Paste'),
        ]
      ),
  },
]

describe('the markup of @gild-ui/react in a browser', () => {
  beforeAll(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  })

  it.each(mountedCases)('$name', async ({ web: webCase, vue: vueCase, interact }) => {
    const html = {
      vue: await mountedVue(vueCase, interact),
      web: await mountedWeb(webCase(), interact),
    }
    expect(html.vue).toBe(html.web)
  })
})
