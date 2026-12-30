// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  createHybridProvidersSource,
  createHybridSetupSource,
  createProvidersSource,
  createSetupSource,
  createThemesSource,
  addVuePlugin,
  createVuePluginsSource,
  createVueProvidersSource,
  isSetUpByInit,
  MARKER,
  VUE_MARKER,
  type VuePlugin,
} from './templates'

describe('createThemesSource', () => {
  it('default-exports defineThemes of named themes, each createTheme(neutral theme, {...literal})', () => {
    const source = createThemesSource({ isTypeScript: true })
    expect(source.startsWith(MARKER)).toBe(true)
    expect(source).toContain(
      "import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'"
    )
    expect(source).toMatch(
      /\nconst themes = defineThemes\(\n {2}\{\n {4}\/\/ Brand colors: palette: \{ primary: .*\n {4}light: createTheme\(lightTheme, \{\}\),\n/
    )
    expect(source).toMatch(/\n {4}dark: createTheme\(darkTheme, \{\}\),\n/)
    expect(source).toMatch(/\n {2}\},\n {2}\{\} satisfies ThemeComponents\n\)\n/)
    expect(source).toMatch(/\nexport default themes\n$/)
    // Every theme ends with a literal object: no theme is built by a function or from a variable.
    const themeCalls = [...source.matchAll(/createTheme\((\w+), (.)/g)]
    expect(themeCalls.map(([, base, next]) => [base, next])).toEqual([
      ['lightTheme', '{'],
      ['darkTheme', '{'],
    ])
    // No color of a brand: the app sets its own.
    expect(source).not.toMatch(/#[0-9A-Fa-f]{6}/)
  })

  it('gives a TypeScript app the registration, and no declaration of tokens; a JavaScript app neither', () => {
    const source = createThemesSource({ isTypeScript: true })
    expect(source).not.toContain('interface ThemePalette')
    expect(source).toContain(
      "\ndeclare module '@gild-ui/core/theme' {\n  interface Register {\n    themes: typeof themes\n  }\n}\n"
    )
    expect(createThemesSource({ isTypeScript: false })).not.toContain('declare module')
  })

  it('configures nothing: the setup module does, and the themes only name what the app starts in', () => {
    const ts = createThemesSource({ isTypeScript: true })
    expect(ts).not.toContain('configure')
    expect(ts).not.toContain('{ default:')
    expect(ts).toContain("import type { ThemeComponents } from '@gild-ui/react'")
    const js = createThemesSource({ isTypeScript: false })
    expect(js).not.toContain('configure')
    expect(js).not.toContain('ThemeComponents')
  })
})

describe('createSetupSource', () => {
  it('exports setup(), which configures the engine with the theme the app starts in', () => {
    const source = createSetupSource({
      isTypeScript: true,
      themesImport: './themes',
      theme: 'themes.dark',
    })
    expect(source.startsWith(MARKER)).toBe(true)
    expect(source).toContain("import { configure } from '@gild-ui/react/engine'")
    expect(source).toContain("import themes from './themes'")
    expect(source).toContain(
      'export function setup(): void {\n  configure({ serverTheme: themes.dark })\n}'
    )
  })

  it('has no types in a JavaScript app', () => {
    const source = createSetupSource({
      isTypeScript: false,
      themesImport: './themes.js',
      theme: 'themes.light',
    })
    expect(source).toContain('export function setup() {')
    expect(source).toContain("import themes from './themes.js'")
  })

  it('imports the themes by a name the module exports, under a first line of its own', () => {
    const source = createSetupSource({
      isTypeScript: true,
      lead: '// Set up by someone.',
      themesImport: '../theme',
      themes: { name: 'appThemes', isDefault: false },
      theme: "appThemes['dark-mode']",
    })
    expect(source.startsWith('// Set up by someone. Configures')).toBe(true)
    expect(source).toContain("import { appThemes } from '../theme'")
    expect(source).toContain("configure({ serverTheme: appThemes['dark-mode'] })")
  })
})

describe('createProvidersSource', () => {
  it('renders ThemeProvider with every theme and the base styles, with no JSX', () => {
    const source = createProvidersSource({
      isTypeScript: true,
      scheme: 'dark',
      themesImport: './themes',
    })
    expect(source.startsWith(MARKER)).toBe(true)
    expect(source).toContain("import type { ReactNode } from 'react'")
    expect(source).toContain("import themes from './themes'")
    expect(source).toContain("defaultTheme = 'dark'")
    expect(source).toContain(
      'createElement<ThemeSetProviderProps<typeof themes>>(\n    ThemeProvider,\n    { themes, defaultTheme },'
    )
    expect(source).toContain('createElement(Global, { styles: globalStyles })')
    // No element is written as markup: no closing tag and no self-closing one.
    expect(source).not.toMatch(/<\/\w|\/>/)
  })

  it('has no types in a JavaScript app', () => {
    const source = createProvidersSource({
      isTypeScript: false,
      scheme: 'light',
      themesImport: './themes.js',
    })
    expect(source).not.toContain('ReactNode')
    expect(source).toContain("export function Providers({ children, defaultTheme = 'light' }) {")
    expect(source).toContain('createElement(\n    ThemeProvider,\n    { themes, defaultTheme },')
    expect(source).not.toContain('ThemeSetProviderProps')
    expect(source).toContain("import themes from './themes.js'")
    expect(source).not.toContain("'use client'")
  })

  it('is a client component in an app of server components, its marker still first', () => {
    const source = createProvidersSource({
      isTypeScript: true,
      scheme: 'light',
      themesImport: './themes',
      isClientComponent: true,
    })
    expect(isSetUpByInit(source)).toBe(true)
    expect(source).toMatch(/^\/\/ .*\n'use client'\n\nimport \{ createElement \} from 'react'\n/)
  })
})

describe('the files of an app of the web and React Native', () => {
  it('types the components of the themes by the hybrid package', () => {
    expect(
      createThemesSource({ isTypeScript: true, appPackage: '@gild-ui/react-hybrid' })
    ).toContain("import type { ThemeComponents } from '@gild-ui/react-hybrid'")
  })

  it('renders every theme, the script of the stored one, the base styles and the host of the portals', () => {
    const source = createHybridProvidersSource({
      isTypeScript: true,
      scheme: 'dark',
      themesImport: './themes',
    })
    expect(source.startsWith(MARKER)).toBe(true)
    expect(source).toContain("import type { ReactNode } from 'react'")
    expect(source).toContain("} from '@gild-ui/react-hybrid'")
    expect(source).toContain("import { globalStyles } from '@gild-ui/react-hybrid/engine'")
    expect(source).toContain("defaultTheme = 'dark'")
    expect(source).toContain(
      'createElement<ThemeSetProviderProps<typeof themes>>(\n    ThemeProvider,\n    { themes, defaultTheme },'
    )
    expect(source).toContain(
      'createElement(ThemeScript, { names: Object.keys(themes), defaultTheme })'
    )
    expect(source).toContain('createElement(Global, { styles: globalStyles })')
    expect(source).toContain('createElement(PortalHost, null, children)')
    expect(source).not.toMatch(/<\/\w|\/>/)
  })

  it('has no types in a JavaScript app', () => {
    const source = createHybridProvidersSource({
      isTypeScript: false,
      scheme: 'light',
      themesImport: './themes.js',
    })
    expect(source).not.toContain('ReactNode')
    expect(source).not.toContain('ThemeSetProviderProps')
    expect(source).toContain(
      "import { Global, PortalHost, ThemeProvider, ThemeScript } from '@gild-ui/react-hybrid'"
    )
    expect(source).toContain("export function Providers({ children, defaultTheme = 'light' }) {")
  })

  it('configures the engine of the hybrid package with the theme the app starts in', () => {
    const ts = createHybridSetupSource({
      isTypeScript: true,
      themesImport: './themes',
      theme: 'themes.light',
    })
    expect(ts.startsWith(`${MARKER} Configures the engine once, on the web and on a phone.`)).toBe(
      true
    )
    expect(ts).toContain("import { configure } from '@gild-ui/react-hybrid/engine'")
    expect(ts).toContain(
      'export function setup(): void {\n  configure({ serverTheme: themes.light })\n}'
    )
    const js = createHybridSetupSource({
      isTypeScript: false,
      themesImport: './themes.js',
      theme: 'themes.dark',
    })
    expect(js).toContain('export function setup() {')
    expect(js).toContain("import themes from './themes.js'")
  })
})

describe('isSetUpByInit', () => {
  it('writes the name of the library and of the command that set the file up', () => {
    expect(MARKER).toBe('// Set up by Gild UI (@gild-ui/cli init).')
  })

  it('recognises a file that starts with the current marker', () => {
    expect(isSetUpByInit('// Set up by Gild UI (@gild-ui/cli init). Your themes')).toBe(true)
  })

  it('recognises a file that starts with the marker of the command line under its former package', () => {
    expect(isSetUpByInit('// Set up by Gild UI (@soroush.design/cli init). Your themes')).toBe(true)
  })

  it('recognises a file that starts with the marker that named the package an app imports from', () => {
    expect(isSetUpByInit('// Set up by @gild-ui/react init. Your themes')).toBe(true)
  })

  it('recognises a file that starts with the marker of the library, its name before', () => {
    expect(isSetUpByInit('// Set up by @soroush.design/react-components init. Your themes')).toBe(
      true
    )
  })

  it('recognises a file that starts with the marker of the former name, before the library was renamed', () => {
    expect(isSetUpByInit('// Set up by @soroush.tech/design-system init. Your themes')).toBe(true)
  })

  it("treats a file with neither marker as the developer's own", () => {
    expect(isSetUpByInit('export const light = {}')).toBe(false)
    expect(isSetUpByInit('// Set up by another-package init.')).toBe(false)
    expect(isSetUpByInit('')).toBe(false)
  })
})

describe('the files of a Vue app', () => {
  const QUERY: VuePlugin = {
    package: '@tanstack/vue-query',
    importLine: "import { VueQueryPlugin } from '@tanstack/vue-query'",
    local: { names: '{ getQueryClient }', module: 'data/queryClient' },
    use: 'app.use(VueQueryPlugin, { queryClient: getQueryClient() })',
  }
  const PINIA: VuePlugin = {
    package: 'pinia',
    importLine: "import { createPinia } from 'pinia'",
    use: 'app.use(createPinia())',
  }

  it('configures the engine of the Vue package', () => {
    const source = createSetupSource({
      isTypeScript: true,
      themesImport: './themes',
      theme: 'themes.light',
      appPackage: '@gild-ui/vue',
    })
    expect(source).toContain("import { configure } from '@gild-ui/vue/engine'")
  })

  it('renders every theme and the base styles in a component, its marker the comment of a template', () => {
    const source = createVueProvidersSource({
      isTypeScript: true,
      scheme: 'dark',
      themesImport: './themes',
    })
    expect(source.startsWith(VUE_MARKER)).toBe(true)
    expect(isSetUpByInit(source)).toBe(true)
    expect(source).toContain(
      '<script setup lang="ts">\nimport { Global, ThemeProvider, type StyleTheme }'
    )
    expect(source).toContain("import themes from './themes'")
    expect(source).toContain(
      '  <ThemeProvider :themes="themes" default-theme="dark">\n    <Global :styles="page" />\n    <slot />\n  </ThemeProvider>'
    )
    expect(source).toContain('const page = (theme: StyleTheme) => ({')
    expect(
      createVueProvidersSource({ isTypeScript: false, scheme: 'light', themesImport: './themes' })
    ).toContain('<script setup>\nimport { Global, ThemeProvider } from')
  })

  it('installs the plugins it starts with, above return app, with no types in JavaScript', () => {
    const empty = createVuePluginsSource({ isTypeScript: true })
    expect(empty.startsWith(MARKER)).toBe(true)
    expect(empty).toContain("import type { App } from 'vue'")
    expect(empty).toContain('export function installPlugins(app: App): App {\n  return app\n}')
    const js = createVuePluginsSource({
      isTypeScript: false,
      plugins: [
        { plugin: QUERY, specifier: '../data/queryClient' },
        { plugin: PINIA, specifier: '' },
      ],
    })
    expect(js).not.toContain('import type')
    expect(js).toContain(
      "import { VueQueryPlugin } from '@tanstack/vue-query'\nimport { getQueryClient } from '../data/queryClient'\nimport { createPinia } from 'pinia'\n"
    )
    expect(js).toContain(
      'export function installPlugins(app) {\n  app.use(VueQueryPlugin, { queryClient: getQueryClient() })\n  app.use(createPinia())\n  return app\n}'
    )
  })

  it('adds a plugin to the standard shape, after the last import or the first line, and to no other', () => {
    const ts = addVuePlugin(createVuePluginsSource({ isTypeScript: true }), QUERY, '../data/q')!
    expect(ts).toContain(
      "import type { App } from 'vue'\nimport { VueQueryPlugin } from '@tanstack/vue-query'\nimport { getQueryClient } from '../data/q'\n"
    )
    expect(ts).toContain(
      '  app.use(VueQueryPlugin, { queryClient: getQueryClient() })\n  return app'
    )
    const js = addVuePlugin(createVuePluginsSource({ isTypeScript: false }), PINIA, '')!
    expect(js.split('\n').slice(0, 2)).toEqual([
      `${MARKER} The Vue plugins of the app.`,
      "import { createPinia } from 'pinia'",
    ])
    // Not init's, or with two returns: left as it is.
    expect(addVuePlugin('export function installPlugins(app) {\n  return app\n}', PINIA, '')).toBe(
      undefined
    )
    const twice = `${MARKER}\nfunction a(app) {\n  return app\n}\nfunction b(app) {\n  return app\n}`
    expect(addVuePlugin(twice, PINIA, '')).toBeUndefined()
  })
})
