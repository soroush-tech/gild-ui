import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { repoRoot } from './node/repoRoot'
import { platformComponentsOf, platformMembersOf } from './node/platformComponents'
import {
  isPlatformSection,
  platformGuides,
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

  it('gives a page to each member of a family: the READMEs in the folder of a component', () => {
    for (const id of platformSectionIds) {
      const { components, members } = platformSections[id]
      expect(members, id).toEqual(id.endsWith('-markdown') ? {} : platformMembersOf(id))
      for (const family of Object.keys(members)) expect(components, id).toContain(family)
    }
    expect(platformSections.vue.members.Accordion).toEqual([
      'Accordion',
      'AccordionActions',
      'AccordionDetails',
      'AccordionGroup',
      'AccordionSummary',
    ])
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
      motion: '/motion/',
      ThemeProvider: '/theme/',
      ThemeScript: '/theme/#several-themes-and-a-switch',
      useSwitchTheme: '/theme/#several-themes-and-a-switch',
      useTheme: '/theme/#reading-the-theme-and-the-window',
      styled: '/style/#styledcomponent',
    })
    for (const name of Object.keys(reactDocsOf)) expect(componentByName.has(name), name).toBe(false)
  })

  it('gives the Nuxt module a lowercase page of the Vue section, its README, which no component takes', () => {
    expect(platformGuides).toEqual({ vue: { nuxt: 'packages/nuxt/README.md' } })
    for (const id of platformSectionIds) {
      for (const [guide, file] of Object.entries(platformGuides[id] ?? {})) {
        expect(guide, guide).toMatch(/^[a-z]/)
        expect(platformSections[id].components.map((name) => name.toLowerCase())).not.toContain(
          guide
        )
        expect(existsSync(join(repoRoot(), file)), file).toBe(true)
      }
    }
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
