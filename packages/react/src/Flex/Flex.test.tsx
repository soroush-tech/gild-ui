import { screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { Flex } from '../Flex'
import { getStyleRulesFor } from '../utils/test/getStyleRulesFor'
import { lastColor, overrides } from '../utils/test/overrides'
import { rootCases } from '../utils/test/rootCases'
import { styled } from '../style/styled'

describe('Flex', () => {
  describe('children', () => {
    it('renders text children', () => {
      renderWithTheme(<Flex>Flex Child</Flex>)
      expect(screen.getByText('Flex Child')).toBeInTheDocument()
    })

    it('renders multiple element children', () => {
      renderWithTheme(
        <Flex>
          <div>A</div>
          <div>B</div>
        </Flex>
      )
      expect(screen.getByText('A')).toBeInTheDocument()
      expect(screen.getByText('B')).toBeInTheDocument()
    })
  })

  describe('display', () => {
    it('has display: flex by default', () => {
      renderWithTheme(<Flex>flex-el</Flex>)
      expect(screen.getByText('flex-el')).toHaveStyle({ display: 'flex' })
    })
  })

  describe('flexDirection', () => {
    it('defaults to column', () => {
      renderWithTheme(<Flex>col</Flex>)
      expect(screen.getByText('col')).toHaveStyle({ flexDirection: 'column' })
    })

    it('accepts flexDirection="row"', () => {
      renderWithTheme(<Flex flexDirection="row">row</Flex>)
      expect(screen.getByText('row')).toHaveStyle({ flexDirection: 'row' })
    })

    it('accepts flexDirection="column"', () => {
      renderWithTheme(<Flex flexDirection="column">col</Flex>)
      expect(screen.getByText('col')).toHaveStyle({ flexDirection: 'column' })
    })
  })

  describe('flexbox props', () => {
    it('applies justifyContent', () => {
      renderWithTheme(<Flex justifyContent="space-between">jc</Flex>)
      expect(screen.getByText('jc')).toHaveStyle({ justifyContent: 'space-between' })
    })

    it('applies alignItems', () => {
      renderWithTheme(<Flex alignItems="center">ai</Flex>)
      expect(screen.getByText('ai')).toHaveStyle({ alignItems: 'center' })
    })
  })

  describe('gap - theme.space scale', () => {
    it.each([
      [1, '8px'],
      [2, '16px'],
      [3, '24px'],
    ] as const)('gap={%s} resolves to %s', (token, px) => {
      renderWithTheme(<Flex gap={token}>{px}</Flex>)
      expect(screen.getByText(px)).toHaveStyle({ gap: px })
    })

    it('does not forward gap as an HTML attribute', () => {
      renderWithTheme(<Flex gap={2}>no-attr</Flex>)
      expect(screen.getByText('no-attr')).not.toHaveAttribute('gap')
    })
  })

  describe('inherited View props', () => {
    it('applies space props from theme scale', () => {
      renderWithTheme(<Flex p={2}>padded</Flex>)
      expect(screen.getByText('padded')).toHaveStyle({ padding: '16px' })
    })

    it('applies layout width prop', () => {
      renderWithTheme(<Flex width="300px">sized</Flex>)
      expect(screen.getByText('sized')).toHaveStyle({ width: '300px' })
    })
  })

  describe('HTML attribute passthrough', () => {
    it('forwards className', () => {
      renderWithTheme(<Flex className="my-flex">classed</Flex>)
      expect(screen.getByText('classed')).toHaveClass('my-flex')
    })

    it('forwards data attributes', () => {
      renderWithTheme(<Flex data-testid="test-flex">data</Flex>)
      expect(screen.getByTestId('test-flex')).toBeInTheDocument()
    })

    it('does not forward styled-system props to the DOM', () => {
      renderWithTheme(<Flex p={2}>no-attr</Flex>)
      expect(screen.getByText('no-attr')).not.toHaveAttribute('p')
    })
  })

  describe('layout (theme.layout)', () => {
    // jsdom applies media queries against its 1024px window: the computed style is the md entry
    // (12 columns, a 24px margin and gutter).
    // A later parser that names a breakpoint again would move its block after the wider ones, and
    // at a wide window its reset of the frame's max width would win over the wide block.
    it('keeps the blocks of the breakpoints from the narrowest up, whatever the props name', () => {
      renderWithTheme(
        <Flex layout flexDirection={['column', 'column', 'row']}>
          ordered
        </Flex>
      )
      const widths = getStyleRulesFor(screen.getByText('ordered')).flatMap((rule) => {
        const query = rule.parentRule instanceof CSSMediaRule ? rule.parentRule.conditionText : ''
        const match = /width >= (\d+)px/.exec(query)
        return match ? [Number(match[1])] : []
      })
      expect(widths).toEqual([600, 840, 1200, 1600])
    })

    // An object that names a wide breakpoint first writes its block before `layout` writes the
    // narrower ones: at 1440px the frame of `lg` was lost to the blocks of 600px and 840px.
    it('keeps the blocks in order when a prop names a wide breakpoint first', () => {
      renderWithTheme(
        <Flex layout gap={{ xs: 4, lg: 3 }}>
          wide first
        </Flex>
      )
      const widths = getStyleRulesFor(screen.getByText('wide first')).flatMap((rule) => {
        const query = rule.parentRule instanceof CSSMediaRule ? rule.parentRule.conditionText : ''
        const match = /width >= (\d+)px/.exec(query)
        return match ? [Number(match[1])] : []
      })
      expect(widths).toEqual([600, 840, 1200, 1600])
    })

    it('puts the flex container on the page frame and keeps its own flexbox', () => {
      renderWithTheme(<Flex layout>stack</Flex>)
      const stack = screen.getByText('stack')
      expect(stack).toHaveStyle({ display: 'flex', flexDirection: 'column', paddingInline: '24px' })
      // The frame has no columns: no tracks, and no column gap of its own.
      expect(stack).not.toHaveStyle({ columnGap: '16px' })
      expect(stack).not.toHaveAttribute('layout')
    })

    it('takes flexbox and gap props as usual on the frame', () => {
      renderWithTheme(
        <Flex layout flexDirection="row" flexWrap="wrap" gap={1}>
          row
        </Flex>
      )
      expect(screen.getByText('row')).toHaveStyle({
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: '8px',
        paddingInline: '24px',
      })
    })
  })
})

describe('Flex style', () => {
  it('takes a list of entries, the later one winning, and drops false, null and undefined', () => {
    renderWithTheme(
      <Flex data-testid="root" style={[overrides.first, false, null, undefined, overrides.second]}>
        text
      </Flex>
    )
    expect(lastColor(screen.getByTestId('root'))).toBe('rgb(4, 5, 6)')
  })
})

describe('Flex overrides', () => {
  it.each(
    rootCases(
      (props) => <Flex data-testid="root" {...props} />,
      () => screen.getByTestId('root')
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})

describe('Flex is the styled component itself', () => {
  it('styled again, it flattens into one element', () => {
    const Wide = styled(Flex)({ width: '100%' })
    renderWithTheme(
      <Wide data-testid="root">
        <i />
      </Wide>
    )
    expect(screen.getByTestId('root').tagName).toBe('DIV')
    expect(screen.getByTestId('root')).toHaveStyle({ display: 'flex', width: '100%' })
  })
})
