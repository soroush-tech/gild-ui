import { describe, it, expect } from 'vitest'
import { sections } from '@gild-ui/docs-content'
import { allComponents } from 'src/common/nav'
import { PACKAGES, sourceUrlOf } from './packages'

// The command line is published under a scope of its own.
const NPM_NAMES = {
  react: '@gild-ui/react',
  markdown: '@gild-ui/react-markdown',
  vue: '@gild-ui/vue',
  'vue-markdown': '@gild-ui/vue-markdown',
  'react-native': '@gild-ui/react-native',
  'react-native-markdown': '@gild-ui/react-native-markdown',
  'react-hybrid': '@gild-ui/react-hybrid',
  cli: '@soroush.design/cli',
  mcp: '@gild-ui/mcp',
}

describe('PACKAGES', () => {
  it('lists every package, each with a docs section of its own', () => {
    expect(PACKAGES.map((entry) => entry.id)).toEqual([
      'react',
      'markdown',
      'vue',
      'vue-markdown',
      'react-native',
      'react-native-markdown',
      'react-hybrid',
      'cli',
      'mcp',
    ])
    expect(PACKAGES.map((entry) => entry.docs)).toEqual(PACKAGES.map((entry) => entry.id))
  })

  it('gives each package its version, npm page and source folder', () => {
    for (const entry of PACKAGES) {
      expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/)
      expect(entry.npm).toBe(`https://www.npmjs.com/package/${NPM_NAMES[entry.id]}`)
      expect(entry.github).toBe(
        `https://github.com/soroush-tech/gild-ui/tree/main/packages/${sections[entry.id].dir}`
      )
      expect(entry.description.length).toBeGreaterThan(20)
    }
  })
})

describe('sourceUrlOf', () => {
  const find = (name: string) => allComponents.find((item) => item.name === name)!

  it("is the component's folder on GitHub", () => {
    expect(sourceUrlOf(find('Button'))).toBe(
      'https://github.com/soroush-tech/gild-ui/tree/main/packages/react/src/Button'
    )
  })

  it('is the inner folder of a component that is a family', () => {
    expect(sourceUrlOf(find('Table'))).toBe(
      'https://github.com/soroush-tech/gild-ui/tree/main/packages/react/src/Table/Table'
    )
  })
})
