import { screen } from '@testing-library/react'
import { describeRoot } from '../../utils/test/describeRoot'
import { MenuItem } from '../../MenuItem'
import { MenuList } from './MenuList'

describeRoot(
  'MenuList',
  (props) => (
    <MenuList aria-label="Edit" {...props}>
      <MenuItem>Cut</MenuItem>
    </MenuList>
  ),
  () => screen.getByRole('menu')
)
