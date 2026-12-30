import type { VuePlugin } from '../templates/templates'

/** A library `create` can add to a new app, with its wiring and a small example. */
export type Library =
  | 'tanstack-query'
  | 'swr'
  | 'msw'
  | 'zustand'
  | 'jotai'
  | 'redux-toolkit'
  | 'pinia'
  | 'react-hook-form'
  | 'vee-validate'

/** Libraries of one group do the same job: an app takes one of them. */
export type LibraryGroup = 'data' | 'state'

/** The components an app is written in: React, or Vue. */
export type Ui = 'react' | 'vue'

/** The UIs, in the order create offers them. The first is the default. */
export const UIS: readonly Ui[] = ['react', 'vue']

/** What a sentence calls each UI. */
export const UI_TITLES: Readonly<Record<Ui, string>> = { react: 'React', vue: 'Vue' }

interface LibraryInfo {
  name: Library
  /** What the question says of it: its name, then what it does. */
  label: string
  group?: LibraryGroup
  /** The UIs it works with: TanStack Query and msw, both; the others, the one they are written for. */
  uis: readonly Ui[]
}

/** The libraries, in the order create offers them. */
export const LIBRARIES: readonly LibraryInfo[] = [
  {
    name: 'tanstack-query',
    label: 'TanStack Query: fetching and caching data',
    group: 'data',
    uis: ['react', 'vue'],
  },
  { name: 'swr', label: 'SWR: fetching and caching data', group: 'data', uis: ['react'] },
  { name: 'msw', label: 'msw: a mock API in the browser', uis: ['react', 'vue'] },
  { name: 'zustand', label: 'zustand: a store of global state', group: 'state', uis: ['react'] },
  { name: 'jotai', label: 'Jotai: atoms of global state', group: 'state', uis: ['react'] },
  {
    name: 'redux-toolkit',
    label: 'Redux Toolkit: a store of global state',
    group: 'state',
    uis: ['react'],
  },
  { name: 'pinia', label: 'Pinia: stores of global state', group: 'state', uis: ['vue'] },
  {
    name: 'react-hook-form',
    label: 'React Hook Form + Zod: a form, validated',
    uis: ['react'],
  },
  { name: 'vee-validate', label: 'VeeValidate: a form, validated', uis: ['vue'] },
]

export const LIBRARY_NAMES: readonly Library[] = LIBRARIES.map(({ name }) => name)

/** The libraries of an app of `ui`, in the order create offers them. */
export const getUiLibraries = (ui: Ui): readonly LibraryInfo[] =>
  LIBRARIES.filter(({ uis }) => uis.includes(ui))

/** What the libraries of each group do, as create's and add's refusals say it. */
export const GROUP_JOBS: Readonly<Record<LibraryGroup, string>> = {
  data: 'fetch and cache data',
  state: 'hold global state',
}

/** The name a sentence calls a library by: its label, up to the colon. */
export const getLibraryTitle = (library: Library) =>
  LIBRARIES.find(({ name }) => name === library)!.label.split(':')[0]

/** The names a sentence lists: `a`, `a and b`, `a, b and c`. */
const listNames = (names: readonly string[]) =>
  names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

/** Why `libraries` cannot go together, or `undefined` when they can. */
export function findLibraryConflict(libraries: readonly Library[]): string | undefined {
  for (const group of ['data', 'state'] as const) {
    const picked = LIBRARIES.filter(
      (library) => library.group === group && libraries.includes(library.name)
    )
    if (picked.length < 2) continue
    const names = picked.map(({ label }) => label.split(':')[0])
    const all = names.length === 2 ? 'both' : 'all'
    return `${listNames(names)} ${all} ${GROUP_JOBS[group]}: pick one.`
  }
  return undefined
}

/**
 * Why an app of `ui` (`appName`, as a sentence names it) cannot take `libraries`, or `undefined` when
 * it can: each library works with the UI it is written for.
 */
export function findUiConflict(
  libraries: readonly Library[],
  ui: Ui,
  appName = 'this'
): string | undefined {
  const others = LIBRARIES.filter(({ name, uis }) => libraries.includes(name) && !uis.includes(ui))
  if (others.length === 0) return undefined
  const names = listNames(others.map(({ name }) => getLibraryTitle(name)))
  // A library that is not of this UI is of the other one only.
  const other = UI_TITLES[others[0].uis[0]]
  const verb = others.length === 1 ? 'is a library' : 'are libraries'
  const offered = getUiLibraries(ui)
    .map(({ name }) => name)
    .join(', ')
  return `${names} ${verb} of ${other} apps, and ${appName} is a ${UI_TITLES[ui]} app, which takes ${offered}.`
}

/**
 * The Vue plugin each library installs on a Vue app, in its plugins module: the store of Pinia, the
 * query client of TanStack Query. The others need none.
 */
export const VUE_PLUGINS: Partial<Readonly<Record<Library, VuePlugin>>> = {
  'tanstack-query': {
    package: '@tanstack/vue-query',
    importLine: "import { VueQueryPlugin } from '@tanstack/vue-query'",
    local: { names: '{ getQueryClient }', module: 'data/queryClient' },
    use: 'app.use(VueQueryPlugin, { queryClient: getQueryClient() })',
  },
  pinia: {
    package: 'pinia',
    importLine: "import { createPinia } from 'pinia'",
    use: 'app.use(createPinia())',
  },
}
