import { Button } from '@soroush.tech/design-system/Button'
import { TransferList } from '@soroush.tech/design-system/TransferList'
import { useCopyToClipboard } from '@soroush.tech/hooks/useCopyToClipboard'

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
