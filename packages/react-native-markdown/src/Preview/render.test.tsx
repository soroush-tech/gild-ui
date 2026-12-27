import type { ElementContent } from 'hast'
import { hostsOf } from '#root/vitest.react-native'
import { phoneTheme as theme, renderThemed } from '../testing/render'
import { phoneText, renderContent } from './render'

const element = (
  tagName: string,
  children: ElementContent[] = [],
  properties = {}
): ElementContent => ({
  type: 'element',
  tagName,
  properties,
  children,
})
const text = (value: string): ElementContent => ({ type: 'text', value })
const comment: ElementContent = { type: 'comment', value: 'ignored' }

const draw = (nodes: ElementContent[]) =>
  renderThemed(<>{renderContent(nodes, { slotProps: {}, accent: 'primary', theme }, {})}</>)

describe('renderContent', () => {
  it('draws nothing for a node that is not text or an element', () => {
    const { container } = draw([
      text('a'),
      comment,
      element('em', [comment, text('b')]),
      element('pre', [element('code', [comment, text('c')])]),
    ])
    expect(container.textContent).toBe('abc')
  })

  it('draws an image with no description with an empty one', () => {
    draw([element('img', [], { src: 'https://example.com/a.png' })])
    expect(hostsOf('Image')[0]).toMatchObject({ alt: '' })
  })
})

describe('phoneText', () => {
  it('gives a line height of a variant with no size as zero points of size, and keeps the other props', () => {
    expect(phoneText({ variant: 'inherit', lineHeight: 'base' }, theme)).toEqual({
      lineHeight: Math.round(theme.fontSizes[0] * theme.lineHeights.base),
      variant: 'inherit',
    })
  })
})
