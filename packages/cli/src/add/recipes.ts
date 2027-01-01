// What `add` does for each library on an app that exists: the files it writes come from
// templates/add/<ts|js>/<library>/, as create's come from each starter's `with/<library>` layer;
// this module says what no file can - the provider Providers wraps the app in, what the app must
// build with, and what to do next. A Vue app takes a library's plugin instead of a provider: in the
// plugins module init writes (`VUE_PLUGINS` of create/libraries).
import type { Library, Ui } from '../create/libraries'

/** A provider the library needs above every component, which add puts inside init's Providers. */
export interface RecipeProvider {
  /** The package it comes from: Providers that import it have it already. */
  package: string
  /** The import of the provider itself. */
  importLine: string
  /** What the provider reads from a file the recipe writes: its names, and the file, from the code folder. */
  local: { names: string; module: string }
  /** The element that wraps the app's tree, `children`, in Providers (which hold no JSX). */
  element: string
  /** The same, in JSX, as the lines to add by hand say it. */
  jsx: string
}

/** What a library's recipe needs of the app, and what it says. */
export interface Recipe {
  provider?: RecipeProvider
  /** The app must build with Vite: the recipe wires Vite's plugin and reads `import.meta.env`. */
  needsVite?: boolean
  /** The recipe writes a component drawn with `@gild-ui/react`, which an app of React Native has not. */
  needsReactPackage?: boolean
  /**
   * What to do with it once it is added, given the app's code folder (`src/`), its file extension and
   * its UI.
   */
  next: (code: string, x: 'ts' | 'js', ui: Ui) => string[]
}

export const RECIPES: Readonly<Record<Library, Recipe>> = {
  'tanstack-query': {
    provider: {
      package: '@tanstack/react-query',
      importLine: "import { QueryClientProvider } from '@tanstack/react-query'",
      local: { names: '{ getQueryClient }', module: 'data/queryClient' },
      element: 'createElement(QueryClientProvider, { client: getQueryClient() }, children)',
      jsx: '<QueryClientProvider client={getQueryClient()}>...</QueryClientProvider>',
    },
    next: (code, x, ui) => [
      ui === 'vue'
        ? `Read data with a query: useQuery({ queryKey, queryFn }) of @tanstack/vue-query. ${code}theme/plugins.${x} gives every component the client of ${code}data/queryClient.${x}.`
        : `Read data with a query: useQuery({ queryKey, queryFn }) of @tanstack/react-query. Providers give every component the client of ${code}data/queryClient.${x}.`,
    ],
  },
  swr: {
    next: () => ["Read data with useSWR(key, fetcher): import useSWR from 'swr'."],
  },
  msw: {
    needsVite: true,
    next: (code, x) => [
      `Add a handler to ${code}mocks/handlers.${x} for each call the app makes, and set VITE_MSW to false in .env once your own API answers.`,
    ],
  },
  zustand: {
    next: (code, x) => [
      `Read the count in any component: const { count, increment } = useCounter(), from ${code}state/counter.${x}. Make the store your own, or add one.`,
    ],
  },
  jotai: {
    next: (code, x) => [
      `Read the count in any component: const [count, setCount] = useAtom(countAtom), with countAtom from ${code}state/counter.${x}. Make the atom your own, or add one.`,
    ],
  },
  'redux-toolkit': {
    provider: {
      package: 'react-redux',
      importLine: "import { Provider as StoreProvider } from 'react-redux'",
      local: { names: '{ store }', module: 'state/store' },
      element: 'createElement(StoreProvider, { store }, children)',
      jsx: '<Provider store={store}>...</Provider>',
    },
    next: (code, x) => [
      `Read the count in any component with useSelector((state) => state.count), and change it with dispatch(incremented()), from ${code}state/store.${x}. Make the slice your own, or add one.`,
    ],
  },
  pinia: {
    next: (code, x) => [
      `Read the count in any component: const counter = useCounterStore(), from ${code}state/counter.${x}, then counter.count and counter.increment(). ${code}theme/plugins.${x} installs Pinia on each Vue app. Make the store your own, or add one.`,
    ],
  },
  'vee-validate': {
    next: (code) => [
      `Render the form on a page: import MessageForm from ${code}components/MessageForm.vue. Then send its values to your API.`,
    ],
  },
  'react-hook-form': {
    needsReactPackage: true,
    next: (code, x) => [
      `Render the form on a page: import { MessageForm } from ${code}components/MessageForm.${x}x. Then send its values to your API.`,
    ],
  },
}
