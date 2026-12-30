import { devDependencies } from '../../package.json'
import type { Library, Ui } from './libraries'

/** The versions the starters install: the ones this package is tested with. */
export const VERSIONS = devDependencies

/** A package a starter installs, by its name in this package's devDependencies. */
export type Package = keyof typeof VERSIONS

/**
 * The TypeScript of an app whose type checker reads TypeScript's own API, which TypeScript 7 has
 * not (`vue-tsc`, `astro check`): this package keeps TypeScript 6 under an alias.
 */
export const TYPESCRIPT_6_RANGE = VERSIONS['typescript-astro'].replace('npm:typescript@', '')

/** A version from this package's own manifest, as a range an app takes. */
export const toRange = (version: string) => (/^\d/.test(version) ? `^${version}` : version)

/** The ranges of `names`, by name, as a package.json lists them. */
export const pickVersions = (names: readonly Package[]) =>
  Object.fromEntries(names.map((name) => [name, toRange(VERSIONS[name])]))

/** What a library installs: packages for the app's code, and for its development only. */
interface LibraryPackages {
  dependencies?: readonly Package[]
  devDependencies?: readonly Package[]
}

/**
 * The packages each library installs: for the app's code, and for its development only. A library
 * of both UIs installs its Vue binding in a Vue app (`VUE_LIBRARY_PACKAGES`).
 */
const LIBRARY_PACKAGES: Readonly<Record<Library, LibraryPackages>> = {
  'tanstack-query': { dependencies: ['@tanstack/react-query'] },
  swr: { dependencies: ['swr'] },
  msw: { devDependencies: ['msw'] },
  zustand: { dependencies: ['zustand'] },
  jotai: { dependencies: ['jotai'] },
  'redux-toolkit': { dependencies: ['@reduxjs/toolkit', 'react-redux'] },
  pinia: { dependencies: ['pinia'] },
  'react-hook-form': { dependencies: ['react-hook-form', 'zod', '@hookform/resolvers'] },
  'vee-validate': { dependencies: ['vee-validate'] },
}

/** The packages a library of both UIs installs in a Vue app, where they differ. */
const VUE_LIBRARY_PACKAGES: Partial<Readonly<Record<Library, LibraryPackages>>> = {
  'tanstack-query': { dependencies: ['@tanstack/vue-query'] },
}

/**
 * The packages of `libraries` in an app of `ui`: what the app's code imports, and what only its
 * development does.
 */
export function getLibraryPackages(libraries: readonly Library[], ui: Ui = 'react') {
  const packagesOf = (library: Library) =>
    (ui === 'vue' ? VUE_LIBRARY_PACKAGES[library] : undefined) ?? LIBRARY_PACKAGES[library]
  return {
    dependencies: libraries.flatMap((library) => packagesOf(library).dependencies ?? []),
    devDependencies: libraries.flatMap((library) => packagesOf(library).devDependencies ?? []),
  }
}

/** What every Vue app's tests run on: Vitest, and Vue Test Utils on jsdom. */
export const VUE_TEST_PACKAGES: readonly Package[] = ['vitest', '@vue/test-utils', 'jsdom']

/** What every app's tests run on: Vitest, and Testing Library on jsdom. */
export const TEST_PACKAGES: readonly Package[] = [
  'vitest',
  '@testing-library/react',
  '@testing-library/dom',
  'jsdom',
]
