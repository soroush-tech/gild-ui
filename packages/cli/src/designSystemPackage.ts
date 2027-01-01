import { dependencies, version } from '../../react/package.json'
import { peerDependencies as nextPeerDependencies } from '../../next/package.json'
import { peerDependencies as nuxtPeerDependencies } from '../../nuxt/package.json'
import { peerDependencies as hybridPeerDependencies } from '../../react-hybrid/package.json'
import { peerDependencies as vuePeerDependencies } from '../../vue/package.json'

/**
 * The npm name of the React package: what `init` and `create` install, and an app imports from. They
 * check an app's React against the range it declares.
 */
export const APP_PACKAGE = '@gild-ui/react'

/**
 * The npm name of the package written once for the web and React Native: what `init` installs in an
 * app of React Native that runs on the web too. It is in the lockstep family, so its version is the
 * React package's.
 */
export const HYBRID_PACKAGE = '@gild-ui/react-hybrid'

/** The React range the hybrid package supports, read from the workspace when this package is built. */
export const HYBRID_REACT_RANGE: string = hybridPeerDependencies.react

/**
 * The npm name of the Vue package: what `init` and `create` install in a Vue app, and what it imports
 * from. It is in the lockstep family, so its version is the React package's.
 */
export const VUE_PACKAGE = '@gild-ui/vue'

/** The Vue range the Vue package supports, read from the workspace when this package is built. */
export const VUE_RANGE: string = vuePeerDependencies.vue

/**
 * The npm name of the style registry of the Next.js App Router: what `init` and `create` add to an app
 * of Next.js. It is in the lockstep family, so its version is the React package's.
 */
export const NEXT_PACKAGE = '@gild-ui/next'

/** The Next.js range the registry supports, read from the workspace when this package is built. */
export const NEXT_RANGE: string = nextPeerDependencies.next

/**
 * The npm name of the Nuxt module: what `init` and `create` add to a Nuxt app, with the Vue package. It
 * is in the lockstep family, so its version is the React package's.
 */
export const NUXT_PACKAGE = '@gild-ui/nuxt'

/** The Nuxt range the module supports, read from the workspace when this package is built. */
export const NUXT_RANGE: string = nuxtPeerDependencies.nuxt

/**
 * The package an app takes its theme from (`createTheme`, `lightTheme`, `darkTheme`): the React
 * package depends on it, and an app that imports it names it in its own dependencies, at the same
 * version.
 */
export const CORE_PACKAGE = '@gild-ui/core'

/**
 * The version of the React package the app gets. It is read from the workspace when this package is
 * built, so only this field ships; the version is a released one, so even an alpha cli installs the
 * stable package.
 */
export const APP_PACKAGE_VERSION: string = version

/**
 * The version of the style-prop package `@soroush.tech/styled-system` the React package depends on,
 * read from the workspace when this package is built: an app that lists the package takes it, so
 * both share one copy and its registration.
 */
export const STYLED_SYSTEM_VERSION: string = dependencies['@soroush.tech/styled-system']
