// The themes on the other scheme's theme of Gild UI, over one file at a time: where the step writes the
// selection controls and the neutral of the theme's own scheme, and what it leaves to a person. The
// fixtures run the same over whole apps (step.test.ts).
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { describe, expect, it } from 'vitest'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import type { Change } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { SCHEME_CODE, planScheme } from './scheme'

const PATH = 'src/themes.ts'

/** The changes of one file, over `earlier` changes of the same step. */
const plan = (text: string, earlier: Change[] = []): Change[] =>
  planScheme(
    {
      packageJson: {},
      packageManager: FIXTURE_PM,
      readFile: (file) => (file === PATH ? text : undefined),
      listFiles: () => [PATH, 'README.md'],
    },
    earlier
  )

/** The file after the step, or `undefined` when it is not edited. */
const after = (...lines: string[]) => {
  const edit = plan(`${lines.join('\n')}\n`).find((change) => change.kind === 'edit')
  return edit?.kind === 'edit' ? edit.after.split('\n').slice(0, -1) : undefined
}

/** The line, the group and the reason of each report. */
const reportsOf = (changes: Change[]) =>
  changes.flatMap((change) =>
    change.kind === 'report'
      ? [
          {
            line: change.line,
            group: /sets no (\S+),/.exec(change.message)?.[1],
            reason: /, as (.+?)\. /.exec(change.message)?.[1],
          },
        ]
      : []
  )

const reports = (...lines: string[]) => reportsOf(plan(`${lines.join('\n')}\n`))

const CORE =
  "import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'"

describe('the neutrals of the themes of Gild UI', () => {
  it('are the groups the step writes, in each scheme', () => {
    expect(lightTheme.colorScheme).toBe('light')
    expect(darkTheme.colorScheme).toBe('dark')
    expect(lightTheme.control).not.toEqual(darkTheme.control)
    expect(lightTheme.palette.default).not.toEqual(darkTheme.palette.default)
  })
})

