import { h } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { StyleSheet } from '@gild-ui/vue'
import { getStyleCache } from '@gild-ui/vue/engine'
import { createTheme } from '@gild-ui/core/theme'
import { mountComponent, rulesOf, theme, withComponents } from '../testing/css'
import { CodeBlock, syntaxDark } from '.'

const draw = (props: Record<string, unknown> = {}, code = 'const x = 1\n\n') =>
  mountComponent(CodeBlock, props, { default: () => code })

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  vi.useFakeTimers()
  writeText.mockReset()
  writeText.mockResolvedValue()
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
})
afterEach(() => {
  vi.useRealTimers()
})

describe('CodeBlock', () => {
  it('draws the code in a focusable surface with a copy button', () => {
    const wrapper = draw()
    expect(wrapper.find('pre').text()).toBe('const x = 1')
    expect(wrapper.find('pre').attributes('tabindex')).toBe('0')
    expect(wrapper.find('button').attributes('aria-label')).toBe('Copy code')
  })

  it('takes the colours of the syntax of the theme', () => {
    const rules = rulesOf(draw().find('pre').element)
    expect(rules).toContain('color:var(--gild-syntax-base)')
    expect(rules).toContain('font-family:var(--gild-syntax-font)')
    expect(getStyleCache().extract().css).toContain(
      'hljs-selector-attr{color:var(--gild-syntax-keyword)'
    )
  })

  it('re-tints with the syntax of the theme it is under', () => {
    mountComponent(
      CodeBlock,
      {},
      { default: () => 'x' },
      createTheme(theme, { syntax: syntaxDark })
    )
    expect(getStyleCache().extract().css).toContain(syntaxDark.keyword)
  })

  it('copies the code without its trailing newlines', async () => {
    const wrapper = draw()
    await wrapper.find('button').trigger('click')
    expect(writeText).toHaveBeenCalledWith('const x = 1')
  })

  it('confirms the copy for two seconds, and a second copy restarts the time', async () => {
    const wrapper = draw()
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(wrapper.find('button').attributes('aria-label')).toBe('Copied')
    vi.advanceTimersByTime(1500)
    await wrapper.find('button').trigger('click')
    await flushPromises()
    vi.advanceTimersByTime(1500)
    await flushPromises()
    expect(wrapper.find('button').attributes('aria-label')).toBe('Copied')
    vi.advanceTimersByTime(600)
    await flushPromises()
    expect(wrapper.find('button').attributes('aria-label')).toBe('Copy code')
  })

  it('does nothing without code to copy, or without a clipboard, or when the write is refused', async () => {
    await draw({}, '\n').find('button').trigger('click')
    expect(writeText).not.toHaveBeenCalled()

    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
    await draw().find('button').trigger('click')

    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    writeText.mockRejectedValue(new Error('denied'))
    const wrapper = draw()
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(wrapper.find('button').attributes('aria-label')).toBe('Copy code')
  })

  it('stops the pending reset when it is removed', async () => {
    const wrapper = draw()
    await wrapper.find('button').trigger('click')
    await flushPromises()
    // Counted from what is pending, as the page's style elements queue tasks of their own.
    const pending = vi.getTimerCount()
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(pending - 1)
  })

  it('takes the style, class and attributes of its slots', () => {
    const { first, second } = StyleSheet.create({
      first: { color: 'red' },
      second: { color: 'blue' },
    })
    const wrapper = draw({
      style: second,
      class: 'own',
      'data-own': 'x',
      slotProps: {
        root: { style: first, className: 'root-slot', 'data-root': 'a' },
        surface: { style: first, className: 'surface-slot', 'aria-label': 'code' },
      },
    })
    const root = wrapper.find('.own').element
    expect(root.classList.contains('root-slot')).toBe(true)
    expect(root.getAttribute('data-root')).toBe('a')
    expect(root.getAttribute('data-own')).toBe('x')
    const rules = rulesOf(root)
    expect(rules.lastIndexOf('color:blue')).toBeGreaterThan(rules.lastIndexOf('color:red'))
    const surface = wrapper.find('.surface-slot')
    expect(surface.attributes('aria-label')).toBe('code')
    expect(rulesOf(surface.element)).toContain('color:red')
  })

  it('draws highlighted markup as it is given', () => {
    const wrapper = mountComponent(
      CodeBlock,
      {},
      { default: () => h('code', null, [h('span', { class: 'hljs-keyword' }, 'const')]) }
    )
    expect(wrapper.find('pre .hljs-keyword').text()).toBe('const')
  })

  it('styles its slots through theme.components.CodeBlock', () => {
    const themed = withComponents({
      CodeBlock: { styleOverrides: { root: { opacity: 0.9 }, surface: { letterSpacing: '2px' } } },
    })
    const wrapper = mountComponent(CodeBlock, {}, { default: () => 'x' }, themed)
    expect(rulesOf(wrapper.find('pre').element)).toContain('letter-spacing:2px')
    expect(rulesOf(wrapper.find('pre').element.parentElement ?? wrapper.element)).toContain(
      'opacity:0.9'
    )
  })
})
