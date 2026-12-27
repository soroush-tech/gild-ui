import { h, nextTick, ref } from 'vue'
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { styleCache } from '../engine'
import { mountComponent, mountThemed, must, rulesOf } from '../testing/css'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { expectFieldOfFormControl } from '../testing/selectionControl'
import { Switch } from './Switch'

const input = () => must(document.querySelector('input'))
const root = () => must(document.querySelector('label'))
const track = () => must(document.querySelector<HTMLElement>('.sw-track'))
const thumb = () => must(document.querySelector<HTMLElement>('.sw-thumb'))
const label = () => document.querySelector('label > span:last-child')
const css = () => styleCache.extract().css

describe('Switch', () => {
  it('is a label around a hidden checkbox with the switch role, a track, its thumb and its label', () => {
    mountComponent(Switch, {}, { default: () => 'Wi-Fi' })
    expect(input().type).toBe('checkbox')
    expect(input().getAttribute('role')).toBe('switch')
    expect(input().checked).toBe(false)
    expect(track().contains(thumb())).toBe(true)
    expect(thumb().children).toHaveLength(0)
    expect(label()?.textContent).toBe('Wi-Fi')
    expect(rulesOf(root())).toContain('padding-left:8px')
    expect(rulesOf(track())).toContain('width:40px')
    expect(rulesOf(thumb())).toContain('inset-inline-start:-2px')
    expect(css()).toContain('input:checked ~ .sw-track .sw-thumb{transform:translateX(22px)')
  })

  it('mirrors right to left: the thumb from the start edge, moved toward the end', () => {
    mountComponent(Switch, { variant: 'inside', marked: true })
    expect(rulesOf(thumb())).toContain('inset-inline-start:2px')
    expect(css()).toContain('input:checked ~ .sw-track .sw-thumb{transform:translateX(18px)')
    expect(css()).toMatch(/:dir\(rtl\)[^{]*\{[^}]*transform:translateX\(-18px\)/)
    expect(css()).toMatch(/\.sw-track-check\{[^}]*inset-inline-start:2px/)
    expect(css()).toMatch(/\.sw-track-x\{[^}]*inset-inline-end:2px/)
  })

  it('keeps its own state from defaultChecked, and tells of each toggle', async () => {
    const onChange = vi.fn()
    const onUpdate = vi.fn()
    mountComponent(Switch, { defaultChecked: true, onChange, 'onUpdate:modelValue': onUpdate })
    expect(input().checked).toBe(true)
    input().click()
    await nextTick()
    expect(input().checked).toBe(false)
    expect(onUpdate).toHaveBeenLastCalledWith(false)
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('follows v-model, and stays as checked says when the app does not change it', async () => {
    const on = ref(false)
    mountThemed(() => [
      h(Switch, {
        modelValue: on.value,
        'onUpdate:modelValue': (value: boolean) => {
          on.value = value
        },
      }),
      h(Switch, { checked: true }),
    ])
    const [model, fixed] = Array.from(document.querySelectorAll('input'))
    model.click()
    fixed.click()
    await nextTick()
    expect(on.value).toBe(true)
    expect(model.checked).toBe(true)
    expect(fixed.checked).toBe(true)
  })

  it('toggles on Enter, after the app hears the key, and not on other keys', async () => {
    const onKeydown = vi.fn()
    const onUpdate = vi.fn()
    mountComponent(Switch, { onKeydown, 'onUpdate:modelValue': onUpdate })
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'a', cancelable: true }))
    expect(onUpdate).not.toHaveBeenCalled()
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    input().dispatchEvent(enter)
    expect(enter.defaultPrevented).toBe(true)
    expect(onKeydown).toHaveBeenCalledTimes(2)
    expect(onUpdate).toHaveBeenCalledWith(true)
  })

  it('toggles on Enter with no listener of the app', () => {
    const onUpdate = vi.fn()
    mountComponent(Switch, { 'onUpdate:modelValue': onUpdate })
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(onUpdate).toHaveBeenCalledWith(true)
  })

  it('draws the marks in the thumb outside, and on the track inside', () => {
    mountComponent(Switch, { marked: true })
    expect(thumb().querySelector('.sw-icon svg')).not.toBeNull()
    expect(thumb().querySelector('.sw-checked-icon svg')).not.toBeNull()
    expect(track().querySelector('.sw-track-check')).toBeNull()
    document.body.innerHTML = ''
    mountComponent(Switch, { marked: true, variant: 'inside' })
    expect(track().querySelector('.sw-track-check svg')).not.toBeNull()
    expect(track().querySelector('.sw-track-x svg')).not.toBeNull()
    expect(thumb().children).toHaveLength(0)
    expect(rulesOf(track())).toContain('border-radius:999px')
    expect(rulesOf(root())).not.toContain('padding-left')
  })

  it("draws a rounded switch in the theme's radius, kept under half of each side", () => {
    mountComponent(Switch, { variant: 'inside', shape: 'rounded', size: 'sm' })
    expect(rulesOf(track())).toContain('border-radius:min(var(--gild-radii-md), 7px)')
    expect(rulesOf(must(document.querySelector('.sw-thumb')))).toContain(
      'border-radius:max(1px, calc(min(var(--gild-radii-md), 7px) - 2px))'
    )
  })

  it("draws an unchecked track in the controls' track colour, edged in it in a surface", () => {
    mountComponent(Switch, { variant: 'inside' })
    expect(rulesOf(track())).toContain('background-color:var(--gild-control-track)')
    expect(rulesOf(track())).not.toContain('box-shadow:inset')
    document.body.innerHTML = ''
    mountComponent(Switch, { variant: 'inside', bg: 'paper' })
    expect(rulesOf(track())).toContain('background-color:var(--gild-background-paper)')
    expect(rulesOf(track())).toContain('box-shadow:inset 0 0 0 1px var(--gild-control-track)')
    // Checked, the track is its colour alone.
    expect(css()).toMatch(/input:checked ~ \.sw-track\{[^}]*box-shadow:none/)
  })

  it('draws a checked switch with no color in palette.default: a dark track, a light thumb', () => {
    mountComponent(Switch, { variant: 'inside' })
    expect(css()).toContain(
      'input:checked ~ .sw-track{background-color:var(--gild-palette-default-dark)'
    )
    expect(css()).toMatch(
      /input:checked ~ \.sw-track \.sw-thumb\{background-color:var\(--gild-palette-default-light\)/
    )
    expect(css()).toContain('.sw-checked-icon{color:var(--gild-palette-default-contrast-text)')
    // Off, the thumb's mark is the track's colour.
    expect(css()).toContain('.sw-icon{color:var(--gild-control-track)')
  })

  it('keeps a fixed thumb or track as it is off, given or from the theme', () => {
    mountComponent(Switch, { variant: 'inside', hasFixedThumb: true })
    expect(css()).toMatch(
      /input:checked ~ \.sw-track \.sw-thumb\{background-color:var\(--gild-control-thumb\)/
    )
    document.body.innerHTML = ''
    mountComponent(
      Switch,
      { variant: 'inside' },
      {},
      {
        ...darkTheme,
        components: { Switch: { defaultProps: { hasFixedTrack: true } } },
      }
    )
    expect(css()).toContain('input:checked ~ .sw-track{background-color:var(--gild-control-track)')
    // With the track alone fixed, the thumb is the color's main.
    expect(css()).toMatch(
      /input:checked ~ \.sw-track \.sw-thumb\{[^}]*background-color:var\(--gild-palette-default-main\)/
    )
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    const theme = createTheme(darkTheme, {})
    mountComponent(
      Switch,
      { variant: 'inside' },
      {},
      {
        ...theme,
        components: { Switch: { defaultProps: { color: 'info' } } },
      }
    )
    expect(css()).toContain(
      'input:checked ~ .sw-track{background-color:var(--gild-palette-info-dark)'
    )
  })

  it('takes its thumb icons as slots, and the variant of the theme', () => {
    const theme = createTheme(darkTheme, { defaults: { switchVariant: 'inside' } })
    mountComponent(
      Switch,
      { marked: true },
      { icon: () => h('i', { class: 'off' }), checkedIcon: () => h('i', { class: 'on' }) },
      theme
    )
    expect(thumb().querySelector('.sw-icon > i.off')).not.toBeNull()
    expect(thumb().querySelector('.sw-checked-icon > i.on')).not.toBeNull()
    expect(track().querySelector('.sw-track-check')).not.toBeNull()
  })

  it('takes its field from the FormControl and the Form around it, its own props first', async () => {
    await expectFieldOfFormControl(() => h(Switch, null, () => 'Wi-Fi'), {
      id: 'wifi',
      color: 'error',
    })
    expect(css()).toContain('background-color:var(--gild-palette-error-dark)')
    expect(rulesOf(track())).toContain('width:46px')
    expect(rulesOf(must(label()))).toContain('color:var(--gild-text-primary)')
    document.body.innerHTML = ''
    mountThemed(() =>
      h(FormControl, { id: 'wifi' }, () => [
        h(Switch, { id: 'own', color: 'success', 'aria-describedby': 'mine' }),
        h(FormHelperText, null, () => 'Help'),
      ])
    )
    await nextTick()
    expect(input().id).toBe('own')
    expect(input().getAttribute('aria-describedby')).toBe('mine')
    expect(css()).toContain('background-color:var(--gild-palette-success-dark)')
  })

  it('puts data and aria on the input, class, style props, edge and style on the root, and takes slotProps', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.25 }, thumb: { margin: 0 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Switch: { styleOverrides: { track: { outlineWidth: 0 } } } }
    )
    mountComponent(
      Switch,
      {
        class: 'mine',
        style: sheet.own,
        edge: 'end',
        bg: 'paper',
        mb: 1,
        'data-testid': 'switch',
        slotProps: {
          root: { className: 'slot' },
          input: { 'data-slot': 'input' },
          track: { className: 'own-track' },
          thumb: { style: sheet.thumb },
        },
      },
      {},
      themes.light
    )
    expect(root().classList).toContain('mine')
    expect(root().classList).toContain('slot')
    expect(rulesOf(root())).toContain('opacity:0.25')
    expect(rulesOf(root())).toContain('margin-inline-end:-8px')
    expect(rulesOf(root())).toContain('margin-bottom:var(--gild-space-1)')
    expect(input().getAttribute('data-testid')).toBe('switch')
    expect(input().getAttribute('data-slot')).toBe('input')
    expect(track().classList).toContain('own-track')
    expect(rulesOf(track())).toContain('outline-width:0')
    expect(css()).toContain('background-color:var(--gild-background-paper)')
    expect(rulesOf(thumb())).toContain('margin:0')
  })
})
