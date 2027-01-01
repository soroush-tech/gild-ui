// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  findLibraryConflict,
  findUiConflict,
  getLibraryTitle,
  getUiLibraries,
  LIBRARY_NAMES,
} from './libraries'

describe('findLibraryConflict', () => {
  it('lets libraries of different jobs go together', () => {
    expect(
      findLibraryConflict(
        LIBRARY_NAMES.filter((name) => !['swr', 'jotai', 'redux-toolkit', 'pinia'].includes(name))
      )
    ).toBeUndefined()
  })

  it('refuses two that fetch data, or two or three that hold global state', () => {
    expect(findLibraryConflict(['tanstack-query', 'swr'])).toBe(
      'TanStack Query and SWR both fetch and cache data: pick one.'
    )
    expect(findLibraryConflict(['zustand', 'jotai', 'redux-toolkit'])).toBe(
      'zustand, Jotai and Redux Toolkit all hold global state: pick one.'
    )
  })
})

describe('the libraries of each UI', () => {
  it('offers TanStack Query and msw to both, and each other library to its own UI', () => {
    expect(getUiLibraries('vue').map(({ name }) => name)).toEqual([
      'tanstack-query',
      'msw',
      'pinia',
      'vee-validate',
    ])
    expect(getUiLibraries('react').map(({ name }) => name)).toEqual(
      LIBRARY_NAMES.filter((name) => name !== 'pinia' && name !== 'vee-validate')
    )
    expect(getLibraryTitle('vee-validate')).toBe('VeeValidate')
  })

  it('refuses a library of the other UI, naming what this one takes', () => {
    expect(findUiConflict(['tanstack-query', 'msw', 'pinia'], 'vue')).toBeUndefined()
    expect(findUiConflict(['zustand'], 'vue')).toBe(
      'zustand is a library of React apps, and this is a Vue app, which takes tanstack-query, msw, pinia, vee-validate.'
    )
    expect(findUiConflict(['pinia', 'vee-validate'], 'react', 'my-app')).toBe(
      'Pinia and VeeValidate are libraries of Vue apps, and my-app is a React app, which takes tanstack-query, swr, msw, zustand, jotai, redux-toolkit, react-hook-form.'
    )
  })
})
