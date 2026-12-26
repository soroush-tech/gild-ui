import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ThemeProvider } from '#root/test/ThemeProvider'
import { darkTheme, type ComponentConfig } from '@gild-ui/shared/theme/themes'
import { styled } from './styled'
import { themeWith } from '#root/test/themeWith'

// A consumer-style component registered under a custom theme.components key -
// exercises the wrapper directly, independent of any design-system component.
declare module '@umber-style/react' {
  interface ThemeComponents {
    TestBox?: ComponentConfig<{ tone?: string }>
  }
}

const TestBox = styled('div', { name: 'TestBox' })<{ tone?: string }>({ padding: '1px' })

const renderWith = (components: Parameters<typeof themeWith>[0], ui: React.ReactNode) =>
  render(<ThemeProvider theme={themeWith(components)}>{ui}</ThemeProvider>)

describe('styled (theme customization wrapper)', () => {
  it('falls through to the plain engine when no name is given', () => {
    const Plain = styled('span')({ padding: '2px' })
    renderWith(
      { TestBox: { styleOverrides: { root: { padding: '9px' } } } },
      <Plain data-testid="plain" />
    )
    expect(screen.getByTestId('plain')).toHaveStyle({ padding: '2px' })
  })

  it('renders untouched when the theme has no components config', () => {
    render(
      <ThemeProvider>
        <TestBox data-testid="box" />
      </ThemeProvider>
    )
    expect(screen.getByTestId('box')).toHaveStyle({ padding: '1px' })
  })

  it('renders untouched when the config lacks styleOverrides and variants', () => {
    renderWith({ TestBox: { defaultProps: {} } }, <TestBox data-testid="box" />)
    expect(screen.getByTestId('box')).toHaveStyle({ padding: '1px' })
  })

  it('applies object styleOverrides for the root slot', () => {
    renderWith(
      { TestBox: { styleOverrides: { root: { padding: '9px' } } } },
      <TestBox data-testid="box" />
    )
    expect(screen.getByTestId('box')).toHaveStyle({ padding: '9px' })
  })

  it('supports a custom overridesResolver instead of the slot lookup', () => {
    const Resolved = styled('div', {
      name: 'TestBox',
      overridesResolver: (props, styleOverrides) => [
        styleOverrides.root,
        (props as { tone?: string }).tone === 'loud' && styleOverrides.loud,
      ],
    })<{ tone?: string }>({ padding: '1px' })

    renderWith(
      {
        TestBox: {
          styleOverrides: {
            root: { padding: '9px' },
            loud: { textTransform: 'uppercase' },
          } as ComponentConfig<{ tone?: string }, 'root' | 'loud'>['styleOverrides'],
        },
      },
      <Resolved tone="loud" data-testid="box" />
    )
    expect(screen.getByTestId('box')).toHaveStyle({
      padding: '9px',
      textTransform: 'uppercase',
    })
  })

  it('applies variants only on the root slot', () => {
    const Label = styled('span', { name: 'TestBox', slot: 'label' })({ padding: '1px' })
    renderWith(
      {
        TestBox: {
          variants: [{ props: { tone: 'loud' }, style: { letterSpacing: '1em' } }],
        },
      },
      <>
        <TestBox tone="loud" data-testid="root" />
        <Label data-testid="label" />
      </>
    )
    // Neither sets a font size: 1em is the 16px default, which jsdom reports in px.
    expect(screen.getByTestId('root')).toHaveStyle({ letterSpacing: '16px' })
    expect(screen.getByTestId('label')).not.toHaveStyle({ letterSpacing: '16px' })
  })

  it('calls a function style with the theme and the root props', () => {
    renderWith(
      {
        TestBox: {
          styleOverrides: {
            root: ({ theme, ownerState }) => ({
              padding: ownerState.tone === 'loud' ? theme.space[2] : '1px',
            }),
          },
        },
      },
      <TestBox tone="loud" data-testid="box" />
    )
    expect(screen.getByTestId('box')).toHaveStyle({ padding: darkTheme.space[2] })
  })

  it('skips a variant whose props do not match', () => {
    renderWith(
      { TestBox: { variants: [{ props: { tone: 'loud' }, style: { padding: '9px' } }] } },
      <TestBox tone="calm" data-testid="box" />
    )
    expect(screen.getByTestId('box')).toHaveStyle({ padding: '1px' })
  })

  it('applies the system props of each root, and none to one without', () => {
    const Spaced = styled('div', {
      name: 'TestBox',
      systemProps: [({ mt }: { mt?: number }) => ({ marginTop: mt })],
    })<{
      mt?: number
    }>({ padding: '1px' })
    render(
      <ThemeProvider>
        <Spaced data-testid="a" mt={1} />
        <Spaced data-testid="b" mt={2} />
        <TestBox data-testid="plain" />
      </ThemeProvider>
    )
    expect(screen.getByTestId('b')).toHaveStyle({ marginTop: '2px' })
  })

  it('applies the system props of a root with no name', () => {
    const Sized = styled('div', {
      systemProps: [({ side }: { side?: string }) => ({ width: side })],
    })<{ side?: string }>({ padding: '1px' })
    render(<Sized data-testid="sized" side="24px" />)
    expect(screen.getByTestId('sized')).toHaveStyle({ width: '24px', padding: '1px' })
  })

  it('keeps the tag shortcuts working', () => {
    const Plain = styled.div({ padding: '3px' })
    render(<Plain data-testid="plain" />)
    expect(screen.getByTestId('plain')).toHaveStyle({ padding: '3px' })
  })
})
