import { describe, expect, it } from 'vitest'
import vuePkg from 'packages/vue/package.json'
import { SITE_SECTIONS } from '#src/common/siteSections'
import {
  APP_PACKAGE,
  APP_PACKAGE_VERSION,
  CORE_PACKAGE,
  CORE_PACKAGE_VERSION,
  PACKAGE_VERSIONS,
} from './packageVersions'

describe('packageVersions', () => {
  it('names the package an app installs and imports from, with its own version', () => {
    expect(APP_PACKAGE).toBe('@gild-ui/react')
    expect(APP_PACKAGE_VERSION).toMatch(/^\d+\.\d+\.\d+/)
    expect(CORE_PACKAGE).toBe('@gild-ui/core')
    expect(CORE_PACKAGE_VERSION).toMatch(/^\d+\.\d+\.\d+/)
  })

  it('keeps the React package as the version of the React section', () => {
    expect(PACKAGE_VERSIONS.react).toMatch(/^\d+\.\d+\.\d+/)
  })

  it("gives every section of the site its package's version", () => {
    expect(Object.keys(PACKAGE_VERSIONS)).toEqual([...SITE_SECTIONS])
    expect(PACKAGE_VERSIONS.vue).toBe(vuePkg.version)
  })
})
