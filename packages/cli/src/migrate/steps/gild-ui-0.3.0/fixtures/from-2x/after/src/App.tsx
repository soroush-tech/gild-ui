import { Button } from '@gild-ui/react/Button'
import { TransferList } from '@gild-ui/react/TransferList'
import { useCopyToClipboard } from '@gild-ui/hooks/useCopyToClipboard'

const people = [
  { value: 'ada', label: 'Ada' },
  { value: 'linus', label: 'Linus' },
]

export const App = () => {
  const [, copy] = useCopyToClipboard()
  return (
    <>
      <TransferList items={people} leftLabel="Everyone" rightLabel="The team" />
      <Button variant="contained" onClick={() => copy('saved')}>
        Save
      </Button>
    </>
  )
}
