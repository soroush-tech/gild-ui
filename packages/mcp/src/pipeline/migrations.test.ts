import { describe, it, expect } from 'vitest'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildMigrations, demoteHeadings, startRange, stepIds, withoutSections } from './migrations'

// Against the real repo: a step that loses its README, its range or its first sentence fails here.
describe('buildMigrations', () => {
  const guides = buildMigrations()

  it('serves a guide for every step of migrate, in the order the command line runs them', () => {
    const versions = guides.map((guide) => guide.version)
    expect(versions.slice(0, 4)).toEqual(['0.1.0', '0.2.0', '0.3.0', '0.4.0'])
    expect(guides.map((guide) => guide.id)).toEqual(stepIds())
  })

  it('reads where each step starts from its index.ts', () => {
    expect(guides.slice(0, 4).map((guide) => guide.from)).toEqual([
      '2.x',
      '0.1.x',
      '0.2.x',
      '0.3.x',
    ])
  })

  it('gives each a title, a one-line summary, a body and the page of the command line', () => {
    for (const guide of guides) {
      expect(guide.title).toBe(`Migrate to Gild UI ${guide.version}`)
      expect(guide.summary.startsWith('Moves an app from ')).toBe(true)
      expect(guide.body).toContain('### What it ')
      expect(guide.url).toBe('https://gild-ui.soroush.design/cli/')
    }
  })

  it("leaves out the README's title and the sections about the step's own files and fixtures", () => {
    for (const guide of guides) {
      expect(guide.body).not.toMatch(/^#{1,2} /m)
      expect(guide.body).not.toMatch(/^### (Files|The parser|Fixtures)/m)
      expect(guide.body).not.toContain('UPDATE_FIXTURES')
    }
  })
})

describe('stepIds', () => {
  it('orders the step folders by version, not by name, and skips anything else', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mcp-steps-'))
    for (const name of ['gild-ui-0.10.0', 'gild-ui-0.9.0', 'gild-ui-0.2.0', 'helpers']) {
      mkdirSync(join(dir, name))
    }
    writeFileSync(join(dir, 'index.ts'), '')
    expect(stepIds(dir)).toEqual(['gild-ui-0.2.0', 'gild-ui-0.9.0', 'gild-ui-0.10.0'])
  })
})

describe('startRange', () => {
  it("reads the range of the step's `from`, not of a dependency it sets", () => {
    const source = "range: rangeFor(app)\nfrom: { package: [REACT, ...FAMILY], range: '0.3.x' },"
    expect(startRange(source, 'gild-ui-0.4.0')).toBe('0.3.x')
  })

  it('fails for a step that names none', () => {
    expect(() => startRange('export const step = {}', 'gild-ui-9.0.0')).toThrow(
      'The step gild-ui-9.0.0 names no range it starts from.'
    )
  })
})

describe('withoutSections', () => {
  it('drops the title and the sections named, code in them included, and keeps the rest', () => {
    const readme = [
      '# The step',
      '',
      'Moves an app.',
      '',
      '## Files',
      '',
      '```sh',
      '# not a heading',
      '```',
      '',
      '## What it changes',
      '',
      '```md',
      '## not a heading',
      '```',
    ].join('\n')
    expect(withoutSections(readme, new Set(['Files']))).toBe(
      'Moves an app.\n\n## What it changes\n\n```md\n## not a heading\n```'
    )
  })
})

describe('demoteHeadings', () => {
  it('moves each heading one level down, but not a line of code', () => {
    expect(demoteHeadings('## A\n\n### B\n\n~~~\n## code\n~~~')).toBe(
      '### A\n\n#### B\n\n~~~\n## code\n~~~'
    )
  })
})
