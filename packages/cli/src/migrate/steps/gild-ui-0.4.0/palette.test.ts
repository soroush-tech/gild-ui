import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { BASE_SURFACES, PALETTE_CODE, planPalette, reportPalette } from './palette'

/** An app of `files`. */
function appOf(files: Record<string, string>): MigrationApp {
  const tree: Record<string, string> = { 'package.json': '{}', ...files }
  return {
    packageJson: {},
    packageManager: FIXTURE_PM,
    readFile: (path) => tree[path],
    listFiles: () => Object.keys(tree).sort(),
  }
}

const CORE =
  "import { baseTheme, createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'"

/** The line and the detail (the message up to the fix) of each report. */
const detailsOf = (changes: Change[]) =>
  changes.flatMap((change) =>
    change.kind === 'report' && change.code === PALETTE_CODE
      ? [{ line: change.line, detail: change.message.split(' Gild UI 0.4 ')[0] }]
      : []
  )

const report = (text: string) => detailsOf(reportPalette('src/themes.ts', text))

describe('the surfaces of the themes of Gild UI', () => {
  it('are those of lightTheme and darkTheme', () => {
    const surfacesOf = ({ background }: typeof lightTheme) => ({
      default: background.default,
      paper: background.paper,
    })
    expect(BASE_SURFACES).toEqual({
      lightTheme: surfacesOf(lightTheme),
      darkTheme: surfacesOf(darkTheme),
    })
  })
})

