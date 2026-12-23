import { describe, it, expect } from 'vitest'
import { compareVersions, matchesRange, normalizeVersion, releaseOf } from './versions'

describe('normalizeVersion', () => {
  it('reads a version written in full, in part, or as a range', () => {
    expect(normalizeVersion('0.3.1')).toBe('0.3.1')
    expect(normalizeVersion('0.3')).toBe('0.3.0')
    expect(normalizeVersion('0.3.x')).toBe('0.3.0')
    expect(normalizeVersion('2.x')).toBe('2.0.0')
    expect(normalizeVersion('2')).toBe('2.0.0')
    expect(normalizeVersion('v0.4.0')).toBe('0.4.0')
    expect(normalizeVersion('^0.4.0')).toBe('0.4.0')
    expect(normalizeVersion(' ~0.4.0 ')).toBe('0.4.0')
    expect(normalizeVersion('0.4.0-alpha.1')).toBe('0.4.0-alpha.1')
  })

  it('has nothing for what is no version', () => {
    expect(normalizeVersion('latest')).toBeUndefined()
    expect(normalizeVersion('0.4.0.1')).toBeUndefined()
    expect(normalizeVersion('')).toBeUndefined()
  })
})

describe('releaseOf', () => {
  it('drops the prerelease', () => {
    expect(releaseOf('0.4.0-alpha.1')).toBe('0.4.0')
    expect(releaseOf('0.4.0')).toBe('0.4.0')
  })
})

describe('compareVersions', () => {
  it('orders by the numbers', () => {
    expect(compareVersions('0.10.0', '0.9.0')).toBe(1)
    expect(compareVersions('0.9.0', '0.10.0')).toBe(-1)
    expect(compareVersions('1.0.0', '0.99.99')).toBe(1)
    expect(compareVersions('0.4.1', '0.4.0')).toBe(1)
    expect(compareVersions('0.4.0', '0.4.0')).toBe(0)
  })

  it('puts a prerelease before its release, and orders prereleases', () => {
    expect(compareVersions('0.4.0-alpha.1', '0.4.0')).toBe(-1)
    expect(compareVersions('0.4.0', '0.4.0-rc.1')).toBe(1)
    expect(compareVersions('0.4.0-alpha.2', '0.4.0-alpha.10')).toBe(-1)
    expect(compareVersions('0.4.0-alpha.1', '0.4.0-rc.0')).toBe(-1)
    expect(compareVersions('0.4.0-1', '0.4.0-alpha')).toBe(-1)
    expect(compareVersions('0.4.0-alpha', '0.4.0-1')).toBe(1)
    expect(compareVersions('0.4.0-alpha', '0.4.0-alpha.1')).toBe(-1)
    expect(compareVersions('0.4.0-alpha.1', '0.4.0-alpha.1')).toBe(0)
  })
})

describe('matchesRange', () => {
  it('matches the parts written, `x` matching any', () => {
    expect(matchesRange('2.2.0', '2.x')).toBe(true)
    expect(matchesRange('0.3.4', '0.3.x')).toBe(true)
    expect(matchesRange('0.3.0-alpha.1', '0.3.x')).toBe(true)
    expect(matchesRange('0.4.0', '0.3.x')).toBe(false)
    expect(matchesRange('1.0.0', '2.x')).toBe(false)
  })
})
