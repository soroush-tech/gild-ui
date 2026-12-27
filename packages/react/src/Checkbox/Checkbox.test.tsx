import { lastColor, overrides } from '../utils/test/overrides'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { themeWith } from '../utils/test/themeWith'
import { ThemeProvider } from '../theme/ThemeProvider'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { Checkbox, type CheckboxSize } from '../Checkbox'
import { toPx } from '../utils/test/toPx'
import { describeMain } from '../utils/test/describeMain'

// The label around the input: the root, which takes `style`, `className` and the style props.
const root = () => screen.getByRole('checkbox').parentElement!
// The icon of each state: an unchecked one in the controls' track, the others in the palette.
const uncheckedIcon = () => root().querySelector('.cb-unchecked')!
const checkedIcon = () => root().querySelector('.cb-checked')!
const indeterminateIcon = () => root().querySelector('.cb-indeterminate')!
const markOf = (icon: Element) => icon.querySelector('.cb-mark')!

describe('Checkbox', () => {
  // ─── element ─────────────────────────────────────────────────────────────────

  describe('element', () => {
    it('renders a checkbox input', () => {
      renderWithTheme(<Checkbox />)
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })

    it('renders a label as root element', () => {
      renderWithTheme(<Checkbox />)
      expect(root().tagName.toLowerCase()).toBe('label')
    })
  })

  // ─── controlled ──────────────────────────────────────────────────────────────

  describe('controlled', () => {
    it('reflects checked=true', () => {
      renderWithTheme(<Checkbox checked onChange={() => {}} />)
      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('reflects checked=false', () => {
      renderWithTheme(<Checkbox checked={false} onChange={() => {}} />)
      expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    it('calls onChange when clicked', () => {
      const onChange = vi.fn()
      renderWithTheme(<Checkbox checked onChange={onChange} />)
      fireEvent.click(screen.getByRole('checkbox'))
      expect(onChange).toHaveBeenCalledTimes(1)
    })
  })

  // ─── uncontrolled ─────────────────────────────────────────────────────────────

  describe('uncontrolled', () => {
    it('starts unchecked by default', () => {
      renderWithTheme(<Checkbox />)
      expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    it('starts checked when defaultChecked=true', () => {
      renderWithTheme(<Checkbox defaultChecked />)
      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('toggles on click', () => {
      renderWithTheme(<Checkbox />)
      const input = screen.getByRole('checkbox')
      fireEvent.click(input)
      expect(input).toBeChecked()
    })
  })

  // ─── disabled ─────────────────────────────────────────────────────────────────

  describe('disabled', () => {
    it('disables the input', () => {
      renderWithTheme(<Checkbox disabled />)
      expect(screen.getByRole('checkbox')).toBeDisabled()
    })

    it('does not call onChange when disabled', () => {
      const onChange = vi.fn()
      renderWithTheme(<Checkbox disabled onChange={onChange} />)
      fireEvent.change(screen.getByRole('checkbox'), { target: { checked: true } })
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  // ─── onChange ─────────────────────────────────────────────────────────────────

  describe('onChange', () => {
    it('calls onChange when toggled', () => {
      const onChange = vi.fn()
      renderWithTheme(<Checkbox onChange={onChange} />)
      fireEvent.click(screen.getByRole('checkbox'))
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('passes the event to onChange', () => {
      const onChange = vi.fn()
      renderWithTheme(<Checkbox onChange={onChange} />)
      fireEvent.click(screen.getByRole('checkbox'))
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: expect.any(Object) }))
    })
  })

  // ─── indeterminate ────────────────────────────────────────────────────────────

  describe('indeterminate', () => {
    it('sets input.indeterminate property', () => {
      const { container } = renderWithTheme(<Checkbox indeterminate />)
      expect(container.querySelector('input')?.indeterminate).toBe(true)
    })

    it('sets data-indeterminate attribute on input', () => {
      const { container } = renderWithTheme(<Checkbox indeterminate />)
      expect(container.querySelector('input')).toHaveAttribute('data-indeterminate', 'true')
    })

    it('clears indeterminate when prop changes to false', () => {
      const { rerender, container } = renderWithTheme(<Checkbox indeterminate />)
      rerender(<Checkbox indeterminate={false} />)
      expect(container.querySelector('input')?.indeterminate).toBe(false)
    })
  })

  // ─── color ────────────────────────────────────────────────────────────────────

  describe('color', () => {
    it('draws an unchecked box in control.track and a checked one in palette.default, with no color', () => {
      renderWithTheme(<Checkbox />)
      expect(uncheckedIcon()).toHaveStyle({ color: darkTheme.control.track })
      expect(checkedIcon()).toHaveStyle({ color: darkTheme.palette.default.main })
      expect(indeterminateIcon()).toHaveStyle({ color: darkTheme.palette.default.main })
    })

    it('fills a checked box in palette[color].main, marked in its contrastText', () => {
      const colors = [
        'default',
        'primary',
        'secondary',
        'success',
        'error',
        'info',
        'warning',
      ] as const
      colors.forEach((color) => {
        const { unmount } = renderWithTheme(<Checkbox color={color} />)
        const { main, contrastText } = darkTheme.palette[color]
        expect(uncheckedIcon()).toHaveStyle({ color: darkTheme.control.track })
        expect(checkedIcon()).toHaveStyle({ color: main })
        expect(markOf(checkedIcon())).toHaveStyle({ stroke: contrastText })
        expect(indeterminateIcon()).toHaveStyle({ color: main })
        expect(markOf(indeterminateIcon())).toHaveStyle({ fill: contrastText })
        unmount()
      })
    })

    it("takes its color from the theme's defaultProps when it has none", () => {
      render(
        <ThemeProvider theme={themeWith({ Checkbox: { defaultProps: { color: 'info' } } })}>
          <Checkbox />
        </ThemeProvider>
      )
      expect(checkedIcon()).toHaveStyle({ color: darkTheme.palette.info.main })
    })

    it('does not forward color to DOM', () => {
      renderWithTheme(<Checkbox color="primary" />)
      expect(root()).not.toHaveAttribute('color')
    })
  })

  // ─── size ─────────────────────────────────────────────────────────────────────

  describe('size', () => {
    it('sm - sets theme.icon.sm font-size on icon wrapper', () => {
      const { container } = renderWithTheme(<Checkbox size="sm" />)
      expect(container.querySelector('span')).toHaveStyle({ fontSize: toPx('1rem') })
    })

    it('md - sets theme.icon.md font-size on icon wrapper', () => {
      const { container } = renderWithTheme(<Checkbox size="md" />)
      expect(container.querySelector('span')).toHaveStyle({ fontSize: toPx('1.25rem') })
    })

    it('lg - sets theme.icon.lg font-size on icon wrapper', () => {
      const { container } = renderWithTheme(<Checkbox size="lg" />)
      expect(container.querySelector('span')).toHaveStyle({ fontSize: toPx('1.5rem') })
    })

    it('reads augmented sizes from theme.icon (the theme supplies the glyph size)', () => {
      const augmented = createTheme(darkTheme, {
        sizes: { xl: { ...darkTheme.sizes.lg } } as Partial<Theme['sizes']>,
        icon: { xl: '2rem' } as Partial<Theme['icon']>,
      })
      const { container } = renderWithTheme(<Checkbox size={'xl' as CheckboxSize} />, {
        wrapper: ({ children }) => <ThemeProvider theme={augmented}>{children}</ThemeProvider>,
      })
      expect(container.querySelector('span')).toHaveStyle({ fontSize: toPx('2rem') })
    })

    it('does not forward size to DOM', () => {
      renderWithTheme(<Checkbox size="md" />)
      expect(root()).not.toHaveAttribute('size')
    })
  })

  // ─── fullWidth ────────────────────────────────────────────────────────────────

  describe('fullWidth', () => {
    it('sets width 100% on root', () => {
      renderWithTheme(<Checkbox fullWidth />)
      expect(root()).toHaveStyle({ width: '100%' })
    })

    it('does not forward fullWidth to DOM', () => {
      renderWithTheme(<Checkbox fullWidth />)
      expect(root()).not.toHaveAttribute('fullWidth')
    })
  })

  // ─── icons ────────────────────────────────────────────────────────────────────

  // All three icon spans are always in the DOM; CSS toggles visibility via :checked/:indeterminate.
  // These tests verify DOM placement - CSS behaviour is covered by Storybook tests.
  describe('icons', () => {
    it('always renders all three icon spans in the DOM', () => {
      const { container } = renderWithTheme(<Checkbox />)
      expect(container.querySelector('.cb-unchecked')).toBeInTheDocument()
      expect(container.querySelector('.cb-checked')).toBeInTheDocument()
      expect(container.querySelector('.cb-indeterminate')).toBeInTheDocument()
    })

    it('places custom icon in the .cb-unchecked span', () => {
      const { container } = renderWithTheme(<Checkbox icon={<span>unchecked</span>} />)
      expect(container.querySelector('.cb-unchecked')).toHaveTextContent('unchecked')
    })

    it('places custom checkedIcon in the .cb-checked span', () => {
      const { container } = renderWithTheme(<Checkbox checkedIcon={<span>checked</span>} />)
      expect(container.querySelector('.cb-checked')).toHaveTextContent('checked')
    })

    it('.cb-indeterminate is separate from .cb-checked', () => {
      const { container } = renderWithTheme(
        <Checkbox indeterminate checkedIcon={<span>custom-checked</span>} />
      )
      expect(container.querySelector('.cb-indeterminate')).toBeInTheDocument()
      expect(container.querySelector('.cb-checked')).toHaveTextContent('custom-checked')
      expect(container.querySelector('.cb-indeterminate')).not.toHaveTextContent('custom-checked')
    })
  })

  // ─── children ─────────────────────────────────────────────────────────────────

  describe('children', () => {
    it('renders label text', () => {
      renderWithTheme(<Checkbox>Accept terms</Checkbox>)
      expect(screen.getByText('Accept terms')).toBeInTheDocument()
    })

    it('renders no extra span when children is null', () => {
      const { container } = renderWithTheme(<Checkbox />)
      // Only the icon wrapper span, no children span
      expect(container.querySelectorAll('label > span')).toHaveLength(1)
    })
  })

  // ─── form attributes ──────────────────────────────────────────────────────────

  describe('form attributes', () => {
    it('forwards id to the input', () => {
      renderWithTheme(<Checkbox id="my-cb" />)
      expect(screen.getByRole('checkbox')).toHaveAttribute('id', 'my-cb')
    })

    it('forwards required to the input', () => {
      renderWithTheme(<Checkbox required />)
      expect(screen.getByRole('checkbox')).toBeRequired()
    })

    it('forwards name to the input', () => {
      renderWithTheme(<Checkbox name="agree" />)
      expect(screen.getByRole('checkbox')).toHaveAttribute('name', 'agree')
    })
  })

  // ─── accessibility ────────────────────────────────────────────────────────────

  describe('accessibility', () => {
    it('forwards aria-label to the input', () => {
      renderWithTheme(<Checkbox aria-label="Accept terms" />)
      expect(screen.getByRole('checkbox', { name: 'Accept terms' })).toBeInTheDocument()
    })

    it('forwards className to the root', () => {
      renderWithTheme(<Checkbox className="custom" />)
      expect(root()).toHaveClass('custom')
    })
  })

  // ─── FormControl context ───────────────────────────────────────────────────────

  describe('FormControl context', () => {
    it('inherits the id from FormControl', () => {
      renderWithTheme(
        <FormControl id="terms">
          <Checkbox />
        </FormControl>
      )
      expect(screen.getByRole('checkbox')).toHaveAttribute('id', 'terms')
    })

    it('inherits disabled from FormControl', () => {
      renderWithTheme(
        <FormControl disabled>
          <Checkbox />
        </FormControl>
      )
      expect(screen.getByRole('checkbox')).toBeDisabled()
    })

    it('inherits color from FormControl', () => {
      renderWithTheme(
        <FormControl color="success">
          <Checkbox />
        </FormControl>
      )
      expect(checkedIcon()).toHaveStyle({ color: darkTheme.palette.success.main })
    })

    it('sets aria-describedby from the FormControl helper text', () => {
      renderWithTheme(
        <FormControl id="terms">
          <Checkbox />
          <FormHelperText>Required</FormHelperText>
        </FormControl>
      )
      expect(screen.getByRole('checkbox')).toHaveAttribute('aria-describedby', 'terms-helper')
    })

    it('lets an explicit aria-describedby override context', () => {
      renderWithTheme(
        <FormControl id="terms">
          <Checkbox aria-describedby="explicit" />
          <FormHelperText>Required</FormHelperText>
        </FormControl>
      )
      expect(screen.getByRole('checkbox')).toHaveAttribute('aria-describedby', 'explicit')
    })

    it('lets an explicit color override context', () => {
      renderWithTheme(
        <FormControl color="success">
          <Checkbox color="error" />
        </FormControl>
      )
      expect(checkedIcon()).toHaveStyle({ color: darkTheme.palette.error.main })
    })
  })
})

describeMain('Checkbox', (props) => <Checkbox {...props} />, {
  root,
  main: () => screen.getByRole('checkbox'),
  hasId: true,
})

describe('Checkbox overrides', () => {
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
      <Checkbox
        slotProps={{
          root: mark('root'),
          input: mark('input'),
          icon: mark('icon'),
          label: mark('label'),
        }}
      >
        Accept
      </Checkbox>
    )
    expectMarked(root(), 'root')
    expectMarked(screen.getByRole('checkbox'), 'input')
    expectMarked(screen.getByText('Accept').previousElementSibling, 'icon')
    expectMarked(screen.getByText('Accept'), 'label')
  })

  it('lets the style prop win over slotProps.root.style, and joins the class names', () => {
    renderWithTheme(
      <Checkbox
        className="own"
        style={[false, null, undefined, overrides.second]}
        slotProps={{ root: { className: 'slot', style: overrides.first } }}
      />
    )
    expect(root()).toHaveClass('slot', 'own')
    expect(lastColor(root())).toBe('rgb(4, 5, 6)')
  })
})
