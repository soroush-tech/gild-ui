import { fireEvent, render, screen } from '@testing-library/react'
import { useRef, type ComponentType } from 'react'
import { platform } from '../../test/platform'
import { styled } from '../style/styled'
import {
  BasePressable,
  BaseView,
  focusFirstIn,
  useKeyActions,
  useRovingFocus,
  type RovingKeys,
} from '.'

type Props = Record<string, unknown>
const Box = styled(BaseView)() as unknown as ComponentType<Props>
const Item = styled(BasePressable)() as unknown as ComponentType<Props>

function Group({ keys }: { keys?: RovingKeys }) {
  const roving = useRovingFocus('button[data-item]:not(:disabled)', keys)
  return (
    <Box data-testid="group" {...roving}>
      <Item data-testid="a" data-item="">
        A
      </Item>
      <Item data-testid="b" data-item="" disabled>
        B
      </Item>
      <Item data-testid="c" data-item="">
        C
      </Item>
      <Item data-testid="other">Other</Item>
    </Box>
  )
}

/** The test id of the element the keyboard's focus is on: none on a phone, whose focus is the screen reader's. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined
const onWeb = (testId: string) => platform.select({ web: testId, native: undefined })

describe('useRovingFocus', () => {
  it('moves the focus among the items by the arrows, Home and End, round the ends, on the web only', () => {
    render(<Group />)
    platform.focus('a')
    platform.key('a', 'ArrowDown')
    // The item that is off is skipped.
    expect(focused()).toBe(onWeb('c'))
    platform.key('c', 'ArrowDown')
    expect(focused()).toBe(onWeb('a'))
    platform.key('a', 'ArrowUp')
    expect(focused()).toBe(onWeb('c'))
    platform.key('c', 'Home')
    expect(focused()).toBe(onWeb('a'))
    platform.key('a', 'End')
    expect(focused()).toBe(onWeb('c'))
  })

  it('leaves a key on anything but an item, and a key it does not know, to the element', () => {
    render(<Group />)
    platform.focus('other')
    platform.key('other', 'ArrowDown')
    expect(focused()).toBe(onWeb('other'))
    platform.focus('a')
    platform.key('a', 'ArrowRight')
    expect(focused()).toBe(onWeb('a'))
  })

  it('takes keys of its own', () => {
    render(<Group keys={{ next: ['ArrowRight'], previous: ['ArrowLeft'] }} />)
    platform.focus('a')
    platform.key('a', 'ArrowRight')
    expect(focused()).toBe(onWeb('c'))
    platform.key('c', 'ArrowLeft')
    expect(focused()).toBe(onWeb('a'))
    platform.key('a', 'ArrowDown')
    expect(focused()).toBe(onWeb('a'))
  })

  it('swaps the arrows of a mirrored row right to left', () => {
    const row = { next: ['ArrowRight'], previous: ['ArrowLeft'], isMirrored: true }
    const { unmount } = render(
      <Box dir="rtl">
        <Group keys={row} />
      </Box>
    )
    platform.focus('a')
    platform.key('a', 'ArrowLeft')
    expect(focused()).toBe(onWeb('c'))
    platform.key('c', 'ArrowRight')
    expect(focused()).toBe(onWeb('a'))
    unmount()
    // Left to right, they are as given.
    render(<Group keys={row} />)
    platform.focus('a')
    platform.key('a', 'ArrowRight')
    expect(focused()).toBe(onWeb('c'))
  })

  it('gives the view of a phone no key handler', () => {
    render(<Group />)
    expect(platform.hostProps('group').onKeyDown).toBeUndefined()
  })
})

describe('focusFirstIn', () => {
  function Trail({ isMoving }: { isMoving: boolean }) {
    const ref = useRef<unknown>(null)
    return (
      <Box ref={ref}>
        <Box data-testid="text">Home</Box>
        <Item
          data-testid="first"
          onClick={() => {
            if (isMoving) focusFirstIn(ref.current)
          }}
        >
          First
        </Item>
        <Item data-testid="second">Second</Item>
      </Box>
    )
  }

  it('moves the focus to the first element a keyboard reaches, on the web only', () => {
    render(<Trail isMoving />)
    platform.focus('second')
    platform.press('first')
    expect(focused()).toBe(onWeb('first'))
  })

  it('moves nothing with no element', () => {
    focusFirstIn(null)
    expect(focused()).toBeUndefined()
  })
})

describe('useKeyActions', () => {
  function Keys({ onDelete }: { onDelete: () => void }) {
    const keys = useKeyActions({ Backspace: onDelete, Delete: onDelete })
    return (
      <Item data-testid="keys" {...keys}>
        Keys
      </Item>
    )
  }

  it('acts on the keys it is given, on the web only, and leaves the others', () => {
    const onDelete = vi.fn()
    render(<Keys onDelete={onDelete} />)
    platform.key('keys', 'Backspace')
    platform.key('keys', 'Delete')
    platform.key('keys', 'Enter')
    expect(onDelete).toHaveBeenCalledTimes(platform.select({ web: 2, native: 0 }))
    expect(platform.hostProps('keys').onKeyDown).toBeUndefined()
  })

  it('holds back the keys it acts on from the browser, but one whose action returns false', () => {
    function Choosy() {
      const keys = useKeyActions({ Home: () => {}, End: () => false })
      return (
        <Item data-testid="keys" {...keys}>
          Keys
        </Item>
      )
    }
    render(<Choosy />)
    const kept = (key: string) => fireEvent.keyDown(screen.getByTestId('keys'), { key })
    expect([kept('Home'), kept('End'), kept('Enter')]).toEqual([
      platform.select({ web: false, native: true }),
      true,
      true,
    ])
  })
})
