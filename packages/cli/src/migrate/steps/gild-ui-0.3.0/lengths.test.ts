// The lengths of an app's themes, over one file at a time: what the step writes with px() and rem(),
// what it takes out of configure, and what it leaves to a person. The fixtures run the same over whole
// apps (step.test.ts).
import { describe, expect, it } from 'vitest'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import type { Change } from '#src/migrate/step'
import { COMPUTED_CODE, NUMBER_CODE, UNIT_CODE, planLengths } from './lengths'

/** The changes of one file, `src/theme.ts` unless named. */
const plan = (text: string, path = 'src/theme.ts'): Change[] =>
  planLengths({
    packageJson: {},
    packageManager: { name: 'pnpm', isYarnBerry: false },
    readFile: (file) => (file === path ? text : undefined),
    listFiles: () => [path, 'README.md'],
  })

/** The file after the step, or `undefined` when it is not edited. */
const after = (text: string, path?: string) => {
  const edit = plan(text, path).find((change) => change.kind === 'edit')
  return edit?.kind === 'edit' ? edit.after : undefined
}

/** The reports of one file, as `line code`. */
const reports = (text: string) =>
  plan(text).flatMap((change) =>
    change.kind === 'report' ? [`${change.line} ${change.code}`] : []
  )

const lines = (...text: string[]) => `${text.join('\n')}\n`
const CORE = "import { createTheme, lightTheme } from '@gild-ui/core/theme'"

