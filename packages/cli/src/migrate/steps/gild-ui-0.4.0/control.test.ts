import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { CONTROL_CODE, planControl, reportControl } from './control'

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

const linesOf = (changes: Change[]) =>
  changes.flatMap((change) =>
    change.kind === 'report' && change.code === CONTROL_CODE ? [change.line] : []
  )

describe('reportControl', () => {
  it('reports the group switch of a literal theme given to a theme function, and nothing else', () => {
    const text = [
      "import { createTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'",
      "import { defineTheme } from '@gild-ui/react-hybrid/engine'",
      "import { createTheme as other } from 'elsewhere'",
      "export const a = createTheme(lightTheme, { switch: { thumb: '#fff' } })",
      "export const b = defineThemes({ light: { 'switch': {} }, dark: theme }, {})",
      'export const c = defineTheme({ switch: {}, ...rest })',
      "export const d = other(lightTheme, { switch: { thumb: '#fff' } })",
      'export const e = createTheme(lightTheme, { control: {}, [key]: 1 })',
      'export const f = defineThemes(themes)',
      'export const g = { switch: {} }',
      'switch (name) {}',
    ].join('\n')
    expect(linesOf(reportControl('src/themes.ts', text))).toEqual([4, 5, 6])
    const [first] = reportControl('src/themes.ts', text)
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[SEL-001\] A theme sets the group `switch` here\. .*control.*The guide: /
    )
    // A theme on baseTheme keeps the look of 0.3 with text.secondary, or takes the shipped themes' grey.
    expect(first.kind === 'report' && first.message).toContain(
      "to keep the look of 0.3, which drew them in text.secondary, set it to the theme's text.secondary; to match lightTheme and darkTheme, to its palette.default.main"
    )
    // And it sets the track of a switch that is off, a color of its own.
    expect(first.kind === 'report' && first.message).toContain(
      'and `track`, the track of a switch that is off: a color that stands out at 3:1 from every surface'
    )
  })

  it('reports a read of switch.thumb, and the type ThemeSwitch imported or augmented', () => {
    const text = [
      "import { useTheme } from '@gild-ui/react'",
      "import { type ThemeSwitch, ThemeShadow, default as core } from '@gild-ui/core/theme'",
      "import { ThemeSwitch as Other } from './components'",
      'const thumb = useTheme().switch.thumb',
      'const other = useTheme().switch.color',
      'const computed = theme.switch[key]',
      'const own = thumb.thumb',
      "declare module '@gild-ui/core/theme' {",
      '  interface ThemeSwitch { glow: string }',
      '  interface ThemeShadow { blur: number }',
      '}',
      "declare module './local' {",
      '  interface ThemeSwitch { glow: string }',
      '}',
      'interface ThemeSwitch { mine: true }',
    ].join('\n')
    expect(linesOf(reportControl('src/look.ts', text))).toEqual([2, 4, 9])
  })

  it('reads source files of Gild UI that name the group alone, and reports one that does not parse', () => {
    expect(reportControl('src/look.css', '@gild-ui/ switch')).toEqual([])
    expect(reportControl('src/look.ts', 'theme.switch.thumb')).toEqual([])
    expect(reportControl('src/look.ts', "import '@gild-ui/react'")).toEqual([])
    const [parse] = reportControl('src/look.ts', "import '@gild-ui/react'\nswitch (")
    expect(parse).toMatchObject({ kind: 'report', path: 'src/look.ts', line: 1, code: 'PARSE' })
  })
})

describe('planControl', () => {
  it("reports over the app's files", () => {
    const app = appOf({
      'src/a.ts':
        "import { useTheme } from '@gild-ui/react'\nexport const t = useTheme().switch.thumb",
      'src/b.ts': 'export const b = 1',
    })
    expect(planControl(app)).toMatchObject([{ path: 'src/a.ts', line: 2 }])
  })
})
