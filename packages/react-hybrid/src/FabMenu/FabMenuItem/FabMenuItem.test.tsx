import { screen } from '@testing-library/react'
import { createRef, type ReactNode } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { overlay } from '../../../test/overlay'
import { platform } from '../../../test/platform'
import { renderThemed } from '../../../test/render'
import { FabMenuContext, FabMenuPlaceContext, type FabMenuContextValue } from '../FabMenuContext'
import { FabMenuItem } from '.'

const px = (length: string | number) => Number.parseFloat(String(length))

/** A menu that records what its actions ask of it. */
const menuOf = (): FabMenuContextValue => ({ close: vi.fn(), size: 'sm', register: vi.fn() })

const inMenu = (menu: FabMenuContextValue, children: ReactNode, place = 0) => (
  <FabMenuContext.Provider value={menu}>
    <FabMenuPlaceContext.Provider value={place}>{children}</FabMenuPlaceContext.Provider>
  </FabMenuContext.Provider>
)

/** Gives the item's element to its refs: the web did as it rendered; a phone's test gives it a view. */
const attach = (testId: string) =>
  platform.select({
    web: () => {},
    native: () => overlay.placeHost(testId, { top: 0, left: 0, width: 0, height: 0 }),
  })()

describe('FabMenuItem', () => {
  it('is an extended fab of the menu size, named by its label, its icon before it', () => {
    renderThemed(
      inMenu(
        menuOf(),
        <FabMenuItem data-testid="item" icon={<span data-testid="icon" />}>
          Document
        </FabMenuItem>
      )
    )
    expect(platform.hostName('item')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.textOf('item')).toBe('Document')
    expect(screen.getByTestId('icon')).toBeTruthy()
    expect(platform.painted('item')).toMatchObject({
      backgroundColor: darkTheme.palette.secondary.main.toLowerCase(),
      height: px(darkTheme.avatar.sm),
    })
  })

  it('takes any fab prop but its shape, passing the rest to its button', () => {
    renderThemed(
      inMenu(
        menuOf(),
        <FabMenuItem data-testid="item" aria-describedby="hint" color="error">
          Document
        </FabMenuItem>
      )
    )
    expect(platform.hostProps('item')['aria-describedby']).toBe('hint')
    expect(platform.painted('item')).toMatchObject({
      backgroundColor: darkTheme.palette.error.main.toLowerCase(),
    })
  })

  it('runs its own onClick before the menu closes, asking for the focus back', () => {
    const menu = menuOf()
    const calls: string[] = []
    menu.close = vi.fn(() => calls.push('close'))
    renderThemed(
      inMenu(
        menu,
        <>
          <FabMenuItem data-testid="item" onClick={() => calls.push('click')}>
            Document
          </FabMenuItem>
          <FabMenuItem data-testid="plain">Folder</FabMenuItem>
        </>
      )
    )
    platform.press('item')
    expect(calls).toEqual(['click', 'close'])
    expect(menu.close).toHaveBeenCalledWith(expect.anything(), { returnFocus: true })
    platform.press('plain')
    expect(menu.close).toHaveBeenCalledTimes(2)
  })

  it('gives the menu its element at its place, none when it is off, and gives it to its own ref', () => {
    const menu = menuOf()
    const ref = createRef<HTMLButtonElement>()
    const callback = vi.fn()
    renderThemed(
      inMenu(
        menu,
        <>
          <FabMenuItem data-testid="item" ref={ref}>
            Document
          </FabMenuItem>
          <FabMenuItem data-testid="called" ref={callback}>
            Folder
          </FabMenuItem>
          <FabMenuItem data-testid="off" disabled>
            Upload
          </FabMenuItem>
        </>,
        2
      )
    )
    attach('item')
    attach('called')
    attach('off')
    expect(ref.current).toBeTruthy()
    expect(callback).toHaveBeenCalledWith(expect.anything())
    expect(menu.register).toHaveBeenCalledWith(2, ref.current)
    expect(menu.register).toHaveBeenCalledWith(2, null)
  })

  it('needs a menu around it', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderThemed(<FabMenuItem>Document</FabMenuItem>)).toThrow(
      'A FabMenuItem must be inside a FabMenu.'
    )
  })
})