describe('the lengths of a theme', () => {
  it('writes a length in px or rem with its helper, imported beside the theme function', () => {
    const text = lines(
      CORE,
      "export const t = createTheme(lightTheme, { radii: { md: '10px', lg: '1.50rem' } })"
    )
    expect(after(text)).toBe(
      lines(
        "import { createTheme, lightTheme, px, rem } from '@gild-ui/core/theme'",
        'export const t = createTheme(lightTheme, { radii: { md: px(10), lg: rem(1.5) } })'
      )
    )
  })

  it('writes every theme of defineThemes and of defineTheme, and leaves the looks of the components', () => {
    const text = lines(
      "import { createTheme as make, defineThemes as collect, lightTheme } from '@gild-ui/core/theme'",
      "export const themes = collect({ a: { space: ['0', '4px'] }, b: make(lightTheme, { blur: '2px' }), c: lightTheme }, { Button: { radii: { md: '1px' } } })"
    )
    expect(after(text)).toBe(
      lines(
        "import { createTheme as make, defineThemes as collect, lightTheme, px } from '@gild-ui/core/theme'",
        "export const themes = collect({ a: { space: [px(0), px(4)] }, b: make(lightTheme, { blur: px(2) }), c: lightTheme }, { Button: { radii: { md: '1px' } } })"
      )
    )
    expect(
      after(lines("import { defineThemes } from '@gild-ui/core/theme'", 'defineThemes([])'))
    ).toBeUndefined()
  })

  it('imports the helpers from the root of the platform whose defineTheme the file takes', () => {
    const text = lines(
      "import { defineTheme } from '@gild-ui/vue/engine'",
      "import { px as length } from '@gild-ui/vue'",
      "export const t = defineTheme({ radii: { md: '2px' }, icon: { md: '1rem' } })"
    )
    expect(after(text)).toBe(
      lines(
        "import { defineTheme } from '@gild-ui/vue/engine'",
        "import { px as length, rem } from '@gild-ui/vue'",
        'export const t = defineTheme({ radii: { md: length(2) }, icon: { md: rem(1) } })'
      )
    )
  })

  it('adds an import of its own, in the quotes and semicolons of the file', () => {
    const text = lines(
      "import { defineTheme } from '@gild-ui/react/engine'",
      "export const t = defineTheme({ blur: '4px' })"
    )
    expect(after(text)).toBe(
      lines(
        "import { defineTheme } from '@gild-ui/react/engine'",
        "import { px } from '@gild-ui/react'",
        'export const t = defineTheme({ blur: px(4) })'
      )
    )
  })

  it('adds to an import of several lines in its own layout, and keeps the line endings', () => {
    const text = [
      'import {',
      '  createTheme,',
      '  lightTheme',
      "} from '@gild-ui/core/theme'",
      "createTheme(lightTheme, { avatar: { md: '40px' } })",
      '',
    ].join('\r\n')
    expect(after(text)).toBe(
      [
        'import {',
        '  createTheme,',
        '  lightTheme,',
        '  px',
        "} from '@gild-ui/core/theme'",
        'createTheme(lightTheme, { avatar: { md: px(40) } })',
        '',
      ].join('\r\n')
    )
    expect(
      after(
        lines(
          "import { createTheme, lightTheme, } from '@gild-ui/core/theme'",
          "createTheme(lightTheme, { blur: '1px' })"
        )
      )
    ).toBe(
      lines(
        "import { createTheme, lightTheme, px, } from '@gild-ui/core/theme'",
        'createTheme(lightTheme, { blur: px(1) })'
      )
    )
  })

  it('adds to the import of values of the module, not to a namespace or type import', () => {
    const text = lines(
      "import * as gild from '@gild-ui/core/theme'",
      "import type { Theme } from '@gild-ui/core/theme'",
      "import { createTheme } from '@gild-ui/core/theme';",
      "createTheme(gild.lightTheme, { blur: '1px' })"
    )
    expect(after(text)).toBe(
      lines(
        "import * as gild from '@gild-ui/core/theme'",
        "import type { Theme } from '@gild-ui/core/theme'",
        "import { createTheme, px } from '@gild-ui/core/theme';",
        'createTheme(gild.lightTheme, { blur: px(1) })'
      )
    )
  })

  it('keeps an em letter spacing, a percentage, a keyword and a step of space in the layout', () => {
    const text = lines(
      "import { createTheme, lightTheme, px } from '@gild-ui/core/theme'",
      "createTheme(lightTheme, { letterSpacings: { wide: '0.1em' }, radii: { round: '50%' }, space: { auto: 'auto', 0: 0, 1: px(8), 2: -0 }, layout: { xs: { bars: { top: 8 }, [k]: 1, 'mode': 'x' }, sm: lightTheme.layout.sm }, layout2: '8px' })",
      'createTheme(lightTheme, { layout: lightTheme.layout })'
    )
    expect(plan(text)).toEqual([])
  })

  it('reports a length it cannot read, a unit a phone lacks and a bare number', () => {
    const text = lines(
      CORE,
      'const own = { md: 1 }',
      'export function f() {}',
      'export class C {}',
      'export default function () {}',
      'export { own as mine }',
      'const { a } = own',
      'createTheme(lightTheme, {',
      '  radii: { ...own, md: own.md, sm: -4 },',
      '  space: own,',
      "  fontSizes: [, 12, '2vw'],",
      '  borderWidths: lightTheme.borderWidths,',
      '  icon: [own],',
      '  layout: { xs: { panels: { start: { width: own } } } },',
      '  [own.md]: 1,',
      '  ...own,',
      '})',
      'createTheme(own, own, f())'
    )
    expect(reports(text)).toEqual([
      `9 ${COMPUTED_CODE}`,
      `9 ${COMPUTED_CODE}`,
      `9 ${NUMBER_CODE}`,
      `10 ${COMPUTED_CODE}`,
      `11 ${NUMBER_CODE}`,
      `11 ${UNIT_CODE}`,
      `13 ${COMPUTED_CODE}`,
      `14 ${COMPUTED_CODE}`,
      `18 ${COMPUTED_CODE}`,
    ])
  })

  it('reports a length whose helper name the file binds to something else', () => {
    const text = lines(
      CORE,
      "import rem from './rem'",
      "createTheme(lightTheme, { icon: { md: '1rem' } })"
    )
    expect(reports(text)).toEqual([`3 ${COMPUTED_CODE}`])
    expect(after(text)).toBeUndefined()
  })

  it('reads no file that names no theme function of Gild UI, and reports one that does not parse', () => {
    expect(plan("createTheme({ radii: { md: '8px' } })")).toEqual([])
    expect(
      plan(
        lines("import { createTheme } from './own'", "createTheme({ blur: '1px' }) // @gild-ui/")
      )
    ).toEqual([])
    expect(
      plan(
        lines(
          "import { configure } from '@other/engine'",
          'configure({ lengthKeys: [] }) // @gild-ui/'
        )
      )
    ).toEqual([])
    expect(reports(lines(CORE, 'createTheme(lightTheme, {'))).toEqual(['1 PARSE'])
  })

  it('reports with codes of their own, which no item of the first step has', () => {
    const ids = (inventory as { id: string }[]).map(({ id }) => id)
    for (const code of [COMPUTED_CODE, UNIT_CODE, NUMBER_CODE]) expect(ids).not.toContain(code)
  })
})

describe('the options of configure', () => {
  const ENGINE = "import { configure } from '@gild-ui/react/engine'"

  it('takes lengthKeys and timeKeys out, on their own lines or with their comma', () => {
    const text = lines(
      ENGINE,
      'configure({',
      '  serverTheme,',
      "  lengthKeys: ['space'],",
      '})',
      "configure({ lengthKeys: ['space'], serverTheme })",
      "configure({ serverTheme, timeKeys: ['motion.duration'] })",
      "configure({ timeKeys: [], 'lengthKeys': [] })",
      'configure({ serverTheme })',
      'configure(options)',
      'configure({ 0: 1, lengthKeys: [] })'
    )
    expect(after(text)).toBe(
      lines(
        ENGINE,
        'configure({',
        '  serverTheme,',
        '})',
        'configure({ serverTheme })',
        'configure({ serverTheme })',
        'configure({})',
        'configure({ serverTheme })',
        'configure(options)',
        'configure({ 0: 1 })'
      )
    )
  })
})
