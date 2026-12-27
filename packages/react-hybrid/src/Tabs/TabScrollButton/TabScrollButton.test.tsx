import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { Tabs } from '../Tabs'
import { TabScrollButton, type TabScrollButtonProps } from '.'

const { text, palette } = darkTheme
const hex = (color: string | undefined) => String(color).toLowerCase()

const button = (props: Partial<TabScrollButtonProps> = {}) => (
  <TabScrollButton direction="end" data-testid="button" {...props} />
)

/** Whether the button is off: its `disabled` attribute on the web, its prop on a phone. */
const isOff = () => {
  const { disabled } = platform.hostProps('button')
  return disabled === '' || disabled === true
}

describe('TabScrollButton', () => {
  it('is a button out of the tab order, hidden from assistive technology', () => {
    renderThemed(button())
    expect(platform.hostName('button')).toBe(
      platform.select({ web: 'button', native: 'Pressable' })
    )
    expect(platform.hostProps('button')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-hidden': 'true', tabindex: '-1', 'data-scroll-direction': 'end' },
        native: { 'aria-hidden': true },
      })
    )
    expect(platform.painted('button')).toMatchObject({
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    })
    expect(isOff()).toBe(false)
  })

  it('gives its room to the tabs on a phone unless asked to show', () => {
    renderThemed(button())
    expect(platform.painted('button').display).toBe(
      platform.select({ web: 'flex', native: 'none' })
    )
  })

  // On a phone, a fingertip along its row, and across it round its chevron; a column's the other way.
  it('is pressed over a fingertip on a phone', () => {
    const { unmount } = renderThemed(button())
    expect(platform.painted('button').minWidth).toBe(platform.select({ web: 24, native: 44 }))
    expect(platform.pressArea('button', platform.select({ web: 24, native: 44 }), 16)).toEqual(
      platform.select({ web: { width: 24, height: 16 }, native: { width: 44, height: 44 } })
    )
    unmount()
    renderThemed(button({ orientation: 'vertical' }))
    expect(platform.painted('button').minHeight).toBe(platform.select({ web: 40, native: 44 }))
    expect(platform.pressArea('button', 16, platform.select({ web: 40, native: 44 }))).toEqual(
      platform.select({ web: { width: 16, height: 40 }, native: { width: 44, height: 44 } })
    )
  })

  it('presses', () => {
    const onClick = vi.fn()
    renderThemed(button({ onClick }))
    platform.press('button')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is off, or hidden keeping its room (on a phone taking no press either)', () => {
    const { unmount } = renderThemed(button({ disabled: true }))
    expect(isOff()).toBe(true)
    unmount()
    renderThemed(button({ isHidden: true }))
    expect(isOff()).toBe(platform.select({ web: false, native: true }))
    expect(platform.painted('button')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { visibility: 'hidden' },
        native: { opacity: 0 },
      })
    )
  })

  it("takes the row's look inside a Tabs, its orientation and its text colour", () => {
    renderThemed(
      <Tabs
        aria-label="Items"
        orientation="vertical"
        textColor="secondary"
        shouldShowScrollButtonsOnMobile
      >
        {button({ 'data-testid': 'button' } as never)}
      </Tabs>
    )
    expect(platform.painted('button')).toMatchObject({
      minHeight: platform.select({ web: 40, native: 44 }),
      display: 'flex',
      ...platform.select<Record<string, unknown>>({
        web: { color: hex(text.secondary) },
        native: {},
      }),
    })
  })

  it("draws its stretch of an enclosed row's divider in its `color`, else the theme's, else the row's", () => {
    const enclosed = (props: Partial<TabScrollButtonProps>, orientation = 'horizontal') => (
      <Tabs
        aria-label="Items"
        variant="enclosed"
        orientation={orientation as 'horizontal'}
        shouldShowScrollButtonsOnMobile
      >
        {button(props)}
      </Tabs>
    )
    const { unmount } = renderThemed(enclosed({ color: 'secondary' }))
    // Over the row's line, which it reaches by as much.
    expect(platform.painted('button')).toMatchObject({
      [platform.select({ web: 'borderBottomStyle', native: 'borderStyle' })]: 'solid',
      borderBottomWidth: 1,
      borderBottomColor: hex(palette.secondary.main),
      marginBottom: -1,
    })
    unmount()
    const themes = defineThemes(
      { dark: darkTheme },
      { TabScrollButton: { defaultProps: { color: 'success' } as const } }
    )
    const second = renderThemed(enclosed({}, 'vertical'), themes.dark)
    expect(platform.painted('button')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {
          borderInlineEndWidth: 1,
          borderInlineEndColor: hex(palette.success.main),
          marginInlineEnd: -1,
        },
        native: { borderEndWidth: 1, borderEndColor: hex(palette.success.main), marginEnd: -1 },
      })
    )
    second.unmount()
    renderThemed(enclosed({}))
    expect(platform.painted('button').borderBottomColor).toBe(hex(palette.primary.main))
  })

  it('draws no stretch of a divider outside an enclosed row', () => {
    renderThemed(
      <Tabs aria-label="Items" shouldShowScrollButtonsOnMobile>
        {button({ color: 'secondary' })}
      </Tabs>
    )
    expect(platform.painted('button').marginBottom ?? 0).toBe(0)
  })

  it('shows what it is given in place of its chevron', () => {
    renderThemed(button({ children: 'More', orientation: 'vertical', textColor: 'disabled' }))
    expect(platform.textOf('button')).toBe('More')
  })

  it('takes its text colour from the theme', () => {
    const themes = defineThemes(
      { dark: darkTheme },
      { TabScrollButton: { defaultProps: { textColor: 'secondary' } as const } }
    )
    renderThemed(button({ direction: 'start' }), themes.dark)
    platform.select({
      web: () => expect(platform.painted('button').color).toBe(hex(text.secondary)),
      native: () => {},
    })()
  })
})
