import { lastColor, overrides } from '../utils/test/overrides'
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { createTheme } from '@gild-ui/core/theme'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { getCssVariable } from '../utils/test/getCssVariable'
import { getStyleRulesFor } from '../utils/test/getStyleRulesFor'
import { Menu } from '../Menu'
import { MenuItem } from '../MenuItem'
import { Fab, type FabProps } from './Fab'
import { themeWith } from '../utils/test/themeWith'

const withTheme = (theme: Theme) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>
  }

const fab = () => screen.getByTestId('fab')
const icon = <i data-testid="icon" />
const view = ({ children, ...props }: Partial<FabProps> = {}) => (
  <Fab data-testid="fab" aria-label="Add" {...props}>
    {children ?? icon}
  </Fab>
)

describe('Fab', () => {
  describe('circular', () => {
    it('is a round button of one side, named by its aria-label', () => {
      renderWithTheme(view())
      expect(screen.getByRole('button', { name: 'Add' })).toBe(fab())
      expect(fab()).toHaveStyle({
        borderRadius: '50%',
        width: darkTheme.avatar.md,
        height: darkTheme.avatar.md,
      })
      expect(screen.getByTestId('icon')).toBeInTheDocument()
    })

    it('leaves out the icon of an extended one', () => {
      renderWithTheme(
        <Fab data-testid="fab" aria-label="Add" startIcon={<b data-testid="start" />}>
          {icon}
        </Fab>
      )
      expect(screen.queryByTestId('start')).not.toBeInTheDocument()
    })

    it('can be named by aria-labelledby', () => {
      renderWithTheme(
        <>
          <span id="name">Create</span>
          <Fab aria-labelledby="name">{icon}</Fab>
        </>
      )
      expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
    })
  })

  describe('extended', () => {
    it('is a pill with its label and the icon before it', () => {
      renderWithTheme(
        <Fab data-testid="fab" variant="extended" startIcon={<b data-testid="start" />}>
          Create
        </Fab>
      )
      expect(screen.getByRole('button', { name: 'Create' })).toBe(fab())
      expect(fab()).toHaveStyle({ borderRadius: '9999px' })
      expect(fab()).toContainElement(screen.getByTestId('start'))
    })
  })

  describe('as a button', () => {
    it('presses, and does nothing while disabled', () => {
      const onClick = vi.fn()
      const { unmount } = renderWithTheme(view({ onClick }))
      fireEvent.click(fab())
      expect(onClick).toHaveBeenCalledTimes(1)
      unmount()
      renderWithTheme(view({ onClick, disabled: true }))
      expect(fab()).toBeDisabled()
      fireEvent.click(fab())
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('is raised on a shadow of the theme', () => {
      renderWithTheme(view())
      expect(fab()).toHaveStyle({ boxShadow: darkTheme.shadows[6] })
    })
  })

  describe('looks', () => {
    it('is filled with the primary color by default, and with the one it is given', () => {
      const { unmount } = renderWithTheme(view())
      expect(fab()).toHaveStyle({ backgroundColor: darkTheme.palette.primary.main })
      unmount()
      renderWithTheme(view({ color: 'secondary' }))
      expect(fab()).toHaveStyle({ backgroundColor: darkTheme.palette.secondary.main })
    })

    it('is as tall as an avatar of its size', () => {
      renderWithTheme(view({ size: 'lg' }))
      expect(fab()).toHaveStyle({ height: darkTheme.avatar.lg })
    })
  })

  describe('theme', () => {
    it('takes its defaults from the theme, an own prop winning', () => {
      const theme = themeWith({
        Fab: { defaultProps: { variant: 'extended', color: 'success', size: 'sm' } },
      })
      const { unmount } = render(<Fab data-testid="fab">Create</Fab>, { wrapper: withTheme(theme) })
      expect(fab()).toHaveStyle({
        borderRadius: '9999px',
        backgroundColor: darkTheme.palette.success.main,
        height: darkTheme.avatar.sm,
      })
      unmount()
      render(
        <Fab data-testid="fab" aria-label="Add" variant="circular" color="error" size="lg">
          {icon}
        </Fab>,
        { wrapper: withTheme(theme) }
      )
      expect(fab()).toHaveStyle({
        borderRadius: '50%',
        backgroundColor: darkTheme.palette.error.main,
        height: darkTheme.avatar.lg,
      })
    })

    it('styles its root from styleOverrides', () => {
      const theme = themeWith({ Fab: { styleOverrides: { root: { opacity: 0.9 } } } })
      render(view(), { wrapper: withTheme(theme) })
      expect(fab()).toHaveStyle({ opacity: '0.9' })
    })
  })

  describe('motion', () => {
    it('moves its shadow and its colors over the theme duration, with its easing', () => {
      renderWithTheme(view())
      const { duration, easing } = darkTheme.transitions
      const transition = getComputedStyle(fab()).transition
      // A computed transition gives its time in seconds, as a browser does.
      expect(transition).toContain(`box-shadow ${duration.standard / 1000}s`)
      expect(transition).toContain(`background-color ${duration.standard / 1000}s`)
      expect(transition).toContain(easing.standard)
    })

    it('rises on hover and is no higher pressed than at rest', () => {
      // The rules are on the stylesheet: the rest, hover and pressed shadows are theme shadows.
      renderWithTheme(view())
      const shadowOf = (suffix: string) =>
        getStyleRulesFor(fab(), suffix)
          .map((rule) => rule.style.getPropertyValue('box-shadow'))
          .filter(Boolean)
      expect(shadowOf(':hover:not(:disabled)')).toEqual(['var(--gild-shadows-8)'])
      expect(shadowOf(':active:not(:disabled)')).toEqual(['var(--gild-shadows-6)'])
      expect(getCssVariable('--gild-shadows-8')).toBe(darkTheme.shadows[8])
      expect(getCssVariable('--gild-shadows-6')).toBe(darkTheme.shadows[6])
    })

    it('takes its transition from a theme of its own', () => {
      const theme = createTheme(darkTheme, {
        transitions: { duration: { standard: 400 } },
      })
      render(view(), { wrapper: withTheme(theme) })
      expect(getComputedStyle(fab()).transition).toContain('box-shadow 0.4s')
    })
  })

  describe('spacing', () => {
    it('takes margin and padding as theme space keys, winning over its own', () => {
      renderWithTheme(view({ variant: 'extended', children: 'Create', px: 5, m: 2, mt: 4 }))
      expect(fab()).toHaveStyle({
        paddingLeft: darkTheme.space[5],
        paddingRight: darkTheme.space[5],
        marginTop: darkTheme.space[4],
        marginLeft: darkTheme.space[2],
      })
    })

    it('has more room after the label than before the icon, and the icon one space step from it', () => {
      renderWithTheme(view({ variant: 'extended', children: 'Create', startIcon: icon }))
      expect(fab()).toHaveStyle({
        paddingLeft: darkTheme.space[2],
        paddingRight: darkTheme.space[3],
      })
      // The room between them is the label's own, a space step in, so it goes as the label collapses.
      expect(screen.getByText('Create')).toHaveStyle({ textIndent: darkTheme.space[1.5] })
    })
  })

  describe('collapsed', () => {
    const extended = (isCollapsed: boolean) =>
      view({ variant: 'extended', children: 'Create', startIcon: icon, isCollapsed })
    const label = () => screen.getByText('Create').parentElement as HTMLElement

    it('is extended by default, with its label a column of its own width', () => {
      renderWithTheme(extended(false))
      expect(label()).toHaveStyle({ display: 'grid', gridTemplateColumns: '1fr' })
    })

    it('draws only its icon, the label going to no width, in a circle of its height', () => {
      renderWithTheme(extended(true))
      expect(label()).toHaveStyle({ gridTemplateColumns: '0fr' })
      expect(fab()).toHaveStyle({
        paddingLeft: '0',
        paddingRight: '0',
        minWidth: darkTheme.avatar.md,
      })
    })

    it('keeps its name collapsed: the label is still in the tree', () => {
      renderWithTheme(
        view({
          variant: 'extended',
          children: 'Create',
          isCollapsed: true,
          'aria-label': undefined,
        })
      )
      expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
    })

    it('moves its label and its padding over the theme duration, and not under reduced motion', () => {
      renderWithTheme(extended(false))
      const { duration, easing } = darkTheme.transitions
      expect(getComputedStyle(label()).transition).toContain(
        `grid-template-columns ${duration.standard / 1000}s ${easing.standard}`
      )
      expect(getComputedStyle(fab()).transition).toContain(
        `padding-left ${duration.standard / 1000}s`
      )
    })

    it('is ignored by a circular fab', () => {
      renderWithTheme(view({ isCollapsed: true }))
      expect(fab()).toHaveStyle({ paddingLeft: '0', borderRadius: '50%' })
    })
  })

  describe('extended label', () => {
    it('is on one line, cut with an ellipsis', () => {
      renderWithTheme(view({ variant: 'extended', children: 'Create a project' }))
      expect(screen.getByText('Create a project')).toHaveStyle({
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      })
    })

    it('has slots of its own in the theme', () => {
      const style = { outlineColor: 'rgb(1, 2, 3)' }
      const theme = themeWith({ Fab: { styleOverrides: { label: style, labelText: style } } })
      render(view({ variant: 'extended', children: 'Create' }), { wrapper: withTheme(theme) })
      expect(screen.getByText('Create')).toHaveStyle(style)
      expect(screen.getByText('Create').parentElement).toHaveStyle(style)
    })

    it('is not wrapped on a circular fab, whose content is its own', () => {
      renderWithTheme(view())
      expect(fab().querySelector('[data-testid="icon"]')?.parentElement?.tagName).toBe('SPAN')
      expect(screen.getByTestId('icon').parentElement).not.toHaveStyle({ whiteSpace: 'nowrap' })
    })
  })

  describe('as the trigger of a Menu', () => {
    const menu = (fabProps: Partial<FabProps> = {}) => (
      <Menu align="end" trigger={view(fabProps)}>
        <MenuItem value="one">One</MenuItem>
      </Menu>
    )

    it('opens the menu on a press, and is the button that names it', () => {
      renderWithTheme(menu())
      expect(fab()).toHaveAttribute('aria-haspopup', 'menu')
      expect(fab()).toHaveAttribute('aria-expanded', 'false')
      fireEvent.click(fab())
      expect(fab()).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('menu', { name: 'Add' })).toBeInTheDocument()
      expect(screen.getByRole('menuitem', { name: 'One' })).toBeInTheDocument()
    })

    it('does the same extended, named by its label', () => {
      renderWithTheme(menu({ variant: 'extended', children: 'Create', 'aria-label': undefined }))
      fireEvent.click(screen.getByRole('button', { name: 'Create' }))
      expect(screen.getByRole('menu', { name: 'Create' })).toBeInTheDocument()
    })
  })

  it('takes a class name and a test id on its button', () => {
    renderWithTheme(view({ className: 'extra' }))
    expect(fab()).toHaveClass('extra')
  })
})

describe('Fab overrides', () => {
  const mark = (name: string) => ({
    className: name,
    style: overrides.first,
    'data-mark': name,
    'aria-details': name,
  })
  const expectMarked = (element: Element | null, name: string) => {
    expect(element).toHaveClass(name)
    expect(element).toHaveAttribute('data-mark', name)
    expect(element).toHaveAttribute('aria-details', name)
    expect(lastColor(element!)).toBe('rgb(1, 2, 3)')
  }

  it('puts the style, class name and attributes of each slot on its element', () => {
    renderWithTheme(
      <Fab
        variant="extended"
        slotProps={{ root: mark('root'), label: mark('label'), labelText: mark('labelText') }}
      >
        Go
      </Fab>
    )
    const text = screen.getByText('Go')
    expectMarked(screen.getByRole('button'), 'root')
    expectMarked(text, 'labelText')
    expectMarked(text.parentElement, 'label')
  })

  it('lets the style prop win over slotProps.root.style, and joins the class names', () => {
    renderWithTheme(
      <Fab
        aria-label="Add"
        className="own"
        style={[false, null, undefined, overrides.second]}
        slotProps={{ root: { className: 'slot', style: overrides.first } }}
      />
    )
    const fab = screen.getByRole('button')
    expect(fab).toHaveClass('slot', 'own')
    expect(lastColor(fab)).toBe('rgb(4, 5, 6)')
  })
})
