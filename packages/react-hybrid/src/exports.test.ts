import { entryCases, exportList, loadEntries, type Names } from '#contract/entryTests'

// The web has no `./animated`: its entry here is the phone's motion driver alone.
const web = { ...exportList('react'), './animated': { values: [], types: [] } }
const own = exportList('react-hybrid')
// The module of each entry: `src/index.ts` and `src/<Name>/index.ts`.
const modules = await loadEntries(own, (file) => import(/* @vite-ignore */ file))

// What an entry of the web has and this one leaves out: the page's frame of `LayoutProvider` (no task
// yet), the web's own style types (`SharedStyleObject` and `SharedStyleValue` take their place), and
// the server rendering of the web (its cache, its provider and its nonce), not in 0.2.0.
const left: Record<string, Names> = {
  '.': {
    values: ['LayoutProvider'],
    types: ['CSSObject', 'LayoutProviderProps', 'LiveValue'],
  },
  './engine': {
    values: ['CacheProvider', 'createCache', 'getStyleCache', 'setNonceSource', 'styleCache'],
    types: ['ThemeRefs'],
  },
}

// What an entry of this package has and the web's lacks: the style types of both platforms, the motion
// driver of a phone, the host a phone renders the portals into (on the root, and with `Portal`), and the
// motion hooks of a scroll view, of a timeline and of a change of layout, with the types of the hooks of
// one shape on both.
const added: Record<string, Names> = {
  '.': {
    values: ['PortalHost'],
    types: ['PortalHostProps', 'SharedStyleObject', 'SharedStyleValue'],
  },
  './Portal': { values: ['PortalHost'], types: ['PortalHostProps'] },
  './animated': { values: ['animated'], types: ['AnimatedDriver'] },
  './motion': {
    values: ['useLayoutTransition', 'useScrollProgress', 'useTimelineProgress'],
    types: [
      'HybridAnimate',
      'HybridAnimateControls',
      'HybridAnimateOptions',
      'HybridInView',
      'HybridInViewOptions',
      'HybridInViewProps',
      'HybridLayoutTransition',
      'HybridLayoutTransitionOptions',
      'HybridLayoutTransitionProps',
      'HybridMeasuredProps',
      'HybridPercent',
      'HybridReadonlyValue',
      'HybridRef',
      'HybridScroll',
      'HybridScrollHandler',
      'HybridScrollOptions',
      'HybridSpringOptions',
      'HybridTimelineProgress',
      'HybridValue',
      'SharedPercent',
      'SharedStyleValue',
    ],
  },
}

it.each(entryCases({ modules, own, web, added, left, leftOut: 'those left out on purpose' }))(
  '%s %s',
  (_entry, _title, check) => check()
)
