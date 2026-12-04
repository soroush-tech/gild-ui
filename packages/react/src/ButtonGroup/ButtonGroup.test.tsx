import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { baseTheme } from '../theme/themes'
import { getStyleRules } from '../utils/test/getStyleRules'
import { lastColor, overrides } from '../utils/test/overrides'
import { Button } from '../Button'
import { ButtonGroup } from './ButtonGroup'

describe('ButtonGroup', () => {
  it('renders a labelled group of buttons', () => {
    renderWithTheme(
      <ButtonGroup aria-label="Basic button group">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    expect(screen.getByRole('group', { name: 'Basic button group' })).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })

  it('broadcasts variant and color to child buttons', () => {
    renderWithTheme(
      <ButtonGroup variant="contained" color="secondary" aria-label="group">
        <Button>One</Button>
      </ButtonGroup>
    )
    expect(screen.getByRole('button')).toHaveStyle({
      backgroundColor: baseTheme.palette.secondary.main,
    })
  })

  it('defaults child buttons to the outlined variant', () => {
    renderWithTheme(
      <ButtonGroup aria-label="group">
        <Button>One</Button>
      </ButtonGroup>
    )
    expect(screen.getByRole('button')).toHaveStyle({
      backgroundColor: 'rgba(0, 0, 0, 0)',
      borderColor: baseTheme.palette.primary.main,
    })
  })

  it('broadcasts size to child buttons', () => {
    renderWithTheme(
      <ButtonGroup size="lg" aria-label="group">
        <Button>One</Button>
      </ButtonGroup>
    )
    expect(screen.getByRole('button')).toHaveStyle({
      paddingTop: baseTheme.space[baseTheme.sizes.lg.paddingTop],
    })
  })

  it('lets explicit child props override the group', () => {
    renderWithTheme(
      <ButtonGroup variant="outlined" color="primary" disabled aria-label="group">
        <Button variant="contained" color="secondary" disabled={false}>
          Override
        </Button>
      </ButtonGroup>
    )
    const button = screen.getByRole('button')
    expect(button).toHaveStyle({ backgroundColor: baseTheme.palette.secondary.main })
    expect(button).not.toBeDisabled()
  })

  it('disables all child buttons', () => {
    renderWithTheme(
      <ButtonGroup disabled aria-label="group">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled())
  })

  it('lays out horizontally by default and vertically via orientation', () => {
    renderWithTheme(
      <ButtonGroup aria-label="horizontal" data-testid="horizontal">
        <Button>One</Button>
      </ButtonGroup>
    )
    expect(screen.getByTestId('horizontal')).toHaveStyle({ flexDirection: 'row' })

    renderWithTheme(
      <ButtonGroup orientation="vertical" aria-label="vertical" data-testid="vertical">
        <Button>One</Button>
      </ButtonGroup>
    )
    expect(screen.getByTestId('vertical')).toHaveStyle({ flexDirection: 'column' })
  })

  it('collapses adjacent borders via a stylesheet rule', () => {
    renderWithTheme(
      <ButtonGroup aria-label="group" data-testid="group">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    const groupClasses = Array.from(screen.getByTestId('group').classList)
    const allRules = Array.from(document.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules))
    const hasMergeRule = allRules.some(
      (rule) =>
        groupClasses.some((cls) => rule.cssText.includes(cls)) &&
        rule.cssText.includes(':not(:first-of-type)') &&
        rule.cssText.includes('margin-inline-start')
    )
    expect(hasMergeRule).toBe(true)
  })

  // The divider and single-button rules are asserted on the stylesheet; the corners, which jsdom
  // applies to the buttons, on their computed style.
  const groupRule = (testid: string, selectorFragment: string) => {
    const groupClasses = Array.from(screen.getByTestId(testid).classList)
    return getStyleRules().find(
      (rule) =>
        groupClasses.some((cls) => rule.cssText.includes(cls)) &&
        rule.cssText.includes(selectorFragment)
    )?.cssText
  }

  // A row's corners are logical, so they are asserted as written: jsdom resolves them left to
  // right only, and the browser test measures them in both directions.
  it('rounds the group outer corners and squares the inner ones (horizontal)', () => {
    renderWithTheme(
      <ButtonGroup borderRadius="md" aria-label="group" data-testid="group">
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </ButtonGroup>
    )
    const r = baseTheme.radii.md
    const [first, middle, last] = screen.getAllByRole('button')
    expect(first).toHaveStyle({
      borderStartStartRadius: r,
      borderEndStartRadius: r,
      borderStartEndRadius: '0px',
      borderEndEndRadius: '0px',
    })
    expect(last).toHaveStyle({
      borderStartStartRadius: '0px',
      borderEndStartRadius: '0px',
      borderStartEndRadius: r,
      borderEndEndRadius: r,
    })
    expect(middle).toHaveStyle({ borderRadius: '0px' })
  })

  it('keeps the full radius on a single-button group via :only-child', () => {
    renderWithTheme(
      <ButtonGroup borderRadius="lg" aria-label="group" data-testid="group">
        <Button>Only</Button>
      </ButtonGroup>
    )
    const only = groupRule('group', '> :only-child')
    expect(only).toContain('border-radius: var(--soroush-radii-lg)')
  })

  it('rounds the top/bottom outer corners when vertical', () => {
    renderWithTheme(
      <ButtonGroup orientation="vertical" borderRadius="sm" aria-label="group" data-testid="group">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    const r = baseTheme.radii.sm
    const [first, last] = screen.getAllByRole('button')
    expect(first).toHaveStyle({
      borderTopLeftRadius: r,
      borderTopRightRadius: r,
      borderBottomLeftRadius: '0px',
      borderBottomRightRadius: '0px',
    })
    expect(last).toHaveStyle({
      borderTopLeftRadius: '0px',
      borderTopRightRadius: '0px',
      borderBottomLeftRadius: r,
      borderBottomRightRadius: r,
    })
  })

  it('draws an opaque divider between contained buttons', () => {
    renderWithTheme(
      <ButtonGroup variant="contained" aria-label="group" data-testid="group">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    // trailing buttons get a leading-edge divider in the color's dark shade (opaque)
    const divider = groupRule('group', 'border-inline-start-color')
    expect(divider).toContain(':not(:first-of-type)')
    expect(divider).toContain('border-inline-start-color: var(--soroush-palette-primary-dark)')
    expect(divider).not.toContain('color-mix')
  })

  it('draws a translucent divider between text buttons', () => {
    renderWithTheme(
      <ButtonGroup variant="text" aria-label="group" data-testid="group">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    const divider = groupRule('group', 'border-inline-start-color')
    expect(divider).toContain(':not(:first-of-type)')
    // The engine writes a translucent token as a color-mix of the variable, about half opaque.
    expect(divider).toMatch(
      /border-inline-start-color: color-mix\(in srgb, var\(--soroush-palette-primary-main\) 50(\.\d+)?%, transparent\)/
    )
  })

  it('collapses the outlined seam to a single border by hiding the trailing leading edge', () => {
    renderWithTheme(
      <ButtonGroup variant="outlined" aria-label="group" data-testid="group">
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    // width is kept (no layout shift); only the color goes transparent
    const seam = groupRule('group', 'border-inline-start-color')
    expect(seam).toContain(':not(:first-of-type)')
    expect(seam).toMatch(/border-inline-start-color: (transparent|rgba\(0, 0, 0, 0\))/)
  })

  it('draws the divider on the top edge when vertical', () => {
    renderWithTheme(
      <ButtonGroup
        variant="contained"
        orientation="vertical"
        aria-label="group"
        data-testid="group"
      >
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    )
    const divider = groupRule('group', 'border-top-color')
    expect(divider).toContain(':not(:first-of-type)')
    expect(divider).toContain('border-top-color: var(--soroush-palette-primary-dark)')
  })

  it('stretches to full width with children sharing it', () => {
    renderWithTheme(
      <ButtonGroup fullWidth aria-label="group" data-testid="group">
        <Button>One</Button>
      </ButtonGroup>
    )
    expect(screen.getByTestId('group')).toHaveStyle({ width: '100%' })
  })

  it('overrides the root element via as', () => {
    renderWithTheme(
      <ButtonGroup as="section" aria-label="group" data-testid="group">
        <Button>One</Button>
      </ButtonGroup>
    )
    expect(screen.getByTestId('group').tagName).toBe('SECTION')
  })

  it('forwards HTML attributes without leaking custom props to the DOM', () => {
    renderWithTheme(
      <ButtonGroup fullWidth orientation="vertical" aria-label="group" data-testid="group">
        <Button>One</Button>
      </ButtonGroup>
    )
    const group = screen.getByTestId('group')
    expect(group).not.toHaveAttribute('fullWidth')
    expect(group).not.toHaveAttribute('orientation')
  })
})

describe('ButtonGroup overrides', () => {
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

  it('puts the style, class name and attributes of the root slot on its root', () => {
    renderWithTheme(
      <ButtonGroup slotProps={{ root: mark('root') }}>
        <Button>One</Button>
      </ButtonGroup>
    )
    expectMarked(screen.getByRole('group'), 'root')
  })

  it('lets the style prop win over slotProps.root.style, and joins the class names', () => {
    renderWithTheme(
      <ButtonGroup
        className="own"
        style={[false, null, undefined, overrides.second]}
        slotProps={{ root: { className: 'slot', style: overrides.first } }}
      >
        <Button>One</Button>
      </ButtonGroup>
    )
    const group = screen.getByRole('group')
    expect(group).toHaveClass('slot', 'own')
    expect(lastColor(group)).toBe('rgb(4, 5, 6)')
  })
})
