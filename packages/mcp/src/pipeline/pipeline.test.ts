import { describe, it, expect } from 'vitest'
import { allDocComponents, platformSectionIds } from '@gild-ui/docs-content'
import {
  buildComponents,
  importPathFor,
  platformComponentNames,
  reactProps,
  summarize,
} from './components'
import { buildDocs, openingSection, releaseNotes } from './docs'
import { buildTokens, flatten, themeScaleNames } from './tokens'
import { buildContent, designSystemVersion, serverVersion } from './build'
import mcpPackage from '../../package.json'

// These run against the real repo, so they double as a lint on the docs sources: a
// component whose README loses its shape, or a doc file that moves, fails here.

describe('component pipeline', () => {
  const components = buildComponents()

  it('covers every registered component, and every component of the other platforms with a README', () => {
    const platformCount = platformSectionIds.reduce(
      (total, section) => total + platformComponentNames(section).length,
      0
    )
    expect(components).toHaveLength(allDocComponents.length + platformCount)
    expect(platformComponentNames('vue')).toContain('Button')
    expect(platformComponentNames('react-native-markdown')).toContain('Preview')
    // A README of a folder that is no entry is no component: it would have no import and no page.
    expect(platformComponentNames('react-native')).not.toContain('NativeSelect')
    // React Hybrid has every component of React, NativeSelect among them, and its entry points.
    expect(platformComponentNames('react-hybrid')).toContain('NativeSelect')
    expect(platformComponentNames('react-hybrid')).toContain('useSwitchTheme')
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
    // A component of the other platforms always has one: its own, or the React component's - but
    // for React Hybrid's `animated`, the motion driver of a phone, which React has no counterpart of.
    const withoutApi = components.filter((component) => !component.api).map((c) => c.name)
    expect(withoutApi.sort()).toEqual(['Backdrop', 'Toolbar', 'animated'])
  })

  it('strips the leading heading out of the intro', () => {
    const button = components.find((component) => component.name === 'Button')!
    expect(button.intro.startsWith('# Button')).toBe(false)
  })

  it('categorizes the components of @gild-ui/react and leaves the other packages uncategorized', () => {
    expect(components.find((c) => c.name === 'Button')!.category).toBe('Inputs & forms')
    expect(components.find((c) => c.name === 'Preview')!.category).toBeUndefined()
    expect(components.find((c) => c.pkg === 'vue')!.category).toBeUndefined()
  })

  it('names each package by its npm name without the scope', () => {
    expect(components.find((c) => c.name === 'Button')!.pkg).toBe('react')
    expect(components.find((c) => c.name === 'Preview')!.pkg).toBe('react-markdown')
    expect([...new Set(components.map((c) => c.pkg))]).toEqual([
      'react',
      'react-markdown',
      'vue',
      'vue-markdown',
      'react-native',
      'react-native-markdown',
      'react-hybrid',
    ])
    for (const component of components) {
      expect(component.packageName).toBe(`@gild-ui/${component.pkg}`)
    }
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
    expect(url('gild-ui-overview')).toBe('https://gild-ui.soroush.design/react/')
    expect(url('hooks')).toBe('https://gild-ui.soroush.design/react/hooks/')
    expect(docs.find((doc) => doc.id === 'hooks')!.body).toContain('useDebounce')
    expect(url('markdown-overview')).toBe('https://gild-ui.soroush.design/react/markdown/')
  })

  it('serves the overview and the release notes of every package', () => {
    const url = (id: string) => docs.find((doc) => doc.id === id)!.url
    expect(url('vue-overview')).toBe('https://gild-ui.soroush.design/vue/')
    expect(url('react-native-markdown-overview')).toBe(
      'https://gild-ui.soroush.design/react-native/markdown/'
    )
    expect(docs.find((doc) => doc.id === 'vue-overview')!.body).toContain(
      "import { configure } from '@gild-ui/vue/engine'"
    )
    for (const pkg of ['react', 'react-markdown', 'vue', 'vue-markdown', 'react-native']) {
      expect(docs.find((doc) => doc.id === `${pkg}-release-notes`)!.body).toContain(
        `## @gild-ui/${pkg}@0.1.0`
      )
    }
    expect(url('react-hybrid-overview')).toBe('https://gild-ui.soroush.design/react-hybrid/')
    expect(docs.find((doc) => doc.id === 'react-hybrid-release-notes')!.body).toContain(
      '## @gild-ui/react-hybrid@0.2.0'
    )
    expect(url('react-markdown-release-notes')).toBe(
      'https://gild-ui.soroush.design/react/markdown/releases/'
    )
  })

  it('sets each platform up in the setup guide: install, the themes and their registration, configure', () => {
    const setup = docs.find((doc) => doc.id === 'setup')!.body
    for (const pkg of ['@gild-ui/vue', '@gild-ui/react-native', '@gild-ui/react-hybrid']) {
      const section = setup.slice(setup.indexOf(`(\`${pkg}\`)`))
      expect(section).toContain(`npm install ${pkg} @gild-ui/core`)
      expect(section).toContain('interface Register')
      expect(section).toContain(`import { configure } from '${pkg}/engine'`)
    }
  })

  it('omits the url for references that have no page on the site', () => {
    expect(docs.find((doc) => doc.id === 'layout-kit')!.url).toBeUndefined()
    expect(docs.find((doc) => doc.id === 'theming')!.url).toBeTruthy()
  })
})

