import { fireEvent, render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { themeWith } from '../utils/test/themeWith'
import { getStyleRulesFor } from '../utils/test/getStyleRulesFor'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { Switch, type SwitchSize } from '../Switch'
import { Form } from '../Form'
import { FormControl } from '@gild-ui/react-core/FormControl'
import { FormHelperText } from '@gild-ui/react-core/FormHelperText'
import { describeMain } from '../utils/test/describeMain'

// The label around the input: the root, which takes `style`, `className` and the style props.
const root = () => screen.getByRole('switch').parentElement!

describeMain('Switch', (props) => <Switch {...props} />, {
  root,
  main: () => screen.getByRole('switch'),
  hasId: true,
})

describe('Switch', () => {
  // ─── element ─────────────────────────────────────────────────────────────────

  describe('element', () => {
    it('renders a switch input', () => {
      renderWithTheme(<Switch />)
      expect(screen.getByRole('switch')).toBeInTheDocument()
    })

    it('renders a label as root element', () => {
      renderWithTheme(<Switch />)
      expect(root().tagName.toLowerCase()).toBe('label')
    })

    it('renders a track with sw-track class', () => {
      const { container } = renderWithTheme(<Switch />)
      expect(container.querySelector('.sw-track')).toBeInTheDocument()
    })

    it('renders a thumb with sw-thumb class', () => {
      const { container } = renderWithTheme(<Switch />)
      expect(container.querySelector('.sw-thumb')).toBeInTheDocument()
    })
  })

  // ─── controlled ──────────────────────────────────────────────────────────────

  describe('controlled', () => {
    it('reflects checked=true', () => {
      renderWithTheme(<Switch checked onChange={() => {}} />)
      expect(screen.getByRole('switch')).toBeChecked()
    })

    it('reflects checked=false', () => {
      renderWithTheme(<Switch checked={false} onChange={() => {}} />)
      expect(screen.getByRole('switch')).not.toBeChecked()
    })

    it('calls onChange when clicked', () => {
      const onChange = vi.fn()
      renderWithTheme(<Switch checked onChange={onChange} />)
      fireEvent.click(screen.getByRole('switch'))
      expect(onChange).toHaveBeenCalledTimes(1)
    })
  })

  // ─── uncontrolled ─────────────────────────────────────────────────────────────

  describe('uncontrolled', () => {
    it('starts unchecked by default', () => {
      renderWithTheme(<Switch />)
      expect(screen.getByRole('switch')).not.toBeChecked()
    })

    it('starts checked when defaultChecked=true', () => {
      renderWithTheme(<Switch defaultChecked />)
      expect(screen.getByRole('switch')).toBeChecked()
    })

    it('toggles on click', () => {
      renderWithTheme(<Switch />)
      const input = screen.getByRole('switch')
      fireEvent.click(input)
      expect(input).toBeChecked()
    })
  })

  // ─── disabled ─────────────────────────────────────────────────────────────────

  describe('disabled', () => {
    it('disables the input', () => {
      renderWithTheme(<Switch disabled />)
      expect(screen.getByRole('switch')).toBeDisabled()
    })

    it('does not call onChange when disabled', () => {
      const onChange = vi.fn()
      renderWithTheme(<Switch disabled onChange={onChange} />)
      fireEvent.change(screen.getByRole('switch'), { target: { checked: true } })
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  // ─── onChange ─────────────────────────────────────────────────────────────────

  describe('onChange', () => {
    it('calls onChange when toggled', () => {
      const onChange = vi.fn()
      renderWithTheme(<Switch onChange={onChange} />)
      fireEvent.click(screen.getByRole('switch'))
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('passes the event to onChange', () => {
      const onChange = vi.fn()
      renderWithTheme(<Switch onChange={onChange} />)
      fireEvent.click(screen.getByRole('switch'))
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ target: expect.any(Object) }))
    })
  })

  // ─── keyboard ─────────────────────────────────────────────────────────────────

  describe('keyboard', () => {
    it('toggles on Enter', () => {
      renderWithTheme(<Switch />)
      const input = screen.getByRole('switch')
      input.focus()
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(input).toBeChecked()
    })

    it('calls onChange on Enter', () => {
      const onChange = vi.fn()
      renderWithTheme(<Switch checked onChange={onChange} />)
      fireEvent.keyDown(screen.getByRole('switch'), { key: 'Enter' })
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('ignores other keys', () => {
      renderWithTheme(<Switch />)
      const input = screen.getByRole('switch')
      fireEvent.keyDown(input, { key: 'a' })
      expect(input).not.toBeChecked()
    })
  })

  // ─── color ────────────────────────────────────────────────────────────────────

  describe('color', () => {
    it('draws a switch that is off in the control group, whatever the color, its cross in the track', () => {
      const { container } = renderWithTheme(<Switch variant="inside" marked color="success" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.control.track,
      })
      expect(container.querySelector('.sw-thumb')).toHaveStyle({
        backgroundColor: darkTheme.control.thumb,
      })
      expect(container.querySelector('.sw-track-x')).toHaveStyle({ color: darkTheme.control.thumb })
    })

    it('draws a checked switch with no color in palette.default: a dark track, a light thumb', () => {
      const { container } = renderWithTheme(<Switch variant="inside" marked defaultChecked />)
      expect(container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.palette.default.dark,
      })
      expect(container.querySelector('.sw-thumb')).toHaveStyle({
        backgroundColor: darkTheme.palette.default.light,
      })
      expect(container.querySelector('.sw-track-check')).toHaveStyle({
        color: darkTheme.palette.default.contrastText,
      })
    })

    it('marks the thumb of a checked switch in contrastText, and of one off in the track', () => {
      const { container } = renderWithTheme(<Switch marked defaultChecked color="primary" />)
      expect(container.querySelector('.sw-checked-icon')).toHaveStyle({
        color: darkTheme.palette.primary.contrastText,
      })
      expect(container.querySelector('.sw-icon')).toHaveStyle({ color: darkTheme.control.track })
    })

    it('keeps a fixed thumb or track as it is off, given or from the theme', () => {
      const { container, unmount } = renderWithTheme(
        <Switch variant="inside" defaultChecked hasFixedThumb />
      )
      expect(container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.palette.default.dark,
      })
      expect(container.querySelector('.sw-thumb')).toHaveStyle({
        backgroundColor: darkTheme.control.thumb,
      })
      unmount()
      const themed = render(
        <ThemeProvider theme={themeWith({ Switch: { defaultProps: { hasFixedTrack: true } } })}>
          <Switch variant="inside" defaultChecked />
        </ThemeProvider>
      )
      expect(themed.container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.control.track,
      })
      // With the track alone fixed, the thumb is the color's main.
      expect(themed.container.querySelector('.sw-thumb')).toHaveStyle({
        backgroundColor: darkTheme.palette.default.main,
      })
    })

    it("takes its color from the theme's defaultProps when it has none", () => {
      const { container } = render(
        <ThemeProvider theme={themeWith({ Switch: { defaultProps: { color: 'secondary' } } })}>
          <Switch variant="inside" defaultChecked />
        </ThemeProvider>
      )
      expect(container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.palette.secondary.dark,
      })
    })

    it('draws a checked colored track in palette[color].dark and its mark in contrastText', () => {
      const { container } = renderWithTheme(
        <Switch variant="inside" marked color="primary" defaultChecked />
      )
      expect(container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.palette.primary.dark,
      })
      expect(container.querySelector('.sw-track-check')).toHaveStyle({
        color: darkTheme.palette.primary.contrastText,
      })
    })

    it('does not forward color to DOM', () => {
      renderWithTheme(<Switch color="primary" />)
      expect(root()).not.toHaveAttribute('color')
    })
  })

  // ─── size ─────────────────────────────────────────────────────────────────────

  describe('size', () => {
    // outside: track element is a wrapper (height = thumbSize).
    // The visual pill lives in ::before (height = trackHeight).
    it('outside sm - track wrapper is 30×18px', () => {
      const { container } = renderWithTheme(<Switch size="sm" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '30px', height: '18px' })
    })

    it('outside md - track wrapper is 40×22px', () => {
      const { container } = renderWithTheme(<Switch size="md" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '40px', height: '22px' })
    })

    it('outside lg - track wrapper is 46×24px', () => {
      const { container } = renderWithTheme(<Switch size="lg" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '46px', height: '24px' })
    })

    // inside: track IS the full pill
    it('inside sm - track is 32×18px', () => {
      const { container } = renderWithTheme(<Switch variant="inside" size="sm" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '32px', height: '18px' })
    })

    it('inside md - track is 40×22px', () => {
      const { container } = renderWithTheme(<Switch variant="inside" size="md" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '40px', height: '22px' })
    })

    it('inside lg - track is 44×24px', () => {
      const { container } = renderWithTheme(<Switch variant="inside" size="lg" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '44px', height: '24px' })
    })

    it('falls back to md metrics for a size without entries', () => {
      const { container } = renderWithTheme(<Switch size={'xl' as SwitchSize} />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '44px', height: '24px' })
    })

    it('does not forward size to DOM', () => {
      renderWithTheme(<Switch size="md" />)
      expect(root()).not.toHaveAttribute('size')
    })
  })

  // ─── edge ─────────────────────────────────────────────────────────────────────

  describe('edge', () => {
    it('edge="start" applies marginLeft: -8px', () => {
      renderWithTheme(<Switch edge="start" />)
      expect(root()).toHaveStyle({ marginLeft: '-8px' })
    })

    it('edge="end" applies marginRight: -8px', () => {
      renderWithTheme(<Switch edge="end" />)
      expect(root()).toHaveStyle({ marginRight: '-8px' })
    })

    it('does not forward edge to DOM', () => {
      renderWithTheme(<Switch edge="start" />)
      expect(root()).not.toHaveAttribute('edge')
    })
  })

  // ─── icons ────────────────────────────────────────────────────────────────────

  describe('icons', () => {
    it('places custom icon in .sw-icon span', () => {
      const { container } = renderWithTheme(<Switch icon={<span>off</span>} />)
      expect(container.querySelector('.sw-icon')).toHaveTextContent('off')
    })

    it('places custom checkedIcon in .sw-checked-icon span', () => {
      const { container } = renderWithTheme(<Switch checkedIcon={<span>on</span>} />)
      expect(container.querySelector('.sw-checked-icon')).toHaveTextContent('on')
    })

    it('renders no icon span when icon is not provided', () => {
      const { container } = renderWithTheme(<Switch />)
      expect(container.querySelector('.sw-icon')).not.toBeInTheDocument()
    })

    it('renders no checked-icon span when checkedIcon is not provided', () => {
      const { container } = renderWithTheme(<Switch />)
      expect(container.querySelector('.sw-checked-icon')).not.toBeInTheDocument()
    })
  })

  // ─── bg ──────────────────────────────────────────────────────────────────────

  describe('bg', () => {
    it('inside variant: applies theme.background[bg] as unchecked track color', () => {
      const { container } = renderWithTheme(<Switch variant="inside" bg="paper" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.background.paper,
      })
    })

    // A surface colour vanished on that same surface: with none chosen, the track is the controls' own
    // track colour, which shows on any surface.
    it("inside variant: is the controls' track colour when no surface is chosen", () => {
      const { container } = renderWithTheme(<Switch variant="inside" />)
      const rules = getStyleRulesFor(container.querySelector('.sw-track')!).filter(
        (rule) => !rule.selectorText.includes('checked')
      )
      expect(rules.map((rule) => rule.style.backgroundColor).find(Boolean)).toBe(
        'var(--gild-control-track)'
      )
      expect(rules.some((rule) => rule.style.boxShadow)).toBe(false)
    })

    it('inside variant: edges a track in a surface of its own with a ring of the track colour', () => {
      const { container } = renderWithTheme(<Switch variant="inside" bg="paper" />)
      const rules = getStyleRulesFor(container.querySelector('.sw-track')!).filter(
        (rule) => !rule.selectorText.includes('checked')
      )
      expect(rules.map((rule) => rule.style.boxShadow).find(Boolean)).toBe(
        'inset 0 0 0 1px var(--gild-control-track)'
      )
    })

    it("takes the theme's default surface when it sets one", () => {
      const { container } = render(
        <ThemeProvider theme={themeWith({}, { defaults: { bg: 'paper' } })}>
          <Switch variant="inside" />
        </ThemeProvider>
      )
      expect(container.querySelector('.sw-track')).toHaveStyle({
        backgroundColor: darkTheme.background.paper,
      })
    })

    it('does not forward bg to DOM', () => {
      const { container } = renderWithTheme(<Switch bg="paper" />)
      expect(container.querySelector('.sw-track')).not.toHaveAttribute('bg')
    })
  })

  // ─── marked ───────────────────────────────────────────────────────────────────

  describe('marked', () => {
    it('outside + marked: injects default XMark and CheckMark icons', () => {
      const { container } = renderWithTheme(<Switch variant="outside" marked />)
      expect(container.querySelector('.sw-icon')).toBeInTheDocument()
      expect(container.querySelector('.sw-checked-icon')).toBeInTheDocument()
    })

    it('inside + marked: renders .sw-track-check and .sw-track-x SVG elements', () => {
      const { container } = renderWithTheme(<Switch variant="inside" marked />)
      expect(container.querySelector('.sw-track-check')).toBeInTheDocument()
      expect(container.querySelector('.sw-track-x')).toBeInTheDocument()
      expect(container.querySelector('.sw-icon')).not.toBeInTheDocument()
      expect(container.querySelector('.sw-checked-icon')).not.toBeInTheDocument()
    })

    it('outside + marked: custom icon overrides default XMark', () => {
      const { container } = renderWithTheme(
        <Switch variant="outside" marked icon={<span>x</span>} />
      )
      expect(container.querySelector('.sw-icon')).toHaveTextContent('x')
    })

    it('outside + marked: custom checkedIcon overrides default CheckMark', () => {
      const { container } = renderWithTheme(
        <Switch variant="outside" marked checkedIcon={<span>ok</span>} />
      )
      expect(container.querySelector('.sw-checked-icon')).toHaveTextContent('ok')
    })
  })

  // ─── children ─────────────────────────────────────────────────────────────────

  describe('children', () => {
    it('renders label text', () => {
      renderWithTheme(<Switch>Enable notifications</Switch>)
      expect(screen.getByText('Enable notifications')).toBeInTheDocument()
    })

    it('renders no extra span when children is null', () => {
      const { container } = renderWithTheme(<Switch />)
      // Only the track span - no children span
      expect(container.querySelectorAll('label > span')).toHaveLength(1)
    })
  })

  // ─── form attributes ──────────────────────────────────────────────────────────

  describe('form attributes', () => {
    it('forwards id to the input', () => {
      renderWithTheme(<Switch id="my-switch" />)
      expect(screen.getByRole('switch')).toHaveAttribute('id', 'my-switch')
    })

    it('forwards required to the input', () => {
      renderWithTheme(<Switch required />)
      expect(screen.getByRole('switch')).toBeRequired()
    })
  })

  // ─── variant ─────────────────────────────────────────────────────────────────

  describe('variant', () => {
    it('outside - default variant', () => {
      const { container } = renderWithTheme(<Switch />)
      // outside track wrapper height equals thumb size (OUTSIDE_THUMB.md = 22px)
      expect(container.querySelector('.sw-track')).toHaveStyle({ height: '22px' })
    })

    it('inside - track is the full pill', () => {
      const { container } = renderWithTheme(<Switch variant="inside" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '40px', height: '22px' })
    })

    it('size prop works for inside variant', () => {
      const { container } = renderWithTheme(<Switch variant="inside" size="sm" />)
      expect(container.querySelector('.sw-track')).toHaveStyle({ width: '32px', height: '18px' })
    })

    it('does not forward variant to DOM', () => {
      renderWithTheme(<Switch variant="inside" />)
      expect(root()).not.toHaveAttribute('variant')
    })
  })

  // ─── accessibility ────────────────────────────────────────────────────────────

  describe('shape', () => {
    it("draws a rounded switch in the theme's radius, kept under half of each side", () => {
      // The part's own rule: its class, the label of its styled element.
      const own = (element: Element, label: string) =>
        getStyleRulesFor(element)
          .filter((entry) => entry.selectorText.includes(label))
          .map((entry) => entry.style.borderRadius)
          .find(Boolean)
      const inside = renderWithTheme(
        <Switch variant="inside" shape="rounded" size="sm" aria-label="inside" />
      )
      expect(own(inside.container.querySelector('.sw-track')!, 'SwitchTrack')).toBe(
        'min(var(--gild-radii-md), 7px)'
      )
      expect(own(inside.container.querySelector('.sw-thumb')!, 'SwitchThumb')).toBe(
        'max(1px, calc(min(var(--gild-radii-md), 7px) - 2px))'
      )
      inside.unmount()
      const outside = renderWithTheme(<Switch shape="rounded" size="lg" aria-label="outside" />)
      expect(own(outside.container.querySelector('.sw-thumb')!, 'SwitchThumb')).toBe(
        'min(var(--gild-radii-md), 10px)'
      )
    })

    it.each([
      ['sm', 32, 18, 14],
      ['md', 40, 22, 18],
      ['lg', 44, 24, 20],
    ] as const)(
      'draws an inside %s track %ipx by %ipx, pill or rounded, its thumb %ipx',
      (size, width, height, thumb) => {
        const { container } = renderWithTheme(
          <>
            <Switch variant="inside" size={size} aria-label="pill" />
            <Switch variant="inside" shape="rounded" size={size} aria-label="rounded" />
          </>
        )
        for (const track of container.querySelectorAll('.sw-track')) {
          expect(track).toHaveStyle({ width: `${width}px`, height: `${height}px` })
        }
        for (const part of container.querySelectorAll('.sw-thumb')) {
          expect(part).toHaveStyle({ width: `${thumb}px`, height: `${thumb}px` })
        }
      }
    )
  })

  describe('icons of an inside switch', () => {
    // As at every size and shape before: an icon in the thumb is centred in it, its em the thumb's side,
    // so an icon of 0.6em is 0.6 of the thumb.
    it.each([
      ['sm', 14],
      ['md', 18],
      ['lg', 20],
    ] as const)('centres an icon in a %s thumb of %ipx, its em the thumb', (size, side) => {
      for (const shape of ['pill', 'rounded'] as const) {
        const { container, unmount } = renderWithTheme(
          <Switch
            variant="inside"
            shape={shape}
            size={size}
            icon={<svg width="0.6em" height="0.6em" aria-hidden="true" />}
            aria-label="theme"
          />
        )
        const thumb = container.querySelector('.sw-thumb')!
        expect(thumb).toHaveStyle({
          width: `${side}px`,
          height: `${side}px`,
          fontSize: `${side}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        })
        expect(container.querySelector('.sw-icon svg')).toBeInTheDocument()
        unmount()
      }
    })
  })

  describe('right to left', () => {
    it('places the thumb from the start edge and moves it toward the end, the other way', () => {
      const { container } = render(
        <div dir="rtl">
          <Switch variant="inside" marked aria-label="rtl" />
        </div>,
        { wrapper: ThemeProvider }
      )
      const thumb = container.querySelector('.sw-thumb')!
      expect(
        getStyleRulesFor(thumb).map((rule) => rule.style.getPropertyValue('inset-inline-start'))
      ).toContain('2px')
      // The rule for right to left sits in the stylesheet under :dir(rtl).
      const root = container.querySelector('label')!
      const rtl = getStyleRulesFor(root, ':dir(rtl)')
      expect(rtl.map((rule) => rule.style.getPropertyValue('transform'))).toContain(
        'translateX(-18px) translateY(-50%)'
      )
      const marks = getStyleRulesFor(root, '.sw-track-check').map((rule) =>
        rule.style.getPropertyValue('inset-inline-start')
      )
      expect(marks).toContain('2px')
    })
  })

  describe('accessibility', () => {
    it('has role="switch" on the input', () => {
      renderWithTheme(<Switch />)
      expect(screen.getByRole('switch')).toBeInTheDocument()
    })

    it('forwards aria-label to the input', () => {
      renderWithTheme(<Switch aria-label="Toggle feature" />)
      expect(screen.getByRole('switch', { name: 'Toggle feature' })).toBeInTheDocument()
    })

    it('forwards className to the root', () => {
      renderWithTheme(<Switch className="custom" />)
      expect(root()).toHaveClass('custom')
    })
  })

  // ─── Form and FormControl context ─────────────────────────────────────────────

  describe('form context', () => {
    it('takes its color from the Form, an own color winning', () => {
      renderWithTheme(
        <Form color="error">
          <Switch variant="inside" defaultChecked />
          <Switch variant="inside" defaultChecked color="info" />
        </Form>
      )
      const track = (index: number) =>
        screen.getAllByRole('switch')[index].parentElement!.querySelector('.sw-track')
      expect(track(0)).toHaveStyle({ backgroundColor: darkTheme.palette.error.dark })
      expect(track(1)).toHaveStyle({ backgroundColor: darkTheme.palette.info.dark })
    })

    it('takes its size and disabled state from the Form', () => {
      renderWithTheme(
        <Form size="lg" disabled>
          <Switch aria-label="Wifi" />
        </Form>
      )
      expect(screen.getByRole('switch')).toBeDisabled()
    })

    it('takes its id, required state and helper text from a FormControl', () => {
      renderWithTheme(
        <FormControl id="wifi" required>
          <Switch />
          <FormHelperText>Needs a network.</FormHelperText>
        </FormControl>
      )
      const input = screen.getByRole('switch')
      expect(input).toHaveAttribute('id', 'wifi')
      expect(input).toBeRequired()
      expect(input).toHaveAccessibleDescription('Needs a network.')
    })

    it('lets an own id, required state and description win', () => {
      renderWithTheme(
        <FormControl id="wifi" required>
          <Switch id="own" aria-describedby="own-help" disabled />
          <FormHelperText>Needs a network.</FormHelperText>
        </FormControl>
      )
      const input = screen.getByRole('switch')
      expect(input).toHaveAttribute('id', 'own')
      expect(input).toHaveAttribute('aria-describedby', 'own-help')
      expect(input).toBeDisabled()
    })
  })
})
