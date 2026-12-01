import { describe, it, expect } from 'vitest'
import { allDocComponents } from '@gild-ui/docs-content'
import { buildComponents, importPathFor, summarize } from './components'
import { buildDocs } from './docs'
import { buildTokens, flatten, themeScaleNames } from './tokens'
import { buildContent, designSystemVersion } from './build'

// These run against the real repo, so they double as a lint on the docs sources: a
// component whose README loses its shape, or a doc file that moves, fails here.

describe('component pipeline', () => {
  const components = buildComponents()

  it('covers every registered component', () => {
    expect(components).toHaveLength(allDocComponents.length)
  })

  it('gives every component a summary, an import line, and a docs URL', () => {
    for (const component of components) {
      expect(component.summary, `${component.name} has no summary`).not.toBe('')
      const subpath = component.family ?? component.name
      expect(component.importPath).toContain(`from '${component.packageName}/${subpath}'`)
      expect(component.url.startsWith('https://gild-ui.soroush.design/')).toBe(true)
    }
  })

  it('splits a props reference out of every README that has one', () => {
    // Backdrop and Toolbar document defaults/controls rather than props, so their
    // whole README stays in the intro - everything else exposes an api section.
    const withoutApi = components.filter((component) => !component.api).map((c) => c.name)
    expect(withoutApi.sort()).toEqual(['Backdrop', 'Toolbar'])
  })

  it('strips the leading heading out of the intro', () => {
    const button = components.find((component) => component.name === 'Button')!
    expect(button.intro.startsWith('# Button')).toBe(false)
  })

  it('categorizes design-system components and leaves markdown ones uncategorized', () => {
    expect(components.find((c) => c.name === 'Button')!.category).toBe('Inputs & forms')
    expect(components.find((c) => c.name === 'Preview')!.category).toBeUndefined()
  })

  it("keeps the package value clients send, 'design-system', for the component library", () => {
    expect(components.find((c) => c.name === 'Button')!.pkg).toBe('design-system')
    expect(components.find((c) => c.name === 'Preview')!.pkg).toBe('markdown')
    expect(components.find((c) => c.name === 'Button')!.url).toBe(
      'https://gild-ui.soroush.design/react/Button/'
    )
    expect(components.find((c) => c.name === 'Preview')!.url).toBe(
      'https://gild-ui.soroush.design/react/markdown/Preview/'
    )
  })

  it('builds the subpath import for a component', () => {
    expect(importPathFor(allDocComponents.find((item) => item.name === 'Card')!)).toBe(
      "import { Card } from '@gild-ui/react/Card'"
    )
    const preview = components.find((c) => c.name === 'Preview')!
    expect(preview.importPath).toBe("import { Preview } from '@gild-ui/react-markdown/Preview'")
    expect(preview.packageName).toBe('@gild-ui/react-markdown')
    expect(components.find((c) => c.name === 'Card')!.packageName).toBe('@gild-ui/react')
  })

  it("imports a family member from its family's subpath, and points at its page under the entry it is imported from", () => {
    const menuList = components.find((c) => c.name === 'MenuList')!
    expect(menuList.importPath).toBe("import { MenuList } from '@gild-ui/react/Menu'")
    expect(menuList.family).toBe('Menu')
    expect(menuList.category).toBe(components.find((c) => c.name === 'Menu')!.category)
    expect(menuList.url).toBe('https://gild-ui.soroush.design/react/Menu/MenuList/')
    expect(menuList.api).toContain('|')
  })
})

