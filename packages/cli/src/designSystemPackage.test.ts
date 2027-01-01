// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  APP_PACKAGE,
  APP_PACKAGE_VERSION,
  HYBRID_PACKAGE,
  HYBRID_REACT_RANGE,
  NEXT_PACKAGE,
  NEXT_RANGE,
  NUXT_PACKAGE,
  NUXT_RANGE,
  VUE_PACKAGE,
  VUE_RANGE,
} from './designSystemPackage'

const read = (folder: string) =>
  JSON.parse(readFileSync(join(import.meta.dirname, '../..', folder, 'package.json'), 'utf8'))

describe('the package init and create name', () => {
  it('installs the React package, and checks React against it', () => {
    expect(APP_PACKAGE).toBe('@gild-ui/react')
  })

  it("names the package the workspace's package.json names", () => {
    expect(read('react').name).toBe('@gild-ui/react')
  })

  it('bundles the version the workspace has', () => {
    expect(APP_PACKAGE_VERSION).toBe(read('react').version)
  })

  it("names the hybrid package, whose version is the React package's, with its React range", () => {
    expect(read('react-hybrid').name).toBe(HYBRID_PACKAGE)
    expect(read('react-hybrid').version).toBe(APP_PACKAGE_VERSION)
    expect(HYBRID_REACT_RANGE).toBe(read('react-hybrid').peerDependencies.react)
  })

  it("names the registry of Next.js, whose version is the React package's, with its Next.js range", () => {
    expect(read('next').name).toBe(NEXT_PACKAGE)
    expect(read('next').version).toBe(APP_PACKAGE_VERSION)
    expect(NEXT_RANGE).toBe(read('next').peerDependencies.next)
  })

  it("names the Vue package, whose version is the React package's, with its Vue range", () => {
    expect(read('vue').name).toBe(VUE_PACKAGE)
    expect(read('vue').version).toBe(APP_PACKAGE_VERSION)
    expect(VUE_RANGE).toBe(read('vue').peerDependencies.vue)
  })

  it("names the Nuxt module, whose version is the React package's, with its Nuxt range", () => {
    expect(read('nuxt').name).toBe(NUXT_PACKAGE)
    expect(read('nuxt').version).toBe(APP_PACKAGE_VERSION)
    expect(NUXT_RANGE).toBe(read('nuxt').peerDependencies.nuxt)
  })
})
