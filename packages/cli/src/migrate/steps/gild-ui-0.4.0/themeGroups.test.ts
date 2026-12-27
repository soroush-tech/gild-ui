import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { applyEdits } from '../gild-ui-0.1.0/source'
import { NEUTRAL_CODE, PAPER_CODE, planGroupsOfFile, planThemeGroups } from './themeGroups'

const IMPORT =
  "import { baseTheme, createTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'"

/** A file of the import and `lines`, and what the step makes of it. */
function migrate(...lines: string[]) {
  const text = [IMPORT, ...lines].join('\n')
  const { edits, reports } = planGroupsOfFile('src/themes.ts', text)
  return { after: applyEdits(text, edits).split('\n').slice(1), reports }
}

const codesOf = (reports: Change[]) =>
  reports.flatMap((change) => (change.kind === 'report' ? [change.code] : []))

const FIVE = (color: string) =>
  ['Checkbox', 'Radio', 'Switch', 'ToggleButton', 'ToggleButtonGroup']
    .map((name) => `${name}: { defaultProps: { color: ${color} } }`)
    .join(', ')

describe('defaults.neutralColor', () => {
  it('moves to the defaultProps.color of the five, in a components it writes, defaults gone when empty', () => {
    expect(
      migrate("createTheme(lightTheme, { defaults: { neutralColor: 'info' } })").after
    ).toEqual([`createTheme(lightTheme, { components: { ${FIVE("'info'")} } })`])
  })

  it('joins a literal components that names none of the five, or an empty one', () => {
    expect(
      migrate(
        "defineThemes({ a: { defaults: { neutralColor: tone, size: 'md' }, components: {} } })"
      ).after
    ).toEqual([
      `defineThemes({ a: { defaults: { size: 'md' }, components: { ${FIVE('tone')} } } })`,
    ])
  })

  it('is reported where components sets one of the five, spreads, or is no literal', () => {
    const { after, reports } = migrate(
      "createTheme(lightTheme, { defaults: { neutralColor: 'a' }, components: { Radio: {} } })",
      "createTheme(lightTheme, { defaults: { neutralColor: 'a' }, components: { ...mine } })",
      "createTheme(lightTheme, { defaults: { neutralColor: 'a' }, components: mine })"
    )
    expect(codesOf(reports)).toEqual([NEUTRAL_CODE, NEUTRAL_CODE, NEUTRAL_CODE])
    expect(after[0]).toContain('neutralColor')
    const [first] = reports
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[NEUTRAL-001\] This theme sets defaults\.neutralColor.*components: \{ Checkbox: \{ defaultProps: \{ color: 'a' \} \}.*The guide: /
    )
  })

  it('writes components first beside the rest of the theme, defaults kept with what else it holds', () => {
    expect(
      migrate("createTheme(lightTheme, { name: 'x', defaults: { neutralColor: 'a' } })").after
    ).toEqual([`createTheme(lightTheme, { components: { ${FIVE("'a'")} }, name: 'x' })`])
  })

  it('leaves defaults that are no literal or have no neutralColor', () => {
    const lines = [
      'createTheme(lightTheme, { defaults: mine, control: x })',
      "createTheme(lightTheme, { defaults: { size: 'md' } })",
    ]
    expect(migrate(...lines)).toEqual({ after: lines, reports: [] })
  })
})

describe('control', () => {
  it('loses its color, first or last, and keeps the rest', () => {
    expect(
      migrate(
        "createTheme(lightTheme, { control: { color: 'a', thumb: 'b' } })",
        "createTheme(lightTheme, { control: { thumb: 'b', color: 'a' } })",
        "createTheme(lightTheme, { control: { color: 'a' } })"
      ).after
    ).toEqual([
      "createTheme(lightTheme, { control: { thumb: 'b' } })",
      "createTheme(lightTheme, { control: { thumb: 'b' } })",
      'createTheme(lightTheme, { control: {  } })',
    ])
  })

  it("on baseTheme takes the theme's own background.paper, the color's place if it was alone", () => {
    expect(
      migrate(
        "createTheme(baseTheme, { control: { color: 'a' }, background: { paper: '#fff' } })",
        'createTheme(baseTheme, { control: {}, background: { paper: surface } })',
        "createTheme(baseTheme, { control: { track: 't', color: 'a' }, background: { paper: '#fff' } })"
      ).after
    ).toEqual([
      "createTheme(baseTheme, { control: { paper: '#fff' }, background: { paper: '#fff' } })",
      'createTheme(baseTheme, { control: { paper: surface }, background: { paper: surface } })',
      "createTheme(baseTheme, { control: { track: 't', paper: '#fff' }, background: { paper: '#fff' } })",
    ])
  })

  it("on baseTheme is reported with no paper of the theme's own; a spread, a paper or another base stay", () => {
    const { after, reports } = migrate(
      "createTheme(baseTheme, { control: { track: 't' }, background: surfaces })",
      "createTheme(baseTheme, { control: { track: 't' }, background: { default: 'x' } })",
      "createTheme(baseTheme, { control: { ...mine }, background: { paper: 'p' } })",
      "createTheme(baseTheme, { control: { paper: 'q' }, background: { paper: 'p' } })",
      "createTheme(lightTheme, { control: { track: 't' }, background: { paper: 'p' } })",
      'createTheme(baseTheme, { control: mine })'
    )
    expect(codesOf(reports)).toEqual([PAPER_CODE, PAPER_CODE])
    expect(after.slice(2)).toEqual([
      "createTheme(baseTheme, { control: { ...mine }, background: { paper: 'p' } })",
      "createTheme(baseTheme, { control: { paper: 'q' }, background: { paper: 'p' } })",
      "createTheme(lightTheme, { control: { track: 't' }, background: { paper: 'p' } })",
      'createTheme(baseTheme, { control: mine })',
    ])
    const [first] = reports
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[PAPER-001\] This theme on baseTheme sets a control group with no paper.*The guide: /
    )
  })

  it('reads baseTheme only from @gild-ui/core/theme, by its local name', () => {
    const text = [
      "import { baseTheme } from 'elsewhere'",
      "import * as all from '@gild-ui/core/theme'",
      "import { createTheme, 'baseTheme' as base } from '@gild-ui/core/theme'",
      "createTheme(baseTheme, { control: { track: 't' }, background: { paper: 'p' } })",
      "createTheme(base, { control: { track: 't' }, background: { paper: 'p' } })",
    ].join('\n')
    const { edits } = planGroupsOfFile('src/themes.ts', text)
    expect(applyEdits(text, edits).split('\n').slice(3)).toEqual([
      "createTheme(baseTheme, { control: { track: 't' }, background: { paper: 'p' } })",
      "createTheme(base, { control: { track: 't', paper: 'p' }, background: { paper: 'p' } })",
    ])
  })
})