describe('a theme on the other scheme of Gild UI', () => {
  it("gives a light theme on darkTheme lightTheme's selection controls and neutral, on lines of their own", () => {
    expect(
      after(
        "import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'",
        '',
        'const theme = createTheme(darkTheme, {',
        "  name: 'light-on-dark',",
        "  colorScheme: 'light',",
        '  background: lightTheme.background,',
        '  text: lightTheme.text,',
        '})'
      )
    ).toEqual([
      "import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'",
      '',
      'const theme = createTheme(darkTheme, {',
      '  control: lightTheme.control,',
      '  palette: { default: lightTheme.palette.default },',
      "  name: 'light-on-dark',",
      "  colorScheme: 'light',",
      '  background: lightTheme.background,',
      '  text: lightTheme.text,',
      '})',
    ])
  })

  it('imports the theme of its scheme where the file does not, once, and keeps a theme on one line', () => {
    expect(
      after(
        "import { Box } from '@gild-ui/react/Box'",
        "export type Scheme = 'light' | 'dark'",
        "import type { Theme } from '@gild-ui/core/theme'",
        "import * as gild from '@gild-ui/core/theme'",
        "import { createTheme, darkTheme as dark } from '@gild-ui/core/theme'",
        "export const light = createTheme(dark, { colorScheme: 'light' })",
        "export const brand = createTheme(dark, { colorScheme: 'light', palette: { primary: { main: '#0A7A5A' } } })",
        '// A comment that names lightTheme does not take the name.'
      )
    ).toEqual([
      "import { Box } from '@gild-ui/react/Box'",
      "export type Scheme = 'light' | 'dark'",
      "import type { Theme } from '@gild-ui/core/theme'",
      "import * as gild from '@gild-ui/core/theme'",
      "import { createTheme, darkTheme as dark, lightTheme } from '@gild-ui/core/theme'",
      "export const light = createTheme(dark, { control: lightTheme.control, palette: { default: lightTheme.palette.default }, colorScheme: 'light' })",
      "export const brand = createTheme(dark, { control: lightTheme.control, colorScheme: 'light', palette: { primary: { main: '#0A7A5A' } } })",
      '// A comment that names lightTheme does not take the name.',
    ])
  })

  it('reads the scheme from text or background taken from the other theme, as a value or spread', () => {
    expect(
      after(
        CORE,
        "createTheme(lightTheme, { text: { ...darkTheme.text, primary: '#FFFFFF' }, control: darkTheme.control })",
        'createTheme(lightTheme, { background: darkTheme.background, palette: { ...darkTheme.palette } })'
      )
    ).toEqual([
      CORE,
      "createTheme(lightTheme, { palette: { default: darkTheme.palette.default }, text: { ...darkTheme.text, primary: '#FFFFFF' }, control: darkTheme.control })",
      'createTheme(lightTheme, { control: darkTheme.control, background: darkTheme.background, palette: { ...darkTheme.palette } })',
    ])
  })

  it("writes after the theme of Gild UI a theme of defineThemes or a platform's defineTheme spreads", () => {
    expect(
      after(
        CORE,
        'export const themes = defineThemes({',
        '  light: {',
        '    ...darkTheme,',
        "    colorScheme: 'light',",
        '    text: lightTheme.text,',
        '  },',
        '  dark: darkTheme,',
        '})'
      )
    ).toEqual([
      CORE,
      'export const themes = defineThemes({',
      '  light: {',
      '    ...darkTheme,',
      '    control: lightTheme.control,',
      '    palette: { default: lightTheme.palette.default },',
      "    colorScheme: 'light',",
      '    text: lightTheme.text,',
      '  },',
      '  dark: darkTheme,',
      '})',
    ])
    expect(
      after(
        "import { defineTheme } from '@gild-ui/react-native/engine'",
        "import { lightTheme } from '@gild-ui/core/theme'",
        "export const dim = defineTheme({ ...lightTheme, colorScheme: 'dark', control: { color: '#B8B8B8', thumb: '#FFFFFF' } })"
      )
    ).toEqual([
      "import { defineTheme } from '@gild-ui/react-native/engine'",
      "import { lightTheme, darkTheme } from '@gild-ui/core/theme'",
      "export const dim = defineTheme({ ...lightTheme, palette: { default: darkTheme.palette.default }, colorScheme: 'dark', control: { color: '#B8B8B8', thumb: '#FFFFFF' } })",
    ])
  })

  it('keeps the line endings of the file', () => {
    const text = [
      CORE,
      'export const light = createTheme(darkTheme, {',
      "  colorScheme: 'light',",
      '})',
      '',
    ].join('\r\n')
    expect(plan(text)).toEqual([
      {
        kind: 'edit',
        path: PATH,
        after: [
          CORE,
          'export const light = createTheme(darkTheme, {',
          '  control: lightTheme.control,',
          '  palette: { default: lightTheme.palette.default },',
          "  colorScheme: 'light',",
          '})',
          '',
        ].join('\r\n'),
      },
    ])
  })

  it('reports what it cannot write cleanly, with the reason, on the lines of the edited file', () => {
    const own = 'the step finds no default in its own palette'
    const spread = 'it takes keys from a spread, which may set it'
    expect(
      reports(
        CORE,
        "createTheme(darkTheme, { ...shared, colorScheme: 'light' })",
        "createTheme(darkTheme, { colorScheme: 'light', switch: { thumb: '#FFFFFF' }, palette: lightTheme.palette })",
        "createTheme(darkTheme, { colorScheme: 'light', control: lightTheme.control, palette: brandPalette })",
        "createTheme(darkTheme, { colorScheme: 'light', control: lightTheme.control, palette: { ...darkTheme.palette, primary: { main: '#0A7A5A' } } })",
        'createTheme(darkTheme, {',
        "  colorScheme: 'light',",
        "  palette: { primary: { main: '#0A7A5A' } },",
        '})'
      )
    ).toEqual([
      { line: 2, group: 'control', reason: spread },
      { line: 2, group: 'palette.default', reason: spread },
      {
        line: 3,
        group: 'control',
        reason: 'it sets the group switch, which becomes its control (SEL-001)',
      },
      { line: 4, group: 'palette.default', reason: own },
      { line: 5, group: 'palette.default', reason: own },
      // `control` is written on a line of its own above it.
      { line: 9, group: 'palette.default', reason: own },
    ])
  })

  it('reports both groups where the name of the theme of its scheme is taken in the file', () => {
    const taken = 'the name lightTheme is taken in this file'
    const changes = plan(
      [
        "import { createTheme, darkTheme } from '@gild-ui/core/theme'",
        "const lightTheme = { name: 'mine' }",
        "export const light = createTheme(darkTheme, { colorScheme: 'light' })",
        '',
      ].join('\n')
    )
    expect(reportsOf(changes)).toEqual([
      { line: 3, group: 'control', reason: taken },
      { line: 3, group: 'palette.default', reason: taken },
    ])
    const [first, second] = changes
    expect(first).toMatchObject({ kind: 'report', path: PATH, code: SCHEME_CODE })
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[SCHEME-001\] This theme on darkTheme is light \(its colorScheme is 'light'\) and sets no control, so it takes darkTheme's, made for dark surfaces; the step did not add it, as the name lightTheme is taken in this file\. Checkbox, Radio and Switch draw their label and lines in control\.color, and a switch that is off its track in control\.track: give the theme control: lightTheme\.control, or, to keep the look of 0\.3, which drew them in text\.secondary, \{ \.\.\.lightTheme\.control, color: <its text\.secondary> \}\. The guide: /
    )
    expect(second.kind === 'report' && second.message).toMatch(
      /Text and icons in palette\.default .+ give the theme palette: \{ \.\.\.its palette, default: lightTheme\.palette\.default \}\. The guide: /
    )
  })

  it('leaves a theme of its own scheme, one that sets both groups, and one not on a theme of Gild UI', () => {
    expect(
      plan(
        [
          "import { baseTheme, createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'",
          "createTheme(lightTheme, { colorScheme: 'light', text: lightTheme.text })",
          "createTheme(darkTheme, { text: darkTheme.text, colorScheme: 'dark' })",
          "createTheme(darkTheme, { name: 'plain', colorScheme: scheme, text: brandText })",
          "createTheme(darkTheme, { text: { ...brandText }, background: lightTheme['background'] })",
          'createTheme(darkTheme, { text: lightTheme.background })',
          'createTheme(darkTheme, { text: brands.light.text })',
          "createTheme(darkTheme, { colorScheme: 'light', control: { thumb: '#FFFFFF' }, palette: { default: { main: '#545454' } } })",
          "createTheme(darkTheme, { colorScheme: 'light', control: brandControls, palette: { ...lightTheme.palette, primary: { main: '#0A7A5A' } } })",
          'createTheme(lightTheme, { background: darkTheme.background, control: darkTheme.control, palette: darkTheme.palette })',
          "createTheme(baseTheme, { colorScheme: 'light' })",
          "createTheme({ ...darkTheme, colorScheme: 'dark' }, { name: 'dim' })",
          'createTheme(brand, { colorScheme: lightTheme.colorScheme })',
          'createTheme()',
          "defineThemes({ light: createTheme(lightTheme, {}), dark: { ...darkTheme, colorScheme: 'dark' } })",
          'console.log(Number(1))',
          '',
        ].join('\n')
      )
    ).toEqual([])
  })

  it('reads source files that name a theme of Gild UI, and reports one that does not parse', () => {
    expect(
      plan("import { createTheme } from '@gild-ui/react'\ncreateTheme(darkTheme, {})\n")
    ).toEqual([])
    expect(
      plan(
        "import { baseTheme, createTheme } from '@gild-ui/core/theme'\ncreateTheme(baseTheme, { colorScheme: 'light' })\n"
      )
    ).toEqual([])
    expect(
      plan(
        "import { createTheme } from '@gild-ui/core/theme'\n// on lightTheme\ncreateTheme(base, { colorScheme: 'light' })\n"
      )
    ).toEqual([])
    const [report, ...rest] = plan(`${CORE}\ncreateTheme(darkTheme, {\n`)
    expect(rest).toEqual([])
    expect(report).toMatchObject({ kind: 'report', path: PATH, line: 1, code: 'PARSE' })
    expect(report.kind === 'report' && report.message).toMatch(
      /^\[PARSE\] src\/themes\.ts could not be read as source, so its themes on lightTheme or darkTheme were not looked at/
    )
  })

  it("edits the file as the step's earlier changes leave it, and moves their reports in it to its lines", () => {
    const edited = [
      CORE,
      'export const light = createTheme(darkTheme, {',
      "  colorScheme: 'light',",
      "  palette: { primary: { main: '#0A7A5A' } },",
      '})',
      '',
    ].join('\n')
    const earlier: Change[] = [
      { kind: 'edit', path: PATH, after: edited },
      { kind: 'report', path: PATH, line: 1, code: 'NEXT-001', message: 'above' },
      { kind: 'report', path: PATH, line: 4, code: 'PAL-001', message: 'below' },
      { kind: 'report', path: PATH, code: 'CHECK', message: 'no line' },
      { kind: 'report', path: 'src/other.ts', line: 4, code: 'PAL-001', message: 'elsewhere' },
    ]
    const planned = plan('the text before the earlier edit', earlier)
    expect(planned.map((change) => change.kind)).toEqual(['report'])
    expect(reportsOf(planned)).toEqual([
      { line: 5, group: 'palette.default', reason: 'the step finds no default in its own palette' },
    ])
    expect(earlier[0]).toEqual({
      kind: 'edit',
      path: PATH,
      after: [
        CORE,
        'export const light = createTheme(darkTheme, {',
        '  control: lightTheme.control,',
        "  colorScheme: 'light',",
        "  palette: { primary: { main: '#0A7A5A' } },",
        '})',
        '',
      ].join('\n'),
    })
    expect(earlier.slice(1).map((change) => change.kind === 'report' && change.line)).toEqual([
      1,
      5,
      undefined,
      4,
    ])
  })

  it('reports with a code of its own, which no item of the first step has', () => {
    expect(inventory.map(({ id }) => id)).not.toContain(SCHEME_CODE)
  })
})

