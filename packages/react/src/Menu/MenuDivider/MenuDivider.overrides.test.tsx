import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { MenuItem } from '../../MenuItem'
import { MenuList } from '../MenuList'
import { MenuDivider } from './MenuDivider'

describeRoot(
  'MenuDivider',
  (props) => (
    <MenuList aria-label="Edit">
      <MenuItem>Cut</MenuItem>
      <MenuDivider {...props} />
    </MenuList>
  ),
  () => screen.getByRole('separator')
)
