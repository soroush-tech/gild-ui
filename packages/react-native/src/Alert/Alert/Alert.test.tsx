import { render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '../..'
import { ThemeProvider } from '#src/ThemeProvider'
import { drawn, forgetDrawings } from '#src/testing/svg'
import { call, hostProps, hostsOf, painted, pressArea } from '#root/vitest.react-native'
import { Alert, AlertTitle } from '..'

vi.mock('#src/platform/svg', () => import('#src/testing/svg'))

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const parts = {
  icon: { 'data-testid': 'icon' },
  message: { 'data-testid': 'message' },
  action: { 'data-testid': 'action' },
  closeButton: { 'data-testid': 'close' },
}

const texts = () => hostsOf('Text')

describe('Alert', () => {
  // A phone draws a text block for each Text: the strings of `A {variant} alert.` drawn as a text each
  // stacked in lines. Each run of text between elements is one text, which wraps only where its row
  // has no room, as the web's line does.
  it('draws each run of its text in one text, around its elements', () => {
    const variant = 'standard'
    const severity = 'success'
    renderThemed(
      <Alert>
        A {variant} {severity} alert.
        <AlertTitle>Title</AlertTitle>
        {2} more
      </Alert>
    )
    const children = texts().map((props) => props.children)
    expect(children).toContainEqual(['A ', 'standard', ' ', 'success', ' alert.'])
    expect(children).toContainEqual([2, ' more'])
    expect(children).toContain('Title')
    expect(children).not.toContain('standard')
  })

  afterEach(forgetDrawings)

  it('is a row of its icon and its message, tinted with the info severity, announced at once', () => {
    renderThemed(
      <Alert data-testid="alert" slotProps={parts}>
        Saved.
      </Alert>
    )
    expect(hostProps('alert')).toMatchObject({ role: 'alert', 'aria-live': 'assertive' })
    const root = painted('alert')
    expect(root).toMatchObject({
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: points(darkTheme.space[2]),
      paddingVertical: points(darkTheme.space[1]),
      paddingHorizontal: points(darkTheme.space[2]),
      borderRadius: points(darkTheme.radii.sq),
    })
    expect(root.backgroundColor).not.toBe(darkTheme.palette.info.main)
    expect(hostProps('icon')['aria-hidden']).toBe(true)
    const [svg] = drawn('Svg')
    expect(svg).toMatchObject({
      width: 17.5,
      height: 17.5,
      color: darkTheme.palette.info.main,
      fill: darkTheme.palette.info.main,
    })
    expect(painted('message')).toMatchObject({ flex: 1, minWidth: 0 })
    const text = texts().find((props) => props.children === 'Saved.')
    expect(painted(text!)).toMatchObject({
      color: darkTheme.text.initial,
      fontSize: 14,
      lineHeight: 21,
    })
    expect(document.querySelector('[data-host="Pressable"]')).toBeNull()
  })

  it('fills a contained alert, in the contrast text, and outlines an outlined one', () => {
    renderThemed(
      <>
        <Alert data-testid="contained" severity="error" variant="contained" borderRadius="md">
          Failed.
        </Alert>
        <Alert data-testid="outlined" severity="warning" variant="outlined" />
      </>
    )
    expect(painted('contained')).toMatchObject({
      backgroundColor: darkTheme.palette.error.main,
      borderRadius: points(darkTheme.radii.md),
    })
    expect(drawn('Svg')[0].color).toBe(darkTheme.palette.error.contrastText)
    const text = texts().find((props) => props.children === 'Failed.')
    expect(painted(text!).color).toBe(darkTheme.palette.error.contrastText)
    expect(painted('outlined')).toMatchObject({
      backgroundColor: 'transparent',
      borderWidth: points(darkTheme.borderWidths.thin),
      borderStyle: 'solid',
      borderColor: darkTheme.palette.warning.main,
    })
  })

  it('takes an icon of its own, or none', () => {
    renderThemed(
      <>
        <Alert slotProps={{ icon: { 'data-testid': 'own' } }} icon={<AlertTitle>i</AlertTitle>} />
        <Alert data-testid="none" icon={false} />
      </>
    )
    expect(hostProps('own')).toBeDefined()
    expect(drawn('Svg')).toHaveLength(0)
  })

  it('shows its action, and a close control named by closeLabel that calls onClose', () => {
    const onClose = vi.fn()
    renderThemed(
      <Alert
        data-testid="alert"
        role="status"
        onClose={onClose}
        closeLabel="Close"
        action="Undo"
        slotProps={parts}
      >
        {42}
      </Alert>
    )
    expect(hostProps('alert')).toMatchObject({ role: 'status', 'aria-live': 'polite' })
    expect(painted('action')).toMatchObject({
      flexDirection: 'row',
      marginStart: 'auto',
      paddingStart: points(darkTheme.space[2]),
    })
    expect(texts().some((props) => props.children === 'Undo')).toBe(true)
    expect(texts().some((props) => props.children === 42)).toBe(true)
    expect(hostProps('close')).toMatchObject({ role: 'button', 'aria-label': 'Close' })
    expect(painted('close')).toMatchObject({ padding: points(darkTheme.space[1]), opacity: 0.8 })
    const closeIcon = drawn('Svg').at(-1)
    expect(closeIcon).toMatchObject({ width: 14, color: darkTheme.text.initial })
    call('close', 'onPress', { type: 'press' })
    expect(onClose).toHaveBeenCalledWith({ type: 'press' })
    // Its glyph in its padding, pressed over a fingertip round them.
    const side = 14 + 2 * points(darkTheme.space[1])
    expect(pressArea('close', side, side)).toEqual({ width: 44, height: 44 })
  })

  it('shows its action alone, without a close control', () => {
    renderThemed(<Alert action={<AlertTitle>Retry</AlertTitle>} slotProps={parts} />)
    expect(hostProps('action')).toBeDefined()
    expect(document.querySelector('[data-host="Pressable"]')).toBeNull()
  })

  it('takes its defaults from the theme', () => {
    const themes = defineThemes(
      { light: darkTheme },
      {
        Alert: {
          defaultProps: {
            severity: 'success',
            variant: 'contained',
            closeLabel: 'Dismiss',
            role: 'status',
          },
        },
      }
    )
    renderThemed(<Alert data-testid="alert" onClose={() => {}} slotProps={parts} />, themes.light)
    expect(hostProps('alert').role).toBe('status')
    expect(painted('alert').backgroundColor).toBe(darkTheme.palette.success.main)
    expect(hostProps('close')['aria-label']).toBe('Dismiss')
  })

  it('takes its style, space props and the slots of slotProps and the theme', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, slot: { opacity: 0.25 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Alert: { styleOverrides: { message: { opacity: 0.75 } } } }
    )
    renderThemed(
      <Alert
        data-testid="alert"
        style={sheet.own}
        className="ignored"
        m={2}
        slotProps={{ ...parts, icon: { 'data-testid': 'icon', style: sheet.slot } }}
      />,
      themes.light
    )
    expect(painted('alert')).toMatchObject({ opacity: 0.5, margin: points(darkTheme.space[2]) })
    expect(hostProps('alert')).not.toHaveProperty('className')
    expect(painted('icon').opacity).toBe(0.25)
    expect(painted('message').opacity).toBe(0.75)
  })
})
