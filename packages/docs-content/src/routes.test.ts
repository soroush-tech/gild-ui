import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { repoRoot } from './node/repoRoot'
import {
  allComponents,
  componentByName,
  entryGuides,
  markdownComponents,
  membersOf,
  reactHooks,
  stylingEntries,
} from './registry'
import { REDIRECT_LIMIT, caseRedirects, docsPages, renderRedirects } from './routes'

// The entry points of each package, as it publishes them: what an app can import is what the docs
// have a page for. The React package's are at `/react/<entry>/`; the hooks package's and the
// markdown package's are grouped under it, at `/react/hooks/<hook>/` and `/react/markdown/<name>/`.
const entriesOf = (name: string): string[] => {
  const { publishConfig } = JSON.parse(
    readFileSync(join(repoRoot(), 'packages', name, 'package.json'), 'utf8')
  ) as { publishConfig: { exports: Record<string, unknown> } }
  return Object.keys(publishConfig.exports)
    .filter((subpath) => subpath !== '.')
    .map((subpath) => subpath.slice(2))
}
const entries = entriesOf('react')

const pages = docsPages(() => true)
const paths = pages.map(({ path }) => path)

describe('the docs routes are the import paths', () => {
  it('gives every entry point of the React package a page at its path, or a guide that covers it', () => {
    for (const entry of entries) {
      if (entry in stylingEntries) {
        expect(paths, `the guide of ${entry}`).toContain(`/react/${stylingEntries[entry]}/`)
        continue
      }
      const matching = paths.filter((path) => path === `/react/${entry}/`)
      expect(matching, `@gild-ui/react/${entry} has no docs page at /react/${entry}/`).toHaveLength(
        1
      )
    }
  })

  it('covers each name of the styling system with an entry point', () => {
    expect(Object.keys(stylingEntries).sort()).toEqual(
      entries.filter((entry) => entry in stylingEntries).sort()
    )
    expect(Object.keys(stylingEntries)).toHaveLength(16)
  })

  it('has no capitalised page that is not an entry point or an export of one', () => {
    for (const { path, kind } of pages) {
      const [, platform, first, second] = path.split('/')
      if (platform !== 'react' || !/^[A-Z]/.test(first ?? '')) continue
      expect(entries, `${path} is not an entry point of the React package`).toContain(first)
      if (kind === 'member') {
        const member = componentByName.get(second)
        expect(member?.family, `${path}: ${second} is not an export of ${first}`).toBe(first)
      }
    }
  })

  it('keeps the lowercase pages whose URLs are indexed, entry point or not', () => {
    const lowercase = entries.filter((entry) => /^[a-z]/.test(entry) && !(entry in stylingEntries))
    expect(lowercase.sort()).toEqual(['catalog', 'cookie', 'engine', 'motion', 'server', 'testing'])
    expect(Object.keys(entryGuides).sort()).toEqual([
      'catalog',
      'cookie',
      'engine',
      'motion',
      'next',
      'server',
      'style',
      'testing',
      'theme',
      'utils',
    ])
  })

  it('gives the Nuxt module a page of the Vue section', () => {
    expect(pages).toContainEqual({ path: '/vue/nuxt/', kind: 'entry' })
  })

  it('gives each package grouped under the platform a page for each of its entry points', () => {
    expect(entriesOf('hooks').sort()).toEqual([...reactHooks].sort())
    expect(entriesOf('react-markdown').sort()).toEqual(
      markdownComponents.map(({ name }) => name).sort()
    )
  })

  it('never lets a tab take the name of an export', () => {
    for (const item of allComponents) {
      for (const member of membersOf(item))
        expect(['specs', 'accessibility']).not.toContain(member.name)
    }
  })

  it('has no two pages whose paths differ only by case', () => {
    const lower = new Map<string, string>()
    for (const path of paths) {
      const taken = lower.get(path.toLowerCase())
      expect(taken, `${path} and ${taken} differ only by case`).toBeUndefined()
      lower.set(path.toLowerCase(), path)
    }
  })

  it('redirects the lowercase form of every capitalised page, and no more', () => {
    const redirects = caseRedirects(pages)
    expect(redirects).toContainEqual(['/react/button/', '/react/Button/'])
    expect(redirects).toContainEqual(['/react/table/tablecell/', '/react/Table/TableCell/'])
    expect(redirects).toContainEqual(['/react/hooks/usedebounce/', '/react/hooks/useDebounce/'])
    for (const [from, to] of redirects) {
      expect(paths).toContain(to)
      expect(paths).not.toContain(from)
    }
    expect(redirects).toHaveLength(paths.filter((path) => path !== path.toLowerCase()).length)
  })
})

describe('renderRedirects', () => {
  const file = renderRedirects(pages)
  const rules = file.trim().split('\n')

  it('writes a permanent rule for the lowercase path, with the slash and without', () => {
    expect(rules).toContain('/react/button/ /react/Button/ 301')
    expect(rules).toContain('/react/button /react/Button/ 301')
    expect(rules).toContain('/react/markdown/editor /react/markdown/Editor/ 301')
  })

  it('stays within what the host takes', () => {
    expect(rules.length).toBeLessThan(REDIRECT_LIMIT)
    expect(rules.every((rule) => /^\/\S+ \/\S+\/ 301$/.test(rule))).toBe(true)
  })

  it('fails, rather than lose the file, past the limit', () => {
    const many = Array.from({ length: REDIRECT_LIMIT }, (_, index) => ({
      path: `/A${index}/`,
      kind: 'component' as const,
    }))
    expect(() => renderRedirects(many)).toThrow(`${REDIRECT_LIMIT * 2} redirects`)
  })
})

describe('docsPages', () => {
  it('gives each section of the other platforms an overview, its components and its releases', () => {
    for (const route of [
      'vue',
      'vue/markdown',
      'react-native',
      'react-native/markdown',
      'react-hybrid',
    ]) {
      expect(paths).toContain(`/${route}/`)
      expect(paths).toContain(`/${route}/releases/`)
    }
    expect(paths).toContain('/vue/Button/')
    expect(paths).toContain('/react-native/TextInput/')
    expect(paths).toContain('/vue/markdown/Preview/')
    expect(paths).toContain('/react-native/markdown/CodeBlock/')
    expect(paths).toContain('/react-hybrid/Tabs/')
    expect(paths).toContain('/react-hybrid/useSwitchTheme/')
    expect(caseRedirects(pages)).toContainEqual(['/vue/button/', '/vue/Button/'])
  })

  it('gives each member of a family of the other platforms a page under its family', () => {
    expect(pages).toContainEqual({ path: '/vue/Accordion/AccordionSummary/', kind: 'member' })
    expect(pages).toContainEqual({ path: '/vue/Accordion/Accordion/', kind: 'member' })
    expect(pages).toContainEqual({ path: '/react-native/Alert/AlertTitle/', kind: 'member' })
    expect(pages).toContainEqual({ path: '/react-hybrid/Tabs/TabList/', kind: 'member' })
    expect(paths.filter((path) => path.startsWith('/vue/markdown/Preview/'))).toEqual([
      '/vue/markdown/Preview/',
    ])
  })

  it('lists an accessibility page only for what the caller says has notes', () => {
    const withNotes = (name: string) =>
      docsPages((item) => item.name === name).map(({ path }) => path)
    expect(withNotes('Fab')).toContain('/react/Fab/accessibility/')
    expect(withNotes('Fab')).not.toContain('/react/Button/accessibility/')
    expect(docsPages(() => false).some(({ kind }) => kind === 'accessibility')).toBe(false)
  })
})
