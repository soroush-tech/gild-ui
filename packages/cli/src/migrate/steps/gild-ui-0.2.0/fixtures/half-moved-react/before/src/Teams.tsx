import { Button } from '@soroush.tech/design-system/Button'
import { TransferList } from '@soroush.tech/design-system/TransferList'

const people = [
  { value: 'ada', label: 'Ada' },
  { value: 'linus', label: 'Linus' },
]

export const Teams = () => (
  <>
    <TransferList items={people} leftLabel="Everyone" rightLabel="The team" />
    <Button variant="contained">Save</Button>
  </>
)
