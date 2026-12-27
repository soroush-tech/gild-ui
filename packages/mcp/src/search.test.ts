import { describe, it, expect } from 'vitest'
import { content, findComponent, findDoc, findVersion } from './content'
import { search } from './search'
import type { ContentBundle } from './types'

const bundle: ContentBundle = {
  version: '1.0.0',
  serverVersion: '0.1.0',
  components: [
    {
      name: 'Button',
      slug: 'button',
      pkg: 'react',
      packageName: '@gild-ui/react',
      category: 'Inputs & forms',
      importPath: "import { Button } from '@gild-ui/react/Button'",
      summary: 'Renders as a button.',
      intro:
        'A pressable control used across forms, toolbars, dialogs, cards and page headers, appearing just about everywhere in the app.',
      api: '## Props\n\nvariant, color, size.',
      examples: '',
      url: 'https://gild-ui.soroush.design/react/Button/',
    },
  ],
  docs: [
    {
      id: 'theming',
      title: 'Theming',
      summary: 'How themes compose.',
      body: 'Themes carry scales.',
    },
  ],
  tokens: [],
  migrations: [
    {
      id: 'gild-ui-1.0.0',
      version: '1.0.0',
      from: '0.9.x',
      title: 'Migrate to Gild UI 1.0.0',
      summary: 'Moves an app from Gild UI 0.9.x to 1.0.0.',
      body: 'The family moves together.',
      url: 'https://gild-ui.soroush.design/cli/',
    },
  ],
  releases: [
    { version: '0.9.2', components: [], docs: [], tokens: [] },
    { version: '0.9.1', components: [], docs: [], tokens: [] },
    { version: '0.8.0', components: [], docs: [], tokens: [] },
  ],
}

describe('search', () => {
  it('ranks a heading match above a body-only match', () => {
    const hits = search(bundle, 'button')
    expect(hits[0].ref).toBe('Button')
    expect(hits[0].kind).toBe('component')
    expect(hits[0].pkg).toBe('react')
  })

  it('finds docs by title, with no package', () => {
    expect(search(bundle, 'theming')[0].ref).toBe('theming')
    expect(search(bundle, 'theming')[0]).not.toHaveProperty('pkg')
  })

  it('finds the guides of migrate, by the version a step moves to', () => {
    const [hit] = search(bundle, 'upgrade')
    expect(hit).toMatchObject({
      kind: 'migration',
      ref: '1.0.0',
      title: 'Migrate to Gild UI 1.0.0',
    })
    expect(search({ ...bundle, migrations: undefined }, 'upgrade')).toEqual([])
  })

  it('returns nothing for an empty or too-short query', () => {
    expect(search(bundle, '')).toEqual([])
    expect(search(bundle, 'a')).toEqual([])
  })

  it('returns nothing when no entry matches', () => {
    expect(search(bundle, 'zzzznomatch')).toEqual([])
  })

  it('honours the result limit', () => {
    expect(search(content, 'the', 3).length).toBeLessThanOrEqual(3)
  })

  it('excerpts around the first hit, with a leading ellipsis when it is not at the start', () => {
    // "everywhere" sits more than a window's width into the intro, so the snippet
    // opens mid-sentence rather than at the beginning.
    const [hit] = search(bundle, 'everywhere')
    expect(hit.snippet.startsWith('...')).toBe(true)
  })

  it('falls back to the opening of the body when the term is only in the heading', () => {
    const [hit] = search(bundle, 'forms')
    expect(hit.snippet.startsWith('...')).toBe(false)
  })

  it('centres on the query term the body actually holds, not merely the first', () => {
    // "button" matches only through the heading; "everywhere" is what the body carries,
    // so the excerpt has to open around the later term.
    const [hit] = search(bundle, 'button everywhere')
    expect(hit.snippet).toContain('everywhere')
    expect(hit.snippet.startsWith('...')).toBe(true)
  })

  it('opens at the body when no query term appears in it at all', () => {
    const [hit] = search(bundle, 'inputs')
    expect(hit.snippet.startsWith('...')).toBe(false)
    expect(hit.snippet.startsWith('A pressable control')).toBe(true)
  })
})

describe('content lookups', () => {
  it('finds a component by name or slug, case-insensitively', () => {
    expect(findComponent('BUTTON')?.name).toBe('Button')
    expect(findComponent('text-input')?.name).toBe('TextInput')
  })

  it('finds a doc by id, case-insensitively', () => {
    expect(findDoc('Theming')?.id).toBe('theming')
  })

  it('matches a slug case-insensitively on either side', () => {
    // The shipped bundle only ever carries kebab-case slugs, but a caller may pass its
    // own bundle, and the lookup promises case-insensitivity for the slug too.
    expect(findComponent('TEXT-INPUT')?.name).toBe('TextInput')
    const mixed = { ...bundle, components: [{ ...bundle.components[0], slug: 'Text-Input' }] }
    expect(findComponent('text-input', mixed)?.slug).toBe('Text-Input')
  })

  it('finds the component of one package when it is given', () => {
    expect(findComponent('Button')?.pkg).toBe('react')
    expect(findComponent('Button', content, 'vue')?.importPath).toBe(
      "import { Button } from '@gild-ui/vue/Button'"
    )
    expect(findComponent('text-input', content, 'react-native')?.pkg).toBe('react-native')
    // Web-only: React Native's README of it says so, and it is no component of the package.
    expect(findComponent('NativeSelect', content, 'react-native')).toBeUndefined()
  })

  it('returns undefined for unknown refs', () => {
    expect(findComponent('nope')).toBeUndefined()
    expect(findDoc('nope')).toBeUndefined()
  })

  it('searches the bundle it is given rather than the shipped one', () => {
    // The fixture bundle holds only Button and the theming doc, so a name the shipped
    // content does carry must miss here - otherwise the lookup ignored its argument.
    expect(findComponent('Button', bundle)?.name).toBe('Button')
    expect(findComponent('TextInput', bundle)).toBeUndefined()
    expect(findDoc('theming', bundle)?.id).toBe('theming')
    expect(findDoc('hooks', bundle)).toBeUndefined()
  })
})

describe('findVersion', () => {
  it('serves the latest when no version is given, or when it is asked for', () => {
    expect(findVersion(undefined, bundle)).toBe(bundle)
    expect(findVersion('1.0.0', bundle)).toBe(bundle)
    expect(findVersion('v1', bundle)).toBe(bundle)
    expect(findVersion(undefined)).toBe(content)
  })

  it('serves a release by its version, written in full or in part', () => {
    expect(findVersion('0.9.1', bundle)?.version).toBe('0.9.1')
    expect(findVersion('^0.9.1', bundle)?.version).toBe('0.9.1')
    // In part, the newest it matches.
    expect(findVersion('0.9', bundle)?.version).toBe('0.9.2')
    expect(findVersion('0.9.x', bundle)?.version).toBe('0.9.2')
    expect(findVersion('0', bundle)?.version).toBe('0.9.2')
  })

  it('has nothing for a version it has no docs of', () => {
    expect(findVersion('0.9.3', bundle)).toBeUndefined()
    expect(findVersion('0.7', bundle)).toBeUndefined()
    expect(findVersion('latest', bundle)).toBeUndefined()
  })
})
