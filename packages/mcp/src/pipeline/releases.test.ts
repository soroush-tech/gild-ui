import { describe, it, expect } from 'vitest'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { content } from '../content'
import type { VersionContent } from '../types'
import { readReleases, releasesDir, snapshotOf, writeSnapshot } from './releases'

const release = (version: string): VersionContent => ({
  version,
  components: [],
  docs: [{ id: 'theming', title: 'Theming', summary: 'How themes compose.', body: version }],
  tokens: [],
})

const folder = (): string => mkdtempSync(join(tmpdir(), 'mcp-versions-'))

describe('snapshotOf', () => {
  it('keeps the docs of a version, and nothing of the server', () => {
    const snapshot = snapshotOf(content)
    expect(Object.keys(snapshot).sort()).toEqual(['components', 'docs', 'tokens', 'version'])
    expect(snapshot.docs).toBe(content.docs)
  })
})

describe('writeSnapshot and readReleases', () => {
  it('keeps a release in versions/<version>.json, and reads the releases back, the newest first', () => {
    const dir = folder()
    for (const version of ['0.2.0', '0.10.0', '0.3.1']) {
      expect(writeSnapshot(release(version), dir)).toBe(join(dir, `${version}.json`))
    }
    writeFileSync(join(dir, 'README.md'), 'Not a release.')
    expect(readReleases('0.11.0', dir).map((item) => item.version)).toEqual([
      '0.10.0',
      '0.3.1',
      '0.2.0',
    ])
    expect(readFileSync(join(dir, '0.2.0.json'), 'utf8').endsWith('}\n')).toBe(true)
  })

  it("skips the repo's own version, whose docs are its sources", () => {
    const dir = folder()
    writeSnapshot(release('0.4.0'), dir)
    writeSnapshot(release('0.3.0'), dir)
    expect(readReleases('0.4.0', dir).map((item) => item.version)).toEqual(['0.3.0'])
  })

  it('reads no release from a folder that is not there', () => {
    expect(readReleases('0.4.0', join(folder(), 'none'))).toEqual([])
  })

  it('fails for a file of another version than its name, or of a release after the repo', () => {
    const misnamed = folder()
    writeFileSync(join(misnamed, '0.2.0.json'), JSON.stringify(release('0.1.0')))
    expect(() => readReleases('0.4.0', misnamed)).toThrow(
      'versions/0.2.0.json holds the docs of 0.1.0, not 0.2.0.'
    )
    const ahead = folder()
    writeSnapshot(release('0.5.0'), ahead)
    expect(() => readReleases('0.4.0', ahead)).toThrow(
      "versions/0.5.0.json is of a release after 0.4.0, the repo's version."
    )
  })

  it('keeps no prerelease', () => {
    expect(() => writeSnapshot(release('0.5.0-alpha.1'), folder())).toThrow(
      '0.5.0-alpha.1 is a prerelease: only a release keeps its docs.'
    )
  })

  it("keeps the releases in the package's versions folder", () => {
    expect(releasesDir().replace(/\\/g, '/').endsWith('packages/mcp/versions')).toBe(true)
  })
})
