// The steps of the `icon` of an app's themes, over one file at a time: what is left to a person. The
// fixtures run the same over whole apps (step.test.ts).
import { describe, expect, it } from 'vitest'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import type { Change } from '#src/migrate/step'
import { ICON_CODE, planScales } from './scales'

/** The changes of one file, `src/theme.ts`. */
const plan = (text: string): Change[] =>
  planScales({
    packageJson: {},
    packageManager: { name: 'pnpm', isYarnBerry: false },
    readFile: (file) => (file === 'src/theme.ts' ? text : undefined),
    listFiles: () => ['src/theme.ts', 'README.md'],
  })

/** The reports of one file, as `line code`. */
const reports = (...text: string[]) =>
  plan(`${text.join('\n')}\n`).flatMap((change) =>
    change.kind === 'report' ? [`${change.line} ${change.code}`] : []
  )

const CORE = "import { createTheme, defineThemes, lightTheme, px, rem } from '@gild-ui/core/theme'"

describe('the icon of a theme', () => {
  it('takes a length in px or rem, written with a helper or as text, and a value of Gild UI', () => {
    expect(
      reports(
        CORE,
        "createTheme(lightTheme, { icon: { ...lightTheme.icon, sm: px(14), md: ' 1.25rem ', lg: `24px` } })",
        'createTheme(lightTheme, { icon: lightTheme.icon })',
        "createTheme(lightTheme, { 'icon': { sm: '.5rem', md: '-2px', lg: rem(2) } })"
      )
    ).toEqual([])
  })

  it('reports a call of a unit helper of Gild UI in another unit, by any local name', () => {
    expect(
      reports(
        "import { createTheme, lightTheme, em as relative, rem } from '@gild-ui/core/theme'",
        "import { ms, px } from '@gild-ui/vue'",
        'createTheme(lightTheme, { icon: { sm: relative(1), md: rem(1.25), lg: px(24), xl: ms(2), xxl: own.px(3) } })'
      )
    ).toEqual([`3 ${ICON_CODE}`, `3 ${ICON_CODE}`, `3 ${ICON_CODE}`])
  })

  it('reports a step in another unit, computed, a bare number, or not written in the theme, each on its line', () => {
    expect(
      reports(
        CORE,
        "const large = '2rem'",
        'createTheme(lightTheme, {',
        "  icon: { sm: '1em', md: 'calc(1rem + 4px)', lg: large },",
        '})',
        'createTheme(lightTheme, { icon: { sm: 16, md: `${large}`, lg: Number(2) } })',
        'createTheme(lightTheme, { icon: sizes, ...lightTheme })'
      )
    ).toEqual([
      `4 ${ICON_CODE}`,
      `4 ${ICON_CODE}`,
      `4 ${ICON_CODE}`,
      `6 ${ICON_CODE}`,
      `6 ${ICON_CODE}`,
      `6 ${ICON_CODE}`,
      `7 ${ICON_CODE}`,
    ])
    const [report] = plan(`${CORE}\ncreateTheme(lightTheme, { icon: { sm: '1em' } })\n`)
    expect(report).toMatchObject({ kind: 'report', path: 'src/theme.ts', code: ICON_CODE })
    expect(report.kind === 'report' && report.message).toMatch(
      /^\[ICON-001\] `'1em'` in `icon` is not a length in px or rem\. Gild UI 0\.4 takes/
    )
  })

  it('reads each theme of defineThemes, and defineTheme of a platform, under any local name', () => {
    expect(
      reports(
        "import { 'defineThemes' as collect } from '@gild-ui/core/theme'",
        "import { defineTheme } from '@gild-ui/react-hybrid/engine'",
        "collect({ a: { icon: { sm: '1em' } }, b: lightTheme, ...more })",
        'collect(themes)',
        'collect()',
        "defineTheme({ name: 'x', icon: { sm: '2vw', md() {} } })"
      )
    ).toEqual([`3 ${ICON_CODE}`, `6 ${ICON_CODE}`])
  })

  it('reads no call of another module, of a member, or a key it cannot name', () => {
    expect(
      reports(
        "import gild from '@gild-ui/core/theme'",
        "import { createTheme as other } from 'other'",
        "import { createTheme } from '@gild-ui/core/theme'",
        "other({ icon: { sm: '1em' } })",
        "gild.createTheme({ icon: { sm: '1em' } })",
        "createTheme({ [key]: { sm: '1em' }, size: { sm: '1em' } }, base)"
      )
    ).toEqual([])
  })

  it('reads no file without Gild UI or an icon, and reports one it cannot parse', () => {
    expect(reports("createTheme({ icon: { sm: '1em' } })")).toEqual([])
    expect(reports(CORE, 'createTheme(lightTheme)')).toEqual([])
    expect(reports(CORE, 'createTheme(lightTheme, { icon: {')).toEqual(['1 PARSE'])
  })

  it('reports with a code of its own, which no item of the first step has', () => {
    expect(inventory.map(({ id }) => id)).not.toContain(ICON_CODE)
  })
})
