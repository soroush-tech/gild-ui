import { Badge } from '../../Badge'
import { Breadcrumbs } from '../../Breadcrumbs'
import { Icon } from '../../Icon'
import { MenuList } from '../../Menu/MenuList'
import { MenuItem } from '../../MenuItem'
import { PaginationItem } from '../../Pagination'
import { RangeInput } from '../../RangeInput'
import { TabScrollButton } from '../../Tabs'
import { TransferList } from '../../TransferList'

/**
 * The components with a side of their own that turns or pulls in a right-to-left page: a badge's
 * mark, a slider's labels, and the glyphs that point along the row - for the tests of how they
 * write it, and what they report doing so.
 */
export function SidedComponents() {
  return (
    <>
      <Badge badgeContent={3}>x</Badge>
      <RangeInput aria-label="Volume" marks={[{ value: 10, label: 'ten' }]} valueLabel="on" />
      <Breadcrumbs separator={<Icon name="chevron_right" />}>
        <a href="#one">One</a>
        <a href="#two">Two</a>
      </Breadcrumbs>
      <MenuList aria-label="Branch">
        <MenuItem submenu={[<MenuItem key="main">main</MenuItem>]}>Switch</MenuItem>
      </MenuList>
      <TransferList
        items={[{ value: 'a', label: 'Apple' }]}
        leftLabel="Choices"
        rightLabel="Chosen"
        moveAllRightLabel="Move all right"
        moveRightLabel="Move right"
        moveLeftLabel="Move left"
        moveAllLeftLabel="Move all left"
      />
      <TabScrollButton direction="end" orientation="horizontal" />
      <PaginationItem type="next" />
    </>
  )
}
