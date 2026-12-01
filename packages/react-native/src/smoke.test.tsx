import { act, render } from '@testing-library/react'
import { baseTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from './ThemeProvider'
import { Button } from './Button'
import { TextInput } from './TextInput'
import { Modal } from './Modal'
import { finger, hostProps } from '../vitest.react-native'

const show = (id: string) =>
  console.log(
    id,
    JSON.stringify(
      hostProps(id),
      (k, v) => (k === 'children' && typeof v === 'object' ? '[children]' : v),
      1
    )
  )

it('renders', () => {
  const onClick = vi.fn()
  const onChange = vi.fn()
  const onClose = vi.fn()
  const { container } = render(
    <ThemeProvider theme={baseTheme}>
      <Button data-testid="b" onClick={onClick} startIcon={<span>i</span>}>
        Go
      </Button>
      <TextInput
        data-testid="t"
        placeholder="p"
        onChange={onChange}
        variant="outlined"
        type="password"
      />
      <Modal isOpen onClose={onClose} slotProps={{ root: { 'aria-label': 'm' } }}>
        <span>content</span>
      </Modal>
    </ThemeProvider>
  )
  console.log(container.innerHTML)
  show('b')
  act(() => finger.down('b'))
  show('b')
  show('t')
})
