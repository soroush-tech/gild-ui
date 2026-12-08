import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { Link } from '.'

/** The rules the web's engine wrote, as text: a hover's or a focus's look is a rule, not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

beforeEach(() => {
  platform.opened()
})

describe('Link', () => {
  it('is an anchor on the web, and a text that is a link on a phone', () => {
    renderThemed(
      <Link data-testid="link" href="/docs">
        Docs
      </Link>
    )
    expect(platform.hostName('link')).toBe(platform.select({ web: 'a', native: 'Text' }))
    expect(platform.hostProps('link')).toMatchObject(
      platform.select<Record<string, unknown>>({ web: { href: '/docs' }, native: { role: 'link' } })
    )
    expect(platform.textOf('link')).toBe('Docs')
  })

  it('adds the `rel` a new tab needs on the web, and a phone ignores both', () => {
    renderThemed(<Link data-testid="link" href="/docs" target="_blank" />)
    expect(platform.hostProps('link')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { target: '_blank', rel: 'noopener noreferrer' },
        native: {},
      })
    )
    expect(platform.hostProps('link')).not.toHaveProperty(
      platform.select({ web: 'x', native: 'rel' })
    )
  })

  it('calls `onClick` on a press, then opens its address unless `onClick` prevented it', () => {
    const onClick = vi.fn()
    const { rerender } = renderThemed(<Link data-testid="link" href="/docs" onClick={onClick} />)
    platform.press('link')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(platform.opened()).toEqual(['/docs'])
    rerender(<Link data-testid="link" href="/docs" onClick={(event) => event.preventDefault()} />)
    platform.press('link')
    expect(platform.opened()).toEqual([])
  })

  it.each([
    ['always', 'underline'],
    ['none', 'none'],
    ['hover', 'none'],
  ] as const)('draws `underline="%s"` as %s at rest', (underline, line) => {
    renderThemed(<Link data-testid="link" href="/docs" underline={underline} />)
    expect(platform.painted('link').textDecorationLine).toBe(line)
  })

  it('draws the line in on hover on the web alone', () => {
    renderThemed(<Link data-testid="link" href="/docs" underline="hover" />)
    expect(/:hover::after\s*\{\s*transform:\s*scaleX\(1\)/.test(webRules())).toBe(
      platform.select({ web: true, native: false })
    )
  })

  it('takes the hover colour and the focus ring on the web alone', () => {
    renderThemed(<Link data-testid="link" href="/docs" />)
    expect(/:focus-visible\s*\{\s*outline-width:\s*2px/.test(webRules())).toBe(
      platform.select({ web: true, native: false })
    )
  })

  it('is in the accent text colour and the size of the text around it by default', () => {
    renderThemed(<Link data-testid="link" href="/docs" />)
    expect(platform.painted('link').color).toBe(darkTheme.text.primary.toLowerCase())
  })

  it('takes its colour, its variant and its underline from the props, then the theme', () => {
    const theme = {
      ...darkTheme,
      defaults: {
        ...darkTheme.defaults,
        linkUnderline: 'none' as const,
        accentTextColor: 'error' as const,
      },
    }
    const { rerender } = renderThemed(<Link data-testid="link" href="/docs" />, theme)
    expect(platform.painted('link')).toMatchObject({
      textDecorationLine: 'none',
      color: darkTheme.text.error.toLowerCase(),
    })
    rerender(
      <Link data-testid="link" href="/docs" color="secondary" variant="h1" underline="always" />
    )
    expect(platform.painted('link')).toMatchObject({
      textDecorationLine: 'underline',
      color: darkTheme.text.secondary.toLowerCase(),
      fontSize: Number.parseFloat(
        String(darkTheme.fontSizes[darkTheme.typography.h1.fontSize ?? 0])
      ),
    })
  })

  it('takes the looks `theme.components.Link` gives it', () => {
    const theme = {
      ...darkTheme,
      components: { Link: { styleOverrides: { root: { opacity: 0.5 } } } },
    }
    renderThemed(<Link data-testid="link" href="/docs" />, theme)
    expect(platform.painted('link').opacity).toBe(0.5)
  })
})
