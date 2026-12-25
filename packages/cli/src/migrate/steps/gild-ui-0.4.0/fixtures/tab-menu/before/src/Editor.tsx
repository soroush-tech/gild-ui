import { Button } from '@gild-ui/react/Button'
import { Menu } from '@gild-ui/react/Menu'
import { MenuItem } from '@gild-ui/react/MenuItem'
import { Tab, Tabs } from '@gild-ui/react/Tabs'

// A row's own control beside a menu row stays: it is MenuItem's, not Tab's.
export function Editor({ onClose }: { onClose: () => void }) {
  return (
    <Tabs aria-label="Files" defaultValue="index">
      <Tab
        value="index"
        label="index.ts"
        secondaryAction={
          <Menu trigger={<Button aria-label="index.ts actions">...</Button>}>
            <MenuItem value="rename">Rename</MenuItem>
            <MenuItem value="close" secondaryAction={<span>x</span>} onClick={onClose}>
              Close
            </MenuItem>
          </Menu>
        }
      />
      <Tab value="readme" label="README.md" closeLabel="Close README.md" />
    </Tabs>
  )
}
