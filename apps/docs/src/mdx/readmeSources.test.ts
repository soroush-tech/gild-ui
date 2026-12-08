import { describe, it, expect } from 'vitest'
import { allDocComponents, platformSectionIds, platformSections } from 'src/common/nav'
import { platformReadme, readmeForSlug } from './readmeSources'

describe('readmeSources', () => {
  it('resolves a non-empty README for every registered component', () => {
    for (const item of allDocComponents) {
      expect(readmeForSlug(item.slug), `${item.slug} README empty`).toBeTruthy()
    }
  })

  it('throws for an unknown slug', () => {
    expect(() => readmeForSlug('nope')).toThrow('No README for component slug "nope"')
  })

  it('resolves the README of each component of Vue, React Native and their markdown', () => {
    for (const section of platformSectionIds) {
      for (const name of platformSections[section].components) {
        expect(platformReadme(section, name), `${section} ${name}`).toContain(`# ${name}`)
      }
    }
    expect(platformReadme('react-native', 'Button')).toContain('@gild-ui/react-native/Button')
  })

  it('throws for a component the section has no page for', () => {
    // Web-only: no entry of React Native, so no page, though its folder has a README that says why.
    expect(() => platformReadme('react-native', 'NativeSelect')).toThrow(
      'No README for NativeSelect of the "react-native" section'
    )
    expect(() => platformReadme('vue-markdown', 'Button')).toThrow(
      'No README for Button of the "vue-markdown" section'
    )
  })
})
