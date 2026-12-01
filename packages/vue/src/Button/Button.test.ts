import { h } from 'vue'
import { baseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Button } from './Button'

const sheet = StyleSheet.create({ own: { color: 'red' } })

describe('Button', () => {
  it('renders a button with a label', () => {
    const wrapper = mountComponent(Button, {}, { default: () => 'Go' })
    const button = wrapper.find('button')
    expect(button.text()).toBe('Go')
    expect(button.find('span').text()).toBe('Go')
    expect(button.attributes('disabled')).toBeUndefined()
    expect(button.attributes('aria-busy')).toBeUndefined()
  })

  it('is contained, primary, medium and square by default', () => {
    const rules = rulesOf(mountComponent(Button).find('button').element)
    expect(rules).toContain('background-color:var(--soroush-palette-primary-main)')
    expect(rules).toContain('color:var(--soroush-palette-primary-contrast-text)')
    expect(rules).toContain('border-radius:0')
    expect(rules).toContain('font-weight:var(--soroush-font-weights-bold)')
    expect(rules).toContain('letter-spacing:var(--soroush-letter-spacings-tight)')
    expect(rules).not.toContain('width:100%')
  })

  it('has the looks of its variants', () => {
    const outlined = rulesOf(
      mountComponent(Button, { variant: 'outlined', color: 'secondary' }).find('button').element
    )
    expect(outlined).toContain('background-color:transparent')
    expect(outlined).toContain('solid var(--soroush-palette-secondary-main)')
    const text = rulesOf(mountComponent(Button, { variant: 'text' }).find('button').element)
    expect(text).toContain('background-color:transparent')
    expect(text).toContain('solid transparent')
  })

  it('has the sizes and shapes of the theme', () => {
    const small = rulesOf(mountComponent(Button, { size: 'sm' }).find('button').element)
    const large = rulesOf(mountComponent(Button, { size: 'lg' }).find('button').element)
    expect(small).not.toBe(large)
    expect(rulesOf(mountComponent(Button, { shape: 'pill' }).find('button').element)).toContain(
      'border-radius:9999px'
    )
    expect(rulesOf(mountComponent(Button, { shape: 'rounded' }).find('button').element)).toContain(
      'border-radius:var(--soroush-radii-md)'
    )
  })

  it('fills its container', () => {
    expect(rulesOf(mountComponent(Button, { fullWidth: true }).find('button').element)).toContain(
      'width:100%'
    )
  })

  it('lets the style props win over the theme', () => {
    const themes = defineThemes(
      { light: baseTheme },
      { Button: { styleOverrides: { root: { margin: 0 } } } }
    )
    const rules = rulesOf(
      mountComponent(Button, { m: 3, width: '50%' }, {}, themes.light).find('button').element
    )
    expect(rules).toContain('margin:var(--soroush-space-3)')
    expect(rules).toContain('width:50%')
  })

  it('reads a bare boolean attribute as true', () => {
    const button = mountComponent(Button, { disabled: '', fullWidth: '', loading: undefined }).find(
      'button'
    )
    expect(button.attributes('disabled')).toBeDefined()
    expect(rulesOf(button.element)).toContain('width:100%')
  })

  it('takes its own props in kebab-case', () => {
    const wrapper = mountComponent(Button, {
      'full-width': true,
      loading: true,
      'loading-position': 'end',
    })
    expect(rulesOf(wrapper.find('button').element)).toContain('width:100%')
    expect(wrapper.findAll('button > span')[1].find('[role="progressbar"]').exists()).toBe(true)
  })

  it('shows the icons in their slots, around the label', () => {
    const wrapper = mountComponent(
      Button,
      {},
      { default: () => 'Go', startIcon: () => 'a', endIcon: () => 'b' }
    )
    expect(wrapper.find('button').element.textContent).toBe('aGob')
    expect(wrapper.findAll('button > span').map((span) => span.text())).toEqual(['a', 'Go', 'b'])
  })

  it('shows no icon without the slot', () => {
    expect(
      mountComponent(Button, {}, { default: () => 'Go' }).findAll('button > span')
    ).toHaveLength(1)
  })

  it('renders an anchor with a href', () => {
    const wrapper = mountComponent(
      Button,
      { href: '/x', target: '_blank' },
      { default: () => 'Go' }
    )
    const anchor = wrapper.find('a')
    expect(anchor.attributes()).toMatchObject({
      href: '/x',
      target: '_blank',
      rel: 'noopener noreferrer',
    })
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('keeps the rel it is given', () => {
    const anchor = mountComponent(Button, { href: '/x', target: '_blank', rel: 'author' }).find('a')
    expect(anchor.attributes('rel')).toBe('author')
  })

  it('gives no rel to a link in the same window', () => {
    expect(mountComponent(Button, { href: '/x' }).find('a').attributes('rel')).toBeUndefined()
  })

  it('calls a click listener, unless it is disabled', async () => {
    const onClick = vi.fn()
    const enabled = mountComponent(Button, { onClick })
    await enabled.find('button').trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
    const disabled = mountComponent(Button, { onClick, disabled: true })
    await disabled.find('button').trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('passes aria attributes and the other attributes to the button', () => {
    const button = mountComponent(Button, {
      'aria-label': 'go',
      'data-testid': 'b',
      name: 'n',
    }).find('button')
    expect(button.attributes()).toMatchObject({ 'aria-label': 'go', 'data-testid': 'b', name: 'n' })
  })

  describe('while loading', () => {
    it('is disabled and busy, with the label kept for assistive technology', () => {
      const wrapper = mountComponent(Button, { loading: true }, { default: () => 'Go' })
      const button = wrapper.find('button')
      expect(button.attributes('disabled')).toBeDefined()
      expect(button.attributes('aria-busy')).toBe('true')
      const [label, loader] = wrapper.findAll('button > span')
      expect(label.text()).toBe('Go')
      expect(rulesOf(label.element)).toContain('opacity:0')
      expect(loader.find('[role="progressbar"]').attributes('aria-label')).toBe('Loading')
      expect(loader.find('svg').attributes('aria-hidden')).toBe('true')
    })

    it('shows the indicator at the start', () => {
      const wrapper = mountComponent(
        Button,
        { loading: true, loadingPosition: 'start' },
        { default: () => 'Go', startIcon: () => 'a', endIcon: () => 'b' }
      )
      const spans = wrapper.findAll('button > span')
      expect(spans).toHaveLength(3)
      expect(spans[0].find('[role="progressbar"]').exists()).toBe(true)
      expect(spans[1].text()).toBe('Go')
      expect(rulesOf(spans[1].element)).not.toContain('opacity:0')
      expect(wrapper.find('button').text()).toBe('Gob')
    })

    it('shows the indicator at the end', () => {
      const wrapper = mountComponent(
        Button,
        { loading: true, loadingPosition: 'end' },
        { default: () => 'Go', startIcon: () => 'a', endIcon: () => 'b' }
      )
      const spans = wrapper.findAll('button > span')
      expect(spans[2].find('[role="progressbar"]').exists()).toBe(true)
      expect(wrapper.find('button').text()).toBe('aGo')
    })

    it('shows the indicator of its slot', () => {
      const wrapper = mountComponent(
        Button,
        { loading: true },
        { default: () => 'Go', loadingIndicator: () => h('i', { class: 'mine' }) }
      )
      expect(wrapper.find('i.mine').exists()).toBe(true)
      expect(wrapper.find('[role="progressbar"]').exists()).toBe(false)
    })
  })

  describe('slotProps and style', () => {
    it('overrides each slot', () => {
      const wrapper = mountComponent(
        Button,
        {
          class: 'c',
          style: sheet.own,
          loading: true,
          slotProps: {
            root: { className: 'root', 'data-slot': 'root' },
            label: { className: 'label', 'aria-label': 'label' },
            loader: { className: 'loader' },
          },
        },
        { default: () => 'Go', startIcon: () => 'a' }
      )
      const button = wrapper.find('button')
      expect(button.classes()).toEqual(expect.arrayContaining(['c', 'root']))
      expect(button.attributes('data-slot')).toBe('root')
      expect(rulesOf(button.element)).toContain('color:red')
      expect(wrapper.find('.label').attributes('aria-label')).toBe('label')
      expect(wrapper.find('.loader').exists()).toBe(true)
    })

    it('overrides the icons', () => {
      const wrapper = mountComponent(
        Button,
        { slotProps: { icon: { className: 'icon', style: sheet.own } } },
        { endIcon: () => 'b' }
      )
      const icon = wrapper.find('.icon')
      expect(icon.text()).toBe('b')
      expect(rulesOf(icon.element)).toContain('color:red')
    })
  })

  describe('the theme', () => {
    const themes = defineThemes({ light: baseTheme }, {
      Button: {
        defaultProps: { variant: 'outlined', color: 'secondary', size: 'lg', shape: 'pill' },
        styleOverrides: {
          root: { opacity: 0.9 },
          label: { opacity: 0.8 },
          icon: { opacity: 0.7 },
          loader: { opacity: 0.6 },
        },
        variants: [
          { props: { variant: 'outlined' }, style: { zIndex: 3 } },
          { props: { variant: 'text' }, style: { zIndex: 4 } },
        ],
      },
    } satisfies ThemeComponents)

    it('gives the default props of theme.components.Button', () => {
      const rules = rulesOf(mountComponent(Button, {}, {}, themes.light).find('button').element)
      expect(rules).toContain('solid var(--soroush-palette-secondary-main)')
      expect(rules).toContain('border-radius:9999px')
      const explicit = rulesOf(
        mountComponent(Button, { variant: 'contained', shape: 'square' }, {}, themes.light).find(
          'button'
        ).element
      )
      expect(explicit).toContain('background-color:var(--soroush-palette-secondary-main)')
      expect(explicit).toContain('border-radius:0')
    })

    it('styles each slot and the variants that match', () => {
      const wrapper = mountComponent(
        Button,
        { loading: true },
        { default: () => 'Go', startIcon: () => 'a' },
        themes.light
      )
      const rules = rulesOf(wrapper.find('button').element)
      expect(rules).toContain('opacity:0.9')
      expect(rules).toContain('z-index:3')
      expect(rules).not.toContain('z-index:4')
      const [icon, label, loader] = wrapper.findAll('button > span')
      expect(rulesOf(icon.element)).toContain('opacity:0.7')
      expect(rulesOf(label.element)).toContain('opacity:0.8')
      expect(rulesOf(loader.element)).toContain('opacity:0.6')
    })

    it('takes the defaults of the theme', () => {
      const theme = createTheme(baseTheme, {
        defaults: { buttonVariant: 'text', color: 'secondary', size: 'sm' },
      })
      const rules = rulesOf(mountComponent(Button, {}, {}, theme).find('button').element)
      expect(rules).toContain('color:var(--soroush-palette-secondary-main)')
      expect(rules).toContain('solid transparent')
    })
  })
})
