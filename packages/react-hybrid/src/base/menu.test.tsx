import { fireEvent, render, screen } from '@testing-library/react'
import type { ComponentType } from 'react'
import { overlay } from '#root/test/overlay'
import { platform } from '#root/test/platform'
import { probe } from '#root/test/probe'
import { renderThemed } from '#root/test/render'
import { styled } from '../style/styled'
import { MenuLayer } from './MenuLayer'
import {
  BasePressable,
  BaseView,
  useContextPress,
  pressPoint,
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

  it('opens a menu from a press of its button: at its bottom start corner on the web, the finger on a phone', () => {
    const onPoint = vi.fn()
    render(<Item data-testid="button" onClick={(event: never) => onPoint(pressPoint(event))} />)
    overlay.placeHost('button', { top: 10, left: 20, width: 24, height: 30 })
    platform.press('button')
    expect(onPoint).toHaveBeenCalledWith(
      platform.select({ web: { top: 40, left: 20 }, native: { top: 0, left: 0 } })
    )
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
