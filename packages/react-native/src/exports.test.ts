import { exportList, loadEntries, type Names } from '#contract/entryTests'

// The animation library is not loaded in the tests: the binding's entry that drives it stands in.
vi.mock('@umber-style/react-native/animated', () => ({ animated: {} }))

const web = exportList('react')
const phone = exportList('react-native')
// The module of each entry: `src/index.ts` and `src/<Name>/index.ts`.
const modules = await loadEntries(phone, (file) => import(file))

// What an entry of the web has and this one does not. The web's own: the focus, scroll and aria
// bookkeeping of its modal, its engine's style sheet and the cache that writes it, and the script that
// applies the stored theme before a page's first paint, its text and the attributes of `<html>` (a phone
// has no page to paint), and the class of a theme for the page's root element (a phone has no class).
const left: Record<string, Names> = {
  '.': {
    values: [
      'Global',
      'LayoutProvider',
      'ThemeScript',
      'themeAttributes',
      'themeClass',
      'themeScript',
    ],
    types: [
      'CSSObject',
      'LayoutProviderProps',
      'LiveValue',
      'ThemeChoices',
      'ThemeScriptOptions',
      'ThemeScriptProps',
    ],
  },
  './engine': {
    values: [
      'CacheProvider',
      'createCache',
      'getStyleCache',
      'globalStyles',
      'setNonceSource',
      'styleCache',
    ],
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
// driver of the animation library, an entry of its own, the host a phone's portals render into, and
// the motion hooks only a phone has (the progress of a scroll view and of a timeline, a change of layout)
// with their types.
const added: Record<string, Names> = {
  './Portal': { values: ['PortalHost'], types: ['PortalHostProps'] },
  './engine': { values: [], types: ['NativeDirection', 'NativePlugin', 'NativePluginContext'] },
  './animated': { values: ['animated'], types: ['AnimatedDriver'] },
  './motion': {
    values: ['useLayoutTransition', 'useScrollProgress', 'useTimelineProgress'],
    types: [
      'InViewProps',
      'MeasuredProps',
      'NativeAmount',
      'NativeAnimate',
      'NativeAnimateControls',
      'NativeAnimateOptions',
      'NativeInView',
      'NativeInViewOptions',
      'NativeLayoutTransitionOptions',
      'NativeLayoutTransitionProps',
      'NativeRef',
      'NativeSpringOptions',
      'ScrollProgress',
      'ScrollProgressOptions',
      'TimelineProgress',
    ],
  },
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
