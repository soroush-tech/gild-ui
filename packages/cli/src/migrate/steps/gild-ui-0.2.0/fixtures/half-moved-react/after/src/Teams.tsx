import { Button } from '@gild-ui/react/Button'
import { TransferList } from '@gild-ui/react/TransferList'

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
