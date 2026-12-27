import { render, screen } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { View } from '../View'
import type { FocusTrapProps } from '@gild-ui/react-core/FocusTrap/FocusTrap.types'
import { FocusTrap } from '.'

const view = { view: 'trap' }
/** The trap's view as a phone gives it to its ref when it comes; the web's element is in the page already. */
const attach = () =>
  platform.select({
    web: () => {},
    native: () => (platform.hostProps('trap').ref as (node: unknown) => void)(view),
  })()

/** The test id of the element that has the keyboard's focus. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined

const ui = (props: Partial<FocusTrapProps> = {}) => (
  <FocusTrap data-testid="trap" {...props}>
    <View as="button" data-testid="first">
      One
    </View>
    <View as="button" data-testid="last">
      Two
    </View>
  </FocusTrap>
)

afterEach(() => {
  platform.screenReaderFocus()
})

describe('FocusTrap', () => {
  it('moves focus in: the keyboard on the web, the screen reader on a phone', () => {
    renderThemed(ui())
    attach()
    expect(focused()).toBe(platform.select({ web: 'first', native: undefined }))
    expect(platform.screenReaderFocus()).toEqual(platform.select({ web: [], native: [view] }))
  })

  it('can hold focus itself on the web, and says it is modal on a phone', () => {
    renderThemed(ui())
    const props = platform.hostProps('trap')
    expect(props.tabindex).toBe(platform.select({ web: '-1', native: undefined }))
    expect(props['aria-modal']).toBe(platform.select({ web: undefined, native: true }))
  })

  it('is not modal on a phone without shouldTrapFocus', () => {
    renderThemed(ui({ shouldTrapFocus: false }))
    expect(platform.hostProps('trap')['aria-modal']).toBe(
      platform.select({ web: undefined, native: false })
    )
  })

  it('leaves focus where it is without shouldAutoFocus', () => {
    renderThemed(ui({ shouldAutoFocus: false }))
    attach()
    expect(focused()).toBeUndefined()
    expect(platform.screenReaderFocus()).toEqual([])
  })

  it('does nothing while isEnabled is false', () => {
    renderThemed(ui({ isEnabled: false }))
    attach()
    expect(focused()).toBeUndefined()
    expect(platform.screenReaderFocus()).toEqual([])
    expect(platform.hostProps('trap')['aria-modal']).toBe(
      platform.select({ web: undefined, native: false })
    )
  })

  it('gives focus back when it goes, on the web', () => {
    const before = (
      <View as="button" data-testid="before">
        Before
      </View>
    )
    const page = (isTrapped: boolean) => (
      <ThemeProvider theme={darkTheme}>
        {before}
        {isTrapped && ui()}
      </ThemeProvider>
    )
    const { rerender } = render(page(false))
    screen.getByTestId('before').focus()
    // A phone's stand-in elements take no focus.
    const had = focused()
    rerender(page(true))
    expect(focused()).toBe(platform.select({ web: 'first', native: had }))
    rerender(page(false))
    expect(focused()).toBe(had)
  })

  it('takes `style`, the aria attributes and the looks of theme.components.FocusTrap', () => {
    const { dim } = StyleSheet.create({ dim: { opacity: 0.5 } })
    const themes = defineThemes(
      { dark: darkTheme },
      { FocusTrap: { styleOverrides: { root: { padding: 4 } } } }
    )
    renderThemed(
      <FocusTrap data-testid="trap" style={dim} aria-label="Dialog">
        content
      </FocusTrap>,
      themes.dark
    )
    expect(platform.painted('trap')).toMatchObject({ padding: 4, opacity: 0.5 })
    expect(platform.hostProps('trap')['aria-label']).toBe('Dialog')
  })
})
