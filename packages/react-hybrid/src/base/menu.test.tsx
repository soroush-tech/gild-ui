import { fireEvent, render, screen } from '@testing-library/react'
import type { ComponentType } from 'react'
import { overlay } from '../../test/overlay'
import { platform } from '../../test/platform'
import { probe } from '../../test/probe'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { MenuLayer } from './MenuLayer'
import {
  BasePressable,
  BaseView,
  useContextPress,
  focusedNode,
  focusNode,
  useMenuFocusLeave,
  useMenuSurfaceKeys,
  useMenuTriggerKeys,
  useMenuListKeys,
  useMenuRow,
} from '.'

type Props = Record<string, unknown>
const Box = styled(BaseView)() as unknown as ComponentType<Props>
const Item = styled(BasePressable)() as unknown as ComponentType<Props>

describe('the seam of a menu', () => {
  it('gives the surface, the box and the trigger their keys and focus on the web, and nothing on a phone', () => {
    const onClose = vi.fn()
    const { Probe, last } = probe(() => ({
      surface: useMenuSurfaceKeys({ onClose }),
      box: useMenuFocusLeave(true, onClose),
      trigger: useMenuTriggerKeys({ isOpen: false, onOpen: () => {} }),
    }))
    render(<Probe />)
    const { surface, box, trigger } = last()!
    expect(Object.keys(surface)).toEqual(platform.select({ web: ['onKeyDown'], native: [] }))
    expect(Object.keys(box)).toEqual(platform.select({ web: ['onBlur'], native: [] }))
    expect(Object.keys(trigger)).toEqual(platform.select({ web: ['onKeyDown'], native: [] }))
  })

  it("opens a context menu at the pointer's point: a right click, a long press", () => {
    const onPress = vi.fn()
    function Target() {
      return (
        <Box data-testid="target" {...useContextPress({ isEnabled: true, own: {}, onPress })} />
      )
    }
    render(<Target />)
    overlay.contextPress('target', { top: 20, left: 30 })
    expect(onPress).toHaveBeenCalledWith({ top: 20, left: 30 })
  })

  it('moves the focus to a node and tells where it is, on the web', () => {
    render(<Item data-testid="item">Item</Item>)
    focusNode(screen.getByTestId('item'))
    focusNode(null)
    expect(focusedNode()).toBe(platform.select({ web: screen.getByTestId('item'), native: null }))
  })

  it('gives a list and a row their keys and focus on the web, and nothing on a phone', () => {
    const seen: unknown[] = []
    function Probe() {
      const list = useMenuListKeys({ shouldWrap: true, shouldAutoFocus: false })
      const row = useMenuRow({
        rowRef: { current: null },
        isMenu: true,
        disabled: false,
        autoFocus: false,
        className: 'own',
        submenu: { isEnabled: false, isOpen: false, listId: 'list', onOpen() {}, onClose() {} },
      })
      seen.push(list, row)
      return null
    }
    render(<Probe />)
    const [list, row] = seen as [Props, { className?: string; rowProps: Props }]
    expect(Object.keys(list)).toEqual(
      platform.select({ web: ['ref', 'tabIndex', 'onKeyDown'], native: [] })
    )
    expect(row.className).toBe('own')
    expect(Object.keys(row.rowProps).length > 0).toBe(platform.select({ web: true, native: false }))
  })

  it("leaves the focus on an option's field as the pointer moves over the option", () => {
    function Option() {
      const { rowProps } = useMenuRow({
        rowRef: { current: null },
        isMenu: false,
        disabled: false,
        autoFocus: false,
        submenu: { isEnabled: false, isOpen: false, listId: 'list', onOpen() {}, onClose() {} },
      })
      return <Item data-testid="option" {...rowProps} />
    }
    render(
      <>
        <Item data-testid="field" />
        <Option />
      </>
    )
    platform.focus('field')
    platform.select({
      web: () => fireEvent.pointerMove(screen.getByTestId('option')),
      native: () => {},
    })()
    expect(focusedNode()).toBe(platform.select({ web: screen.getByTestId('field'), native: null }))
  })

  it('draws the list in place on the web, and over the screens on a phone, where a press beside it or the back button closes it', () => {
    const onClose = vi.fn()
    renderThemed(
      <Box data-testid="box">
        <MenuLayer layer="modal" onClose={onClose}>
          <Box data-testid="list" />
        </MenuLayer>
      </Box>
    )
    expect(screen.getByTestId('box').contains(screen.getByTestId('list'))).toBe(true)
    platform.select({ web: () => {}, native: () => overlay.pressBackdrop() })()
    overlay.escape()
    expect(onClose.mock.calls.map(([, reason]) => reason)).toEqual(
      platform.select({ web: [], native: ['blur', 'escapeKey'] })
    )
  })
})
