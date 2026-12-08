import { describe, it, expect } from 'vitest'
import { platformComponentsOf } from './node/platformComponents'
import {
  isPlatformSection,
  platformLinkTarget,
  platformSectionIds,
  platformSections,
  platformOnly,
  reactDocsOf,
} from './platforms'
import { componentByName } from './registry'

describe('platformSections', () => {
  it('is Vue and React Native, each with its markdown package, and React Hybrid', () => {
    expect(platformSectionIds).toEqual([
      'vue',
      'vue-markdown',
      'react-native',
      'react-native-markdown',
      'react-hybrid',
    ])
  })

  it('gives a page to each entry point whose folder has a README, and to nothing else', () => {
    // For Vue, React Native and React Hybrid the list is `platformComponents.json`:
    // `pnpm gen:platform-components`.
    for (const id of platformSectionIds) {
      expect([...platformSections[id].components].sort(), id).toEqual(
        platformComponentsOf(id).sort()
      )
    }
  })

  it('names, for each component, the React section that has the same one', () => {
    for (const id of platformSectionIds) {
      const { react, components } = platformSections[id]
      // A component React documents on a docs page has no component page there, and an entry
      // point of the section's own has no counterpart at all.
      const own = platformOnly[id] ?? []
      for (const name of components.filter(
        (name) => !(name in reactDocsOf) && !own.includes(name)
      )) {
        expect(componentByName.get(name)?.pkg, name).toBe(react)
      }
    }
  })

  it('names the React docs page of a component React has no page for', () => {
    expect(reactDocsOf).toEqual({
      Direction: '/engine/#right-to-left',
      ThemeProvider: '/theme/',
      ThemeScript: '/theme/#several-themes-and-a-switch',
      useSwitchTheme: '/theme/#several-themes-and-a-switch',
      useTheme: '/theme/#reading-the-theme-and-the-window',
      styled: '/style/#styledcomponent',
    })
    for (const name of Object.keys(reactDocsOf)) expect(componentByName.has(name), name).toBe(false)
  })

  it('names the entry points React has no counterpart of', () => {
    expect(platformOnly).toEqual({ 'react-hybrid': ['animated'] })
    expect(platformSections['react-hybrid'].components).toContain('animated')
    expect(componentByName.has('animated')).toBe(false)
  })

  it('tells the sections of the other platforms from the others', () => {
    expect(isPlatformSection('vue')).toBe(true)
    expect(isPlatformSection('react-native-markdown')).toBe(true)
    expect(isPlatformSection('react-hybrid')).toBe(true)
    expect(isPlatformSection('react')).toBe(false)
    expect(isPlatformSection('markdown')).toBe(false)
  })
})

describe('platformLinkTarget', () => {
  it('sends a link to a component of the same package to its page in the section', () => {
    expect(platformLinkTarget('../View/README.md', 'vue')).toEqual({
      section: 'vue',
      path: '/View/',
    })
    expect(platformLinkTarget('../View/#props', 'react-native')).toEqual({
      section: 'react-native',
      path: '/View/#props',
    })
    // No page: an entry React has and Vue does not, and a README-only folder of no entry point.
    expect(platformLinkTarget('../LayoutProvider/README.md', 'vue')).toBeUndefined()
    expect(platformLinkTarget('../NativeSelect/README.md', 'react-native')).toBeUndefined()
    // An entry point that is no component, by its own name.
    expect(platformLinkTarget('../useTheme/README.md', 'react-hybrid')).toEqual({
      section: 'react-hybrid',
      path: '/useTheme/',
    })
  })

  it("sends a link of the package's README to a component of its own to the component's page", () => {
    expect(platformLinkTarget('src/Button/README.md', 'react-hybrid')).toEqual({
      section: 'react-hybrid',
      path: '/Button/',
    })
    expect(platformLinkTarget('./src/useSwitchTheme/README.md#on-the-web', 'react-hybrid')).toEqual(
      {
        section: 'react-hybrid',
        path: '/useSwitchTheme/#on-the-web',
      }
    )
    // A member of a family is on its family's page.
    expect(platformLinkTarget('src/Tabs/Tab/README.md', 'react-hybrid')).toEqual({
      section: 'react-hybrid',
      path: '/Tabs/',
    })
    expect(platformLinkTarget('src/base/README.md', 'react-hybrid')).toBeUndefined()
  })

  it('sends a link to a component of another package to its page there', () => {
    expect(platformLinkTarget('../../../react/src/Button/README.md', 'vue')).toEqual({
      section: 'react',
      path: '/Button/',
    })
    expect(platformLinkTarget('../../../react/src/Button/README.md#props', 'vue')).toEqual({
      section: 'react',
      path: '/Button/specs/#props',
    })
    expect(platformLinkTarget('../../../react-markdown/src/Preview/', 'vue-markdown')).toEqual({
      section: 'markdown',
      path: '/Preview/',
    })
    expect(platformLinkTarget('../../../vue/src/Flex/README.md', 'vue-markdown')).toEqual({
      section: 'vue',
      path: '/Flex/',
    })
    expect(
      platformLinkTarget('../../../vue/src/LayoutProvider/README.md', 'vue-markdown')
    ).toBeUndefined()
    expect(platformLinkTarget('../../../react/src/Preview/README.md', 'vue')).toBeUndefined()
    // A member of a family of the React package, from the README of a member of the same family.
    expect(
      platformLinkTarget('../../../../react/src/Tabs/TabList/README.md', 'react-hybrid')
    ).toEqual({ section: 'react', path: '/Tabs/TabList/' })
    expect(
      platformLinkTarget('../../../../react/src/Accordion/Accordion/README.md', 'react-hybrid')
    ).toEqual({ section: 'react', path: '/Accordion/' })
  })

  it('sends a link to a doc of the React package to its page', () => {
    expect(platformLinkTarget('../react/docs/engine.md#right-to-left', 'vue')).toEqual({
      section: 'react',
      path: '/engine/#right-to-left',
    })
    expect(platformLinkTarget('../react/docs/theming.md', 'react-native')).toEqual({
      section: 'react',
      path: '/theme/',
    })
    expect(platformLinkTarget('../react/docs/unknown.md', 'vue')).toBeUndefined()
    expect(platformLinkTarget('../vue/docs/engine.md', 'vue-markdown')).toBeUndefined()
  })

  it('leaves any other link alone', () => {
    expect(platformLinkTarget('../react', 'vue')).toBeUndefined()
    expect(platformLinkTarget('../hooks/src/Button/README.md', 'vue')).toBeUndefined()
    expect(platformLinkTarget('./vue.md', 'vue')).toBeUndefined()
    expect(platformLinkTarget('https://example.com', 'vue')).toBeUndefined()
  })
})
