import { screen } from '@testing-library/react'
import { describeRoot } from '../utils/test/describeRoot'
import { Pressable } from './Pressable'

describeRoot(
  'Pressable',
  (props) => <Pressable {...props}>Press</Pressable>,
  () => screen.getByRole('button')
)
