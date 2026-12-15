import { exportList, loadEntries, type Names } from '../../contract/src/entryTests'

// The animation library is not loaded in the tests: the binding's entry that drives it stands in.
vi.mock('@umber-style/react-native/animated', () => ({ animated: {} }))

const web = exportList('react')
const phone = exportList('react-native')
// The module of each entry: `src/index.ts` and `src/<Name>/index.ts`.
const modules = await loadEntries(phone, (file) => import(file))

// What an entry of the web has and this one does not. The web's own: the focus, scroll and aria
// bookkeeping of its modal, its engine's style sheet and the cache that writes it, and the script that
// applies the stored theme before a page's first paint, and its text (a phone has no page to paint).
const left: Record<string, Names> = {
  '.': {
    values: ['Global', 'LayoutProvider', 'ThemeScript', 'themeScript', 'useStyleValue'],
    types: [
      'CSSObject',
      'LayoutProviderProps',
      'LiveValue',
      'ThemeScriptOptions',
      'ThemeScriptProps',
    ],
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
// What an entry of this package has and the web does not: the plugin types of a phone, the motion
// driver of the animation library, an entry of its own, and the host a phone's portals render into.
const added: Record<string, Names> = {
  './Portal': { values: ['PortalHost'], types: ['PortalHostProps'] },
  './engine': { values: [], types: ['NativeDirection', 'NativePlugin', 'NativePluginContext'] },
  './animated': { values: ['animated'], types: ['AnimatedDriver'] },
}
const without = (names: string[], removed: string[] = []) =>
  names.filter((name) => !removed.includes(name))

describe('the exports', () => {
  it.each(Object.keys(phone))('%s exports what the contract lists', (entry) => {
    expect(Object.keys(modules[entry]).sort()).toEqual(phone[entry].values)
  })

  it.each(Object.keys(phone))(
    '%s has the values of the web entry, but the ones left out',
    (entry) => {
      expect(phone[entry].values.toSorted()).toEqual(
        [
          ...without(web[entry]?.values ?? [], left[entry]?.values),
          ...(added[entry]?.values ?? []),
        ].toSorted()
      )
    }
  )

  it.each(Object.keys(phone))(
    '%s has the types of the web entry, but the ones left out',
    (entry) => {
      expect(phone[entry].types.toSorted()).toEqual(
        [
          ...without(web[entry]?.types ?? [], left[entry]?.types),
          ...(added[entry]?.types ?? []),
        ].toSorted()
      )
    }
  )
})
