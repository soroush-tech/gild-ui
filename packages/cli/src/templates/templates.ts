import { APP_PACKAGE, CORE_PACKAGE } from '../designSystemPackage'

/** The first line of every file init writes: a second run finds its own files by it. */
export const MARKER = `// Set up by ${APP_PACKAGE} init.`

// What init wrote under the names it had earlier: an app set up then still owns such files. The
// first is the component library's former name, which the marker had.
const FORMER_MARKERS = [
  '// Set up by @soroush.design/react-components init.',
  '// Set up by @soroush.tech/design-system init.',
]

/** Whether a file starts with the line init writes, under the current name or a former one. */
export function isSetUpByInit(content: string): boolean {
  return [MARKER, ...FORMER_MARKERS].some((marker) => content.startsWith(marker))
}

export type Scheme = 'light' | 'dark'

const THEMING_DOCS = 'https://gild-ui.soroush.design/react/theme/'

// The augmentation stub stays a comment: an empty interface is an error under some lint rules,
// and the app's lint is the app's own.
const AUGMENTATION_STUB = `
// To add tokens of your own, declare them here, then give them values in each theme:
//
// import type { PaletteEntry } from '${CORE_PACKAGE}/theme'
//
// declare module '${CORE_PACKAGE}/theme' {
//   interface ThemePalette {
//     brand: PaletteEntry
//   }
// }
`

// Registers the themes with the types of every library: colors, sizes and looks the themes add are
// then known to the components.
const REGISTRATION = `
declare module '${CORE_PACKAGE}/theme' {
  interface Register {
    themes: typeof themes
  }
}
`

/**
 * The app's themes. The default export is what `defineThemes` returns: named themes, each a
 * `createTheme` call with a literal object last, the shape tools that edit a theme read and write.
 * `{}` is the components' customization, the same in every theme.
 */
export function createThemesSource({ isTypeScript }: { isTypeScript: boolean }): string {
  return `${MARKER} Your themes: change any value, or add a theme.
// Every token is listed at ${THEMING_DOCS}
import { baseTheme, createTheme, defineThemes } from '${CORE_PACKAGE}/theme'
${
  isTypeScript
    ? `import type { ThemeComponents } from '${APP_PACKAGE}'
`
    : ''
}${isTypeScript ? AUGMENTATION_STUB : ''}
const themes = defineThemes(
  {
    light: createTheme(baseTheme, {
      name: 'light',
      colorScheme: 'light',
      logoFilter: 'brightness(0)',
      portraitBlend: 'multiply',
      portraitOpacity: 1,
      palette: {
        default: { main: '#5E6065', light: '#8F9094', dark: '#111214', contrastText: '#FFFFFF' },
        primary: { main: '#006E17', light: '#D4F9D2', dark: '#00530F', contrastText: '#FFFFFF' },
        secondary: { main: '#5ACC57', light: '#D4F9D2', dark: '#3AAA37', contrastText: '#FFFFFF' },
        success: { main: '#009928', light: '#E8FFE5', dark: '#006413', contrastText: '#FFFFFF' },
        error: { main: '#BA1A1A', light: '#FFDAD6', dark: '#93000A', contrastText: '#FFFFFF' },
        info: { main: '#0071A4', light: '#E0FAFF', dark: '#004D70', contrastText: '#FFFFFF' },
        warning: { main: '#CCA800', light: '#FFF0A0', dark: '#8C6D00', contrastText: '#FFFFFF' },
      },
      background: {
        backdrop: '#00000080',
        appBar: '#FFFFFFD9',
        glass: '#FFFFFF4D',
        modal: '#FFFFFF',
        default: '#EEEEEE',
        primary: '#F9F9F9',
        secondary: '#F3F3F3',
        paper: '#FFFFFF',
        terminal: '#EEEEEE',
        grid: '#5ACC5733',
        transparent: '#00000000',
        scrollbar: '#0000004D',
        scrollbarTrack: '#F3F3F380',
      },
      text: {
        inherit: 'inherit',
        initial: '#1A1C1C',
        primary: '#006E17',
        secondary: '#444748',
        disabled: '#1A1C1C73',
        error: '#BA1A1A',
        success: '#009928',
        info: '#0071A4',
        warning: '#8C6D00',
      },
      border: {
        default: '#1A1C1C24',
        light: '#0073181A',
        primary: '#006E17',
        dark: '#003D0B',
      },
      skeleton: {
        highlight: '#FFFFFFA6',
      },
    }),
    dark: createTheme(baseTheme, {
      name: 'dark',
      colorScheme: 'dark',
    }),
  },
  {}${isTypeScript ? ' satisfies ThemeComponents' : ''}
)
${isTypeScript ? REGISTRATION : ''}
export default themes
`
}

/**
 * The providers the app's root renders inside: the theme, and the package's base page styles.
 * `scheme` picks the theme, `scheme` by default, so an app can switch it. It holds no JSX, so it
 * needs none of the app's JSX settings.
 */
export function createProvidersSource({
  isTypeScript,
  scheme,
  themesImport,
}: {
  isTypeScript: boolean
  scheme: Scheme
  themesImport: string
}): string {
  const typeImport = isTypeScript
    ? `import type { ReactNode } from 'react'
`
    : ''
  const props = isTypeScript
    ? `{
  children,
  scheme = '${scheme}',
}: {
  readonly children?: ReactNode
  /** The theme to draw with, by its name in themes. */
  readonly scheme?: keyof typeof themes
}`
    : `{ children, scheme = '${scheme}' }`
  return `${MARKER} The app's root renders inside Providers.
import { createElement } from 'react'
${typeImport}import { Global, ThemeProvider } from '${APP_PACKAGE}'
import { globalStyles } from '${APP_PACKAGE}/engine'
import themes from '${themesImport}'

/** Gives every component its theme, and draws the page's base styles. */
export function Providers(${props}) {
  return createElement(
    ThemeProvider,
    { theme: themes[scheme] },
    createElement(Global, { styles: globalStyles }),
    children
  )
}
`
}

/**
 * The one module that configures the engine, for the whole program: `setup()` gives it the theme
 * the app starts in, which is what a server component reads with no provider above it, and what the
 * page shows until the browser hydrates. Each entry of the app that runs first calls it (the root of
 * a Vite app, `+onCreateGlobalContext` of Vike, an Astro integration, `instrumentation.ts` of
 * Next.js); the same call again does nothing. `lead` is its first line, `themes` the binding of
 * the themes module (`themes` is the default export, or a name it exports) and `theme` the theme
 * the app starts in, as an expression over it.
 */
export function createSetupSource({
  isTypeScript,
  lead = MARKER,
  themesImport,
  themes = { name: 'themes', isDefault: true },
  theme,
}: {
  isTypeScript: boolean
  lead?: string
  themesImport: string
  themes?: { name: string; isDefault: boolean }
  theme: string
}): string {
  const binding = themes.isDefault ? themes.name : `{ ${themes.name} }`
  return `${lead} Configures the engine once for the whole program.
// What a server component reads with no provider above it, and what the page shows until the
// browser hydrates, is the theme the app starts in. Every entry of the app calls setup() first; the
// same call again does nothing.
import { configure } from '${APP_PACKAGE}/engine'
import ${binding} from '${themesImport}'

export function setup()${isTypeScript ? ': void' : ''} {
  configure({ serverTheme: ${theme} })
}
`
}