describe('the components of Vue and React Native', () => {
  const components = buildComponents()
  const of = (pkg: string, name: string) =>
    components.find((item) => item.pkg === pkg && item.name === name)!

  it('imports each from its own subpath, and points at its page in its section', () => {
    const button = of('vue', 'Button')
    expect(button.importPath).toBe("import { Button } from '@gild-ui/vue/Button'")
    expect(button.url).toBe('https://gild-ui.soroush.design/vue/Button/')
    expect(button.slug).toBe('button')
    expect(of('react-native-markdown', 'Preview').url).toBe(
      'https://gild-ui.soroush.design/react-native/markdown/Preview/'
    )
  })

  it("serves the React component's props reference when the README has none, and says so", () => {
    const api = of('react-native', 'Button').api
    expect(api).toContain('The props are those of `Button` of `@gild-ui/react`')
    expect(api).toContain(of('react', 'Button').api)
    expect(of('vue', 'Backdrop').api).toContain('Its README documents them.')
  })

  it('keeps the props reference of a README that has its own', () => {
    expect(of('vue-markdown', 'Preview').api).not.toContain('The props are those of')
    expect(of('vue-markdown', 'Preview').api).toMatch(/^## Props/)
  })

  it('points a component React documents on a docs page at that page, and has nothing to say for one React lacks', () => {
    expect(reactProps('Direction', 'vue', [])).toBe(
      'The props are those of `Direction` of `@gild-ui/react`, documented at https://gild-ui.soroush.design/react/engine/#right-to-left.'
    )
    expect(reactProps('Nope', 'vue', [])).toBe('')
  })
})

describe('the links of what is served', () => {
  const components = buildComponents()
  const docs = buildDocs()

  it('are URLs: of the site for a file that is a page of it, of GitHub for any other', () => {
    const served = [
      ...components.flatMap(({ intro, api, examples }) => [intro, api, examples]),
      ...docs.map(({ body }) => body),
    ]
    const relative = served.flatMap((markdown) =>
      [...markdown.matchAll(/\]\(([^)\s]+)\)/g)]
        .map(([, href]) => href)
        .filter((href) => !/^(?:https?:|mailto:|#)/.test(href))
    )
    expect(relative).toEqual([])
  })

  it("leads a family's README to the pages of its members", () => {
    const accordion = components.find((c) => c.pkg === 'vue' && c.name === 'Accordion')!
    expect(accordion.intro).toContain(
      '[AccordionSummary](https://gild-ui.soroush.design/vue/Accordion/AccordionSummary/)'
    )
    const table = components.find((c) => c.pkg === 'react-hybrid' && c.name === 'Table')!
    expect(`${table.intro}${table.api}`).toContain(
      'https://github.com/soroush-tech/gild-ui/blob/main/packages/react/src/Table/hooks/README.md'
    )
  })
})

describe('openingSection', () => {
  it('takes what is under the first heading of the second level, up to the next one', () => {
    expect(openingSection('[![b](i)](u)\n\n## Title\n\nInstall it.\n\n## Next\n\nMore.')).toBe(
      'Install it.'
    )
  })

  it('runs to the end when no heading follows', () => {
    expect(openingSection('## Title\n\nAll of it.\n')).toBe('All of it.')
  })
})

describe('releaseNotes', () => {
  it('puts the newest release first', () => {
    const notes = releaseNotes('vue')
    expect(notes.indexOf('@gild-ui/vue@0.1.1')).toBeLessThan(notes.indexOf('@gild-ui/vue@0.1.0'))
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
    // A new scale added to the theme must appear here with no other change.
    expect(skipped.sort()).toEqual(['$modes', 'colorScheme', 'components', 'defaults', 'name'])
  })

  it('carries real token values', async () => {
    const palette = (await buildTokens()).find((scale) => scale.name === 'palette')!
    expect(palette.tokens.some((token) => token.path === 'primary.main')).toBe(true)
  })
})

describe('buildContent', () => {
  it('assembles the whole bundle at the version of @gild-ui/react, served by @gild-ui/mcp', async () => {
    const bundle = await buildContent()
    expect(bundle.version).toBe(designSystemVersion())
    expect(bundle.serverVersion).toBe(serverVersion())
    expect(serverVersion()).toBe(mcpPackage.version)
    expect(bundle.components.length).toBeGreaterThan(0)
    expect(bundle.docs.length).toBeGreaterThan(0)
    expect(bundle.tokens.length).toBeGreaterThan(0)
    expect(bundle.migrations.map((guide) => guide.id)).toContain(`gild-ui-0.4.0`)
    // Every release kept in versions/ but the repo's own version, which its sources serve.
    expect(bundle.releases.every((release) => release.version !== bundle.version)).toBe(true)
  })
})
