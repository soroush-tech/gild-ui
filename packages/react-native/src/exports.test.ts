import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as root from '.'
import * as engine from './engine'
import * as useTheme from './useTheme'
import * as ThemeProvider from './ThemeProvider'
import * as View from './View'
import * as Direction from './Direction'
import * as Flex from './Flex'
import * as Typography from './Typography'
import * as Button from './Button'
import * as TextInput from './TextInput'
import * as Modal from './Modal'

interface Names {
  values: string[]
  types: string[]
}
const read = (file: string): { entries: Record<string, Names> } =>
  JSON.parse(readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8'))
const web = read('../../contract/exports/react.json')
const phone = read('../../contract/exports/react-native.json')

const entries = {
  '.': root,
  './engine': engine,
  './useTheme': useTheme,
  './ThemeProvider': ThemeProvider,
  './View': View,
  './Direction': Direction,
  './Flex': Flex,
  './Typography': Typography,
  './Button': Button,
  './TextInput': TextInput,
  './Modal': Modal,
}

// What an entry of the web has and this one does not. The web's own: the focus, scroll and aria
// bookkeeping of its modal, its engine's style sheet and the cache that writes it. The rest comes in a
// later round: `styled`, with the style props over the base elements.
const left: Record<string, Names> = {
  '.': {
    values: ['Global', 'LayoutProvider', 'styled', 'useStyleValue'],
    types: ['CSSObject', 'LayoutProviderProps', 'LiveValue'],
  },
  './engine': {
    values: ['CacheProvider', 'createCache', 'globalStyles', 'setNonceSource', 'styleCache'],
    types: ['CachePlugin', 'ThemeRefs'],
  },
  './Modal': {
    values: ['ModalManager', 'exposeToAria', 'hideFromAria', 'useModal'],
    types: [
      'ManagedModal',
      'ManagedModalProps',
      'ModalManager',
      'UseModalParameters',
      'UseModalReturnValue',
    ],
  },
}
// What an entry of this package has and the web does not: the plugin types of a phone.
const added: Record<string, Names> = {
  './engine': { values: [], types: ['NativeDirection', 'NativePlugin', 'NativePluginContext'] },
}
const without = (names: string[], removed: string[] = []) =>
  names.filter((name) => !removed.includes(name))

describe('the exports of the first round', () => {
  it.each(Object.entries(entries))('%s exports what the contract lists', (entry, module) => {
    expect(Object.keys(module).sort()).toEqual(phone.entries[entry].values)
  })

  it.each(Object.keys(entries))(
    '%s has the values of the web entry, but the ones left out',
    (entry) => {
      expect(phone.entries[entry].values).toEqual(
        without(web.entries[entry].values, left[entry]?.values)
      )
    }
  )

  it.each(Object.keys(entries))(
    '%s has the types of the web entry, but the ones left out',
    (entry) => {
      expect(phone.entries[entry].types.toSorted()).toEqual(
        [
          ...without(web.entries[entry].types, left[entry]?.types),
          ...(added[entry]?.types ?? []),
        ].toSorted()
      )
    }
  )
})
