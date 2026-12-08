import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { Card } from './Card'
import { toPx } from '../utils/test/toPx'
import { lastColor, overrides } from '../utils/test/overrides'
import { themeWith } from '../utils/test/themeWith'

describe('Card', () => {
  describe('children', () => {
    it('renders text children', () => {
      renderWithTheme(<Card>Hello</Card>)
      expect(screen.getByText('Hello')).toBeInTheDocument()
    })

    it('renders element children', () => {
      renderWithTheme(
        <Card>
          <span>inner</span>
        </Card>
      )
      expect(screen.getByText('inner')).toBeInTheDocument()
    })
  })

  describe('title', () => {
    it('renders title text', () => {
      renderWithTheme(<Card title="My Title" />)
      expect(screen.getByText('My Title')).toBeInTheDocument()
    })

    it('does not render title element when title is not provided', () => {
      renderWithTheme(<Card data-testid="card" />)
      expect(screen.queryByText('My Title')).not.toBeInTheDocument()
    })

    it('renders a ReactNode title as-is', () => {
      renderWithTheme(<Card title={<em>Node Title</em>} />)
      expect(screen.getByText('Node Title').tagName).toBe('EM')
    })

    it('titleProps are applied to the title Typography', () => {
      renderWithTheme(<Card title="My Title" titleProps={{ className: 'custom-title' }} />)
      expect(screen.getByText('My Title')).toHaveClass('custom-title')
    })
  })

  describe('icon', () => {
    it('renders an icon when icon name is provided', () => {
      const { container } = renderWithTheme(<Card icon="code" />)
      expect(container.querySelector('svg')).toBeInTheDocument()
    })

    it('does not render an icon when icon is not provided', () => {
      const { container } = renderWithTheme(<Card>content</Card>)
      expect(container.querySelector('svg')).not.toBeInTheDocument()
    })

    it('forwards iconProps to the Icon', () => {
      const { container } = renderWithTheme(<Card icon="code" iconProps={{ size: '3rem' }} />)
      expect(container.querySelector('svg')).toHaveStyle({
        width: toPx('3rem'),
        height: toPx('3rem'),
      })
    })
  })

  describe('caption', () => {
    it('renders caption text', () => {
      renderWithTheme(<Card caption="My Subtitle" />)
      expect(screen.getByText('My Subtitle')).toBeInTheDocument()
    })

    it('does not render caption element when caption is not provided', () => {
      renderWithTheme(<Card data-testid="card" />)
      expect(screen.queryByText('My Subtitle')).not.toBeInTheDocument()
    })

    it('captionProps are applied to the caption Typography', () => {
      renderWithTheme(<Card caption="My Subtitle" captionProps={{ className: 'custom-caption' }} />)
      expect(screen.getByText('My Subtitle')).toHaveClass('custom-caption')
    })
  })

  describe('theme.components.Card', () => {
    const withComponents = (components: Parameters<typeof themeWith>[0], ui: React.ReactNode) =>
      render(<ThemeProvider theme={themeWith(components)}>{ui}</ThemeProvider>)

    it('defaultProps.titleProps restyle the title tokens (variant changes the element)', () => {
      withComponents(
        { Card: { defaultProps: { titleProps: { variant: 'subtitle1', color: 'secondary' } } } },
        <Card title="My Title" />
      )
      const heading = screen.getByText('My Title')
      expect(heading.tagName).toBe('H6') // subtitle1 renders as h6 instead of overline's span
      expect(heading).toHaveStyle({ color: darkTheme.text.secondary })
    })

    it('per-instance titleProps beat the theme titleProps', () => {
      withComponents(
        { Card: { defaultProps: { titleProps: { color: 'secondary' } } } },
        <Card title="My Title" titleProps={{ color: 'error' }} />
      )
      expect(screen.getByText('My Title')).toHaveStyle({ color: darkTheme.text.error })
    })

    it('defaultProps.iconProps restyle the icon (instance iconProps still win)', () => {
      withComponents(
        { Card: { defaultProps: { iconProps: { color: 'warning', size: '3rem' } } } },
        <Card icon="code" />
      )
      const svg = document.querySelector('svg')
      expect(svg).toHaveStyle({ width: toPx('3rem'), height: toPx('3rem') })
      // The fill is currentColor (kept as such by jsdom), so the color is what it follows.
      expect(svg).toHaveStyle({ fill: 'currentcolor', color: darkTheme.text.warning })
    })

    it('defaultProps.captionProps restyle the caption', () => {
      withComponents(
        { Card: { defaultProps: { captionProps: { color: 'warning' } } } },
        <Card caption="My Subtitle" />
      )
      expect(screen.getByText('My Subtitle')).toHaveStyle({ color: darkTheme.text.warning })
    })

    it('styleOverrides target the title and caption slots independently', () => {
      withComponents(
        {
          Card: {
            styleOverrides: {
              title: { letterSpacing: '0.5em' },
              caption: { textDecoration: 'underline' },
            },
          },
        },
        <Card title="My Title" caption="My Subtitle" />
      )
      const title = screen.getByText('My Title')
      expect(title).toHaveStyle({ letterSpacing: toPx('0.5em', getComputedStyle(title).fontSize) })
      expect(screen.getByText('My Subtitle')).toHaveStyle({ textDecoration: 'underline' })
      expect(screen.getByText('My Title')).not.toHaveStyle({ textDecoration: 'underline' })
    })

    it('styleOverrides.root receives ownerState for variant-conditional CSS', () => {
      withComponents(
        {
          Card: {
            styleOverrides: {
              root: ({ ownerState }) => ({
                outlineStyle: ownerState.variant === 'interactive' ? 'dashed' : 'none',
              }),
            },
          },
        },
        <Card variant="interactive" data-testid="card" />
      )
      expect(screen.getByTestId('card')).toHaveStyle({ outlineStyle: 'dashed' })
    })

    it('defaultProps.variant applies when no variant prop is passed', () => {
      withComponents(
        { Card: { defaultProps: { variant: 'bracketBox' } } },
        <Card data-testid="card" />
      )
      expect(screen.getByTestId('card')).toHaveStyle({ borderTopLeftRadius: '0' })
    })
  })

  describe('variant', () => {
    it.each(['paper', 'bracketBox', 'interactive'] as const)(
      'renders %s variant without error',
      (variant) => {
        renderWithTheme(<Card variant={variant} data-testid="card" />)
        expect(screen.getByTestId('card')).toBeInTheDocument()
      }
    )

    it('defaults to paper variant', () => {
      renderWithTheme(<Card data-testid="card" />)
      expect(screen.getByTestId('card')).toBeInTheDocument()
    })
  })

  describe('layout', () => {
    it('defaults to flexDirection column', () => {
      renderWithTheme(<Card data-testid="card" />)
      expect(screen.getByTestId('card')).toHaveStyle({ flexDirection: 'column' })
    })

    it('flexDirection can be overridden', () => {
      renderWithTheme(<Card flexDirection="row" data-testid="card" />)
      expect(screen.getByTestId('card')).toHaveStyle({ flexDirection: 'row' })
    })
  })

  describe('HTML attribute passthrough', () => {
    it('forwards className', () => {
      renderWithTheme(<Card className="my-card">content</Card>)
      expect(screen.getByText('content')).toHaveClass('my-card')
    })

    it('forwards data attributes', () => {
      renderWithTheme(<Card data-testid="card-el">content</Card>)
      expect(screen.getByTestId('card-el')).toBeInTheDocument()
    })

    it('forwards aria attributes', () => {
      renderWithTheme(<Card aria-label="card surface" data-testid="card" />)
      expect(screen.getByTestId('card')).toHaveAttribute('aria-label', 'card surface')
    })
  })
})

