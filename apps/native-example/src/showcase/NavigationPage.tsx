import { useState } from 'react'
import { AppBar } from '@gild-ui/react-native/AppBar'
import { Breadcrumbs } from '@gild-ui/react-native/Breadcrumbs'
import { Button } from '@gild-ui/react-native/Button'
import { Flex } from '@gild-ui/react-native/Flex'
import { Grid } from '@gild-ui/react-native/Grid'
import { Icon } from '@gild-ui/react-native/Icon'
import { Link } from '@gild-ui/react-native/Link'
import { ContextMenu, Menu, MenuDivider, MenuItems, MenuList } from '@gild-ui/react-native/Menu'
import { MenuItem } from '@gild-ui/react-native/MenuItem'
import { NavGroup, NavLink, NavTree } from '@gild-ui/react-native/NavTree'
import { Pagination, PaginationItem, usePagination } from '@gild-ui/react-native/Pagination'
import { Paper } from '@gild-ui/react-native/Paper'
import { Portal } from '@gild-ui/react-native/Portal'
import { ScrollArea } from '@gild-ui/react-native/ScrollArea'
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
  useTablePagination,
  useTableSort,
} from '@gild-ui/react-native/Table'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import { Page, Row, Section } from './Section'

const services = [
  { name: 'Auth', region: 'eu-west', latency: 42 },
  { name: 'Billing', region: 'us-east', latency: 118 },
  { name: 'Search', region: 'eu-central', latency: 67 },
  { name: 'Mail', region: 'ap-south', latency: 203 },
  { name: 'Storage', region: 'us-west', latency: 88 },
  { name: 'Queue', region: 'eu-west', latency: 15 },
  { name: 'Images', region: 'us-east', latency: 131 },
]

