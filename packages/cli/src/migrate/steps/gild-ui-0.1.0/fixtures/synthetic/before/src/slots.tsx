import { ContextMenu, Menu, MenuItem } from '@soroush.tech/design-system/Menu'
import { Popover } from '@soroush.tech/design-system/Popover'
import { Other } from 'other-package'

export const Slots = ({ anchor, onKey }) => (
  <>
    <Menu
      trigger={<button type="button">Open</button>}
      slotProps={{ list: { 'data-menu': 'list', 'aria-description': 'rows', className: 'rows' } }}
    >
      <MenuItem>Cut</MenuItem>
    </Menu>
    <ContextMenu target={<div>Canvas</div>} slotProps={{ list: { onKeyDown: onKey, id: 'canvas' } }}>
      <MenuItem>Paste</MenuItem>
    </ContextMenu>
    <Popover open anchorEl={anchor} slotProps={{ paper: { className: 'sheet', 'data-sheet': '1' } }}>
      Body
    </Popover>
    <Popover open anchorEl={anchor} slotProps={{ 'paper': { p: 2 }, positioner: { className: 'p' } }}>
      Body
    </Popover>
    <Popover open anchorEl={anchor} slotProps={{ paper: { className: 'a' }, root: { className: 'b' } }}>
      Body
    </Popover>
    <Menu
      trigger={<button type="button">More</button>}
      onKeyDown={onKey}
      slotProps={{ list: { onKeyDown: other.handle, 'data-menu': 'own' } }}
    />
    <Menu trigger={<button type="button">Less</button>} slotProps={{ list: { onKeyDown: (event) => onKey(event) } }} />
    <Menu trigger={<button type="button">All</button>} slotProps={{ list: { 'data-a': '1', onKeyDown: other.handle } }} />
    <Other slotProps={{ list: { onKeyDown: onKey } }} />
  </>
)
