// @vitest-environment node
import { resetForTests } from '@umber-style/react/testing'
import { renderToString } from 'react-dom/server'
import { afterAll, describe, expect, it } from 'vitest'
import { baseTheme } from '@gild-ui/core/theme'
import { Badge } from '../Badge'
import { NavGroup } from '../NavTree'
import { PaginationItem } from '../Pagination'
import { RangeInput } from '../RangeInput'
import { CacheProvider } from '../theme/CacheProvider'
import { configure, rtl } from '../engine'
import styleCache from '../engine/styleCache'
import { styleServer } from '../server'
import { isMirrored, keep, setMirrored } from './mirrored'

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
    configure({ serverTheme: baseTheme })
  })

  it('is what it always wrote when the app does not mirror itself', () => {
    resetForTests()
    configure({ serverTheme: baseTheme })
    expect(isMirrored()).toBe(false)
    expect(keep('2px')).toBe('2px')
    const written = { badge: css(badge), slider: css(slider), group: css(group), nav: css(nav) }
    expect(written.badge).toContain('[dir="rtl"] .soroush-BadgeMark')
    expect(written.slider).toContain('[dir="rtl"] .soroush-RangeInput')
    expect(written.group).toContain('margin-right:')
    expect(written.group).not.toContain(':dir(')
    expect(written.nav).not.toContain('scaleX(-1)')
  })

  it('leaves the flip of a transform to rtl(), pins the sides of a drawn chevron, and turns the glyphs', () => {
    resetForTests()
    configure({ serverTheme: baseTheme, plugins: [rtl()] })
    expect(isMirrored()).toBe(true)
    const written = { badge: css(badge), slider: css(slider), group: css(group), nav: css(nav) }
    expect(written.badge).not.toContain('[dir="rtl"] .soroush-BadgeMark')
    expect(written.slider).not.toContain('[dir="rtl"] .soroush-RangeInput')
    expect(written.group).toContain(':dir(ltr)::after{margin-right:')
    expect(written.group).toContain(':dir(rtl)::after{margin-right:')
    expect(written.nav).toContain('[dir="rtl"] .soroush-PaginationItem')
    expect(written.nav).toContain('scaleX(-1)')
  })

  it('knows the app mirrors itself only by the plugin named rtl', () => {
    setMirrored([{ name: 'other', declaration: () => [] }])
    expect(isMirrored()).toBe(false)
    setMirrored([])
    expect(isMirrored()).toBe(false)
    setMirrored(undefined)
    expect(isMirrored()).toBe(false)
  })
})
