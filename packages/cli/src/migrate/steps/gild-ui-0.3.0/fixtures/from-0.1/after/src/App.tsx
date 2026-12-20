import { Button } from '@gild-ui/react/Button'
import { TransferList } from '@gild-ui/react/TransferList'

export const App = () => (
  <>
    <TransferList items={[]} leftLabel="Everyone" rightLabel="The team" />
    <Button variant="contained">Save</Button>
  </>
)
