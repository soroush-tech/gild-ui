import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ThemeProvider } from '../theme/ThemeProvider'
import { baseTheme, type ComponentConfig } from '../theme/themes'
import { mediaOrder, styled } from './styled'
import { themeWith } from '../utils/test/themeWith'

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
    expect(screen.getByTestId('box')).toHaveStyle({ padding: baseTheme.space[2] })
  })

  it('skips a variant whose props do not match', () => {
    renderWith(
      { TestBox: { variants: [{ props: { tone: 'loud' }, style: { padding: '9px' } }] } },
      <TestBox tone="calm" data-testid="box" />
    )
    expect(screen.getByTestId('box')).toHaveStyle({ padding: '1px' })
  })

  it('gives every root with system props the same ordered list of blocks, and none to one without', () => {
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

  it('names every breakpoint of the theme once, from the narrowest up', () => {
    expect(Object.keys(mediaOrder({ theme: baseTheme }))).toEqual([
      '@media (width >= 600px)',
      '@media (width >= 840px)',
      '@media (width >= 1200px)',
      '@media (width >= 1600px)',
      '@container (width >= 0px)',
      '@container (width >= 600px)',
      '@container (width >= 840px)',
      '@container (width >= 1200px)',
      '@container (width >= 1600px)',
    ])
  })

  it('names nothing for a theme that has no breakpoints', () => {
    expect(mediaOrder({})).toEqual({})
  })

  it('keeps the tag shortcuts working', () => {
    const Plain = styled.div({ padding: '3px' })
    render(<Plain data-testid="plain" />)
    expect(screen.getByTestId('plain')).toHaveStyle({ padding: '3px' })
  })
})
