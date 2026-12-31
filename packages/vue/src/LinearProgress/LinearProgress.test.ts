import { StyleSheet } from '..'
import { h, nextTick, ref } from 'vue'
import { getStyleCache } from '../engine'
import { mountComponent, mountThemed, rulesOf, written } from '../testing/css'
import { LinearProgress } from '.'

const sheet = StyleSheet.create({ own: { opacity: 0.5 } })

const parts = (props: Record<string, unknown> = {}) => {
  const root = mountComponent(LinearProgress, props).find('span')
  return { root, children: root.findAll(':scope > span') }
}

describe('LinearProgress', () => {
  it('is an indeterminate progressbar named Loading: a track and two moving bars', () => {
    const { root, children } = parts()
    expect(root.attributes()).toMatchObject({ role: 'progressbar', 'aria-label': 'Loading' })
    expect(root.attributes('aria-valuenow')).toBeUndefined()
    expect(children).toHaveLength(3)
    expect(rulesOf(children[0].element)).toContain('background-color:var(--gild-control-track)')
    expect(rulesOf(children[1].element)).toMatch(
      /animation-duration:2100ms;.*animation-delay:1150ms;animation-iteration-count:infinite;/
    )
    expect(rulesOf(children[2].element)).toMatch(
      /animation-name:keyframes-\w+;animation-duration:2100ms;/
    )
  })

  // The steps of the animation an element runs, as the engine wrote them: each offset and its declarations.
  const stepsOf = (element: Element) => {
    const name = /animation-name:(keyframes-\w+)/.exec(rulesOf(element))![1]
    const { css } = getStyleCache().extract()
    const body = new RegExp(String.raw`@keyframes ${name}\{((?:[^{}]*\{[^}]*\})*)\}`).exec(css)![1]
    return Object.fromEntries(
      [...body.matchAll(/([\d.]+%)\{([^}]*)\}/g)].map(([, offset, step]) => [offset, step])
    )
  }

  it('moves the bars and the dots of a buffer by a transform and an opacity alone', () => {
    const [, secondary, bar] = parts().children
    const [dash] = parts({ variant: 'determinate', buffer: true, value: 30 }).children
    for (const part of [secondary, bar, dash]) {
      for (const step of Object.values(stepsOf(part.element))) {
        const properties = step
          .split(';')
          .filter(Boolean)
          .map((line) => line.split(':')[0])
        expect(properties.every((p) => p === 'transform' || p === 'opacity')).toBe(true)
      }
    }
    expect(stepsOf(bar.element)['0%']).toBe('transform:translateX(-67.5%) scaleX(0.35);')
    expect(stepsOf(bar.element)['60%']).toBe('transform:translateX(95%) scaleX(0.9);')
    expect(stepsOf(secondary.element)['0%']).toBe('transform:translateX(-150%) scaleX(2);')
    expect(stepsOf(secondary.element)['60%']).toBe('transform:translateX(57.5%) scaleX(0.01);')
    expect(stepsOf(dash.element)['100%']).toBe('opacity:1;transform:translateX(-200px);')
    expect(rulesOf(bar.element)).toContain('left:0;width:100%;')
  })

  it('shows its value as a shifted bar, and says it, while determinate', () => {
    const { root, children } = parts({ variant: 'determinate', value: 150, min: 0, max: 200 })
    expect(root.attributes()).toMatchObject({
      'aria-valuenow': '150',
      'aria-valuemin': '0',
      'aria-valuemax': '200',
    })
    expect(children).toHaveLength(2)
    const bar = rulesOf(children[1].element)
    expect(bar).toMatch(/transform:translateX\(calc\(var\(--gild-value-\w+, 75%\) - 100%\)\)/)
    expect(bar).toContain('transition:transform 400ms linear')
  })

  it('draws the buffer behind the value, with a dotted edge for the track', () => {
    const { children } = parts({
      variant: 'determinate',
      buffer: true,
      value: 30,
      valueBuffer: 60,
      easing: 'ease',
    })
    expect(children).toHaveLength(3)
    expect(rulesOf(children[0].element)).toContain('radial-gradient')
    const buffer = rulesOf(children[1].element)
    expect(buffer).toMatch(/transform:translateX\(calc\(var\(--gild-value-\w+, 60%\) - 100%\)\)/)
    expect(buffer).toContain('transition:transform 400ms ease')
    expect(rulesOf(children[2].element)).toMatch(
      /transform:translateX\(calc\(var\(--gild-value-\w+, 30%\) - 100%\)\)/
    )
  })

  it('shows a new value at once with disableTransition: no transition on the bars', () => {
    const { root, children } = parts({
      variant: 'determinate',
      buffer: true,
      value: 30,
      valueBuffer: 60,
      disableTransition: true,
    })
    expect(root.attributes()).not.toHaveProperty('disabletransition')
    for (const bar of [children[1], children[2]]) {
      expect(rulesOf(bar.element)).toMatch(/transform:translateX\(/)
      expect(rulesOf(bar.element)).not.toContain('transition')
      expect(bar.attributes()).not.toHaveProperty('disabletransition')
    }
  })

  it('moves the bar and the buffer bar through CSS variables, writing no rule for a value', async () => {
    const step = ref(0)
    const root = mountThemed(() =>
      h(LinearProgress, {
        variant: 'determinate',
        buffer: true,
        value: step.value * 4,
        valueBuffer: step.value * 5 + 5,
        easing: 'ease-in',
      })
    ).find('span')
    const before = written()
    const classes = root.findAll(':scope > span').map((part) => part.classes())
    for (let next = 1; next <= 20; next += 1) {
      step.value = next
      await nextTick()
    }
    expect(written()).toEqual(before)
    const children = root.findAll(':scope > span')
    expect(children.map((part) => part.classes())).toEqual(classes)
    const buffer = getComputedStyle(children[1].element)
    expect(buffer.transform).toBe('translateX(0%)')
    expect(buffer.transition).toBe('transform 0.4s ease-in')
    expect(getComputedStyle(children[2].element).transform).toBe('translateX(-20%)')
    // The value is written on the bar that reads it: its variable, and nothing else.
    const bar = children[2].element as HTMLElement
    expect([...bar.style]).toEqual([expect.stringMatching(/^--gild-value-/)])
    expect(bar.style.getPropertyValue(bar.style[0])).toBe('80%')
  })

  it('sizes the spinning segments through a CSS variable, writing no rule for a value', async () => {
    const value = ref(0)
    const root = mountThemed(() =>
      h(LinearProgress, { variant: 'determinate', spinning: true, value: value.value })
    ).find('span')
    const before = written()
    for (let next = 1; next <= 20; next += 1) {
      value.value = next * 3
      await nextTick()
    }
    expect(written()).toEqual(before)
    for (const segment of root.findAll(':scope > span > span')) {
      expect(getComputedStyle(segment.element).width).toBe('60%')
    }
  })

  it('carries two segments of the value along the track while spinning', () => {
    const { children } = parts({ variant: 'determinate', spinning: true, value: 40 })
    const traveler = children[1]
    expect(rulesOf(traveler.element)).toMatch(
      /animation-duration:1400ms;animation-timing-function:linear;.*animation-iteration-count:infinite;/
    )
    const [lead, copy] = traveler.findAll('span')
    expect(rulesOf(lead.element)).toMatch(/width:var\(--gild-value-\w+, 40%\)/)
    expect(rulesOf(lead.element)).toContain('left:0')
    expect(rulesOf(copy.element)).toContain('left:-100%')
  })

  it('leaves the track out, turns over for a query, and rounds its ends', () => {
    expect(parts({ showTrack: false }).children).toHaveLength(2)
    const rules = rulesOf(parts({ variant: 'query', round: true, thickness: 8 }).root.element)
    expect(rules).toContain('transform:rotate(180deg)')
    expect(rules).toContain('border-radius:9999px')
    expect(rules).toContain('height:8px')
  })

  it('takes its color, primary by default', () => {
    expect(rulesOf(parts().root.element)).toContain('color:var(--gild-palette-primary-main)')
    expect(rulesOf(parts({ color: 'success' }).root.element)).toContain(
      'color:var(--gild-palette-success-main)'
    )
  })

  it('keeps its own props off the elements and passes the attributes', () => {
    const { root, children } = parts({
      variant: 'determinate',
      value: 10,
      buffer: true,
      m: 1,
      'data-x': '1',
    })
    const attributes = root.attributes()
    expect(attributes['data-x']).toBe('1')
    for (const name of ['variant', 'value', 'buffer', 'thickness', 'round', 'color', 'm']) {
      expect(attributes).not.toHaveProperty(name)
    }
    for (const child of children) {
      expect(child.attributes()).not.toHaveProperty('buffer')
      expect(child.attributes()).not.toHaveProperty('easing')
    }
    expect(rulesOf(root.element)).toContain('margin:var(--gild-space-1)')
  })

  it("puts the slots' overrides on their parts, the bar's style after its transform", () => {
    const { root, children } = parts({
      variant: 'determinate',
      value: 50,
      class: 'mine',
      style: sheet.own,
      slotProps: {
        track: { className: 'track' },
        bar: { className: 'bar', style: sheet.own, 'data-slot': 'bar' },
      },
    })
    expect(root.classes()).toContain('mine')
    expect(rulesOf(root.element)).toContain('opacity:0.5')
    expect(children[0].classes()).toContain('track')
    expect(children[1].classes()).toContain('bar')
    expect(children[1].attributes('data-slot')).toBe('bar')
    const bar = rulesOf(children[1].element)
    expect(bar).toMatch(/transform:translateX\(calc\(var\(--gild-value-\w+, 50%\) - 100%\)\)/)
    expect(bar).toContain('opacity:0.5')
  })

  it('styles the buffer, its dash, the secondary bar and the spinning parts through their slots', () => {
    const buffered = parts({
      variant: 'determinate',
      buffer: true,
      slotProps: {
        dash: { className: 'dash' },
        secondaryBar: { className: 'secondary', style: sheet.own },
      },
    }).children
    expect(buffered[0].classes()).toContain('dash')
    expect(buffered[1].classes()).toContain('secondary')
    expect(rulesOf(buffered[1].element)).toContain('opacity:0.5')
    const indeterminate = parts({ slotProps: { secondaryBar: { style: sheet.own } } }).children
    expect(rulesOf(indeterminate[1].element)).toContain('opacity:0.5')
    const spinning = parts({
      variant: 'determinate',
      spinning: true,
      slotProps: { traveler: { className: 'traveler' }, segment: { className: 'segment' } },
    }).children[1]
    expect(spinning.classes()).toContain('traveler')
    expect(spinning.findAll('.segment')).toHaveLength(2)
  })
})