describe('reportPalette', () => {
  it("measures a theme's own palette.default.main on the surfaces of the theme it is built on", () => {
    const text = [
      CORE,
      "export const light = createTheme(lightTheme, { palette: { default: { main: '#C4C4C4' } } })",
      'export const dark = createTheme(darkTheme, {',
      "  palette: { default: { main: '#424242', contrastText: '#F2F3F4' } },",
      '})',
      "export const fine = createTheme(lightTheme, { palette: { default: { main: '#545454' } } })",
    ].join('\n')
    expect(report(text)).toEqual([
      {
        line: 2,
        detail:
          "[PAL-001] `palette.default.main` is '#C4C4C4', which reads at 1.5:1 on background.default (#EEEEEE, of lightTheme) and 1.7:1 on background.paper (#FFFFFF, of lightTheme), under the 4.5:1 text needs.",
      },
      {
        line: 4,
        detail:
          "[PAL-001] `palette.default.main` is '#424242', which reads at 1.5:1 on background.default (#262626, of darkTheme) and 1.8:1 on background.paper (#131313, of darkTheme), under the 4.5:1 text needs.",
      },
    ])
    const [first] = reportPalette('src/themes.ts', text)
    expect(first.kind === 'report' && first.message).toMatch(
      /contrastText.*lightTheme takes #545454 and #F2F2F2, darkTheme #B8B8B8 and #1A1A1A\)\. The guide: https:\/\/github\.com\/.*#from-gild-ui-03-to-04$/
    )
  })

  it("takes the theme's own surfaces, in full or short hex, and its base's for the rest", () => {
    const text = [
      CORE,
      'export const a = createTheme(lightTheme, {',
      "  background: { default: '#fff' },",
      "  palette: { default: { main: '#777' } },",
      '})',
      'export const b = createTheme(darkTheme, {',
      "  background: { default: '#EEEEEE', paper: '#FFFFFF' },",
      "  palette: { default: { main: '#666666' } },",
      '})',
    ].join('\n')
    expect(report(text)).toEqual([
      {
        line: 4,
        detail:
          "[PAL-001] `palette.default.main` is '#777', which reads at 4.4:1 on background.default (#ffffff) and 4.4:1 on background.paper (#FFFFFF, of lightTheme), under the 4.5:1 text needs.",
      },
    ])
  })

  it('reads the base of the background from lightTheme.background, as a value or spread, over the base of the theme', () => {
    const text = [
      CORE,
      'export const a = createTheme(baseTheme, {',
      '  background: lightTheme.background,',
      "  palette: { default: { main: '#999999' } },",
      '})',
      'export const b = createTheme(darkTheme, {',
      "  background: { ...lightTheme.background, ...rest, ['paper']: '#000' },",
      "  palette: { default: { main: '#888888' } },",
      '})',
    ].join('\n')
    expect(report(text).map(({ line }) => line)).toEqual([4, 8])
    expect(report(text)[1].detail).toContain('3.5:1 on background.paper (#FFFFFF, of lightTheme)')
  })

  it('reports a theme whose surfaces are not known, and one under 4.5:1 on the known one', () => {
    const text = [
      CORE,
      "import { brand } from './brand'",
      "export const a = createTheme(baseTheme, { palette: { default: { main: '#545454' } } })",
      'export const b = createTheme(lightTheme, {',
      "  background: { paper: brand.paper, default: '#FFFFFF80' },",
      "  palette: { default: { main: '#545454' } },",
      '})',
      'export const c = createTheme(lightTheme, {',
      '  background: brand.background,',
      "  palette: { default: { main: '#545454' } },",
      '})',
      'export const d = createTheme(brand, {',
      "  background: { default: '#FFFFFF' },",
      "  palette: { default: { main: '#999999' } },",
      '})',
      "export const e = createTheme({ palette: { default: { main: '#545454' } } })",
      "export const f = defineThemes({ light: { palette: { default: { main: '#545454' } } } }, {})",
      "export const g = createTheme(lightTheme, { background: themes.light.background, palette: { default: { main: '#545454' } } })",
      "export const h = createTheme(lightTheme, { background: lightTheme['background'], palette: { default: { main: '#545454' } } })",
      "export const i = createTheme(lightTheme, { background: lightTheme.text, palette: { default: { main: '#545454' } } })",
    ].join('\n')
    expect(report(text)).toEqual([
      {
        line: 3,
        detail:
          "[PAL-001] `palette.default.main` is '#545454', which could not be measured on background.default and background.paper: no hex color of this theme, or of the lightTheme or darkTheme it is built on. Check by hand that it reads at 4.5:1 there.",
      },
      { line: 6, detail: expect.stringContaining('on background.default and background.paper:') },
      { line: 10, detail: expect.stringContaining('on background.default and background.paper:') },
      {
        line: 14,
        detail:
          "[PAL-001] `palette.default.main` is '#999999', which reads at 2.8:1 on background.default (#FFFFFF), under the 4.5:1 text needs.",
      },
      { line: 16, detail: expect.stringContaining('could not be measured') },
      { line: 17, detail: expect.stringContaining('could not be measured') },
      { line: 18, detail: expect.stringContaining('could not be measured') },
      { line: 19, detail: expect.stringContaining('could not be measured') },
      { line: 20, detail: expect.stringContaining('could not be measured') },
    ])
  })

  it('reports a palette.default.main that is no hex color - a variable, a call, a name - as not measured', () => {
    const text = [
      CORE,
      "import { kineticSurface } from './colors'",
      'export const a = createTheme(darkTheme, {',
      '  palette: { default: { main: kineticSurface[600], contrastText: kineticSurface[100] } },',
      '})',
      "export const b = createTheme(lightTheme, { palette: { default: { main: 'grey' } } })",
      'export const c = createTheme(lightTheme, { palette: { default: { main: shade } } })',
    ].join('\n')
    expect(report(text)).toEqual([
      {
        line: 4,
        detail:
          '[PAL-001] `palette.default.main` is kineticSurface[600], which could not be measured: it is no hex color. Check by hand that it reads at 4.5:1 on background.default and background.paper.',
      },
      { line: 6, detail: expect.stringContaining("is 'grey', which could not be measured") },
      { line: 7, detail: expect.stringContaining('is shade, which could not be measured') },
    ])
  })

  it('reports nothing for a palette.default that reads or is not its own, nor other colors', () => {
    const text = [
      CORE,
      "import { defineTheme } from '@gild-ui/react/engine'",
      "import { createTheme as other } from 'elsewhere'",
      "export const a = createTheme(lightTheme, { palette: { default: { main: '#545454' } } })",
      "export const b = createTheme(darkTheme, { palette: { default: { main: '#B8B8B8CC' } } })",
      "export const c = createTheme(lightTheme, { palette: { primary: { main: '#C4C4C4' } } })",
      'export const d = createTheme(lightTheme, { palette: { default: darkTheme.palette.default } })',
      'export const e = createTheme(lightTheme, { palette: darkTheme.palette })',
      "export const h = createTheme(lightTheme, { palette: { default: { light: '#C4C4C4' } } })",
      "export const i = other(lightTheme, { palette: { default: { main: '#C4C4C4' } } })",
      "export const j = defineTheme({ background: { default: '#FFFFFF', paper: '#FFFFFF' }, palette: { default: { main: '#545454' } } })",
      "export const k = { palette: { default: { main: '#C4C4C4' } } }",
      "export const l = createTheme(lightTheme, { skeleton: { base: '#C4C4C4' } })",
      'export const m = createTheme()',
      "export const n = themes.create({ palette: { default: { main: '#C4C4C4' } } })",
    ].join('\n')
    expect(report(text)).toEqual([])
  })

  it('reads source files of Gild UI that name a palette, and reports one that does not parse', () => {
    expect(reportPalette('src/look.css', '@gild-ui/ palette')).toEqual([])
    expect(reportPalette('src/look.ts', 'palette.default')).toEqual([])
    expect(reportPalette('src/look.ts', "import '@gild-ui/react'")).toEqual([])
    const [parse] = reportPalette('src/look.ts', "import '@gild-ui/react'\nconst palette = (")
    expect(parse).toMatchObject({ kind: 'report', path: 'src/look.ts', line: 1, code: 'PARSE' })
  })
})

describe('planPalette', () => {
  it("reports over the app's files", () => {
    const app = appOf({
      'src/a.ts': `${CORE}\nexport const t = createTheme(lightTheme, { palette: { default: { main: '#C4C4C4' } } })`,
      'src/b.ts': 'export const palette = 1',
    })
    expect(planPalette(app)).toMatchObject([{ path: 'src/a.ts', line: 2, code: PALETTE_CODE }])
  })
})
