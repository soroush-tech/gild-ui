import { describe, expect, it } from 'vitest'
import { SITE_SECTIONS, sitePages } from './siteSections'

describe('siteSections', () => {
  it("is Gild UI's sections: React, Vue and React Native with their markdown, React Hybrid, and the command line", () => {
    expect(SITE_SECTIONS).toEqual([
      'react',
      'markdown',
      'vue',
      'vue-markdown',
      'react-native',
      'react-native-markdown',
      'react-hybrid',
      'cli',
    ])
  })

  it('keeps the pages of the site and drops those of a section documented elsewhere', () => {
    const pages = [
      '/',
      '/react/',
      '/react/markdown/',
      '/react-native/markdown/',
      '/cli/releases/',
      '/mcp/',
      '/ui-spec/releases/',
    ]
    expect(
      sitePages(pages.map((path) => ({ path, kind: 'home' }))).map(({ path }) => path)
    ).toEqual(['/', '/react/', '/react/markdown/', '/react-native/markdown/', '/cli/releases/'])
  })
})