describe('Card overrides', () => {
  const mark = (name: string) => ({
    className: name,
    style: overrides.first,
    'data-mark': name,
    'aria-details': name,
  })
  const expectMarked = (element: HTMLElement, name: string) => {
    expect(element).toHaveClass(name)
    expect(element).toHaveAttribute('data-mark', name)
    expect(element).toHaveAttribute('aria-details', name)
    expect(lastColor(element)).toBe('rgb(1, 2, 3)')
  }

  it('puts the style, class name and attributes of each slot on its element', () => {
    renderWithTheme(
      <Card
        data-testid="card"
        icon="home"
        title="Title"
        caption="Caption"
        slotProps={{
          root: mark('root'),
          title: mark('title'),
          caption: mark('caption'),
          icon: mark('icon'),
        }}
      />
    )
    const card = screen.getByTestId('card')
    expectMarked(card, 'root')
    expectMarked(screen.getByText('Title'), 'title')
    expectMarked(screen.getByText('Caption'), 'caption')
    expectMarked(card.querySelector('.icon') as HTMLElement, 'icon')
  })

  it('lets the style prop win over slotProps.root.style, and joins the class names', () => {
    renderWithTheme(
      <Card
        data-testid="card"
        className="own"
        style={[false, null, undefined, overrides.second]}
        slotProps={{ root: { className: 'slot', style: overrides.first } }}
      />
    )
    const card = screen.getByTestId('card')
    expect(card).toHaveClass('slot', 'own')
    expect(lastColor(card)).toBe('rgb(4, 5, 6)')
  })
})