/** The changes of an app of these source files. */
const planApp = (files: Record<string, string>): Change[] =>
  planScheme(
    {
      packageJson: {},
      packageManager: FIXTURE_PM,
      readFile: (file) => files[file],
      listFiles: () => Object.keys(files),
    },
    []
  )

const ON_APP = 'its base is a theme of the app'

describe('a theme on another theme of the app', () => {
  it("reports the groups a dark theme on the app's light theme does not set, and fixes the light one", () => {
    const changes = plan(
      [
        CORE,
        "const light = createTheme(darkTheme, { colorScheme: 'light' })",
        'export const dark = createTheme(light, {',
        "  colorScheme: 'dark',",
        '  text: darkTheme.text,',
        '})',
        '',
      ].join('\n')
    )
    const [edit, ...rest] = changes
    expect(edit.kind === 'edit' && edit.after.split('\n')[1]).toBe(
      "const light = createTheme(darkTheme, { control: lightTheme.control, palette: { default: lightTheme.palette.default }, colorScheme: 'light' })"
    )
    expect(reportsOf(rest)).toEqual([
      { line: 3, group: 'control', reason: ON_APP },
      { line: 3, group: 'palette.default', reason: ON_APP },
    ])
    const [control, palette] = rest
    expect(control).toMatchObject({ kind: 'report', path: PATH, code: SCHEME_CODE })
    expect(control.kind === 'report' && control.message).toMatch(
      /^\[SCHEME-001\] This theme on light, a theme of the app that is light \(its colorScheme is 'light'\), is dark \(its colorScheme is 'dark'\) and sets no control, so it takes light's, made for light surfaces; the step did not add it, as its base is a theme of the app\. Checkbox, Radio and Switch draw their label and lines in control\.color, and a switch that is off its track in control\.track: give the theme control: darkTheme\.control, or, to keep the look of 0\.3, which drew them in text\.secondary, \{ \.\.\.darkTheme\.control, color: <its text\.secondary> \}\. The guide: /
    )
    expect(palette.kind === 'report' && palette.message).toMatch(
      /give the theme palette: \{ \.\.\.its palette, default: darkTheme\.palette\.default \}\. The guide: /
    )
  })

  it('follows a theme imported from a file of the app, and a theme a platform defineTheme spreads', () => {
    const changes = planApp({
      'src/light.ts': `${CORE}\nexport const light = createTheme(lightTheme, { name: 'brand' })\n`,
      'src/dark.ts': [
        "import { createTheme } from '@gild-ui/core/theme'",
        "import { defineTheme } from '@gild-ui/react/engine'",
        "import { light } from './light'",
        "export const dark = createTheme(light, { colorScheme: 'dark', palette: { primary: { main: '#7FD1B9' } } })",
        "export const dim = defineTheme({ ...light, colorScheme: 'dark', control: { color: '#B8B8B8', track: '#707070', thumb: '#FFFFFF' } })",
        '',
      ].join('\n'),
    })
    expect(
      changes.every((change) => change.kind === 'report' && change.path === 'src/dark.ts')
    ).toBe(true)
    expect(reportsOf(changes)).toEqual([
      { line: 4, group: 'control', reason: ON_APP },
      { line: 4, group: 'palette.default', reason: ON_APP },
      { line: 5, group: 'palette.default', reason: ON_APP },
    ])
    expect(changes[0].kind === 'report' && changes[0].message).toContain(
      'This theme on light, a theme of the app that is light (it is built on lightTheme), is dark'
    )
  })

  it('leaves a chain of one scheme, a theme that sets both groups, and a base it cannot follow or keys a spread may set', () => {
    expect(
      plan(
        [
          CORE,
          "import { brand } from '@brand/themes'",
          "const light = createTheme(lightTheme, { colorScheme: 'light' })",
          "createTheme(light, { colorScheme: 'light', name: 'dusk' })",
          "createTheme(light, { colorScheme: 'dark', control: darkTheme.control, palette: { default: darkTheme.palette.default } })",
          "createTheme(light, { colorScheme: 'dark', switch: { thumb: '#FFFFFF' }, palette: { ...darkTheme.palette } })",
          "createTheme(light, { colorScheme: 'dark', control: darkTheme.control, palette: darkTheme.palette })",
          "createTheme(light, { ...shared, colorScheme: 'dark' })",
          "createTheme(light, { name: 'unsaid' })",
          "createTheme(createTheme(lightTheme, {}), { colorScheme: 'dark' })",
          "createTheme(brand, { colorScheme: 'dark' })",
          "createTheme(unknown, { colorScheme: 'dark' })",
          '',
        ].join('\n')
      )
    ).toEqual([])
    // A file that names no theme of Gild UI is read for a chain too, and one with no theme function left.
    expect(
      planApp({
        'src/a.ts': "import { Box } from '@gild-ui/react/Box'\n",
        'src/b.ts': 'export {}\n',
      })
    ).toEqual([])
    expect(
      planApp({
        'src/broken.ts':
          "import { createTheme } from '@gild-ui/core/theme'\ncreateTheme(light, {\n",
      })
    ).toEqual([])
  })
})