/** The trail, the pages, the trees, the menus, the tables and the grids. */
export function NavigationPage({ label }: Readonly<{ label: string }>) {
  const [crumb, setCrumb] = useState('Lamps')
  const [page, setPage] = useState(1)
  const [current, setCurrent] = useState('usage')
  const [chosen, setChosen] = useState('Nothing chosen yet.')
  const [isWrapped, setWrapped] = useState(false)
  const [isPortalShown, setPortalShown] = useState(false)
  const [selectedRow, setSelectedRow] = useState<string | null>(null)
  const sort = useTableSort(['name', 'latency'])
  const pagination = useTablePagination({ defaultRowsPerPage: 5 })
  const { items } = usePagination({ count: 5, defaultPage: 2 })

  const go = (screen: string) => (event: { preventDefault: () => void }) => {
    event.preventDefault()
    setCurrent(screen)
  }

  return (
    <Page label={label}>
      <Section title="AppBar" hint="The bar at the top: colors, sizes and elevations.">
        <AppBar color="primary" flexDirection="row" alignItems="center" gap={1}>
          <Icon name="menu_book" />
          <Typography variant="h6">Primary, elevation 4</Typography>
        </AppBar>
        <AppBar color="secondary" size="sm" elevation={0} flexDirection="row" alignItems="center">
          <Typography>Secondary, small, flat</Typography>
        </AppBar>
        <AppBar
          color="paper"
          size="lg"
          elevation={8}
          flexDirection="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography variant="h6">Paper, large</Typography>
          <Button variant="text" aria-label="Search">
            <Icon name="search" />
          </Button>
        </AppBar>
      </Section>

      <Section title="Breadcrumbs" hint="Press a crumb; the long trail collapses behind a button.">
        <Breadcrumbs aria-label="Breadcrumb">
          <Link onClick={() => setCrumb('Home')} color="secondary">
            Home
          </Link>
          <Link onClick={() => setCrumb('Catalog')} color="secondary">
            Catalog
          </Link>
          <Typography color="primary">{crumb}</Typography>
        </Breadcrumbs>
        <Breadcrumbs aria-label="Long path" expandLabel="Show path" maxItems={3} separator="›">
          <Link color="secondary">Home</Link>
          <Link color="secondary">Shop</Link>
          <Link color="secondary">Rooms</Link>
          <Link color="secondary">Living</Link>
          <Typography color="primary">Lamps</Typography>
        </Breadcrumbs>
      </Section>

      <Section
        title="Pagination and PaginationItem"
        hint="Pages are 1-based; shapes, variants and sizes."
      >
        <Pagination
          count={10}
          page={page}
          onChange={setPage}
          shouldShowFirstButton
          shouldShowLastButton
        />
        <Typography color="secondary">Page {page}</Typography>
        <Pagination count={10} variant="outlined" shape="rounded" color="secondary" size="sm" />
        <Pagination count={5} size="lg" disabled />
        <Typography variant="body2" color="secondary">
          usePagination and PaginationItem, drawn by the app:
        </Typography>
        <Row>
          {items.map((item) => (
            <PaginationItem key={`${item.type}-${String(item.page)}`} {...item} />
          ))}
        </Row>
      </Section>

      <Section title="NavTree" hint="Groups of links; the second one collapses.">
        <NavTree>
          <NavGroup label="Get started">
            <NavLink href="/install/" isCurrent={current === 'install'} onClick={go('install')}>
              Installation
            </NavLink>
            <NavLink href="/usage/" isCurrent={current === 'usage'} onClick={go('usage')}>
              Usage
            </NavLink>
          </NavGroup>
          <NavGroup label="More" isCollapsible>
            <NavLink href="/theming/" isCurrent={current === 'theming'} onClick={go('theming')}>
              Theming
            </NavLink>
            <NavLink href="https://github.com/soroush-tech" isExternal>
              Source
            </NavLink>
          </NavGroup>
        </NavTree>
      </Section>

      <Section
        title="Menu, MenuList, MenuItems and ContextMenu"
        hint="A menu with a submenu, a list in place, and a long press."
      >
        <Menu
          trigger={<Button variant="outlined">Edit</Button>}
          onSelect={(value) => setChosen(`Chose ${String(value)}.`)}
        >
          <MenuItem value="cut" shortcut="⌘X">
            Cut
          </MenuItem>
          <MenuItem value="copy" shortcut="⌘C">
            Copy
          </MenuItem>
          <MenuItem value="paste" disabled note="The clipboard is empty">
            Paste
          </MenuItem>
          <MenuDivider />
          <MenuItem submenu={<MenuItem value="link">Copy link</MenuItem>}>Share</MenuItem>
        </Menu>
        <Paper>
          <MenuList aria-label="View" onSelect={(value) => setChosen(`Chose ${String(value)}.`)}>
            <MenuItem value="open" startIcon={<Icon name="folder" size="sm" />}>
              Open...
            </MenuItem>
            <MenuItem
              value="wrap"
              role="menuitemcheckbox"
              selected={isWrapped}
              onClick={() => setWrapped(!isWrapped)}
            >
              Wrap lines
            </MenuItem>
            <MenuDivider />
            <MenuItems
              items={[
                {
                  value: 'zoom-in',
                  label: 'Zoom in',
                  startIcon: <Icon name="zoom_in" size="sm" />,
                },
                {
                  value: 'zoom-out',
                  label: 'Zoom out',
                  startIcon: <Icon name="zoom_out" size="sm" />,
                },
              ]}
            />
          </MenuList>
        </Paper>
        <ContextMenu
          target={
            <View bg="secondary" p={3} borderRadius="md">
              <Typography>Long-press this card</Typography>
            </View>
          }
          items={[
            { value: 'rename', label: 'Rename' },
            { value: 'duplicate', label: 'Duplicate' },
            { type: 'divider' },
            { value: 'delete', label: 'Delete' },
          ]}
          onSelect={(value) => setChosen(`Chose ${String(value)} from the context menu.`)}
        />
        <Typography color="secondary">{chosen}</Typography>
      </Section>

      <Section title="Table" hint="Sort by a column, page through, press a row; swipe across.">
        <TableContainer>
          <Table minWidth={520}>
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel {...sort.name}>Service</TableSortLabel>
                </TableCell>
                <TableCell>Region</TableCell>
                <TableCell align="right">
                  <TableSortLabel {...sort.latency}>Latency</TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableControl data={services} sort={sort} pagination={pagination}>
                {(row) => (
                  <TableRow
                    key={row.name}
                    isHoverable
                    isSelected={selectedRow === row.name}
                    onClick={() => setSelectedRow(row.name)}
                  >
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.region}</TableCell>
                    <TableCell align="right">{row.latency} ms</TableCell>
                  </TableRow>
                )}
              </TableControl>
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  count={services.length}
                  rowsPerPageOptions={[3, 5, 7]}
                  {...pagination}
                />
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      </Section>

      <Section title="Grid" hint="Twelve columns: spans of 12, 6, 4 and 3.">
        <Grid gridTemplateColumns="repeat(12, 1fr)" gap={1}>
          <View span={12} bg="primary" p={1}>
            <Typography>12</Typography>
          </View>
          <View span={6} bg="secondary" p={1}>
            <Typography>6</Typography>
          </View>
          <View span={6} bg="secondary" p={1}>
            <Typography>6</Typography>
          </View>
          {[1, 2, 3].map((each) => (
            <View key={`four-${each}`} span={4} bg="primary" p={1}>
              <Typography>4</Typography>
            </View>
          ))}
          {[1, 2, 3, 4].map((each) => (
            <View key={`three-${each}`} span={3} bg="secondary" p={1}>
              <Typography>3</Typography>
            </View>
          ))}
        </Grid>
      </Section>

      <Section title="ScrollArea across" hint="axes='x': swipe the row.">
        <ScrollArea axes="x" aria-label="Cards">
          <Flex flexDirection="row" gap={1}>
            {Array.from({ length: 10 }, (_, index) => (
              <View key={index} bg="secondary" p={3} borderRadius="md" width={120}>
                <Typography>Card {index + 1}</Typography>
              </View>
            ))}
          </Flex>
        </ScrollArea>
      </Section>

      <Section title="Portal" hint="Draws its content over the screens, in the app's PortalHost.">
        <Button variant="outlined" onClick={() => setPortalShown(!isPortalShown)}>
          {isPortalShown ? 'Hide' : 'Show'} the portal
        </Button>
        {isPortalShown ? (
          <Portal>
            <Flex flex={1} justifyContent="center" alignItems="center">
              <View bg="modal" p={3} borderRadius="md">
                <Flex gap={1}>
                  <Typography variant="h6">Over everything</Typography>
                  <Button size="sm" onClick={() => setPortalShown(false)}>
                    Hide
                  </Button>
                </Flex>
              </View>
            </Flex>
          </Portal>
        ) : null}
      </Section>
    </Page>
  )
}
