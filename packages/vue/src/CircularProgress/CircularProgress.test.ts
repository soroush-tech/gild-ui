import { StyleSheet } from '..'
import { styleCache } from '../engine'
import { mountComponent, rulesOf } from '../testing/css'
import { CircularProgress } from '.'

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

describe('CircularProgress', () => {
  it('is a progressbar named Loading, with a ring drawn in a hidden svg', () => {
    const root = mountComponent(CircularProgress).find('span')
    expect(root.attributes()).toMatchObject({ role: 'progressbar', 'aria-label': 'Loading' })
    expect(root.attributes('aria-valuenow')).toBeUndefined()
    const svg = root.find('svg')
    expect(svg.attributes()).toMatchObject({
      viewBox: '0 0 44 44',
      width: '100%',
      height: '100%',
      'aria-hidden': 'true',
    })
    const circles = svg.findAll('circle')
    expect(circles).toHaveLength(1)
    expect(circles[0].attributes()).toMatchObject({
      cx: '22',
      cy: '22',
      r: '18.4',
      'stroke-width': '3.6',
    })
  })

  it('turns and draws a dash that grows and shrinks while indeterminate', () => {
    const wrapper = mountComponent(CircularProgress)
    const [, name] = /animation:(keyframes-\w+) 1\.4s linear/.exec(
      rulesOf(wrapper.find('span').element)
    ) ?? ['', 'none']
    expect(styleCache.extract().css).toContain(`@keyframes ${name}{`)
    const circle = rulesOf(wrapper.find('circle').element)
    expect(circle).toContain('stroke-dasharray:80px, 200px')
    expect(circle).toMatch(/animation:keyframes-\w+ 1\.4s ease-in-out/)
    expect(
      rulesOf(mountComponent(CircularProgress, { disableShrink: true }).find('circle').element)
    ).not.toContain('animation')
  })

  it('draws the arc of its value, and says its value, while determinate', () => {
    const wrapper = mountComponent(CircularProgress, {
      variant: 'determinate',
      value: 25,
      min: 0,
      max: 50,
      easing: 'ease',
    })
    expect(wrapper.find('span').attributes()).toMatchObject({
      'aria-valuenow': '25',
      'aria-valuemin': '0',
      'aria-valuemax': '50',
    })
    expect(rulesOf(wrapper.find('span').element)).not.toContain('animation')
    const circle = rulesOf(wrapper.find('circle').element)
    expect(circle).toContain('transition:stroke-dashoffset 0.3s ease')
    expect(circle).toMatch(/stroke-dashoffset:57\.8\d*px/)
  })

  it('keeps turning when spinning', () => {
    const root = mountComponent(CircularProgress, {
      variant: 'determinate',
      spinning: true,
      easing: 'ease-in',
    }).find('span')
    expect(rulesOf(root.element)).toMatch(/animation:keyframes-\w+ 1\.4s ease-in infinite/)
  })

  it('draws a track behind the arc, with the thickness given', () => {
    const circles = mountComponent(CircularProgress, { showTrack: true, thickness: 4 }).findAll(
      'circle'
    )
    expect(circles).toHaveLength(2)
    expect(circles[0].attributes('stroke-width')).toBe('4')
    expect(rulesOf(circles[0].element)).toContain('opacity:0.2')
  })

  it('takes its color and its size', () => {
    const rules = (props: Record<string, unknown>) =>
      rulesOf(mountComponent(CircularProgress, props).find('span').element)
    expect(rules({})).toContain('color:var(--gild-palette-primary-main)')
    expect(rules({})).toContain('width:40px')
    expect(rules({ color: 'error', size: '3rem' })).toContain(
      'color:var(--gild-palette-error-main)'
    )
    expect(rules({ size: '3rem' })).toContain('height:3rem')
    expect(rules({ color: 'inherit' })).not.toMatch(/(^|[;{])color:/)
  })

  it('keeps its own props off the elements and passes the attributes', () => {
    const root = mountComponent(CircularProgress, {
      variant: 'determinate',
      value: 10,
      thickness: 2,
      m: 1,
      'data-x': '1',
      'aria-label': 'Uploading',
    }).find('span')
    const attributes = root.attributes()
    expect(attributes).toMatchObject({ 'data-x': '1', 'aria-label': 'Uploading' })
    for (const name of ['variant', 'thickness', 'value', 'size', 'color', 'm', 'easing']) {
      expect(attributes).not.toHaveProperty(name)
    }
    const circle = root.find('circle').attributes()
    for (const name of ['variant', 'circumference', 'dashoffset', 'easing']) {
      expect(circle).not.toHaveProperty(name)
    }
    expect(rulesOf(root.element)).toContain('margin:var(--gild-space-1)')
  })

  it('takes a class, a style and the overrides of its slots', () => {
    const wrapper = mountComponent(CircularProgress, {
      class: 'mine',
      style: sheet.own,
      showTrack: true,
      slotProps: {
        track: { className: 'track', 'data-slot': 'track' },
        circle: { className: 'circle', style: sheet.own },
      },
    })
    const root = wrapper.find('span')
    expect(root.classes()).toContain('mine')
    expect(rulesOf(root.element)).toContain('opacity:0.5')
    const [track, circle] = wrapper.findAll('circle')
    expect(track.classes()).toContain('track')
    expect(track.attributes('data-slot')).toBe('track')
    expect(circle.classes()).toContain('circle')
    expect(rulesOf(circle.element)).toContain('opacity:0.5')
  })
})
