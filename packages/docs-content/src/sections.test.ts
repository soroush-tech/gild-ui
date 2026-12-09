import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { repoRoot } from './node/repoRoot'
import { sectionIds, sections } from './sections'

const manifestOf = (dir: string): { name: string } =>
  JSON.parse(readFileSync(join(repoRoot(), 'packages', dir, 'package.json'), 'utf8'))

describe('sections', () => {
  it('describes the eleven sections of the site, in its order', () => {
    expect(sectionIds).toEqual([
      'react',
      'markdown',
      'vue',
      'vue-markdown',
      'react-native',
      'react-native-markdown',
      'react-hybrid',
      'styled-system',
      'mcp',
      'ui-spec',
      'cli',
    ])
  })

  it('keys each description by its id', () => {
    for (const id of sectionIds) expect(sections[id].id).toBe(id)
  })

  it('puts each section at the route its package is imported from', () => {
    expect(Object.fromEntries(Object.values(sections).map(({ id, route }) => [id, route]))).toEqual(
      {
        react: 'react',
        markdown: 'react/markdown',
        vue: 'vue',
        'vue-markdown': 'vue/markdown',
        'react-native': 'react-native',
        'react-native-markdown': 'react-native/markdown',
        'react-hybrid': 'react-hybrid',
        'styled-system': 'styled-system',
        mcp: 'mcp',
        'ui-spec': 'ui-spec',
        cli: 'cli',
      }
    )
  })

  it('names the folder and the npm package that are on disk', () => {
    for (const { id, dir, npm } of Object.values(sections)) {
      if (dir === null) continue
      expect(existsSync(join(repoRoot(), 'packages', dir)), `${id}: packages/${dir} missing`).toBe(
        true
      )
      expect(manifestOf(dir).name, `${id}: packages/${dir}/package.json`).toBe(npm)
    }
  })

  it('sends a package of its own repository there, and keeps no folder for it', () => {
    const external = Object.values(sections).filter(({ dir }) => dir === null)
    expect(external.map(({ id, npm, repo }) => [id, npm, repo])).toEqual([
      [
        'styled-system',
        '@soroush.tech/styled-system',
        'https://github.com/soroush-tech/styled-system',
      ],
    ])
    expect(existsSync(join(repoRoot(), 'packages', 'styled-system'))).toBe(false)
  })
})
