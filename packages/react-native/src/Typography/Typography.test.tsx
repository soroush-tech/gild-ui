import { render } from '@testing-library/react'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { hostProps, painted } from '../../vitest.react-native'
import { Typography } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

describe('Typography', () => {
  it('is the platform text, with the size of its variant as a real value', () => {
    renderThemed(<Typography data-testid="text">Hello</Typography>)
    expect(document.querySelector('[data-host="Text"]')?.textContent).toBe('Hello')
    expect(painted('text')).toMatchObject({
      fontSize: lengthInPoints(darkTheme.fontSizes[darkTheme.typography.body1.fontSize ?? 0]),
    })
  })

  it('reads the color of the theme, and the alignment', () => {
    renderThemed(
      <Typography data-testid="text" color="secondary" align="center" opacity={0.5}>
        Hello
      </Typography>
    )
    expect(painted('text')).toMatchObject({
      color: darkTheme.text.secondary,
      textAlign: 'center',
      opacity: 0.5,
    })
  })

  it('reads the letter spacing of a variant in em against its own size', () => {
    renderThemed(
      <Typography data-testid="text" variant="button">
        Go
      </Typography>
    )
    // `wide` is 0.05em of the button's 14 points.
    expect(painted('text').letterSpacing).toBeCloseTo(0.7)
  })

  it('leaves half its own size below it with `gutterBottom`', () => {
    renderThemed(
      <Typography data-testid="title" variant="h1" gutterBottom>
        Title
      </Typography>
    )
    // `0.5em` of the variant's 48 points.
    expect(painted('title').marginBottom).toBe(24)
  })

  it('says a heading to the screen reader when it is one', () => {
    renderThemed(
      <Typography data-testid="title" variant="h1">
        Title
      </Typography>
    )
    expect(hostProps('title')).toMatchObject({ role: 'heading' })
  })

  it('takes the element of `as`, and its own `role` over the heading one', () => {
    renderThemed(
      <>
        <Typography data-testid="a" as="h2" role="presentation">
          A
        </Typography>
        <Typography data-testid="b" as="span">
          B
        </Typography>
      </>
    )
    expect(hostProps('a')).toMatchObject({ role: 'presentation' })
    expect(hostProps('b').role).toBeUndefined()
  })

  it('passes `aria-*` on and accepts `className`', () => {
    renderThemed(
      <Typography data-testid="text" aria-label="Greeting" className="x">
        Hello
      </Typography>
    )
    expect(hostProps('text')).toMatchObject({ 'aria-label': 'Greeting' })
    expect(hostProps('text')).not.toHaveProperty('className')
  })

  it('takes `style` and `aria-*`', () => {
    const { own } = StyleSheet.create({ own: { opacity: 0.1 } })
    renderThemed(
      <Typography data-testid="text" aria-label="own" style={own}>
        Hello
      </Typography>
    )
    expect(hostProps('text')).toMatchObject({ 'aria-label': 'own' })
    expect(painted('text').opacity).toBe(0.1)
  })

  describe('the color of the text', () => {
    it('is the text color of the theme without a color of its own', () => {
      const dark = createTheme(darkTheme, { text: { initial: '#EEEEEE' } })
      render(
        <ThemeProvider theme={dark}>
          <Typography data-testid="plain">A</Typography>
          <Typography data-testid="own" color="error">
            B
          </Typography>
        </ThemeProvider>
      )
      expect(painted('plain').color).toBe('#EEEEEE')
      expect(painted('own').color).toBe(darkTheme.text.error)
    })

    it('is the one of the text around it, for a text inside a text', () => {
      renderThemed(
        <Typography data-testid="outer" color="secondary">
          A <Typography data-testid="inner">B</Typography>
        </Typography>
      )
      expect(painted('outer').color).toBe(darkTheme.text.secondary)
      expect(painted('inner').color).toBe(darkTheme.text.secondary)
    })
  })
})