describe('a theme on lines', () => {
  it('writes components on lines of their own, in the line endings of the file', () => {
    const text = [
      IMPORT,
      'print(lightTheme)',
      'createTheme(lightTheme, {',
      "  name: 'x',",
      "  defaults: { neutralColor: 'a', size: 'md' },",
      '})',
    ].join('\r\n')
    const { edits } = planGroupsOfFile('src/themes.ts', text)
    expect(applyEdits(text, edits).split('\r\n').slice(2)).toEqual([
      'createTheme(lightTheme, {',
      '  components: {',
      ...FIVE("'a'")
        .split(', C')
        .join(',\nC')
        .split(', R')
        .join(',\nR')
        .split(', S')
        .join(',\nS')
        .split(', T')
        .join(',\nT')
        .split('\n')
        .map((entry) => `    ${entry.replace(/,$/, '')},`),
      '  },',
      "  name: 'x',",
      "  defaults: { size: 'md' },",
      '})',
    ])
  })
})

describe('planGroupsOfFile', () => {
  it('reads only the source files that name Gild UI and the groups', () => {
    expect(planGroupsOfFile('src/a.css', 'control @gild-ui/')).toEqual({ edits: [], reports: [] })
    expect(planGroupsOfFile('src/a.ts', 'control')).toEqual({ edits: [], reports: [] })
    expect(planGroupsOfFile('src/a.ts', "import '@gild-ui/react'")).toEqual({
      edits: [],
      reports: [],
    })
  })

  it('reads a file that does not import baseTheme', () => {
    const text = [
      "import { createTheme, lightTheme } from '@gild-ui/core/theme'",
      "createTheme(lightTheme, { control: { color: 'a', track: 't' } })",
    ].join('\n')
    const { edits } = planGroupsOfFile('src/a.ts', text)
    expect(applyEdits(text, edits)).toContain("control: { track: 't' }")
  })

  it('reports a file that does not parse', () => {
    const { reports } = planGroupsOfFile('src/a.ts', "import '@gild-ui/core/theme'; control: {{")
    expect(codesOf(reports)).toEqual(['PARSE'])
  })
})

describe('planThemeGroups', () => {
  /** An app of `files`, with `changes` the step planned before. */
  function appOf(files: Record<string, string>): MigrationApp {
    const tree: Record<string, string> = { 'package.json': '{}', ...files }
    return {
      packageJson: {},
      packageManager: FIXTURE_PM,
      readFile: (path) => tree[path],
      listFiles: () => Object.keys(tree).sort(),
    }
  }

  it('edits the files as the step leaves them, and moves the reports of a file it edits', () => {
    const theme = [IMPORT, "createTheme(lightTheme, { defaults: { neutralColor: 'a' } })"].join(
      '\n'
    )
    const app = appOf({ 'src/a.ts': theme, 'src/b.ts': theme, 'src/c.ts': IMPORT })
    const earlier: Change = { kind: 'edit', path: 'src/a.ts', after: `// moved\n${theme}` }
    const report: Change = { kind: 'report', path: 'src/b.ts', line: 2, code: 'X', message: '[X]' }
    const other: Change = { kind: 'report', path: 'src/c.ts', line: 1, code: 'X', message: '[X]' }
    const planned = planThemeGroups(app, [earlier, report, other])
    expect(earlier.kind === 'edit' && earlier.after).toMatch(
      /^\/\/ moved\n.*components: \{ Checkbox/s
    )
    expect(planned).toEqual([
      { kind: 'edit', path: 'src/b.ts', after: expect.stringContaining('ToggleButtonGroup') },
    ])
    expect(report.kind === 'report' && report.line).toBe(2)
  })
})
