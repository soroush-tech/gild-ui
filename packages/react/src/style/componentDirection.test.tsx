// @vitest-environment node
import { resetForTests } from '@umber-style/react/testing'
import { renderToString } from 'react-dom/server'
import { afterAll, describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { Badge } from '../Badge'
import { NavGroup } from '../NavTree'
import { PaginationItem } from '../Pagination'
import { RangeInput } from '../RangeInput'
import { CacheProvider } from '../theme/CacheProvider'
import { configure, rtl } from '../engine'
import styleCache from '../engine/styleCache'
import { styleServer } from '../server'

const css = (element: React.ReactElement) => {
  const html = renderToString(<CacheProvider value={styleCache}>{element}</CacheProvider>)
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = styleServer
  return constructStyleTagsFromChunks(extractCriticalToChunks(html))
}

const slider = (
  <>
    <RangeInput aria-label="Volume" marks={[{ value: 10, label: 'ten' }]} valueLabel="on" />
    <RangeInput
      aria-label="Volume"
      orientation="vertical"
      marks={[{ value: 10, label: 'ten' }]}
      valueLabel="on"
    />
  </>
)
const group = (
  <NavGroup label="Parts" isCollapsible>
    one
  </NavGroup>
)
const badge = (
  <>
    <Badge badgeContent={3}>x</Badge>
    <Badge badgeContent={3} anchorOrigin={{ horizontal: 'start', vertical: 'top' }}>
      x
    </Badge>
  </>
)
const nav = <PaginationItem type="next" />

describe('what a component writes of its own for a right-to-left page', () => {
  afterAll(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  // The direction is wrapped in `:where()`, so a rule is no stronger for it than its class alone.
  it('writes a value for each direction under :where(:dir()) when the app does not mirror itself', () => {
    resetForTests()
    configure({ serverTheme: darkTheme })
    const written = { badge: css(badge), slider: css(slider), group: css(group), nav: css(nav) }
    expect(written.badge).toMatch(
      /\.soroush-BadgeMark-\w+:where\(:dir\(rtl\)\)\{transform:translate\(-50%, -50%\);\}/
    )
    expect(written.slider).toMatch(
      /\.soroush-RangeInput\w*-\w+:where\(:dir\(rtl\)\)\{transform:translateX\(50%\);\}/
    )
    expect(written.group).toContain('margin-right:')
    expect(written.group).not.toContain(':dir(')
    expect(written.nav).toMatch(
      /\.soroush-PaginationItem-\w+ svg:where\(:dir\(rtl\)\)\{transform:scaleX\(-1\);\}/
    )
  })

  it('writes the same with rtl(): a value for each direction, the sides of a drawn chevron kept, and the glyphs turned', () => {
    resetForTests()
    configure({ serverTheme: darkTheme, plugins: [rtl()] })
    const written = { badge: css(badge), slider: css(slider), group: css(group), nav: css(nav) }
    expect(written.badge).not.toContain('[dir="rtl"] .soroush-BadgeMark')
    expect(written.slider).not.toContain('[dir="rtl"] .soroush-RangeInput')
    expect(written.group).toMatch(
      /\.soroush-NavGroupLabel-\w+::after\{[^}]*margin-right:[^}]*border-right:/
    )
    expect(written.group).not.toContain('::after{margin-left')
    expect(written.nav).toMatch(
      /\.soroush-PaginationItem-\w+ svg:where\(:dir\(rtl\)\)\{transform:scaleX\(-1\);\}/
    )
    expect(written.nav).toContain('scaleX(-1)')
  })
})
