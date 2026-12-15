import { createRef } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Pressable } from '.'

const { tight } = StyleSheet.create({ tight: { padding: 4 } })

/** The rules the web's engine wrote, as text: a state's look is a rule (`:active`), not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** The look while a press holds the element: its `:active` rule on the web, its style on a phone. */
const pressedLook = (testId: string, rule: RegExp) =>
  platform.select<() => unknown>({
    web: () => rule.test(webRules()),
    native: () => {
      platform.pressIn(testId)
      return platform.painted(testId)
    },
  })()

beforeEach(() => {
  platform.opened()
})

describe('Pressable', () => {
  it('is a div that is a button on the web, and the platform pressable on a phone', () => {
    renderThemed(<Pressable data-testid="press">Press</Pressable>)
    expect(platform.hostName('press')).toBe(platform.select({ web: 'div', native: 'Pressable' }))
    expect(platform.hostProps('press')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { role: 'button', tabindex: '0' },
        native: { role: 'button' },
      })
    )
    expect(platform.textOf('press')).toBe('Press')
  })

  it('is a native button with `as="button"`, of the type it is given', () => {
    renderThemed(<Pressable data-testid="press" as="button" type="submit" />)
    expect(platform.hostName('press')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('press').type).toBe(
      platform.select({ web: 'submit', native: undefined })
    )
  })

  it('calls `onClick` on a press, and not while disabled', () => {
    const onClick = vi.fn()
    const { rerender } = renderThemed(<Pressable data-testid="press" onClick={onClick} />)
    platform.press('press')
    expect(onClick).toHaveBeenCalledTimes(1)
    rerender(<Pressable data-testid="press" onClick={onClick} disabled />)
    expect(platform.hostProps('press')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-disabled': 'true', tabindex: '-1' },
        native: { disabled: true },
      })
    )
    platform.select({ web: () => platform.press('press'), native: () => {} })()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('is an anchor with `href` on the web, and a link that opens it on a phone', () => {
    renderThemed(<Pressable data-testid="press" href="https://example.com" target="_blank" />)
    expect(platform.hostName('press')).toBe(platform.select({ web: 'a', native: 'Pressable' }))
    expect(platform.hostProps('press')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { href: 'https://example.com', rel: 'noopener noreferrer' },
        native: { role: 'link' },
      })
    )
    platform.press('press')
    expect(platform.opened()).toEqual(['https://example.com'])
  })

  it('shows no feedback by default', () => {
    renderThemed(<Pressable data-testid="press" />)
    expect(platform.painted('press').opacity ?? 1).toBe(1)
  })

  it('dims its content while it is held, with `feedback="opacity"`', () => {
    renderThemed(<Pressable data-testid="press" feedback="opacity" activeOpacity={0.4} />)
    expect(pressedLook('press', /:active\s*\{\s*opacity:\s*0\.4/)).toEqual(
      platform.select({ web: true, native: expect.objectContaining({ opacity: 0.4 }) })
    )
  })

  it('tints its surface in its colour while it is held, with `feedback="highlight"`', () => {
    renderThemed(<Pressable data-testid="press" feedback="highlight" color="secondary" />)
    const look = pressedLook('press', /:active\s*\{\s*background-color:/)
    expect(look).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({ backgroundColor: expect.stringMatching(/^rgba\(/) }),
      })
    )
  })

  it('shows no feedback while disabled', () => {
    renderThemed(<Pressable data-testid="press" feedback="opacity" disabled />)
    expect(pressedLook('press', /:active\s*\{\s*opacity:\s*0\.7/)).toEqual(
      platform.select({ web: false, native: expect.not.objectContaining({ opacity: 0.7 }) })
    )
  })

  it('draws the keyboard focus ring in the theme colour', () => {
    renderThemed(<Pressable data-testid="press" />)
    platform.focus('press')
    expect(
      platform.select<unknown>({
        web: /:focus-visible\s*\{\s*outline-width:\s*2px/.test(webRules()),
        native: platform.painted('press'),
      })
    ).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({
          outlineWidth: 2,
          outlineColor: darkTheme.palette.primary.main.toLowerCase(),
        }),
      })
    )
  })

  it('takes its defaults from `theme.components.Pressable`, then `theme.defaults`', () => {
    const theme = {
      ...darkTheme,
      defaults: { ...darkTheme.defaults, color: 'secondary' as const },
      components: {
        Pressable: {
          defaultProps: { feedback: 'opacity' as const, activeOpacity: 0.3 },
          styleOverrides: { root: { padding: 4 } },
        },
      },
    }
    renderThemed(<Pressable data-testid="press" />, theme)
    expect(platform.painted('press')).toMatchObject({ padding: 4 })
    expect(pressedLook('press', /:active\s*\{\s*opacity:\s*0\.3/)).toEqual(
      platform.select({ web: true, native: expect.objectContaining({ opacity: 0.3 }) })
    )
  })

  it('reads its space, layout and border props against the theme', () => {
    renderThemed(<Pressable data-testid="press" p={2} width="120px" borderRadius="md" />)
    expect(platform.painted('press')).toMatchObject({ padding: 16, width: 120, borderRadius: 8 })
  })

  it('reads the typography props on the web alone', () => {
    renderThemed(<Pressable data-testid="press" fontSize={3} />)
    expect(platform.painted('press').fontSize).toBe(platform.select({ web: 20, native: undefined }))
  })

  it('gives its element to `ref`', () => {
    const ref = createRef<HTMLElement>()
    renderThemed(<Pressable data-testid="press" ref={ref} />)
    expect(
      platform.select<unknown>({
        web: ref.current?.tagName,
        native: platform.hostProps('press').ref,
      })
    ).toEqual(platform.select<unknown>({ web: 'DIV', native: expect.anything() }))
  })

  it('takes `style` after its own styles', () => {
    renderThemed(<Pressable data-testid="press" p={1} style={tight} />)
    expect(platform.painted('press')).toMatchObject({ padding: 4 })
  })
})
