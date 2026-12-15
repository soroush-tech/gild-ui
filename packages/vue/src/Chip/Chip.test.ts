import { h } from 'vue'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet, type ThemeComponents } from '..'
import { mountComponent, rulesOf } from '../testing/css'
import { Chip } from './Chip'

const rootOf = (wrapper: ReturnType<typeof mountComponent>) => wrapper.find('div')

describe('Chip', () => {
  it('is a filled pill of the default color, its label a span in a span', () => {
    const wrapper = mountComponent(Chip, { label: 'Design' })
    const root = rootOf(wrapper)
    const rules = rulesOf(root.element)
    expect(rules).toContain('display:inline-flex')
    expect(rules).toContain('border-radius:9999px')
    expect(rules).toContain('background-color:var(--gild-palette-default-main)')
    expect(rules).toContain('color:var(--gild-palette-default-contrast-text)')
    const body = root.find('span')
    expect(body.attributes()).not.toHaveProperty('tabindex')
    expect(body.attributes()).not.toHaveProperty('type')
    expect(body.text()).toBe('Design')
    expect(rulesOf(body.element.children[0])).toContain('text-overflow:ellipsis')
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.html()).not.toContain('<!--')
  })

  it('outlines an outlined chip in its color, rounds a rounded one, and dims a disabled one', () => {
    const outlined = rulesOf(
      rootOf(
        mountComponent(Chip, {
          label: 'x',
          variant: 'outlined',
          color: 'primary',
          shape: 'rounded',
          borderRadius: 'lg',
          size: 'sm',
          disabled: true,
        })
      ).element
    )
    expect(outlined).toContain(
      'border:var(--gild-border-widths-thin) solid var(--gild-palette-primary-main)'
    )
    expect(outlined).toContain('color:var(--gild-palette-primary-main)')
    expect(outlined).toContain('border-radius:var(--gild-radii-lg)')
    expect(outlined).toContain('opacity:0.5')
  })

  it('is a button given a click listener, which it calls', async () => {
    const onClick = vi.fn()
    const wrapper = mountComponent(Chip, { label: 'Open', onClick })
    const body = wrapper.find('button')
    expect(body.attributes('type')).toBe('button')
    expect(rulesOf(body.element)).toContain('cursor:pointer')
    await body.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
    const off = mountComponent(Chip, { label: 'Open', onClick, disabled: true }).find('button')
    expect(off.attributes()).toHaveProperty('disabled')
  })

  it('takes a label, an icon or an avatar of its slots, the avatar in place of the icon', () => {
    const withIcon = rootOf(
      mountComponent(Chip, {}, { label: () => h('b', 'Bold'), icon: () => h('i', 'icon') })
    )
    const [icon, label] = withIcon.find('span').element.children
    expect(icon.innerHTML).toBe('<i>icon</i>')
    expect(rulesOf(icon)).toContain('flex-shrink:0')
    expect(label.innerHTML).toBe('<b>Bold</b>')
    const withAvatar = rootOf(
      mountComponent(
        Chip,
        { label: 'x' },
        { icon: () => h('i', 'icon'), avatar: () => h('img', { alt: '' }) }
      )
    )
    const [avatar, ...rest] = withAvatar.find('span').element.children
    expect(avatar.querySelector('img')).not.toBeNull()
    expect(rulesOf(avatar)).toContain('margin-inline-start:-0.25em')
    expect(rest).toHaveLength(1)
  })

  it('deletes through its control, out of the tab order and named by deleteLabel', async () => {
    const onDelete = vi.fn()
    const wrapper = mountComponent(Chip, { label: 'Tag', onDelete, deleteLabel: 'Remove Tag' })
    const remove = wrapper.find('button')
    expect(remove.attributes()).toMatchObject({
      type: 'button',
      tabindex: '-1',
      'aria-label': 'Remove Tag',
    })
    expect(remove.find('svg').exists()).toBe(true)
    await remove.trigger('click')
    expect(onDelete).toHaveBeenCalledOnce()
  })

  it('deletes on Backspace and Delete from a body that takes the focus', async () => {
    const onDelete = vi.fn()
    const body = rootOf(mountComponent(Chip, { label: 'Tag', onDelete })).find('span')
    expect(body.attributes('tabindex')).toBe('0')
    await body.trigger('keydown', { key: 'Enter' })
    expect(onDelete).not.toHaveBeenCalled()
    await body.trigger('keydown', { key: 'Backspace' })
    await body.trigger('keydown', { key: 'Delete' })
    expect(onDelete).toHaveBeenCalledTimes(2)
    expect(onDelete.mock.calls[0][0]).toBeInstanceOf(KeyboardEvent)
    const disabled = rootOf(mountComponent(Chip, { label: 'Tag', onDelete, disabled: true }))
    expect(disabled.find('span').attributes()).not.toHaveProperty('tabindex')
    expect(disabled.find('button').attributes()).toHaveProperty('disabled')
  })

  it('leaves the keys alone without a delete listener', async () => {
    const onClick = vi.fn()
    const body = mountComponent(Chip, { label: 'Tag', onClick }).find('button')
    const event = new KeyboardEvent('keydown', { key: 'Backspace', cancelable: true })
    body.element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('takes its defaults from the theme', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Chip: {
        defaultProps: { variant: 'outlined', color: 'secondary', deleteLabel: 'Remove' },
      },
    } satisfies ThemeComponents)
    const wrapper = mountComponent(Chip, { label: 'x', onDelete: () => {} }, {}, themes.light)
    expect(rulesOf(rootOf(wrapper).element)).toContain('color:var(--gild-palette-secondary-main)')
    expect(wrapper.find('button').attributes('aria-label')).toBe('Remove')
  })

  it('puts its class, style and space props on the root, and data-* and aria-* on the body', () => {
    const sheet = StyleSheet.create({ own: { color: 'red' } })
    const root = rootOf(
      mountComponent(Chip, {
        label: 'x',
        class: 'a',
        style: sheet.own,
        m: 2,
        'data-testid': 'chip',
        'aria-describedby': 'hint',
      })
    )
    expect(root.classes()).toContain('a')
    const rules = rulesOf(root.element)
    expect(rules).toContain('color:red')
    expect(rules).toContain('margin:var(--gild-space-2)')
    expect(root.attributes()).not.toHaveProperty('data-testid')
    expect(root.find('span').attributes()).toMatchObject({
      'data-testid': 'chip',
      'aria-describedby': 'hint',
    })
  })

  it('gives each slot its slotProps and the theme its styleOverrides', () => {
    const themes = defineThemes({ light: darkTheme }, {
      Chip: { styleOverrides: { label: { letterSpacing: '1px' }, deleteIcon: { padding: 0 } } },
    } satisfies ThemeComponents)
    const wrapper = mountComponent(
      Chip,
      {
        label: 'x',
        onDelete: () => {},
        slotProps: {
          root: { 'data-part': 'root' },
          body: { 'data-part': 'body' },
          label: { className: 'label' },
          icon: { 'data-part': 'icon' },
          deleteIcon: { 'data-part': 'delete' },
        },
      },
      { icon: () => 'i' },
      themes.light
    )
    const root = rootOf(wrapper)
    expect(root.attributes('data-part')).toBe('root')
    const body = root.find('[data-part="body"]')
    const [icon, label] = body.element.children
    expect(icon.getAttribute('data-part')).toBe('icon')
    expect(label.classList).toContain('label')
    expect(rulesOf(label)).toContain('letter-spacing:1px')
    expect(rulesOf(label)).toContain('white-space:nowrap')
    expect(rulesOf(wrapper.find('[data-part="delete"]').element)).toContain('padding:0')
  })
})
