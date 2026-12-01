import { StyleSheet } from '@gild-ui/react-native'
import { hostsOf, painted } from '../../vitest.react-native'
import { darkSyntax, renderThemed, withComponents } from '../testing/render'
import { CodeBlock, syntaxDark, syntaxLight } from '.'

const { first, second } = StyleSheet.create({ first: { opacity: 0.1 }, second: { opacity: 0.2 } })

describe('CodeBlock', () => {
  it('draws the code in a surface that scrolls sideways', () => {
    const { container } = renderThemed(<CodeBlock>const x = 1</CodeBlock>)
    expect(container.textContent).toBe('const x = 1')
    expect(hostsOf('ScrollView')[0]).toMatchObject({ horizontal: true })
  })

  it('sets the code in the monospace font, in the colour of plain code of the theme', () => {
    renderThemed(<CodeBlock>x</CodeBlock>)
    const text = hostsOf('Text').at(-1) ?? {}
    expect(painted(text)).toMatchObject({ color: syntaxLight.base, fontFamily: 'Menlo' })
  })

  it('takes the colours of the syntax of the theme it is under', () => {
    renderThemed(<CodeBlock>x</CodeBlock>, darkSyntax)
    expect(painted(hostsOf('Text').at(-1) ?? {}).color).toBe(syntaxDark.base)
  })

  it('draws the surface with the terminal background and the border of the theme', () => {
    renderThemed(<CodeBlock>x</CodeBlock>)
    expect(painted(hostsOf('View')[1])).toMatchObject({ borderWidth: 1, borderRadius: 8 })
  })

  it('takes the style and attributes of its slots, and the style prop wins over the root slot', () => {
    renderThemed(
      <CodeBlock
        style={second}
        slotProps={{
          root: { style: first, 'aria-label': 'block' },
          surface: { style: first, 'aria-label': 'surface' },
        }}
      >
        x
      </CodeBlock>
    )
    const [root, surface] = hostsOf('View')
    expect(root).toMatchObject({ 'aria-label': 'block' })
    expect(painted(root).opacity).toBe(0.2)
    expect(surface).toMatchObject({ 'aria-label': 'surface' })
    expect(painted(surface).opacity).toBe(0.1)
  })

  it('styles its slots through theme.components.CodeBlock', () => {
    renderThemed(
      <CodeBlock>x</CodeBlock>,
      withComponents({
        CodeBlock: { styleOverrides: { root: { opacity: 0.9 }, surface: { opacity: 0.8 } } },
      })
    )
    const [root, surface] = hostsOf('View')
    expect(painted(root).opacity).toBe(0.9)
    expect(painted(surface).opacity).toBe(0.8)
  })
})
