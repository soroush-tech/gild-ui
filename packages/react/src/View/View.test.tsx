import { screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { StyleSheet, styled } from '../style/styled'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { View } from '../View'
import { lastColor, overrides } from '../utils/test/overrides'
import { rootCases } from '../utils/test/rootCases'

const styles = StyleSheet.create({ half: { opacity: 0.5 } })

describe('View', () => {
  describe('children', () => {
    it('renders text children', () => {
      renderWithTheme(<View>Hello</View>)
      expect(screen.getByText('Hello')).toBeInTheDocument()
    })

    it('renders element children', () => {
      renderWithTheme(
        <View>
          <span>inner</span>
        </View>
      )
      expect(screen.getByText('inner')).toBeInTheDocument()
    })
  })

  describe('renders as div', () => {
    it('renders a div by default', () => {
      renderWithTheme(<View>el</View>)
      expect(screen.getByText('el').tagName).toBe('DIV')
    })
  })

  describe('space props - theme.space scale', () => {
    it.each([
      [1, '8px'],
      [2, '16px'],
      [3, '24px'],
    ] as const)('p={%s} resolves to %s', (token, px) => {
      renderWithTheme(<View p={token}>{px}</View>)
      expect(screen.getByText(px)).toHaveStyle({ padding: px })
    })

    it('applies margin from theme scale', () => {
      renderWithTheme(
        <View mt={2} mb={1}>
          spaced
        </View>
      )
      expect(screen.getByText('spaced')).toHaveStyle({ marginTop: '16px', marginBottom: '8px' })
    })
  })

  describe('layout props', () => {
    it('applies width and height', () => {
      renderWithTheme(
        <View width="200px" height="100px">
          sized
        </View>
      )
      expect(screen.getByText('sized')).toHaveStyle({ width: '200px', height: '100px' })
    })
  })

  describe('position props', () => {
    it('applies position and offsets', () => {
      renderWithTheme(
        <View position="absolute" top="10px" left="20px">
          pos
        </View>
      )
      expect(screen.getByText('pos')).toHaveStyle({
        position: 'absolute',
        top: '10px',
        left: '20px',
      })
    })
  })

  describe('border props', () => {
    it('applies borderRadius from theme.radii', () => {
      renderWithTheme(<View borderRadius="sm">rounded</View>)
      expect(screen.getByText('rounded')).toHaveStyle({ borderRadius: '4px' })
    })
  })

  describe('cursor prop', () => {
    it('applies cursor CSS property', () => {
      renderWithTheme(<View cursor="pointer">clickable</View>)
      expect(screen.getByText('clickable')).toHaveStyle({ cursor: 'pointer' })
    })

    it('does not forward cursor as a DOM attribute', () => {
      renderWithTheme(<View cursor="pointer">clickable</View>)
      expect(screen.getByText('clickable')).not.toHaveAttribute('cursor')
    })
  })

  describe('order prop', () => {
    it('applies order CSS property', () => {
      renderWithTheme(<View order={2}>ordered</View>)
      expect(screen.getByText('ordered')).toHaveStyle({ order: '2' })
    })

    it('does not forward order as a DOM attribute', () => {
      renderWithTheme(<View order={2}>ordered</View>)
      expect(screen.getByText('ordered')).not.toHaveAttribute('order')
    })
  })

  describe('HTML attribute passthrough', () => {
    it('forwards className', () => {
      renderWithTheme(<View className="my-view">classed</View>)
      expect(screen.getByText('classed')).toHaveClass('my-view')
    })

    it('forwards data attributes', () => {
      renderWithTheme(<View data-testid="test-view">data</View>)
      expect(screen.getByTestId('test-view')).toBeInTheDocument()
    })

    it('forwards style prop', () => {
      renderWithTheme(<View style={styles.half}>styled</View>)
      expect(screen.getByText('styled')).toHaveStyle({ opacity: '0.5' })
    })

    it('does not forward styled-system props to the DOM', () => {
      renderWithTheme(<View p={2}>no-attr</View>)
      expect(screen.getByText('no-attr')).not.toHaveAttribute('p')
    })
  })

  describe('span (layout-grid columns)', () => {
    it('takes N columns of a grid parent, and stays off the DOM', () => {
      renderWithTheme(<View span={6}>cell</View>)
      const cell = screen.getByText('cell')
      expect(cell).toHaveStyle({ gridColumn: 'span 6' })
      expect(cell).not.toHaveAttribute('span')
    })

    it('takes the whole row with span="full"', () => {
      renderWithTheme(<View span="full">row</View>)
      // The engine writes `1 / -1` as `1/-1` - the same value.
      expect(screen.getByText('row')).toHaveStyle({ gridColumn: '1/-1' })
    })
  })

  describe('layout (the page frame)', () => {
    // jsdom applies media queries against its 1024px window: the computed style is the md entry
    // (12 columns, a 24px margin and gutter).
    it("sits on the theme's frame without becoming a grid, and stays off the DOM", () => {
      renderWithTheme(<View layout>framed</View>)
      const frame = screen.getByText('framed')
      expect(frame).toHaveStyle({ paddingInline: '24px', maxWidth: 'none', display: 'block' })
      expect(getComputedStyle(frame).gridTemplateColumns).toBe('none')
      expect(frame).not.toHaveAttribute('layout')
    })

    it('takes fields for every breakpoint', () => {
      renderWithTheme(<View layout={{ margin: 0 }}>edge</View>)
      expect(screen.getByText('edge')).toHaveStyle({ paddingInline: '0px' })
    })
  })
})

describe('View style', () => {
  it('takes a list of entries, the later one winning, and drops false, null and undefined', () => {
    renderWithTheme(
      <View data-testid="root" style={[overrides.first, false, null, undefined, overrides.second]}>
        text
      </View>
    )
    expect(lastColor(screen.getByTestId('root'))).toBe('rgb(4, 5, 6)')
  })
})

describe('View overrides', () => {
  it.each(
    rootCases(
      (props) => <View data-testid="root" {...props} />,
      () => screen.getByTestId('root')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})

describe('View is the styled component itself', () => {
  it('renders the same element, with no attribute of its own, when nothing is given', () => {
    renderWithTheme(<View data-testid="root">x</View>)
    expect(screen.getByTestId('root').outerHTML).toBe('<div data-testid="root">x</div>')
  })

  it('styled again, it flattens into one element', () => {
    const Wide = styled(View)({ width: '100%' })
    renderWithTheme(
      <Wide data-testid="root">
        <i />
      </Wide>
    )
    expect(screen.getByTestId('root').tagName).toBe('DIV')
    expect(screen.getByTestId('root')).toHaveStyle({ width: '100%' })
  })

  it('styled with a target, it is a selector', () => {
    const Marked = styled(View, { target: 'marked' })({ color: 'red' })
    expect(String(Marked)).toContain('.marked')
  })
})
