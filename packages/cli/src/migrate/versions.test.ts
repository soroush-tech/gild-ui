import { describe, expect, it } from 'vitest'
import {
  compareVersions,
  isVersion,
  matchesRange,
  rangeFor,
  readNpmrcPrefix,
  readRangeMinimum,
  readRangePrefix,
  toAppRange,
  toDeclaredRange,
} from './versions'

describe('compareVersions', () => {
  it('orders by major, minor and patch, and finds equal versions equal', () => {
    expect(compareVersions('1.0.0', '2.0.0')).toBe(-1)
    expect(compareVersions('1.3.0', '1.2.9')).toBe(1)
    expect(compareVersions('1.2.3', '1.2.4')).toBe(-1)
    expect(compareVersions('1.2.3', '1.2.3')).toBe(0)
    expect(compareVersions('1.2.3+build', '1.2.3')).toBe(0)
  })

  it('puts a prerelease before its release, and orders prereleases by their parts', () => {
    expect(compareVersions('0.1.0-alpha.1', '0.1.0')).toBe(-1)
    expect(compareVersions('0.1.0', '0.1.0-rc.1')).toBe(1)
    expect(compareVersions('0.1.0-alpha.2', '0.1.0-alpha.10')).toBe(-1)
    expect(compareVersions('0.1.0-alpha.1', '0.1.0-beta.1')).toBe(-1)
    expect(compareVersions('0.1.0-alpha', '0.1.0-alpha.1')).toBe(-1)
    expect(compareVersions('0.1.0-alpha.1', '0.1.0-alpha')).toBe(1)
    expect(compareVersions('0.1.0-1', '0.1.0-alpha')).toBe(-1)
    expect(compareVersions('0.1.0-alpha', '0.1.0-1')).toBe(1)
    expect(compareVersions('0.1.0-rc.1', '0.1.0-rc.1')).toBe(0)
  })

  it('throws on text that is not a version', () => {
    expect(() => compareVersions('one', '1.0.0')).toThrow('migrate cannot read the version one')
  })
})

describe('matchesRange', () => {
  it('matches the numbers a range names, and any where it has x', () => {
    expect(matchesRange('2.2.0', '2.x')).toBe(true)
    expect(matchesRange('3.0.0', '2.x')).toBe(false)
    expect(matchesRange('0.1.4', '0.1.x')).toBe(true)
    expect(matchesRange('0.2.0', '0.1.x')).toBe(false)
    expect(matchesRange('1.2.3', '1.2.3')).toBe(true)
    expect(matchesRange('1.2.4', '1.2.3')).toBe(false)
    expect(matchesRange('9.9.9', 'x')).toBe(true)
    expect(matchesRange('2.0.0-alpha.1', '2.x')).toBe(true)
  })

  it('throws on a range of another shape', () => {
    expect(() => matchesRange('1.0.0', '^1.0.0')).toThrow('migrate cannot read the range ^1.0.0')
  })
})

describe('readRangeMinimum', () => {
  it('reads the first version of a range, in full', () => {
    expect(readRangeMinimum('^2.1.0')).toBe('2.1.0')
    expect(readRangeMinimum('~0.1.0-alpha.2')).toBe('0.1.0-alpha.2')
    expect(readRangeMinimum('>=1 <3')).toBe('1.0.0')
    expect(readRangeMinimum('2.3')).toBe('2.3.0')
    expect(readRangeMinimum('^2-beta')).toBe('2.0.0')
  })

  it('gives undefined for a range with no version', () => {
    expect(readRangeMinimum('latest')).toBeUndefined()
    expect(readRangeMinimum('workspace:*')).toBeUndefined()
  })
})

describe('toDeclaredRange', () => {
  it('declares a release with a caret and a prerelease exactly', () => {
    expect(toDeclaredRange('0.1.0')).toBe('^0.1.0')
    expect(toDeclaredRange('0.1.0-alpha.1')).toBe('0.1.0-alpha.1')
  })
})

