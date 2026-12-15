import { describe, it, expect } from 'vitest'
import * as storiesArgs from './storiesArgs'
import * as storiesOptions from './storiesOptions'
import { transitionArgTypes, transitionControls } from './storiesTransition'

// Every module of the folder: the story data the platforms' Storybooks share.
const components = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./*.test.ts'], {
  eager: true,
})

describe('storiesArgs', () => {
  it('every export has control, description and table.category', () => {
    for (const [key, arg] of Object.entries(storiesArgs)) {
      expect(arg, key).toHaveProperty('control')
      expect(arg, key).toHaveProperty('description')
      expect(arg, key).toHaveProperty('table.category')
    }
  })
})

describe('storiesOptions', () => {
  it('every export is a list of options', () => {
    for (const [key, options] of Object.entries(storiesOptions)) {
      expect(Array.isArray(options), key).toBe(true)
    }
  })
})

describe('the shared transition controls', () => {
  it('has an argType for every control but the easing, which each story gives its tokens', () => {
    const argTypes = Object.keys(transitionArgTypes)
    expect(transitionControls.filter((control) => !argTypes.includes(control))).toEqual(['easing'])
  })
})

describe('the story data', () => {
  it('exports objects and lists, or builders of an argType from its description', () => {
    for (const [file, exports] of Object.entries(components)) {
      for (const [key, value] of Object.entries(exports)) {
        const data = typeof value === 'function' ? value('A description.') : value
        expect(typeof data, `${file} ${key}`).toBe('object')
      }
    }
  })
})
