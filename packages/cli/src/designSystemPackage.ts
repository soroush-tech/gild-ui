import { dependencies, version } from '../../react/package.json'

/**
 * The npm name of the React package: what `init` and `create` install, and an app imports from. They
 * check an app's React against the range it declares.
 */
export const APP_PACKAGE = '@gild-ui/react'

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