describe('isVersion', () => {
  it('takes one exact version, a prerelease too, and nothing else', () => {
    for (const version of ['0.1.0', '0.1.0-alpha.4', '1.2.3+build']) {
      expect(isVersion(version)).toBe(true)
    }
    for (const text of ['alpha', '^0.1.0', '0.1', 'v0.1.0']) expect(isVersion(text)).toBe(false)
  })
})

describe('readRangePrefix', () => {
  it('reads an exact version, a caret and a tilde, and no other form', () => {
    expect(readRangePrefix('0.1.0')).toBe('')
    expect(readRangePrefix('^0.1.0')).toBe('^')
    expect(readRangePrefix('~0.1.0')).toBe('~')
    for (const range of ['latest', 'workspace:*', '>=0.1.0', '*']) {
      expect(readRangePrefix(range)).toBeUndefined()
    }
  })
})

describe('readNpmrcPrefix', () => {
  it('reads save-exact and save-prefix, quoted or not, the last one winning', () => {
    expect(readNpmrcPrefix(undefined)).toBe('^')
    expect(readNpmrcPrefix('registry=https://registry.npmjs.org/\n')).toBe('^')
    expect(readNpmrcPrefix('save-exact=true\n')).toBe('')
    expect(readNpmrcPrefix('save-exact = true\r\nsave-prefix=~')).toBe('')
    expect(readNpmrcPrefix('save-exact=false\nsave-prefix=~')).toBe('~')
    expect(readNpmrcPrefix("save-prefix='~'")).toBe('~')
    expect(readNpmrcPrefix('save-prefix=""')).toBe('')
    expect(readNpmrcPrefix('save-prefix=>=')).toBe('^')
    expect(readNpmrcPrefix('save-exact=true\nsave-exact=false')).toBe('^')
  })
})

describe('toAppRange', () => {
  it('keeps the style of the range the app had: exact, tilde or caret', () => {
    expect(toAppRange('0.2.0', '0.1.0')).toBe('0.2.0')
    expect(toAppRange('0.2.0', '~0.1.3')).toBe('~0.2.0')
    expect(toAppRange('0.2.0', '^0.1.0')).toBe('^0.2.0')
  })

  it('gives a package the app had not, or had at a range of another form, the fallback prefix', () => {
    expect(toAppRange('0.2.0')).toBe('^0.2.0')
    expect(toAppRange('0.2.0', undefined, '')).toBe('0.2.0')
    expect(toAppRange('0.2.0', 'latest', '~')).toBe('~0.2.0')
  })

  it('writes a prerelease exactly, whatever the style', () => {
    expect(toAppRange('0.2.0-alpha.1', '^0.1.0')).toBe('0.2.0-alpha.1')
  })
})

describe('rangeFor', () => {
  const app = (dependencies: Record<string, string>, npmrc?: string) => ({
    packageJson: { dependencies },
    readFile: (path: string) => (path === '.npmrc' ? npmrc : undefined),
  })

  it('writes a package in the style the app lists it at, or the package it takes the place of', () => {
    expect(rangeFor(app({ '@gild-ui/react': '0.1.0' }), '@gild-ui/react', '0.2.0')).toBe('0.2.0')
    expect(rangeFor(app({ old: '~2.0.0' }), 'new', '0.1.0', 'old')).toBe('~0.1.0')
    expect(
      rangeFor(
        { packageJson: { devDependencies: { a: '1.0.0' } }, readFile: () => undefined },
        'a',
        '2.0.0'
      )
    ).toBe('2.0.0')
  })

  it('writes a package the app does not list as its .npmrc says, else with a caret', () => {
    expect(rangeFor(app({}), 'new', '0.1.0')).toBe('^0.1.0')
    expect(rangeFor(app({}, 'save-exact=true'), 'new', '0.1.0')).toBe('0.1.0')
    expect(rangeFor(app({}, 'save-prefix=~'), 'new', '0.1.0')).toBe('~0.1.0')
    expect(rangeFor(app({ a: '^1.0.0' }, 'save-exact=true'), 'a', '2.0.0')).toBe('^2.0.0')
  })
})