describe('summarize', () => {
  it('takes the first prose sentence, skipping chrome', () => {
    expect(summarize('# Title\n[![b](i)](u)\n\nDoes a thing. And more.')).toBe('Does a thing.')
  })

  it('collapses whitespace and falls back to the whole line without punctuation', () => {
    expect(summarize('A  line\twith   spaces')).toBe('A line with spaces')
  })

  it('returns empty when there is no prose at all', () => {
    expect(summarize('# Only a heading\n\n> quote\n\n```\ncode\n```')).toBe('')
  })

  it('joins a wrapped paragraph so the sentence is not cut at the line break', () => {
    expect(summarize('# Title\n\nPage-number navigation for paging\na list of items. More.')).toBe(
      'Page-number navigation for paging a list of items.'
    )
  })

  it('stops at the paragraph break rather than swallowing the next one', () => {
    expect(summarize('# Title\n\nFirst wrapped\nparagraph\n\nSecond paragraph.')).toBe(
      'First wrapped paragraph'
    )
  })

  it('reads through an abbreviation rather than ending the sentence on its dot', () => {
    expect(
      summarize('# Title\n\nPaging a list of items (e.g. a blog index), with ranges. Rest.')
    ).toBe('Paging a list of items (e.g. a blog index), with ranges.')
    expect(summarize('# Title\n\nUses i.e. and etc. inside one sentence. Next.')).toBe(
      'Uses i.e. and etc. inside one sentence.'
    )
  })

  it('falls back to the whole paragraph when every candidate is an abbreviation', () => {
    expect(summarize('# Title\n\nShips as e.g.')).toBe('Ships as e.g.')
  })

  it('ends the sentence on a lone single-letter token', () => {
    // A trailing capital is only an initial while more initials follow, so "A." here
    // closes the sentence instead of swallowing the next one.
    expect(summarize('# Title\n\nSelect option A. Continue.')).toBe('Select option A.')
  })

  it('reads through a run of initials', () => {
    expect(summarize('# Title\n\nNamed for J. R. Tolkien and others. Rest.')).toBe(
      'Named for J. R. Tolkien and others.'
    )
  })

  it('reads through a run of initials that opens the paragraph', () => {
    // Nothing precedes the first initial, so the run has to be recognized at the very
    // start of the string and not just after a space.
    expect(summarize('# Title\n\nJ. R. R. Tolkien wrote this. More.')).toBe(
      'J. R. R. Tolkien wrote this.'
    )
  })

  it('ends the sentence on a single letter that opens the paragraph', () => {
    expect(summarize('# Title\n\nA. Continue.')).toBe('A.')
  })

  it('does not start the paragraph inside a fenced block', () => {
    expect(summarize('# Title\n\n```\ncode line\n```\n\nReal prose here. Rest.')).toBe(
      'Real prose here.'
    )
  })
})

describe('doc pipeline', () => {
  const docs = buildDocs()

  it('gives every doc a unique id and a non-empty body', () => {
    expect(new Set(docs.map((doc) => doc.id)).size).toBe(docs.length)
    for (const doc of docs) expect(doc.body.trim(), `${doc.id} is empty`).not.toBe('')
  })

  it('fences the copy-verbatim source references', () => {
    expect(docs.find((doc) => doc.id === 'brand-theme')!.body).toContain('```ts')
    expect(docs.find((doc) => doc.id === 'providers')!.body).toContain('```tsx')
  })

  it('serves the url of each page at the route that is its import path', () => {
    const url = (id: string) => docs.find((doc) => doc.id === id)!.url
    expect(url('installation')).toBe('https://gild-ui.soroush.design/react/installation/')
    expect(url('theming')).toBe('https://gild-ui.soroush.design/react/theme/')
    expect(url('customization')).toBe('https://gild-ui.soroush.design/react/customization/')
    expect(url('design-system-overview')).toBe('https://gild-ui.soroush.design/react/')
    expect(url('hooks')).toBe('https://gild-ui.soroush.design/react/hooks/')
    expect(docs.find((doc) => doc.id === 'hooks')!.body).toContain('useDebounce')
    expect(url('markdown-overview')).toBe('https://gild-ui.soroush.design/react/markdown/')
  })

  it('omits the url for references that have no page on the site', () => {
    expect(docs.find((doc) => doc.id === 'layout-kit')!.url).toBeUndefined()
    expect(docs.find((doc) => doc.id === 'theming')!.url).toBeTruthy()
  })
})

describe('token pipeline', () => {
  it('flattens nested scales to dotted leaf paths', () => {
    expect(flatten({ a: { b: 'x' }, c: 1 })).toEqual([
      { path: 'a.b', value: 'x' },
      { path: 'c', value: 1 },
    ])
  })

  it('flattens arrays by index', () => {
    expect(flatten([12, 14])).toEqual([
      { path: '0', value: 12 },
      { path: '1', value: 14 },
    ])
  })

  it('serializes every theme scale except the theme identity fields', async () => {
    const [scales, names] = await Promise.all([buildTokens(), themeScaleNames()])
    const serialized = new Set(scales.map((scale) => scale.name))
    const skipped = names.filter((name) => !serialized.has(name))
    // A new scale added to baseTheme must appear here with no other change.
    expect(skipped.sort()).toEqual(['$modes', 'colorScheme', 'components', 'defaults', 'name'])
  })

  it('carries real token values', async () => {
    const palette = (await buildTokens()).find((scale) => scale.name === 'palette')!
    expect(palette.tokens.some((token) => token.path === 'primary.main')).toBe(true)
  })
})

describe('buildContent', () => {
  it('assembles the whole bundle at the design-system version', async () => {
    const bundle = await buildContent()
    expect(bundle.version).toBe(designSystemVersion())
    expect(bundle.components.length).toBeGreaterThan(0)
    expect(bundle.docs.length).toBeGreaterThan(0)
    expect(bundle.tokens.length).toBeGreaterThan(0)
  })
})
