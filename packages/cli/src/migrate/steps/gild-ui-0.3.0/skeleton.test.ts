// The `base` of the skeletons of an app's themes, over one file at a time: where the step writes Gild
// UI's own fill, and what it leaves to a person. The fixtures run the same over whole apps
// (step.test.ts).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import type { Change } from '#src/migrate/step'
import { SKELETON_BASE, SKELETON_CODE, planSkeleton } from './skeleton'

const PATH = 'src/theme.ts'

/** The changes of one file, over `earlier` changes of the same step. */
const plan = (text: string, earlier: Change[] = []): Change[] =>
  planSkeleton(
    {
      packageJson: {},
      packageManager: { name: 'pnpm', isYarnBerry: false },
      readFile: (file) => (file === PATH ? text : undefined),
      listFiles: () => [PATH, 'README.md'],
    },
    earlier
  )

/** The file after the step, or `undefined` when it is not edited. */
const after = (text: string) => {
  const edit = plan(text).find((change) => change.kind === 'edit')
  return edit?.kind === 'edit' ? edit.after : undefined
}

/** The reports of one file, as `line code`. */
const reports = (text: string) =>
  plan(text).flatMap((change) =>
    change.kind === 'report' ? [`${change.line} ${change.code}`] : []
  )

const lines = (...text: string[]) => `${text.join('\n')}\n`
const CORE =
  "import { baseTheme, createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'"
const LIGHT = `base: '${SKELETON_BASE.light}'`
const DARK = `base: '${SKELETON_BASE.dark}'`

