import { describe, it, expect } from 'vitest'
import { allDocComponents, platformSectionIds, platformSections } from '#src/common/nav'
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

  it('resolves the README of each member of a family of those packages', () => {
    for (const section of platformSectionIds) {
      for (const [family, members] of Object.entries(platformSections[section].members)) {
        for (const member of members) {
          expect(platformReadme(section, family, member), `${section} ${member}`).toContain(
            `# ${member}`
          )
        }
      }
    }
    expect(platformReadme('vue', 'Accordion', 'AccordionSummary')).toContain('AccordionSummary')
  })

  it('throws for a component the section has no page for', () => {
    // Web-only: no entry of React Native, so no page, though its folder has a README that says why.
    expect(() => platformReadme('react-native', 'NativeSelect')).toThrow(
      'No README for NativeSelect of the "react-native" section'
    )
    expect(() => platformReadme('vue-markdown', 'Button')).toThrow(
      'No README for Button of the "vue-markdown" section'
    )
    expect(() => platformReadme('vue', 'Button', 'Button')).toThrow(
      'No README for Button/Button of the "vue" section'
    )
    expect(() => platformReadme('vue', 'Accordion', 'Nope')).toThrow(
      'No README for Accordion/Nope of the "vue" section'
    )
  })
})
