// The scheme of a theme of the app another theme is built on (SCHEME-001): followed through the file's
// own `const`s and the files of the app it imports from, to a `colorScheme` literal or a theme of Gild
// UI; what cannot be followed has none.
import { describe, expect, it } from 'vitest'
import { BaseSchemes } from './baseScheme'

const CORE = "import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'"

/** The scheme of `name` in `src/themes.ts`, over the files given. */
function schemeOf(name: string, files: Record<string, string>) {
  const schemes = new BaseSchemes(new Set(Object.keys(files)), (path) => files[path])
  return schemes.ofName(schemes.module('src/themes.ts')!, name)
}

/** The scheme of `name` in one file of these lines. */
const ofLines = (name: string, ...lines: string[]) =>
  schemeOf(name, { 'src/themes.ts': `${lines.join('\n')}\n` })

describe('the scheme of a theme of the app', () => {
  it("is a theme's own colorScheme literal, else its base's, to lightTheme or darkTheme", () => {
    expect(
      ofLines('light', CORE, "const light = createTheme(darkTheme, { colorScheme: 'light' })")
    ).toEqual({
      scheme: 'light',
      how: "its colorScheme is 'light'",
    })
    expect(
      ofLines(
        'brand',
        CORE,
        'const base = createTheme(lightTheme, {})',
        "export const brand = createTheme(base, { name: 'brand' })"
      )
    ).toEqual({ scheme: 'light', how: 'it is built on lightTheme' })
    expect(ofLines('dark', CORE, 'const dark = darkTheme')).toEqual({
      scheme: 'dark',
      how: 'it is built on darkTheme',
    })
  })

  it("reads createTheme's overrides from the last, and a platform's defineTheme and a spread", () => {
    expect(
      ofLines(
        'theme',
        CORE,
        "const theme = createTheme(lightTheme, { colorScheme: 'light' }, { name: 'x' }, { colorScheme: 'dark' })"
      )
    ).toMatchObject({ scheme: 'dark' })
    expect(
      ofLines(
        'dim',
        "import { defineTheme } from '@gild-ui/react/engine'",
        "import { lightTheme } from '@gild-ui/core/theme'",
        "const dim = defineTheme({ ...lightTheme, name: 'dim' })"
      )
    ).toEqual({ scheme: 'light', how: 'it is built on lightTheme' })
    expect(
      ofLines(
        'dim',
        "import { defineTheme } from '@gild-ui/react/engine'",
        "const dim = defineTheme({ colorScheme: 'dark' })"
      )
    ).toMatchObject({ scheme: 'dark' })
  })

  it('follows a theme imported from a file of the app, by name or as another name', () => {
    expect(
      schemeOf('night', {
        'src/themes.ts': "import { night } from './night'\n",
        'src/night.ts': `${CORE}\nexport function helper() {}\nexport const other = 1, night = createTheme(lightTheme, { colorScheme: 'dark' })\n`,
      })
    ).toMatchObject({ scheme: 'dark' })
    expect(
      schemeOf('day', {
        'src/themes.ts': "import { 'light' as day } from './themes/index.js'\n",
        'src/themes/index.ts': `${CORE}\nconst mine = createTheme(darkTheme, { colorScheme: 'light' })\nexport { mine as 'light' }\n`,
      })
    ).toMatchObject({ scheme: 'light' })
  })

  it('has none where it cannot be followed', () => {
    const none = [
      // Not a literal, or a spread that may set it.
      ['theme', CORE, 'const theme = createTheme(darkTheme, { colorScheme: scheme })'],
      ['theme', CORE, 'const theme = createTheme(darkTheme, { ...shared })'],
      ['theme', CORE, 'const theme = createTheme(darkTheme, overrides)'],
      ['theme', CORE, 'const theme = { name: "plain" }'],
      ['theme', CORE, 'const theme = { ...lightTheme, colorScheme: scheme }'],
      // A call that is no theme function's, or of none, or a name bound by no const.
      ['theme', CORE, 'const theme = make(darkTheme)'],
      ['theme', CORE, 'const theme = themes.make(darkTheme)'],
      ['theme', CORE, 'const theme = createTheme()'],
      [
        'theme',
        "import { defineTheme } from '@gild-ui/react/engine'",
        'const theme = defineTheme()',
      ],
      ['theme', CORE, 'let theme = createTheme(darkTheme, {})'],
      ['theme', CORE, 'export const { theme } = themes'],
      ['theme', CORE, 'export { theme }', 'declare const theme: object'],
      ['theme', CORE, 'export const other = createTheme(darkTheme, {})'],
      // A cycle.
      ['theme', CORE, 'const theme = createTheme(theme, {})'],
      // A module of a package, or of an alias.
      ['theme', "import { theme } from '@brand/themes'"],
      ['theme', "import type { theme } from './types'"],
      ['theme', "import theme from './theme'"],
    ]
    for (const [name, ...lines] of none)
      expect(ofLines(name, ...lines), lines.join(' | ')).toBeUndefined()
  })

  it('has none for an import from a file that is not there, does not parse, or does not export it', () => {
    const importer = "import { light } from './light'\n"
    expect(schemeOf('light', { 'src/themes.ts': importer })).toBeUndefined()
    expect(
      schemeOf('light', { 'src/themes.ts': importer, 'src/light.ts': 'export const light = (' })
    ).toBeUndefined()
    expect(
      schemeOf('light', {
        'src/themes.ts': importer,
        'src/light.ts': `${CORE}\nexport { light } from './other'\nexport const { theme } = themes\nexport { dark }\nconst dark = darkTheme\n`,
      })
    ).toBeUndefined()
    // A file listed that cannot be read.
    const schemes = new BaseSchemes(new Set(['src/themes.ts', 'src/light.ts']), (path) =>
      path === 'src/themes.ts' ? importer : undefined
    )
    expect(schemes.ofName(schemes.module('src/themes.ts')!, 'light')).toBeUndefined()
    expect(schemes.module('src/light.ts')).toBeUndefined()
  })
})