describe('the skeleton of a theme', () => {
  it("writes the fill of Gild UI's own themes", () => {
    // `skeleton.base` of the core's lightTheme and darkTheme, `alpha('#RRGGBB', a)`, as `#RRGGBBAA`.
    const themes = join(import.meta.dirname, '../../../../../core/src/theme')
    const baseOf = (file: string) => {
      const [, color, opacity] = /skeleton: \{\s*base: alpha\('(#[0-9A-F]{6})', ([\d.]+)\)/.exec(
        readFileSync(join(themes, file), 'utf8')
      )!
      const channel = Math.round(Number(opacity) * 255)
        .toString(16)
        .padStart(2, '0')
      return `${color}${channel.toUpperCase()}`
    }
    expect(SKELETON_BASE).toEqual({ light: baseOf('lightTheme.ts'), dark: baseOf('darkTheme.ts') })
  })

  it('adds base to a theme on baseTheme that says its colour scheme', () => {
    const text = lines(
      CORE,
      "export const a = createTheme(baseTheme, { colorScheme: 'dark', skeleton: { highlight: 'x' } })",
      'export const b = createTheme(baseTheme, {',
      "  colorScheme: 'light',",
      '  skeleton: {',
      "    highlight: 'y',",
      '  },',
      '})',
      "export const c = createTheme(baseTheme, { colorScheme: 'light', skeleton: {} })"
    )
    expect(after(text)).toBe(
      lines(
        CORE,
        `export const a = createTheme(baseTheme, { colorScheme: 'dark', skeleton: { ${DARK}, highlight: 'x' } })`,
        'export const b = createTheme(baseTheme, {',
        "  colorScheme: 'light',",
        '  skeleton: {',
        `    ${LIGHT},`,
        "    highlight: 'y',",
        '  },',
        '})',
        `export const c = createTheme(baseTheme, { colorScheme: 'light', skeleton: { ${LIGHT} } })`
      )
    )
    expect(reports(text)).toEqual([])
  })

  it('reads light or dark from the name of its variable or its entry of defineThemes', () => {
    const text = lines(
      CORE,
      "const brandDark = createTheme(baseTheme, { skeleton: { highlight: 'a' } })",
      "const BRAND_LIGHT = createTheme(baseTheme, { skeleton: { highlight: 'b' } })",
      'export const themes = defineThemes({',
      "  light: createTheme(baseTheme, { skeleton: { highlight: 'c' } }),",
      "  dark: { ...darkTheme, skeleton: { highlight: 'd' } },",
      "  'light': { ...lightTheme, colorScheme: 'dark', skeleton: { highlight: 'e' } },",
      '  brandDark,',
      '})'
    )
    expect(after(text)).toBe(
      lines(
        CORE,
        `const brandDark = createTheme(baseTheme, { skeleton: { ${DARK}, highlight: 'a' } })`,
        `const BRAND_LIGHT = createTheme(baseTheme, { skeleton: { ${LIGHT}, highlight: 'b' } })`,
        'export const themes = defineThemes({',
        `  light: createTheme(baseTheme, { skeleton: { ${LIGHT}, highlight: 'c' } }),`,
        `  dark: { ...darkTheme, skeleton: { ${DARK}, highlight: 'd' } },`,
        `  'light': { ...lightTheme, colorScheme: 'dark', skeleton: { ${DARK}, highlight: 'e' } },`,
        '  brandDark,',
        '})'
      )
    )
  })

  it('leaves a skeleton that has base, or that takes it from a theme of Gild UI', () => {
    const text = lines(
      CORE,
      "createTheme(baseTheme, { skeleton: { base: 'a', highlight: 'b' } })",
      'createTheme(baseTheme, { skeleton: darkTheme.skeleton })',
      "createTheme(baseTheme, { skeleton: { ...lightTheme.skeleton, highlight: 'c' } })",
      'createTheme(baseTheme, { ...darkTheme, palette: {} })',
      "createTheme(baseTheme, { 'name': 'x' })",
      "createTheme(lightTheme, { skeleton: { highlight: 'd' } })",
      "defineThemes({ a: { ...lightTheme, name: 'a' }, b: lightTheme, ['c']: {} })",
      'defineThemes(themes)',
      "createTheme(baseTheme, { [key]: { highlight: 'e' } })",
      'createTheme(baseTheme)',
      'createTheme(other.baseTheme, {})',
      'other(baseTheme, {})'
    )
    expect(plan(text)).toEqual([])
  })

  it('adds the base of its own scheme to a theme on lightTheme or darkTheme whose colorScheme is the other', () => {
    const text = lines(
      "import { createTheme, darkTheme as night, lightTheme } from '@gild-ui/core/theme'",
      'export const day = createTheme(night, {',
      "  colorScheme: 'light',",
      '  skeleton: {',
      "    highlight: '#FFFFFFA6',",
      '  },',
      '})',
      "export const dusk = createTheme(lightTheme, { colorScheme: 'dark', skeleton: { highlight: 'a' } })"
    )
    expect(after(text)).toBe(
      lines(
        "import { createTheme, darkTheme as night, lightTheme } from '@gild-ui/core/theme'",
        'export const day = createTheme(night, {',
        "  colorScheme: 'light',",
        '  skeleton: {',
        `    ${LIGHT},`,
        "    highlight: '#FFFFFFA6',",
        '  },',
        '})',
        `export const dusk = createTheme(lightTheme, { colorScheme: 'dark', skeleton: { ${DARK}, highlight: 'a' } })`
      )
    )
    expect(reports(text)).toEqual([])
  })

  it('leaves a theme on lightTheme or darkTheme of its own scheme, or whose skeleton it cannot add to', () => {
    const text = lines(
      CORE,
      "createTheme(lightTheme, { colorScheme: 'light', skeleton: { highlight: 'a' } })",
      "createTheme(darkTheme, { colorScheme: scheme, skeleton: { highlight: 'b' } })",
      "createTheme(darkTheme, { colorScheme: 'light', skeleton: { base: 'c', highlight: 'd' } })",
      "createTheme(darkTheme, { colorScheme: 'light', skeleton: { ...lightTheme.skeleton } })",
      "createTheme(darkTheme, { colorScheme: 'light', skeleton: { ...brand, highlight: 'e' } })",
      "createTheme(darkTheme, { colorScheme: 'light', skeleton: lightTheme.skeleton })",
      "createTheme(darkTheme, { colorScheme: 'light' })",
      'createTheme(darkTheme, overrides)'
    )
    expect(plan(text)).toEqual([])
  })

  it('reports what it cannot see or cannot tell, at its line', () => {
    const text = lines(
      CORE,
      "export default createTheme(baseTheme, { skeleton: { highlight: 'a' } })",
      'createTheme(baseTheme, { skeleton: own })',
      "createTheme(baseTheme, { skeleton: { ...own, highlight: 'b' } })",
      'createTheme(baseTheme, overrides)',
      'createTheme(baseTheme, { ...shared })',
      "const lightAndDark = createTheme(baseTheme, { colorScheme: 'dim', skeleton: { highlight: 'c' } })",
      "const { first } = createTheme(baseTheme, { skeleton: { highlight: 'd' } })",
      "const { light: one } = { light: createTheme(baseTheme, { skeleton: { highlight: 'e' } }) }",
      "defineThemes({ [dark]: createTheme(baseTheme, { skeleton: { highlight: 'f' } }) })",
      "defineThemes({}, { light: createTheme(baseTheme, { skeleton: { highlight: 'g' } }) })"
    )
    expect(reports(text)).toEqual(
      [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((line) => `${line} ${SKELETON_CODE}`)
    )
    expect(after(text)).toBeUndefined()
    for (const change of plan(text)) {
      expect(change.kind === 'report' && change.message).toMatch(
        /^\[SKEL-001\] .*skeleton\.base.*alpha\('#1A1A1A', 0\.11\).*https:\/\/\S+$/
      )
    }
  })

  it('writes on an edit of the same step, as one edit, in the line endings and quotes of the file', () => {
    const text = [
      'import { baseTheme, createTheme } from "@gild-ui/core/theme"',
      'export const light = createTheme(baseTheme, {',
      '  skeleton: {',
      '    highlight: "x",',
      '  },',
      '})',
      '',
    ].join('\r\n')
    const found: Change = { kind: 'report', path: PATH, line: 1, code: 'LEN-001', message: '' }
    const earlier: Change[] = [found, { kind: 'edit', path: PATH, after: text }]
    expect(plan('', earlier)).toEqual([])
    expect(earlier).toEqual([
      found,
      {
        kind: 'edit',
        path: PATH,
        after: text.replace(
          '    highlight',
          `    base: "${SKELETON_BASE.light}",\r\n    highlight`
        ),
      },
    ])
  })

  it('reads no file that does not parse, imports no theme function, or names none of its own', () => {
    expect(plan(lines(CORE, 'createTheme(baseTheme, {'))).toEqual([])
    expect(
      plan(lines("import { spacing } from '@gild-ui/core/theme'", 'createTheme(baseTheme, {})'))
    ).toEqual([])
    expect(
      plan(
        lines(
          "import type { createTheme } from '@gild-ui/core/theme'",
          "import { type baseTheme } from '@gild-ui/core/theme'",
          "import theme from '@gild-ui/core/theme'",
          "import { createTheme as make } from './theme'",
          "make(baseTheme, { skeleton: { highlight: 'a' } })"
        )
      )
    ).toEqual([])
    expect(plan('export const a = 1\n')).toEqual([])
  })

  it('reports with a code of its own, which no item of the first step has', () => {
    expect((inventory as { id: string }[]).map(({ id }) => id)).not.toContain(SKELETON_CODE)
  })
})
