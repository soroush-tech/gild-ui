import { readdirSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { describe, it, expect } from 'vitest'
import { repoRoot } from './node/repoRoot'
import {
  DOCS_URL,
  GITHUB_URL,
  absoluteReadmeLink,
  absoluteReadmeLinks,
  pageOfFile,
  platformReadmeFile,
  readmeFileOf,
  readmeLinkTarget,
} from './readmeLinks'
import { platformSectionIds, platformSections } from './platforms'
import { allDocComponents, componentByName } from './registry'

const BUTTON = 'packages/react/src/Button/README.md'
const MENU_LIST = 'packages/react/src/Menu/MenuList/README.md'
const THEMING = 'packages/react/docs/theming.md'
const VUE_ACCORDION = 'packages/vue/src/Accordion/README.md'
const VUE_SUMMARY = 'packages/vue/src/Accordion/AccordionSummary/README.md'
const HYBRID_TABS = 'packages/react-hybrid/src/Tabs/README.md'

describe('the README of a component', () => {
  it('is in its package, a member of a family in the family folder', () => {
    expect(readmeFileOf(componentByName.get('Button')!)).toBe(BUTTON)
    expect(readmeFileOf(componentByName.get('MenuList')!)).toBe(MENU_LIST)
    expect(readmeFileOf(componentByName.get('Preview')!)).toBe(
      'packages/react-markdown/src/Preview/README.md'
    )
    expect(platformReadmeFile('vue', 'Accordion')).toBe(VUE_ACCORDION)
    expect(platformReadmeFile('vue', 'Accordion', 'AccordionSummary')).toBe(VUE_SUMMARY)
  })
})

describe('pageOfFile', () => {
  it("is a component's page for its README, a section of it on the specs page", () => {
    expect(pageOfFile(BUTTON)).toEqual({ section: 'react', path: '/Button/' })
    expect(pageOfFile(BUTTON, '#props')).toEqual({ section: 'react', path: '/Button/specs/#props' })
    expect(pageOfFile(MENU_LIST)).toEqual({ section: 'react', path: '/Menu/MenuList/' })
    expect(pageOfFile('packages/react-markdown/src/Editor/README.md')).toEqual({
      section: 'markdown',
      path: '/Editor/',
    })
  })

  it("is the section's overview for a package's README", () => {
    expect(pageOfFile('packages/react/README.md', '#x')).toEqual({ section: 'react', path: '/#x' })
    expect(pageOfFile('packages/vue-markdown/README.md')).toEqual({
      section: 'vue-markdown',
      path: '/',
    })
    expect(pageOfFile('packages/cli/docs/command-line.md')).toEqual({ section: 'cli', path: '/' })
    expect(pageOfFile('packages/mcp/README.md')).toEqual({ section: 'mcp', path: '/' })
    expect(pageOfFile('packages/hooks/README.md')).toEqual({ section: 'react', path: '/hooks/' })
  })

  it('is the lowercase page of a platform that a file is, as the README of the Nuxt module', () => {
    expect(pageOfFile('packages/nuxt/README.md', '#limits')).toEqual({
      section: 'vue',
      path: '/nuxt/#limits',
    })
    expect(pageOfFile('packages/nuxt/release-notes/0.5.0.md')).toBeUndefined()
  })

  it('is the page of a doc of the React package, and of the folder of an entry point it documents', () => {
    expect(pageOfFile(THEMING, '#x')).toEqual({ section: 'react', path: '/theme/#x' })
    expect(pageOfFile('packages/react/docs/customization.md')).toEqual({
      section: 'react',
      path: '/customization/',
    })
    expect(pageOfFile('packages/react/src/theme/README.md')).toEqual({
      section: 'react',
      path: '/theme/',
    })
  })

  it('is the page of a component of the other platforms, and of a member of its family', () => {
    expect(pageOfFile('packages/vue/src/Button/README.md')).toEqual({
      section: 'vue',
      path: '/Button/',
    })
    expect(pageOfFile(VUE_SUMMARY, '#vue')).toEqual({
      section: 'vue',
      path: '/Accordion/AccordionSummary/#vue',
    })
    expect(pageOfFile('packages/vue-markdown/src/Preview/README.md')).toEqual({
      section: 'vue-markdown',
      path: '/Preview/',
    })
  })

  it('is no page for any other file', () => {
    for (const file of [
      'packages/react/design-system.md',
      'packages/react/docs/consumer/setup.md',
      'packages/react/docs/unknown.md',
      'packages/react/src/Table/hooks/README.md',
      'packages/react/src/entries/README.md',
      'packages/react-native/src/NativeSelect/README.md',
      'packages/vue/src/Button/Button/README.md',
      'packages/vue/docs/engine.md',
      'packages/vue-markdown/src/Editor/README.md',
      'packages/ui-spec/README.md',
      'packages/core/README.md',
      'README.md',
    ]) {
      expect(pageOfFile(file), file).toBeUndefined()
    }
  })
})

describe('readmeLinkTarget', () => {
  it('leads a link to a README to its page, a folder by the README in it', () => {
    expect(readmeLinkTarget('../View/README.md', BUTTON)).toEqual({
      section: 'react',
      path: '/View/',
    })
    expect(readmeLinkTarget('../View/', BUTTON)).toEqual({ section: 'react', path: '/View/' })
    expect(readmeLinkTarget('../../MenuItem/README.md#submenus', MENU_LIST)).toEqual({
      section: 'react',
      path: '/MenuItem/specs/#submenus',
    })
    expect(readmeLinkTarget('../Menu/MenuItems/README.md', BUTTON)).toEqual({
      section: 'react',
      path: '/Menu/MenuItems/',
    })
    expect(readmeLinkTarget('../README.md#component-defaults', THEMING)).toEqual({
      section: 'react',
      path: '/#component-defaults',
    })
    expect(readmeLinkTarget('./customization.md', THEMING)).toEqual({
      section: 'react',
      path: '/customization/',
    })
  })

  it("leads a family's README to the pages of its members", () => {
    expect(readmeLinkTarget('./AccordionSummary/README.md', VUE_ACCORDION)).toEqual({
      section: 'vue',
      path: '/Accordion/AccordionSummary/',
    })
    expect(readmeLinkTarget('./Accordion/README.md', VUE_ACCORDION)).toEqual({
      section: 'vue',
      path: '/Accordion/Accordion/',
    })
    expect(readmeLinkTarget('./TabList/README.md', HYBRID_TABS)).toEqual({
      section: 'react-hybrid',
      path: '/Tabs/TabList/',
    })
    // And a member to the others, and to its family's page.
    expect(readmeLinkTarget('../AccordionGroup/README.md', VUE_SUMMARY)).toEqual({
      section: 'vue',
      path: '/Accordion/AccordionGroup/',
    })
    expect(readmeLinkTarget('../README.md', VUE_SUMMARY)).toEqual({
      section: 'vue',
      path: '/Accordion/',
    })
  })

  it('leads a link to a file of the React package to the page that documents it', () => {
    expect(readmeLinkTarget('../../../react/src/Button/README.md#props', VUE_ACCORDION)).toEqual({
      section: 'react',
      path: '/Button/specs/#props',
    })
    // A family's folder is the page of the component it is named after.
    expect(readmeLinkTarget('../../../react/src/Tabs/', HYBRID_TABS)).toEqual({
      section: 'react',
      path: '/Tabs/',
    })
    expect(readmeLinkTarget('../../../../react/src/Tabs/TabList/README.md', VUE_SUMMARY)).toEqual({
      section: 'react',
      path: '/Tabs/TabList/',
    })
    expect(
      readmeLinkTarget(
        '../../../react/src/theme/README.md',
        'packages/react-hybrid/src/ThemeProvider/README.md'
      )
    ).toEqual({ section: 'react', path: '/theme/' })
    expect(
      readmeLinkTarget('../react/docs/engine.md#right-to-left', 'packages/vue/vue.md')
    ).toEqual({ section: 'react', path: '/engine/#right-to-left' })
    expect(readmeLinkTarget('../react', 'packages/vue/README.md')).toEqual({
      section: 'react',
      path: '/',
    })
  })

  it("leads a link to the MCP server's folder to its section", () => {
    expect(readmeLinkTarget('../mcp', 'packages/react/README.md')).toEqual({
      section: 'mcp',
      path: '/',
    })
  })

  it('leads a link to a file the site has no page of to the file on GitHub', () => {
    expect(
      readmeLinkTarget(
        '../../../react/src/Table/hooks/README.md',
        'packages/react-hybrid/src/Table/README.md'
      )
    ).toBe(`${GITHUB_URL}/blob/main/packages/react/src/Table/hooks/README.md`)
    expect(readmeLinkTarget('./design-system.md#x', 'packages/react/README.md')).toBe(
      `${GITHUB_URL}/blob/main/packages/react/design-system.md#x`
    )
    expect(readmeLinkTarget('./LICENSE', 'packages/react-markdown/README.md')).toBe(
      `${GITHUB_URL}/tree/main/packages/react-markdown/LICENSE`
    )
    expect(readmeLinkTarget('../ui-spec', 'packages/react/README.md')).toBe(
      `${GITHUB_URL}/tree/main/packages/ui-spec`
    )
    expect(
      readmeLinkTarget('../NativeSelect/README.md', 'packages/react-native/src/Select/README.md')
    ).toBe(`${GITHUB_URL}/blob/main/packages/react-native/src/NativeSelect/README.md`)
  })

  it('leaves an absolute URL, an anchor, a site path and a path out of the repo as they are', () => {
    for (const href of [
      'https://example.com',
      'mailto:someone@example.com',
      '#anchor',
      '/react/Button/',
      '../../../../../README.md',
    ]) {
      expect(readmeLinkTarget(href, BUTTON), href).toBe(href)
    }
  })
})

describe('absoluteReadmeLinks', () => {
  it('makes a link a URL of the site, or of GitHub', () => {
    expect(absoluteReadmeLink('../View/', BUTTON)).toBe(`${DOCS_URL}/react/View/`)
    expect(absoluteReadmeLink('./Accordion/README.md', VUE_ACCORDION)).toBe(
      `${DOCS_URL}/vue/Accordion/Accordion/`
    )
    expect(absoluteReadmeLink('#anchor', BUTTON)).toBe('#anchor')
    expect(absoluteReadmeLink('//cdn.example.com/x', BUTTON)).toBe('//cdn.example.com/x')
  })

  it('makes a path of the site a URL of it, on the site it is given', () => {
    const usage = 'apps/docs/content/docs/usage.md'
    expect(absoluteReadmeLink('/cli/', usage)).toBe(`${DOCS_URL}/cli/`)
    expect(absoluteReadmeLink('../../../../packages/react/README.md', usage, 'http://x')).toBe(
      'http://x/react/'
    )
  })

  it('rewrites every link in a document', () => {
    const source =
      'See [View](../View/) and [docs](../../docs/theming.md) and [ext](https://x.dev).'
    expect(absoluteReadmeLinks(source, BUTTON)).toBe(
      `See [View](${DOCS_URL}/react/View/) and ` +
        `[docs](${DOCS_URL}/react/theme/) and [ext](https://x.dev).`
    )
  })
})

// Whether a path of the repo is on disk, spelled exactly so: a host, GitHub included, tells paths
// apart by case, as a disk of Windows or macOS does not.
const existsExactly = (path: string): boolean => {
  let dir = repoRoot()
  for (const segment of path.split('/').filter(Boolean)) {
    if (!readdirSync(dir).includes(segment)) return false
    dir = join(dir, segment)
  }
  return true
}

const pageSources = (): string[] => {
  const markdownOf = (dir: string): string[] =>
    existsExactly(dir)
      ? readdirSync(join(repoRoot(), dir))
          .filter((file) => file.endsWith('.md'))
          .map((file) => `${dir}/${file}`)
      : []
  return [
    ...allDocComponents.map(readmeFileOf),
    ...platformSectionIds.flatMap((id) => [
      ...platformSections[id].components.map((name) => platformReadmeFile(id, name)),
      ...Object.entries(platformSections[id].members).flatMap(([family, members]) =>
        members.map((member) => platformReadmeFile(id, family, member))
      ),
    ]),
    // The packages' own files: their READMEs, the guides they keep beside them, and their docs.
    ...[
      'react',
      'react-markdown',
      'vue',
      'vue-markdown',
      'react-native',
      'react-native-markdown',
      'react-hybrid',
      'hooks',
      'cli',
      'mcp',
    ].flatMap((dir) => [...markdownOf(`packages/${dir}`), ...markdownOf(`packages/${dir}/docs`)]),
    'packages/react/src/theme/README.md',
  ]
}

describe('the links of the docs', () => {
  it('each lead to a file of the repo that is there', () => {
    const missing: string[] = []
    for (const file of pageSources()) {
      const markdown = readFileSync(join(repoRoot(), file), 'utf8')
      for (const [, href] of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (readmeLinkTarget(href, file) === href) continue
        const target = posix.join(posix.dirname(file), href.split('#')[0])
        if (!existsExactly(target)) missing.push(`${file}: ${href}`)
      }
    }
    expect(missing).toEqual([])
  })
})
