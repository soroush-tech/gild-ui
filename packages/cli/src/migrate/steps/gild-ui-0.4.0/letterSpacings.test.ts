// The steps of the `letterSpacings` of an app's themes, over one file at a time: what is left to a
// person. The fixtures run the same over whole apps (step.test.ts).
import { describe, expect, it } from 'vitest'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import type { Change } from '#src/migrate/step'
import { ICON_CODE, LETTER_SPACING_CODE, planScales } from './scales'

/** The changes of one file, `src/theme.ts`. */
const plan = (text: string): Change[] =>
  planScales({
    packageJson: {},
    packageManager: { name: 'pnpm', isYarnBerry: false },
    readFile: (file) => (file === 'src/theme.ts' ? text : undefined),
    listFiles: () => ['src/theme.ts'],
  })

/** The reports of one file, as `line code`. */
const reports = (...text: string[]) =>
  plan(`${text.join('\n')}\n`).flatMap((change) =>
    change.kind === 'report' ? [`${change.line} ${change.code}`] : []
  )

const CORE = "import { createTheme, lightTheme, em, px } from '@gild-ui/core/theme'"

describe('the letter spacings of a theme', () => {
  it('takes a length in em or px, written with a helper or as text, and a value of Gild UI', () => {
    expect(
      reports(
        CORE,
        'createTheme(lightTheme, {',
        "  letterSpacings: { ...lightTheme.letterSpacings, wide: '0.06em', label: px(-0.5) },",
        '})',
        "createTheme(lightTheme, { letterSpacings: { tight: em(-0.02), loose: ' .1em ', hair: `1px` } })"
      )
    ).toEqual([])
  })

  it('reports a step in another unit, a keyword, computed or a bare number, each on its line', () => {
    expect(
      reports(
        CORE,
        "const wide = '0.1em'",
        "createTheme(lightTheme, { letterSpacings: { normal: 'normal', wide: '0.1rem' } })",
        'createTheme(lightTheme, { letterSpacings: { tight: 0, wide } })',
        'createTheme(lightTheme, { letterSpacings: spacings })'
      )
    ).toEqual([
      `3 ${LETTER_SPACING_CODE}`,
      `3 ${LETTER_SPACING_CODE}`,
      `4 ${LETTER_SPACING_CODE}`,
      `4 ${LETTER_SPACING_CODE}`,
      `5 ${LETTER_SPACING_CODE}`,
    ])
    const [report] = plan(
      `${CORE}\ncreateTheme(lightTheme, { letterSpacings: { wide: 'normal' } })\n`
    )
    expect(report).toMatchObject({
      kind: 'report',
      path: 'src/theme.ts',
      code: LETTER_SPACING_CODE,
    })
    expect(report.kind === 'report' && report.message).toMatch(
      /^\[LSP-001\] `'normal'` in `letterSpacings` is not a length in em or px\. Gild UI 0\.4 takes/
    )
  })

  it('reports a call of a unit helper of Gild UI in another unit, by any local name', () => {
    expect(
      reports(
        "import { createTheme, lightTheme, em, rem, rem as size } from '@gild-ui/core/theme'",
        "import { ms, px as pixels } from '@gild-ui/react'",
        "import { rem as cssRem } from '@gild-ui/react/css'",
        'createTheme(lightTheme, { letterSpacings: { wide: rem(0.1), wider: size(0.2) } })',
        'createTheme(lightTheme, { letterSpacings: { tight: em(-0.02), hair: pixels(1) } })',
        'createTheme(lightTheme, { letterSpacings: { odd: ms(2), loose: cssRem(0.3) } })'
      )
    ).toEqual([
      `4 ${LETTER_SPACING_CODE}`,
      `4 ${LETTER_SPACING_CODE}`,
      `6 ${LETTER_SPACING_CODE}`,
      `6 ${LETTER_SPACING_CODE}`,
    ])
    const [report] = plan(
      "import { createTheme, lightTheme, rem } from '@gild-ui/core/theme'\ncreateTheme(lightTheme, { letterSpacings: { wide: rem(0.1) } })\n"
    )
    expect(report.kind === 'report' && report.message).toMatch(
      /^\[LSP-001\] `rem\(0\.1\)` in `letterSpacings` is not a length in em or px\. Gild UI 0\.4 takes/
    )
  })

  it('reads the icon and the letter spacings of one theme, in the order they are written', () => {
    expect(
      reports(
        CORE,
        "createTheme(lightTheme, { letterSpacings: { wide: 'normal' }, icon: { sm: '1em' } })"
      )
    ).toEqual([`2 ${LETTER_SPACING_CODE}`, `2 ${ICON_CODE}`])
  })

  it('reports a file it cannot parse once, naming the scales it names', () => {
    const [report, ...rest] = plan(`${CORE}\ncreateTheme(lightTheme, { letterSpacings: {\n`)
    expect(rest).toEqual([])
    expect(report).toMatchObject({ kind: 'report', line: 1, code: 'PARSE' })
    expect(report.kind === 'report' && report.message).toMatch(
      /write the steps of `letterSpacings` in em or px, with the helpers/
    )
  })

  it('reports with a code of its own, which no item of the first step has', () => {
    expect(inventory.map(({ id }) => id)).not.toContain(LETTER_SPACING_CODE)
  })
})
