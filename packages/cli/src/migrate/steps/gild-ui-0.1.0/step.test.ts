// The step on small sources: one behaviour each, written out. The fixtures (fixtures.test.ts) hold
// whole apps; these hold the shapes a whole app has no reason to repeat.
import { describe, expect, it } from 'vitest'
import { planChain } from '#src/migrate/simulate'
import type { Change } from '#src/migrate/step'
import { inventoryMessage, resolveName, ruleOfPath, targetsOfPath } from './data'
import { step } from './index'
import { findReferences } from './names'
import { retypeThemePieces } from './register'
import { applyEdits, isSourceFile, lineAt, parseSource } from './source'

const PM = { name: 'npm', isYarnBerry: false } as const
const PACKAGE = {
  name: 'app',
  dependencies: { '@soroush.tech/design-system': '^2.2.0', react: '^19.2.8' },
}

function run(files: Record<string, string>, packageJson: Record<string, unknown> = PACKAGE) {
  const all: Record<string, string> = {
    'package.json': `${JSON.stringify(packageJson, null, 2)}\n`,
    ...files,
  }
  const changes = step.plan({
    packageJson,
    packageManager: PM,
    readFile: (path) => all[path],
    listFiles: () => Object.keys(all).sort(),
  })
  const after = { ...all }
  for (const change of changes) if (change.kind === 'edit') after[change.path] = change.after
  const reports = changes
    .filter((change): change is Extract<Change, { kind: 'report' }> => change.kind === 'report')
    .filter(({ path }) => path !== 'package.json')
    .map(({ path, line, message }) => ({ path, line, id: /^\[([A-Z0-9-]+)\]/.exec(message)?.[1] }))
  const dependencies = changes.filter((change) => change.kind === 'dependency')
  return { after, reports, dependencies, changes }
}

const migrate = (source: string, path = 'src/a.tsx') => run({ [path]: source }).after[path]
const ids = (source: string, path = 'src/a.tsx') =>
  run({ [path]: source }).reports.map(({ line, id }) => `${line}:${id}`)

const TITLE = "import { Card } from '@soroush.tech/design-system/Card'\n"
const SHEET = "import { StyleSheet } from '@gild-ui/react/StyleSheet'"
/** The registration the step writes after the themes it collects in `defineThemes` (THM-006). */
const CORE_REGISTRATION =
  "\ndeclare module '@gild-ui/core/theme' {\n  interface Register {\n    themes: typeof themes\n  }\n}\n"
/** The opt-out written with it: the style props keep taking raw values. */
const WIDE_VALUES =
  "\n// Style props take raw values (p=\"13px\") as in 2.x; remove this block and they take only your themes' tokens: https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/theming.md#defining-and-registering-your-themes\ndeclare module '@soroush.tech/styled-system' {\n  interface Register {\n    values: 'wide'\n  }\n}\n"
const REGISTRATION = CORE_REGISTRATION + WIDE_VALUES

describe('imports', () => {
  it('moves each name to its entry, keeping aliases and type modifiers, and merges what meets', () => {
    expect(
      migrate(
        [
          "import { styled, type Theme as T, css as c } from '@soroush.tech/design-system'",
          "import { baseTheme, type PaletteEntry } from '@soroush.tech/design-system/theme'",
          "import type { PaletteColor } from '@soroush.tech/design-system'",
          "import { alpha } from '@soroush.tech/design-system/utils'",
          '',
        ].join('\n'),
        'src/a.ts'
      )
    ).toBe(
      [
        "import { styled } from '@gild-ui/react/styled'",
        "import { type Theme as T, baseTheme, type PaletteEntry } from '@gild-ui/core/theme'",
        "import { css as c } from '@gild-ui/react/css'",
        "import type { PaletteColor } from '@gild-ui/core/theme'",
        "import { alpha } from '@gild-ui/core/utils'",
        '',
      ].join('\n')
    )
  })

  it('sends an alpha that style functions call to the styling system, where the theme is variables', () => {
    const out = migrate(
      [
        "import { styled } from '@soroush.tech/design-system'",
        "import { alpha, clamp } from '@soroush.tech/design-system/utils'",
        'export const A = styled.div`',
        '  color: ${({ theme }) => alpha(theme.border.primary, 0.1)};',
        '  border: 1px solid ${(theme) => alpha(theme.text.primary, clamp(1, 0, 1))};',
        '`',
        'export const B = styled.div(({ theme: t = base }) => ({ color: alpha(t.text, 0.2) }))',
        '',
      ].join('\n'),
      'src/a.ts'
    )
    expect(out).toContain("import { alpha } from '@gild-ui/react/css'")
    expect(out).toContain("import { clamp } from '@gild-ui/core/utils'")
    expect(out).not.toContain('styleAlpha')
  })

  it('keeps the hex helper for a colour that is a value, and renames the style calls beside it', () => {
    const out = migrate(
      [
        "import { useTheme } from '@soroush.tech/design-system/theme'",
        "import { styled } from '@soroush.tech/design-system'",
        "import { alpha } from '@soroush.tech/design-system/utils'",
        'const styleAlpha = 1',
        'export function A() {',
        '  const theme = useTheme()',
        '  return `1px solid ${alpha(theme.border.primary, 0.2)}`',
        '}',
        'export const B = styled.div`color: ${({ theme }) => alpha(theme.border.primary, 0.1)};`',
        '',
      ].join('\n'),
      'src/a.ts'
    )
    expect(out).toContain("import { alpha } from '@gild-ui/core/utils'")
    expect(out).toContain("import { alpha as styleAlpha2 } from '@gild-ui/react/css'")
    expect(out).toContain('${alpha(theme.border.primary, 0.2)}')
    expect(out).toContain('${({ theme }) => styleAlpha2(theme.border.primary, 0.1)}')
  })

  it('leaves alpha alone where no style function calls it', () => {
    const out = migrate(
      [
        "import * as utils from '@soroush.tech/design-system/utils'",
        "import { alpha as hex, 'luminance' as lum } from '@soroush.tech/design-system/utils'",
        'class K { m(count) { return hex(count, 1) } }',
        'const o = { hex: 1, n() { return hex() } }',
        'const t = { theme: 1 }',
        'const p = [o[hex], hex.name, { [hex]: 1, k: hex }]',
        'export const f = ({ theme: { x }, ...rest }, [y], { [key]: z }, { other }, { theme: [w] }) => [hex(x, 1), hex(rest.a, 1), o.hex, hex(t.theme, 1), hex(y), hex(z), hex(other), hex(w), hex(1), utils.alpha(1, 1), lum]',
        'export function g(theme, count) { return hex(count, 1) }',
        '',
      ].join('\n'),
      'src/a.ts'
    )
    expect(out).not.toContain('@gild-ui/react/css')
    expect(out).toContain("from '@gild-ui/core/utils'")
  })

  it('writes a long import over lines, as the formatter would', () => {
    const names = [
      'space',
      'layout',
      'color',
      'typography',
      'border',
      'flexbox',
      'grid',
      'position',
    ]
    const out = migrate(
      `import { ${names.join(', ')}, compose } from '@soroush.tech/design-system'\n`
    )
    expect(out).toBe(
      `import {\n${[...names, 'compose'].map((name) => `  ${name},`).join('\n')}\n} from '@soroush.tech/styled-system'\n`
    )
  })

  it('keeps the quotes and semicolons of the file, and its line breaks', () => {
    const source =
      'import { styled, space } from "@soroush.tech/design-system";\r\nimport type { ComponentStyle } from "@soroush.tech/design-system/theme";\r\nexport const x = 1;\r\n'
    expect(migrate(source, 'src/a.ts')).toBe(
      'import { styled } from "@gild-ui/react/styled";\r\nimport { space } from "@soroush.tech/styled-system";\r\nexport const x = 1;\r\n'
    )
  })

  it('removes a statement that is the last line of a file, with no line break after it', () => {
    expect(
      migrate("import type { ComponentStyle } from '@soroush.tech/design-system/theme'", 'src/a.ts')
    ).toBe('')
  })

  it('reports a name Gild UI no longer exports, a name and a path the inventory does not know', () => {
    const source = [
      "import type { TabsVariants, ComponentVariant } from '@soroush.tech/design-system/theme'",
      "import { Unknown } from '@soroush.tech/design-system/theme'",
      "import { Mystery } from '@soroush.tech/design-system/Mystery'",
      "import { 'string-name' as named } from '@soroush.tech/design-system/theme'",
      '',
    ].join('\n')
    const out = run({ 'src/a.ts': source })
    // Lines of the file the step leaves: the first statement goes, and the fourth is merged into the
    // second, so its report stays where the statement was taken out.
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '1:EXP-004',
      '1:EXP-002',
      '1:IMP-UNKNOWN',
      '2:IMP-UNKNOWN',
      '3:IMP-UNKNOWN',
    ])
    expect(out.after['src/a.ts']).toBe(
      "import { Unknown, 'string-name' as named } from '@soroush.tech/design-system/theme'\nimport { Mystery } from '@soroush.tech/design-system/Mystery'\n"
    )
  })

  it('reports a default, a namespace and a star import of a path that is split', () => {
    const out = run({
      'src/a.ts': [
        "import theme from '@soroush.tech/design-system/theme'",
        "import * as engine from '@soroush.tech/design-system/engine'",
        "export * from '@soroush.tech/design-system'",
        "import * as table from '@soroush.tech/design-system/Table'",
        "export * as card from '@soroush.tech/design-system/Card'",
        '',
      ].join('\n'),
    })
    expect(out.reports.map(({ id }) => id)).toEqual(['IMP-SPLIT', 'IMP-SPLIT', 'IMP-SPLIT'])
    expect(out.after['src/a.ts']).toContain("import * as table from '@gild-ui/react/Table'")
    expect(out.after['src/a.ts']).toContain("export * as card from '@gild-ui/react/Card'")
    expect(out.reports[0]).toMatchObject({ line: 1 })
  })

  it('moves export-from statements by name, with their aliases and type modifiers', () => {
    expect(
      migrate(
        [
          "export { baseTheme as base, type Theme } from '@soroush.tech/design-system/theme'",
          "export type { Theme as T } from '@soroush.tech/design-system'",
          "export { type PaletteEntry as C } from '@soroush.tech/design-system/theme'",
          '',
        ].join('\n'),
        'src/a.ts'
      )
    ).toBe(
      [
        "export { baseTheme as base, type Theme, type PaletteEntry as C } from '@gild-ui/core/theme'",
        "export type { Theme as T } from '@gild-ui/core/theme'",
        '',
      ].join('\n')
    )
  })

  it('moves import(), require(), jest and vi calls, and import types, by their string', () => {
    const source = [
      "const a = () => import('@soroush.tech/design-system/Modal')",
      "const b = require('@soroush.tech/markdown/Editor')",
      "jest.mock('@soroush.tech/hooks/useCopyToClipboard', () => ({}))",
      "vi.importActual('@soroush.tech/design-system/utils/test/renderWithTheme')",
      "type T = import('@soroush.tech/design-system/Popover').PopoverProps",
      "const c = import('@soroush.tech/design-system/theme')",
      "const d = require('./local')",
      "other.mock('@soroush.tech/design-system/Modal')",
      "vi[mock]('@soroush.tech/design-system/Modal')",
      'require()',
      'const e = import(name)',
      'const f = import(`./${name}`)',
      'const g = import(`@soroush.tech/design-system/${name}`)',
      "const h = require('@soroush.tech/design-system/' + name)",
      'type U = import("react").Foo',
      '',
    ].join('\n')
    const out = run({ 'src/a.ts': source })
    expect(out.after['src/a.ts']).toBe(
      [
        "const a = () => import('@gild-ui/react/Modal')",
        "const b = require('@gild-ui/react-markdown/Editor')",
        "jest.mock('@gild-ui/hooks/useCopyToClipboard', () => ({}))",
        "vi.importActual('@gild-ui/react/utils/test/renderWithTheme')",
        "type T = import('@gild-ui/react/Popover').PopoverProps",
        "const c = import('@soroush.tech/design-system/theme')",
        "const d = require('./local')",
        "other.mock('@soroush.tech/design-system/Modal')",
        "vi[mock]('@soroush.tech/design-system/Modal')",
        'require()',
        'const e = import(name)',
        'const f = import(`./${name}`)',
        'const g = import(`@soroush.tech/design-system/${name}`)',
        "const h = require('@soroush.tech/design-system/' + name)",
        'type U = import("react").Foo',
        '',
      ].join('\n')
    )
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '6:IMP-SPLIT',
      '13:IMP-DYNAMIC',
      '14:IMP-DYNAMIC',
    ])
  })

  it('moves the old paths named in comments, and only where the path moves whole', () => {
    expect(
      migrate(
        [
          "// import { X } from '@soroush.tech/design-system/Button'",
          "/* declare module '@soroush.tech/design-system/theme' {} and '@soroush.tech/design-system/engine' and '@soroush.tech/design-systemx' */",
          '',
        ].join('\n'),
        'src/a.ts'
      )
    ).toBe(
      [
        "// import { X } from '@gild-ui/react/Button'",
        "/* declare module '@gild-ui/core/theme' {} and '@soroush.tech/design-system/engine' and '@soroush.tech/design-systemx' */",
        '',
      ].join('\n')
    )
  })

  it('knows the imports of Gild UI that are already there', () => {
    const out = run(
      {
        'src/a.ts': [
          "import { Button } from '@soroush.tech/design-system/Button'",
          "import { Card } from '@gild-ui/react/Card'",
          "export { space } from '@soroush.tech/styled-system'",
          "import './styles.css'",
          "export { x } from './x'",
          "const y = require('@soroush.tech/styled-system/should-forward-prop')",
          "declare module '@gild-ui/core/theme' {}",
          '',
        ].join('\n'),
      },
      { name: 'app', dependencies: { '@soroush.tech/design-system': '^2.2.0' } }
    )
    expect(out.dependencies).toEqual(
      expect.arrayContaining([
        {
          kind: 'dependency',
          action: 'add',
          name: '@gild-ui/core',
          range: '^0.1.0',
          section: 'dependencies',
        },
        {
          kind: 'dependency',
          action: 'add',
          name: '@soroush.tech/styled-system',
          range: '6.1.1',
          section: 'dependencies',
        },
      ])
    )
  })
})

describe('css and style', () => {
  it('lifts a static object into one sheet, an entry for each place, named for its component', () => {
    expect(
      migrate(
        `${TITLE}import { View } from '@soroush.tech/design-system/View'\n\nconst styles = 1\n\nexport const A = () => (\n  <Card css={{ padding: 8, margin: -4, zIndex: +1, ok: true, no: null, w: \`1px\`, list: [1, 'a'], deep: { x: 'y' as const } }}>\n    <View\n      style={{\n        color: 'red',\n        '&:hover': { color: 'blue' },\n      }}\n    />\n    <View style={{ color: 'green' }} />\n  </Card>\n)\n`
      )
    ).toBe(
      `import { Card } from '@gild-ui/react/Card'\nimport { View } from '@gild-ui/react/View'\n${SHEET}\n\nconst styles2 = StyleSheet.create({\n  card: { padding: 8, margin: -4, zIndex: +1, ok: true, no: null, w: \`1px\`, list: [1, 'a'], deep: { x: 'y' as const } },\n  view: {\n    color: 'red',\n    '&:hover': { color: 'blue' },\n  },\n  view2: { color: 'green' },\n})\n\nconst styles = 1\n\nexport const A = () => (\n  <Card style={styles2.card}>\n    <View\n      style={styles2.view}\n    />\n    <View style={styles2.view2} />\n  </Card>\n)\n`
    )
  })

  it('does not lift what is not written out in the text', () => {
    const body = [
      "const color = 'red'",
      'export const A = () => (',
      '  <Card>',
      '    <Card style={{ color }} />',
      '    <Card style={{ ...rest }} />',
      '    <Card style={{ [key]: 1 }} />',
      '    <Card style={{ a() {} }} />',
      '    <Card style={{ a: `${color}` }} />',
      '    <Card style={{ a: [1, , 2] }} />',
      '    <Card style={{ a: -color }} />',
      '    <Card style={{ a: color as string }} />',
      '    <Card style={{ a: -1 } as object} />',
      '    <Card style={cond ? { a: 1 } : undefined} />',
      '    <Card style="a" />',
      '    <Card style />',
      '    <Card css="a" />',
      '    <Card css={function (t) { return {} }} />',
      '    <Card css={{ ...rest }} />',
      '  </Card>',
      ')',
    ].join('\n')
    const out = run({ 'src/a.tsx': `${TITLE}${body}\n` })
    expect(out.after['src/a.tsx']).toBe(
      `${TITLE.replace('@soroush.tech/design-system', '@gild-ui/react')}${body}\n`
    )
    expect(out.reports.map(({ id }) => id)).toEqual([
      ...Array(12).fill('STYLE-PROP'),
      'STY-004',
      'STY-004',
      'STY-004',
    ])
  })

  it('reports css on an element that is not a Gild UI component', () => {
    expect(
      ids(
        `${TITLE}export const A = () => (<><div css={{ a: 1 }} /><Other.Part css={{ a: 1 }} /><Other style={{ a: 1 }} /></>)\n`
      )
    ).toEqual(['2:STY-004', '2:STY-004'])
  })

  it('moves a theme function into a sheet and a hook of its own, where the component has lines for it', () => {
    const out = migrate(
      `${TITLE}\nexport function A() {\n  const x = 1\n  return <Card css={(theme) => ({ color: theme.palette.primary.main, w: 'x' as const })} />\n}\n\nexport const B = () => {\n  return <Card css={(t) => ({ gap: t.space[1] })} />\n}\n\nexport default function () {\n  return <Card css={(t) => ({ gap: t.space[1] })} />\n}\n\nfunction lower() {\n  return <Card css={(t) => ({ gap: t.space[1] })} />\n}\n\nexport const C = (items: string[]) => (\n  <>{items.map((item) => <Card key={item} css={(t) => ({ gap: t.space[1] })} />)}</>\n)\n\nexport const D = () => {\n  const list = [1].map(function () {\n    return <Card css={(t) => ({ gap: t.space[1] })} />\n  })\n  return list\n}\n`
    )
    expect(out).toContain("import { StyleSheet } from '@gild-ui/react/StyleSheet'")
    expect(out).toContain("import { useStyle } from '@gild-ui/react/useStyle'")
    expect(out).toContain(
      "const cardSheet = StyleSheet.create((theme) => ({\n  root: { color: theme.palette.primary.main, w: 'x' as const },\n}))"
    )
    expect(out).toContain(
      'export function A() {\n  const cardStyles = useStyle(cardSheet)\n  const x = 1\n  return <Card style={cardStyles.root} />'
    )
    expect(out).toContain(
      'export const B = () => {\n  const cardStyles2 = useStyle(cardSheet2)\n  return <Card style={cardStyles2.root} />'
    )
    expect(out).toContain('export default function () {\n  return <Card css=')
    expect(out).toContain('function lower() {\n  return <Card css=')
    expect(out).toContain('{items.map((item) => <Card key={item} css=')
    expect(out).toContain('const D = () => {\n  const cardStyles')
  })

  it('reports a theme function that reads more than its theme, or has no place for a hook', () => {
    expect(
      ids(
        `${TITLE}\nexport function A({ p }: { p: string }) {\n  const q = 1\n  return (\n    <>\n      <Card css={(theme) => ({ color: p })} />\n      <Card css={(theme) => ({ color: q })} />\n      <Card css={({ palette }) => ({ color: palette.x })} />\n      <Card css={(a, b) => ({ color: a })} />\n      <Card css={(theme) => { return { color: theme.x } }} />\n      <Card css={() => ({ color: 'red' })} />\n    </>\n  )\n}\n\nexport function B() { return <Card css={(t) => ({ gap: t.space[1] })} /> }\n`
      )
    ).toEqual([
      '7:STY-004',
      '8:STY-004',
      '9:STY-004',
      '10:STY-004',
      '11:STY-004',
      '12:STY-004',
      '17:STY-004',
    ])
  })

  it('rewrites useStyle with a factory, and what is made of its result', () => {
    const out = migrate(
      `${TITLE}import { useStyle } from '@soroush.tech/design-system/style'\n\nexport function A() {\n  const card = useStyle({ getStyles: (theme) => ({ padding: theme.space[2] }) })\n  const other = useStyle({ 'getStyles': (t) => ({ margin: t.space[1] }) })\n  useStyle({ getStyles: (t) => ({ margin: t.space[1] }) })\n  return <><Card css={card} /><Card css={other} /></>\n}\n`
    )
    expect(out).toContain(
      'const cardSheet = StyleSheet.create((theme) => ({\n  root: { padding: theme.space[2] },\n}))'
    )
    expect(out).toContain('const otherSheet = StyleSheet.create((t) => ({')
    expect(out).toContain('const componentSheet = StyleSheet.create((t) => ({')
    expect(out).toContain('const card = useStyle(cardSheet).root')
    expect(out).toContain('  useStyle(componentSheet).root\n')
    expect(out).toContain('<Card style={card} /><Card style={other} />')
  })

  it('reports a useStyle call it cannot rewrite', () => {
    expect(
      ids(
        `${TITLE}import { useStyle } from '@soroush.tech/design-system/style'\nexport function A() {\n  useStyle(factory)\n  useStyle({ padding: 1 })\n  useStyle({ getStyles: factory.getStyles })\n  useStyle({ getStyles: (t) => ({ a: 1 }), more: 1 })\n  useStyle({ [key]: 1 })\n  useStyle({ ...factory })\n  useStyle()\n  useStyle({ getStyles: (t) => ({ a: other }) })\n  useStyle({ getStyles: ({ x }) => ({ a: 1 }) })\n  notUseStyle({})\n  return null\n}\n`
      )
    ).toEqual([
      '4:USE-STYLE',
      '5:USE-STYLE',
      '6:USE-STYLE',
      '7:USE-STYLE',
      '8:USE-STYLE',
      '9:USE-STYLE',
      '10:USE-STYLE',
      '11:USE-STYLE',
      '12:USE-STYLE',
    ])
  })

  it('finds the components made with styled, and no other', () => {
    const out = migrate(
      "import { styled } from '@soroush.tech/design-system'\nimport { View } from '@soroush.tech/design-system/View'\n\nconst A = styled(View)({})\nconst B = styled.div`color: red;`\nconst C = styled('p', { name: 'C' })({})\nconst plain = 1\nexport const X = () => (\n  <>\n    <A style={{ a: 1 }} />\n    <B style={{ a: 1 }} />\n    <C style={{ a: 1 }} />\n    <plain style={{ a: 1 }} />\n  </>\n)\n"
    )
    expect(out).toContain('<A style={styles.a2} />')
    expect(out).toContain('<B style={styles.b} />')
    expect(out).toContain('<C style={styles.c} />')
    expect(out).toContain('<plain style={{ a: 1 }} />')
  })

  it('does not look for components in a file that has no styled', () => {
    expect(
      migrate(
        "import { View } from '@soroush.tech/design-system/View'\nconst A = other(View)\nexport const X = () => <A style={{ a: 1 }} />\n"
      )
    ).toContain('<A style={{ a: 1 }} />')
  })
})

describe('the theme', () => {
  const HEAD = "import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'\n"

  it('moves a shared components object into defineThemes, in a themes object', () => {
    expect(
      migrate(
        `${HEAD}\nconst components = { Button: {} }\n\nconst themes = {\n  light: createTheme(baseTheme, { name: 'light', components }),\n  'dark': createTheme(baseTheme, {\n    components: components,\n    name: 'dark',\n  }),\n}\n\nexport default themes\n`,
        'src/a.ts'
      )
    ).toBe(
      `import { darkTheme, createTheme, defineThemes } from '@gild-ui/core/theme'\n\nconst components = { Button: {} }\n\nexport const themes = defineThemes({\n  light: createTheme(darkTheme, { name: 'light' }),\n  'dark': createTheme(darkTheme, {\n    name: 'dark',\n  }),\n}, components)\n\nexport default themes\n${REGISTRATION}`
    )
  })

  it('gives themes with no components an empty one, and exports them for the setup module', () => {
    const out = migrate(
      `${HEAD}
const themes = { 'dark-mode': createTheme(baseTheme, { name: 'dark' }), light: createTheme(baseTheme, {}) }
`,
      'src/a.ts'
    )
    expect(out).toContain("export const themes = defineThemes({ 'dark-mode'")
    expect(out).toContain('}, {})')
    expect(out).not.toContain('configure')
  })

  it('does not wrap themes of which only some have components', () => {
    const out = migrate(
      `${HEAD}const components = {}
const themes = { a: createTheme(baseTheme, { components }), b: createTheme(baseTheme, {}) }
`,
      'src/a.ts'
    )
    expect(out).not.toContain('configure')
  })

  it('takes the annotation off a themes object it hands to defineThemes', () => {
    const out = migrate(
      `${HEAD}import type { Theme } from '@soroush.tech/design-system'
const components = {}

export const themes: Record<string, Theme> = {
  light: createTheme(baseTheme, { components }),
}
`,
      'src/a.ts'
    )
    expect(out).toContain('export const themes = defineThemes({')
    expect(out).not.toContain('Record<string, Theme>')
    expect(out).not.toContain('import type { Theme }')
  })

  it('moves it into defineThemes when the themes are consts a collection gathers, keeping the names', () => {
    expect(
      migrate(
        `${HEAD}import type { Theme } from '@soroush.tech/design-system'\nimport { components } from './components'\n\nexport const light: Theme = createTheme(baseTheme, { components, name: 'light' })\nconst dark = createTheme(baseTheme, {\n  name: 'dark',\n  components,\n})\n\nexport const themes = { light, main: dark }\nexport const used = [light, dark]\n`,
        'src/a.ts'
      )
    ).toBe(
      `import { darkTheme as darkBaseTheme, createTheme, defineThemes } from '@gild-ui/core/theme'\nimport { components } from './components'\n\nconst lightTheme = createTheme(darkBaseTheme, { name: 'light' })\nconst darkTheme = createTheme(darkBaseTheme, {\n  name: 'dark',\n})\n\nexport const themes = defineThemes({ light: lightTheme, main: darkTheme }, components)\n\nexport const { light } = themes\n\nconst { main: dark } = themes\nexport const used = [light, dark]\n${REGISTRATION}`
    )
  })

  it('registers the themes it collects, in the quotes and line breaks of their file, once', () => {
    const source = `${HEAD}const themes = { light: createTheme(baseTheme, {}) }\n`
    const out = run({ 'src/a.ts': source })
    expect(out.after['src/a.ts']).toMatch(
      /\}, \{\}\)\n\ndeclare module '@gild-ui\/core\/theme' \{\n/
    )
    expect(out.reports.map(({ id }) => id)).not.toContain('THM-006')
    const crlf = run({ 'src/a.ts': source.replaceAll("'", '"').replaceAll('\n', '\r\n') })
    expect(crlf.after['src/a.ts']).toContain(
      '}, {})\r\n\r\ndeclare module "@gild-ui/core/theme" {\r\n  interface Register {\r\n    themes: typeof themes\r\n  }\r\n}\r\n'
    )
    // A second run finds the registration and adds none.
    expect(run({ 'src/a.ts': out.after['src/a.ts'] }).changes).not.toContainEqual(
      expect.objectContaining({ kind: 'edit', path: 'src/a.ts' })
    )
  })

  it('registers the defineThemes result a file exports, even one it does not edit', () => {
    const source = [
      '// Was @soroush.tech/design-system/theme.',
      "import { createTheme, defineThemes } from '@gild-ui/core/theme'",
      'export const themes = defineThemes({ light: createTheme({}) }, {})',
      'export const others = defineThemes({}, {})',
      '',
    ].join('\n')
    expect(run({ 'src/a.ts': source }).after['src/a.ts']).toBe(`${source}${REGISTRATION}`)
  })

  it('writes no registration in JavaScript, nor where the app has one, and drops the item then', () => {
    const source = `${HEAD}const themes = { light: createTheme(baseTheme, {}) }\n`
    const js = run({ 'src/a.js': source })
    expect(js.after['src/a.js']).not.toContain('Register')
    expect(js.reports.map(({ id }) => id)).not.toContain('THM-006')
    const declared = run({
      'src/a.ts': source,
      'src/types.d.ts':
        "import type { themes } from './a'\ndeclare module '@gild-ui/core/theme' {\n  interface ThemePalette { brand: string }\n  interface Register { themes: typeof themes }\n}\n",
    })
    expect(declared.after['src/a.ts']).not.toContain('Register')
    // Themes it cannot collect, in an app that registers its own: nothing to ask.
    const loose = `${HEAD}export const light = createTheme(baseTheme, {})\nexport const dark = createTheme(baseTheme, {})\n`
    expect(run({ 'src/a.ts': loose }).reports.map(({ id }) => id)).toContain('THM-006')
    expect(
      run({ 'src/a.ts': loose, 'src/types.d.ts': declared.after['src/types.d.ts'] }).reports
    ).toEqual([])
  })

  it('writes the call over lines when it is long', () => {
    const out = migrate(
      `${HEAD}const components = {}\nconst aVeryLongNameForALightTheme = createTheme(baseTheme, { components })\nconst aVeryLongNameForADarkTheme = createTheme(baseTheme, { components })\nconst themes = { aVeryLongNameForALightTheme, aVeryLongNameForADarkTheme }\n`,
      'src/a.ts'
    )
    expect(out).toContain(
      'export const themes = defineThemes(\n  { aVeryLongNameForALightTheme: aVeryLongNameForALightThemeTheme, aVeryLongNameForADarkTheme: aVeryLongNameForADarkThemeTheme },\n  components\n)'
    )
  })

  it('drops the Theme import only when nothing else uses it', () => {
    const out = migrate(
      `${HEAD}import type { Theme } from '@soroush.tech/design-system'\nconst components = {}\nexport const light: Theme = createTheme(baseTheme, { components })\nexport const themes = { light }\nexport const f = (theme: Theme) => theme\n`,
      'src/a.ts'
    )
    expect(out).toContain("import type { Theme } from '@gild-ui/core/theme'")
    expect(out).toContain('const lightTheme = createTheme(darkTheme, {})')
  })

  it('reports each components of a file it cannot move, and a non-string element', () => {
    const out = run({
      'src/a.ts': `${HEAD}import type { Theme } from '@soroush.tech/design-system'\nconst components = {}\nconst other = {}\nexport const a: Theme = createTheme(baseTheme, { components })\nexport const b = createTheme(baseTheme, { components: other, typography: { h1: { element: Tag, other: 1 } } })\nexport const c = createTheme(baseTheme, { 'components': { X: 1 } })\nexport const d = createTheme(baseTheme)\n`,
    })
    // The annotation goes, and the import of `Theme` with it: a line less.
    expect(out.after['src/a.ts']).toContain(
      'export const a = createTheme(darkTheme, { components })'
    )
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '4:THM-006',
      '4:THM-001',
      '5:THM-001',
      '5:CMP-003',
      '6:THM-001',
    ])
  })

  it('moves nothing when the components are not shared by every theme, or the shape is not known', () => {
    const base = `${HEAD}const components = {}\n`
    const cases = [
      `${base}export const a = createTheme(baseTheme, { components })\nexport const b = createTheme(baseTheme, {})\nexport const themes = { a, b }\n`,
      `${base}export const a = createTheme(baseTheme, { components: {} })\nexport const b = createTheme(baseTheme, { components })\nexport const themes = { a, b }\n`,
      `${base}export const a = createTheme(baseTheme, { components })\nexport const b = createTheme(baseTheme, { components })\nexport const themes = { a }\n`,
      `${base}export const a = createTheme(baseTheme, { components })\nexport const b = createTheme(baseTheme, { components })\nexport const themes = { a, b, c: 1 }\n`,
      `${base}export const a = createTheme(baseTheme, { components })\nexport const b = createTheme(baseTheme, { components })\nexport const themes = { a, b: a, [c]: b }\n`,
      `${base}export const a = createTheme(baseTheme, { components })\nexport const b = createTheme(baseTheme, { components })\nexport const themes = { a, 1: b }\n`,
      `${base}export const a = createTheme(baseTheme, { components })\nexport const b = createTheme(baseTheme, { components })\n`,
      `${base}export const a = createTheme(baseTheme, { components }), b = createTheme(baseTheme, { components })\nexport const themes = { a, b }\n`,
      `${HEAD}const components = {}\nexport const a = createTheme(baseTheme, { components })\nconst use = a\nexport const b = createTheme(a, { components })\nexport const themes = { a, b }\n`,
      `${HEAD}const f = (components) => createTheme(baseTheme, { components })\n`,
      `${HEAD}const f = (components) => ({ light: createTheme(baseTheme, { components }) })\n`,
      `${HEAD}const components = {}\nexport default { light: createTheme(baseTheme, { components }) }\n`,
      `${HEAD}const components = {}\nexport const themes = { light: createTheme(baseTheme, { components }), x: 1 }\n`,
      `${HEAD}const components = {}\nexport const themes = { light: createTheme(baseTheme, { components }), dark: other }\n`,
    ]
    cases.forEach((source, index) => {
      const out = run({ 'src/a.ts': source })
      expect([index, out.after['src/a.ts'].includes('defineThemes(')]).toEqual([index, false])
      expect([index, out.reports.some(({ id }) => id === 'THM-001')]).toEqual([index, true])
    })
  })

  it('writes Theme["components"] as ThemeComponents, and leaves the other keys', () => {
    expect(
      migrate(
        "import type { Theme } from '@soroush.tech/design-system'\nexport type A = Theme['components']\nexport type B = Theme['name']\nexport type C = Other['components']\nexport type D = Theme[K]\n",
        'src/a.ts'
      )
    ).toBe(
      "import type { Theme } from '@gild-ui/core/theme'\nimport type { ThemeComponents } from '@gild-ui/react'\nexport type A = ThemeComponents\nexport type B = Theme['name']\nexport type C = Other['components']\nexport type D = Theme[K]\n"
    )
    expect(
      migrate(
        "import type { Theme } from '@soroush.tech/design-system'\nexport type A = Theme['components']\n",
        'src/a.ts'
      )
    ).toBe(
      "import type { ThemeComponents } from '@gild-ui/react'\nexport type A = ThemeComponents\n"
    )
  })

  it('reports what an augmentation of the old theme module no longer has', () => {
    const out = run({
      'src/a.d.ts':
        "declare module '@soroush.tech/design-system/theme' {\n  interface Theme { name: string }\n  interface Theme { components?: {} }\n  interface Other { components: 1 }\n  interface ThemeComponents {}\n  interface TabsVariants {}\n  type X = 1\n}\ndeclare module 'other' { interface TabsVariants {} }\ndeclare namespace Foo {}\n",
    })
    // The block is split where `Theme` ends, so the reports below it move down by the new lines.
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '3:THM-005',
      '8:THM-005',
      '9:EXP-004',
    ])
    // `Theme` is a type now: what added to it adds to `ThemeShape`, in the core's entry of it.
    expect(out.after['src/a.d.ts']).toBe(
      "declare module '@gild-ui/core/internal' {\n  interface ThemeShape { name: string }\n  interface ThemeShape { components?: {} }\n}\n\ndeclare module '@gild-ui/core/theme' {\n  interface Other { components: 1 }\n  interface ThemeComponents {}\n  interface TabsVariants {}\n  type X = 1\n}\ndeclare module 'other' { interface TabsVariants {} }\ndeclare namespace Foo {}\n"
    )
  })

  it('moves an augmentation of `Theme` to the core entry of `ThemeShape`, wherever it is in its block', () => {
    const out = run({
      'src/a.d.ts':
        "declare module '@soroush.tech/design-system/theme' {\n  interface ThemePalette { brand: PaletteEntry }\n  /** A whole new scale. */\n  export interface Theme { elevations: string }\n}\ndeclare module \"@soroush.tech/design-system/theme\" {\n  interface ThemeSizes { xl: SizeEntry }\n  interface Theme { blur: string }\n  interface ThemeSpace { huge: number }\n}\ndeclare module '*.svg'\n",
    })
    expect(out.after['src/a.d.ts']).toBe(
      'declare module \'@gild-ui/core/theme\' {\n  interface ThemePalette { brand: PaletteEntry }\n}\n\ndeclare module \'@gild-ui/core/internal\' {\n  /** A whole new scale. */\n  export interface ThemeShape { elevations: string }\n}\ndeclare module "@gild-ui/core/theme" {\n  interface ThemeSizes { xl: SizeEntry }\n}\n\ndeclare module "@gild-ui/core/internal" {\n  interface ThemeShape { blur: string }\n}\n\ndeclare module "@gild-ui/core/theme" {\n  interface ThemeSpace { huge: number }\n}\ndeclare module \'*.svg\'\n'
    )
  })
})

describe('`Theme` on a theme', () => {
  const HEAD = "import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'"
  const lines = (...items: string[]) => `${items.join('\n')}\n`

  it('takes `: Theme` off a theme it builds, and the import of `Theme` nothing uses then', () => {
    const out = run({
      'src/a.ts': lines(
        HEAD,
        "import type { Theme } from '@soroush.tech/design-system'",
        'export const light: Theme = createTheme(baseTheme, {})',
        'export const extra: Theme = createTheme(baseTheme, {})',
        "export const dark: Theme = { ...baseTheme, name: 'dark' }",
        'export const all: Record<string, Theme> = { light, dark }'
      ),
    })
    expect(out.after['src/a.ts']).toBe(
      lines(
        "import { darkTheme, createTheme } from '@gild-ui/core/theme'",
        'export const light = createTheme(darkTheme, {})',
        'export const extra = createTheme(darkTheme, {})',
        "export const dark = { ...darkTheme, name: 'dark' }",
        'export const all = { light, dark }'
      )
    )
    expect(out.reports.map(({ id }) => id)).toEqual(['THM-006'])
  })

  it('takes `satisfies Theme` off, under an alias, and keeps what closes the value', () => {
    expect(
      migrate(
        lines(
          HEAD,
          "import type { Theme as T } from '@soroush.tech/design-system'",
          'export const a = createTheme(baseTheme, {}) satisfies T',
          'export const b = (createTheme(baseTheme, {})) satisfies T',
          'export const c = {',
          '  ...baseTheme,',
          '}  satisfies T',
          'export const all = { a, b, c } satisfies Record<string, T>'
        ),
        'src/a.ts'
      )
    ).toBe(
      lines(
        "import { darkTheme, createTheme } from '@gild-ui/core/theme'",
        'export const a = createTheme(darkTheme, {})',
        'export const b = (createTheme(darkTheme, {}))',
        'export const c = {',
        '  ...darkTheme,',
        '}',
        'export const all = { a, b, c }'
      )
    )
  })

  it('reads `Theme` and `defineThemes` of the core theme too, and takes `Theme` out of that import', () => {
    const cases = [
      [
        "import { defineThemes, type Theme } from '@gild-ui/core/theme'",
        "import { defineThemes } from '@gild-ui/core/theme'",
      ],
      [
        "import { type Theme, defineThemes } from '@gild-ui/core/theme'",
        "import { defineThemes } from '@gild-ui/core/theme'",
      ],
    ]
    for (const [before, after] of cases) {
      expect(
        migrate(
          lines(
            HEAD,
            before,
            'export const themes: Record<string, Theme> = defineThemes({ light: createTheme(baseTheme, {}) })'
          ),
          'src/a.ts'
        )
      ).toBe(
        lines(
          "import { darkTheme, createTheme } from '@gild-ui/core/theme'",
          after,
          'export const themes = defineThemes({ light: createTheme(darkTheme, {}) })',
          REGISTRATION
        ).slice(0, -1)
      )
    }
    expect(
      migrate(
        lines(
          HEAD,
          "import type { Theme as AppTheme } from '@gild-ui/core/theme'",
          'export const light: AppTheme = createTheme(baseTheme, {})',
          'export const dark: AppTheme = createTheme(baseTheme, {})'
        ),
        'src/a.ts'
      )
    ).toBe(
      lines(
        "import { darkTheme, createTheme } from '@gild-ui/core/theme'",
        'export const light = createTheme(darkTheme, {})',
        'export const dark = createTheme(darkTheme, {})'
      )
    )
  })

  it('leaves `Theme` where it types no theme the file builds, and a `Theme` of another module', () => {
    const body = [
      "import type { Theme as Own } from './own'",
      'export const f = (theme: Theme) => theme',
      'export const g = (theme: Theme = createTheme(baseTheme, {})) => theme',
      'export const base: Theme = baseTheme',
      'export const made: Theme = make() satisfies Theme',
      'export const tagged: Theme = themes.createTheme()',
      'export const partial: Partial<Theme> = createTheme(baseTheme, {}) satisfies Partial<Theme>',
      'export const one: Record<Theme> = {}',
      'export const nested: Record<string, Record<string, Theme>> = {}',
      'export const scoped: ns.Theme = {}',
      'export const text: string = {}',
      'export const cast = {} as Theme',
      'export let later: Theme',
      'export const own: Own = createTheme(baseTheme, {})',
      'export const [first]: Theme[] = [createTheme(baseTheme, {})]',
    ]
    expect(
      migrate(
        lines(HEAD, "import type { Theme } from '@soroush.tech/design-system'", ...body),
        'src/a.ts'
      )
    ).toBe(
      lines(
        "import { darkTheme, createTheme } from '@gild-ui/core/theme'",
        "import type { Theme } from '@gild-ui/core/theme'",
        ...body.map((line) => line.replaceAll('baseTheme', 'darkTheme'))
      )
    )
  })
})

describe('baseTheme, the dark theme of 2.x (THM-013)', () => {
  const HEAD = "import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'"
  const CORE = "import { darkTheme, createTheme } from '@gild-ui/core/theme'"
  const PALETTE = ['default', 'primary', 'secondary', 'success', 'error', 'info', 'warning']
    .map((name) => `${name}: { main: a, light: a, dark: a, contrastText: a }`)
    .join(', ')
  const lines = (...items: string[]) => `${items.join('\n')}\n`
  const GROUPS: Record<string, string> = {
    colorScheme: "colorScheme: 'light'",
    palette: `palette: { ${PALETTE} }`,
    background:
      'background: { backdrop: a, appBar: a, glass: a, modal: a, default: a, primary: a, paper: a, terminal: a, grid: a, transparent: a, scrollbar: a, scrollbarTrack: a }',
    text: 'text: { inherit: a, initial: a, primary: a, secondary: a, disabled: a, error: a, success: a, info: a, warning: a }',
    border: 'border: { primary: a }',
    skeleton: 'skeleton: { highlight: a }',
    switch: 'switch: { thumb: a }',
    shadow: 'shadow: { color: a, opacity: 1 }',
    shadows: 'shadows',
    logoFilter: 'logoFilter: a',
    portraitBlend: "portraitBlend: 'multiply'",
  }
  /** Overrides that set every color group in full, each of `changes` written as given (`''` leaves it out). */
  const colors = (changes: Record<string, string> = {}) =>
    Object.entries({ ...GROUPS, ...changes })
      .map(([, text]) => text)
      .filter(Boolean)
      .join(', ')

  it('reads darkTheme where the app uses the theme as a theme, and in its import', () => {
    const body = [
      'export const a = createTheme(baseTheme, { name: "a" })',
      'export const b = createTheme(baseTheme)',
      'export const c = { ...baseTheme, name: "c" }',
      'export const d = baseTheme.palette.primary.main',
      'export const e = { baseTheme }',
      'export type T = typeof baseTheme',
      'export { baseTheme }',
    ]
    // A second file of themes, so this one is not collected as the app's one theme.
    const other = { 'src/b.ts': lines(HEAD, 'export const b = createTheme(baseTheme, {})') }
    const two = (source: string) => run({ 'src/a.ts': source, ...other }).after['src/a.ts']
    expect(two(lines(HEAD, ...body))).toBe(
      lines(
        CORE,
        ...body.slice(0, 4).map((line) => line.replaceAll('baseTheme', 'darkTheme')),
        'export const e = { baseTheme: darkTheme }',
        'export type T = typeof darkTheme',
        'export { darkTheme as baseTheme }'
      )
    )
  })

  it('keeps baseTheme for a theme that sets every color group, and imports darkTheme beside it', () => {
    const full = `export const light = createTheme(baseTheme, { ${colors()} })`
    const other = { 'src/b.ts': lines(HEAD, 'export const b = createTheme(baseTheme, {})') }
    const two = (source: string) => run({ 'src/a.ts': source, ...other }).after['src/a.ts']
    expect(two(lines(HEAD, full))).toBe(
      lines("import { baseTheme, createTheme } from '@gild-ui/core/theme'", full)
    )
    expect(two(lines(HEAD, full, 'export const dark = createTheme(baseTheme, {})'))).toBe(
      lines(
        "import { baseTheme, createTheme, darkTheme } from '@gild-ui/core/theme'",
        full,
        'export const dark = createTheme(darkTheme, {})'
      )
    )
  })

  it.each([
    ['a color group left out', colors({ switch: '' })],
    ['a key of a group left out', colors({ switch: 'switch: { other: a }' })],
    ['a palette color left out', colors({ palette: 'palette: { default: a }' })],
    [
      'a key of a palette color left out',
      colors({ palette: `palette: { ${PALETTE.replace('warning: { main', 'warning: { main2')} }` }),
    ],
    ['a group that is spread', colors({ border: 'border: { ...b }' })],
    ['a spread of overrides', `...rest, ${colors()}`],
    ['a computed key', `[key]: 1, ${colors()}`],
    ['a numeric key', `1: 1, ${colors()}`],
  ])('reads darkTheme for a theme with %s', (_, overrides) => {
    const out = migrate(lines(HEAD, `export const t = createTheme(baseTheme, { ${overrides} })`))
    expect(out).toContain('createTheme(darkTheme, {')
  })

  it('reads overrides that are no object, and a palette color that is a name, as they are', () => {
    const named = colors({
      palette: 'palette',
      text: `text: { ${GROUPS.text.slice(8, -2)}, extra }`,
    })
    expect(migrate(lines(HEAD, `export const t = createTheme(baseTheme, { ${named} })`))).toContain(
      'createTheme(baseTheme, {'
    )
    expect(migrate(lines(HEAD, 'export const t = createTheme(baseTheme, overrides)'))).toContain(
      'createTheme(darkTheme, overrides)'
    )
  })

  it('names it darkBaseTheme where the file has a darkTheme, and keeps an alias of the import', () => {
    expect(
      migrate(lines(HEAD, 'const darkTheme = 1', 'export const t = { ...baseTheme }'), 'src/a.ts')
    ).toBe(
      lines(
        "import { darkTheme as darkBaseTheme, createTheme } from '@gild-ui/core/theme'",
        'const darkTheme = 1',
        'export const t = { ...darkBaseTheme }'
      )
    )
    expect(
      migrate(
        lines(
          "import { baseTheme as base, createTheme } from '@soroush.tech/design-system/theme'",
          'export const t = { ...base }'
        ),
        'src/a.ts'
      )
    ).toBe(lines(CORE, 'export const t = { ...darkTheme }'))
  })

  it('leaves an import nothing reads, a re-export, and a file with no baseTheme', () => {
    const unused = lines(HEAD, 'export const t = 1')
    expect(migrate(unused, 'src/a.ts')).toBe(
      lines("import { baseTheme, createTheme } from '@gild-ui/core/theme'", 'export const t = 1')
    )
    expect(
      migrate("export { baseTheme } from '@soroush.tech/design-system/theme'\n", 'src/a.ts')
    ).toBe("export { baseTheme } from '@gild-ui/core/theme'\n")
    const reexport = "export { baseTheme } from '@soroush.tech/design-system/theme'"
    expect(migrate(lines(HEAD, reexport, 'export const t = { ...baseTheme }'), 'src/a.ts')).toBe(
      lines(
        CORE,
        "export { baseTheme } from '@gild-ui/core/theme'",
        'export const t = { ...darkTheme }'
      )
    )
  })

  it('brings darkTheme in under the old name where a reference is in a range the step moves', () => {
    const source = `import { Menu } from '@soroush.tech/design-system/Menu'\n${HEAD}\nexport const A = () => <Menu slotProps={{ list: { onKeyDown: baseTheme } }} />\nexport const t = { ...baseTheme }\n`
    const out = migrate(source)
    expect(out).toContain(
      "import { darkTheme as baseTheme, createTheme } from '@gild-ui/core/theme'"
    )
    expect(out).toContain('onKeyDown={baseTheme}')
    expect(out).toContain('export const t = { ...baseTheme }')
  })
})

describe('what is found in the text', () => {
  it('reports the imports of the previous engine, with what takes their place', () => {
    const out = run({
      'src/a.ts': [
        "import styled from '@emotion/styled'",
        "import { css, keyframes, Other } from '@emotion/react'",
        "import '@emotion/react'",
        "import createEmotionServer from '@emotion/server/create-instance'",
        "const x = require('@emotion/cache')",
        "const y = require('react')",
        'const z = require(name)',
        '',
      ].join('\n'),
    })
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '1:IMP-OLD-ENGINE',
      '2:IMP-OLD-ENGINE',
      '3:IMP-OLD-ENGINE',
      '4:STY-008',
      '5:IMP-OLD-ENGINE',
    ])
    expect(
      run({
        'src/a.ts': "import styled from '@emotion/styled'\nimport { css } from '@emotion/react'\n",
      })
        .changes.filter((c) => c.kind === 'report')
        .map((c) => (c as { message: string }).message)
        .join('\n')
    ).toContain(
      'For this import: the default import is styled from @gild-ui/react/styled.\n[IMP-OLD-ENGINE]'
    )
    expect(
      run({ 'src/a.ts': "import { css, jsx } from '@emotion/react'\n" }).changes.find(
        (c) => c.kind === 'report'
      )
    ).toMatchObject({
      message: expect.stringMatching(
        /For this import: css is css from @gild-ui\/react\/css; jsx has none\.$/
      ),
    })
  })

  it('reports the calls whose meaning changed', () => {
    const out = run({
      'src/a.tsx': `import { css, keyframes, styled } from '@soroush.tech/design-system'\nimport { withTheme } from '@soroush.tech/design-system/theme'\nimport { createCache } from '@soroush.tech/design-system/engine'\n\nconst a = css\`color: red;\`\nconst b = css({ color: 'red' })\nconst c = keyframes\`from {}\`\nconst d = keyframes({})\nwithTheme(Foo)\nuseServerInsertedHTML(() => null)\ncreateCache({ key: 'a', nonce: 'x', speedy: true, 'prepend': true })\ncreateCache(options)\ncreateCache()\nconst e = renderStylesToString(html)\nconst f = server.extractCritical(html)\nconst g = server.other(html)\nconst h = styled('div')<{ a: 1 }>({})\nconst i = styled('div', { shouldForwardProp })<{ a: 1 }>({})\nconst j = styled('div', {})<{ a: 1 }>({})\nconst k = styled(Foo)<{ a: 1 }>({})\nconst l = styled('div')({})\nconst m = styled('div')<{ a: 1 }>\`\`\nconst n = styled.div.withComponent('a')({})\nconst o = other()()\nconst p = other()<{ a: 1 }>()\nexport const q = () => foo[bar]()\n`,
    })
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual(
      [
        // The first import is three after the step: every line below it is two further down.
        '7:STY-002',
        '8:STY-002',
        '11:CMP-001',
        '12:STY-007',
        '13:STY-009',
        '13:STY-010',
        '14:STY-009',
        '15:STY-009',
        '16:STY-008',
        '17:STY-008',
        '19:STY-005',
        '21:STY-005',
        '25:STY-001',
      ].filter((entry) => !entry.endsWith('STY-005') || true)
    )
  })

  it('reports a member read of what keyframes made, and not the value used in a style', () => {
    const source = [
      "import { keyframes, styled } from '@soroush.tech/design-system'",
      'const spin = keyframes`to { opacity: 1; }`',
      'const fade = keyframes({ to: { opacity: 1 } })',
      'const other = make()',
      'let later',
      'export const A = styled.div`animation: ${spin} 1s;`',
      'export const B = styled.div({ animation: `${fade} 1s` })',
      'export const names = [spin.name, fade.styles, spin.anim, spin["name"], other.name]',
      'export const label = spin.length + later',
      '',
    ].join('\n')
    const { reports, changes } = run({ 'src/a.ts': source })
    expect(reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '9:STY-003',
      '9:STY-003',
      '9:STY-003',
    ])
    expect(changes.find((c) => c.kind === 'report')).toMatchObject({
      message: expect.stringMatching(/^\[STY-003\] `spin\.name` is undefined now\. `keyframes`/),
    })
    expect(
      ids("import { css } from '@soroush.tech/design-system'\nexport const n = spin.name\n")
    ).toEqual([])
  })

  it('reports a slot style on the arrow, a provider, and a portal', () => {
    const out = run({
      'src/a.tsx': `import { Tooltip } from '@soroush.tech/design-system/Tooltip'\nimport { Portal } from '@soroush.tech/design-system/Portal'\nimport { LayoutProvider, ThemeProvider } from '@soroush.tech/design-system/theme'\n\nexport const A = () => (\n  <>\n    <Tooltip slotProps={{ arrow: { style: { top: 1 } } }} />\n    <Tooltip slotProps={{ arrow: { className: 'x' } }} />\n    <Tooltip slotProps={{ arrow: other }} />\n    <Tooltip slotProps={{ root: {} }} />\n    <Tooltip slotProps={props} />\n    <Tooltip slotProps="x" />\n    <Tooltip slotProps />\n    <Tooltip {...props} other={1} />\n    <Portal />\n    <LayoutProvider />\n    <ThemeProvider />\n    <this.Foo />\n  </>\n)\n`,
    })
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '8:CMP-005',
      '16:OUT-005',
      '17:OUT-004',
    ])
  })

  it('leaves slotProps.list of a Menu and a ContextMenu as it is, and reports a key a slot does not take', () => {
    const source = [
      "import { ContextMenu, Menu } from '@soroush.tech/design-system/Menu'",
      "import { Other } from 'other-package'",
      '',
      'export const A = () => (',
      '  <>',
      "    <Menu slotProps={{ list: { 'data-id': 'a', 'aria-label': 'b', className: 'c', style: d } }} />",
      `    <ContextMenu slotProps={{ list: { onKeyDown: keys, id: 'x' } }} />`,
      "    <ContextMenu slotProps={{ list: { [key]: 1, ...rest, 'role': 'none' } }} />",
      '    <Menu slotProps={{ ...slots, list, root: { onClick() {} } }} />',
      '    <Menu {...props} slotProps />',
      '    <Menu slotProps={slots} />',
      '    <Other slotProps={{ list: { onKeyDown: keys } }} />',
      '    <this.Menu slotProps={{ list: { onKeyDown: keys } }} />',
      '  </>',
      ')',
      '',
    ].join('\n')
    const out = run({ 'src/a.tsx': source })
    expect(out.after['src/a.tsx']).toContain("slotProps={{ list: { 'data-id'")
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '7:CMP-008',
      '8:CMP-008',
      '9:CMP-008',
    ])
    expect(
      out.changes.filter((change) => change.kind === 'report').map((change) => change.message)[0]
    ).toContain('`slotProps.list.id` is not a slot prop.')
  })

  it('moves the onKeyDown of slotProps.list of a Menu to its own prop, and reports it when it cannot', () => {
    const menu = (slotProps: string, props = '') =>
      `import { Menu } from '@soroush.tech/design-system/Menu'
export const A = () => <Menu${props} slotProps={{ list: { ${slotProps} } }} />
`
    const moved = (text: string) =>
      text.replace('@soroush.tech/design-system/Menu', '@gild-ui/react/Menu')
    expect(migrate(menu('onKeyDown: keys'))).toBe(
      moved(menu('')).replace(
        '<Menu slotProps={{ list: {  } }} />',
        '<Menu slotProps={{ list: {  } }} onKeyDown={keys} />'
      )
    )
    expect(migrate(menu("onKeyDown: ui.keys, 'data-a': 1"))).toContain(
      "{ list: { 'data-a': 1 } }} onKeyDown={ui.keys}"
    )
    expect(migrate(menu("'data-a': 1, onKeyDown: keys"))).toContain(
      "{ list: { 'data-a': 1 } }} onKeyDown={keys}"
    )
    expect(ids(menu('onKeyDown: keys', ' onKeyDown={own}'))).toEqual(['2:CMP-010'])
    expect(ids(menu('onKeyDown: (event) => keys(event)'))).toEqual(['2:CMP-010'])
    expect(ids(menu('onKeyDown(event) {}'))).toEqual(['2:CMP-010'])
    expect(ids(menu('onKeyDown: obj[key]'))).toEqual(['2:CMP-010'])
  })

  it('renames the paper slot of a Popover to root, and reports it when it cannot', () => {
    const popover = (slotProps: string) =>
      `import { Popover } from '@soroush.tech/design-system/Popover'\nexport const A = () => <Popover slotProps={{ ${slotProps} }} />\n`
    expect(migrate(popover("paper: { className: 'a' }"))).toContain(
      "slotProps={{ root: { className: 'a' } }}"
    )
    expect(migrate(popover("'paper': { 'data-a': 1 }, positioner: {}"))).toContain(
      "{ 'root': { 'data-a': 1 }, positioner: {} }"
    )
    expect(ids(popover('paper: { p: 2 }'))).toEqual(['2:CMP-008'])
    expect(ids(popover('paper, root: {}'))).toEqual(['2:CMP-009'])
    expect(ids(popover('paper: {}, root: {}'))).toEqual(['2:CMP-009'])
    expect(migrate(popover('paper: {}, root: {}'))).toBe(
      popover('paper: {}, root: {}').replace(
        '@soroush.tech/design-system/Popover',
        '@gild-ui/react/Popover'
      )
    )
  })

  it('maps withStyles, and reports what changed for it and the removed StylesConsumer', () => {
    const out = run({
      'src/a.tsx': `import { withStyles, StylesConsumer } from '@soroush.tech/design-system/style'

export const A = withStyles({ opacity: 1 })(Base)
export const B = () => <StylesConsumer style={s}>{(x) => null}</StylesConsumer>
`,
    })
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '1:EXP-005',
      '1:EXP-005',
      '2:CMP-007',
      '3:EXP-005',
    ])
    // The import is left alone: there is no entry for the name to move to.
    expect(JSON.stringify(out.changes)).not.toContain('@gild-ui/react/withStyles')
    expect(JSON.stringify(out.changes)).toContain('withStyle(StyleSheet.create(')
  })

  it('reports the data-* of a control drawn in a box, which is on the control now, and the id of a Tabs', () => {
    const source = `import { Checkbox } from '@soroush.tech/design-system/Checkbox'
import { Select } from '@soroush.tech/design-system/Select'
import { Tabs } from '@soroush.tech/design-system/Tabs'
import { Button } from '@soroush.tech/design-system/Button'

export const A = () => (
  <>
    <Checkbox data-testid="terms" aria-label="Terms" id="t" {...rest} />
    <Select native data-testid="size" />
    <Select data-testid="color" />
    <Tabs id="sections" data-a="1" />
    <Button data-testid="save" />
    <this.Checkbox data-testid="other" />
  </>
)
`
    expect(ids(source)).toEqual(['8:CMP-011', '9:CMP-011', '11:CMP-011', '11:CMP-011'])
    const [first] = run({ 'src/a.tsx': source }).changes.filter(
      (change) => change.kind === 'report'
    )
    expect(first.message).toContain('`data-testid` of Checkbox is on its `<input>` now.')
  })

  it('reports tokens glued to text, and arithmetic on them', () => {
    const out = run({
      'src/a.ts':
        "import { styled } from '@soroush.tech/design-system'\nexport const a = StyleSheet.create((theme) => [\n  `${theme.palette.primary.main}1F`,\n  `-${theme.space[2]}`,\n  `${theme.fontSizes[2]}px`,\n  `${theme.space[1]} ${theme.space[2]}`,\n  `${other.palette}1F`,\n  `${theme.palette.primary.main}`,\n  theme.space[2] * 2,\n  theme.palette.x * 2,\n  other.space[2] * 2,\n  theme.space,\n  1 + 2,\n  theme * 2,\n  `${theme}1F`,\n  `${call()}1F`,\n  styled.a`color: ${({ theme }) => theme.palette.primary.main}1F;`,\n  `${({ theme }) => { return theme.space[1] }}px`,\n])\n",
    })
    expect(out.reports.map(({ line, id }) => `${line}:${id}`)).toEqual([
      '3:STY-012',
      '4:STY-012',
      '5:STY-012',
      '9:STY-012',
      '15:STY-012',
      '17:STY-012',
    ])
  })

  it("reports a token only where the theme is a style function's, not a theme of useTheme()", () => {
    // `// yes` marks each line reported, `// no` each that is not.
    const source = [
      "import { css, keyframes, styled } from '@soroush.tech/design-system'",
      "import { useTheme } from '@soroush.tech/design-system/theme'",
      'export const A = styled.div`color: ${({ theme }) => theme.palette.a}33;` // yes',
      "export const B = styled('div')(({ theme }) => ({ margin: `-${theme.space[1]}` })) // yes",
      'export const C = keyframes((theme) => ({ to: { width: `${theme.sizes.x}px` } })) // yes',
      'export const D = StyleSheet.create((theme) => ({ a: { padding: theme.space[1] * 2 } })) // yes',
      'export const E = make({ getStyles: (theme) => ({ color: `${theme.palette.a}33` }) }) // yes',
      'export const F = () => <Box css={(theme) => ({ color: `${theme.palette.a}33` })} /> // yes',
      'export const G = () => <Global styles={(theme) => ({ a: `${theme.palette.a}33` })} /> // yes',
      'export const H = styled.div(function ({ theme }) { return { m: `-${theme.space[1]}` } }) // yes',
      'export const I = styled.div(({ theme }) => { const f = () => `${theme.palette.a}33`; return f() }) // yes',
      'export const J = css`margin: ${({ theme = base }) => theme.space[1]}px;` // yes',
      'export function K() { const theme = useTheme(); return `${theme.palette.a}33` } // no',
      'export function L() { const theme = useTheme(); return theme.space[1] * 2 } // no',
      'export const M = (theme) => `${theme.palette.a}33` // no',
      'const theme = { palette: { a: 1 }, space: [0] }',
      'export const N = `${theme.palette.a}33` // no',
      'export const O = other((theme) => `${theme.palette.a}33`) // no',
      'export const P = styled.div(() => { const { theme } = use(); return `${theme.palette.a}33` }) // no',
      'export const Q = template`${({ theme }) => theme.palette.a}33` // no',
      'export const R = () => <Box title={(theme) => `${theme.palette.a}33`} /> // no',
      'export const S = make({ other: (theme) => `${theme.palette.a}33` }) // no',
      'export const T = [(theme) => `${theme.palette.a}33`] // no',
      'export const U = this.x`${({ theme }) => theme.palette.a}33` // no',
      'export const V = (a || b)((theme) => `${theme.palette.a}33`) // no',
      'export const W = css``.a`${({ theme }) => theme.palette.a}33` // yes',
      'export const X = styled.div.attrs({})`color: ${({ theme }) => theme.palette.a}33;` // yes',
      'export const Y = `${(theme) => theme.palette.a}33` // no',
      '',
    ].join('\n')
    const { after, reports } = run({ 'src/a.tsx': source })
    const lines = after['src/a.tsx'].split('\n')
    const reported = reports
      .filter(({ id }) => id === 'STY-012')
      .map(({ line }) => lines[line! - 1])
    expect(reported.filter((line) => !line.endsWith('// yes'))).toEqual([])
    expect(new Set(reported).size).toBe(lines.filter((line) => line.endsWith('// yes')).length)
  })

  it('reports no setting that is commented out, and the pragma in any comment', () => {
    const out = run({
      'tsconfig.app.json':
        '{\n  "compilerOptions": {\n    "jsx": "react-jsx",\n    //"jsxImportSource": "@emotion/react",\n    "a": 1, // "jsxImportSource": "@emotion/react"\n    "jsxImportSource": "@emotion/react"\n  }\n}\n',
      '.babelrc':
        '{\n  # "plugins": ["@emotion/babel-plugin"],\n  "plugins": ["@emotion/babel-plugin"]\n}\n',
      'src/a.ts':
        "// @jsxImportSource @emotion/react\n// const a = { jsxImportSource: '@emotion/react' }\nexport const b = { url: 'https://x', jsxImportSource: '@emotion/react' }\n",
    })
    expect(out.reports.map(({ path, line, id }) => `${path}:${line}:${id}`)).toEqual([
      '.babelrc:3:DEP-009',
      'src/a.ts:1:DEP-009',
      'src/a.ts:3:DEP-009',
      'tsconfig.app.json:6:DEP-009',
    ])
  })

  it('gives a report the line it is on in the file the step leaves, the line of the glued token', () => {
    const source = [
      "import { keyframes, styled } from '@soroush.tech/design-system'",
      "const A = styled('div')`",
      '  color: red;',
      '  font-size: ${({ theme }) => theme.fontSizes[0]}px;',
      '`',
      'export const spin = keyframes`from { opacity: 0 }`',
      'export const name = spin.name',
      '',
    ].join('\n')
    const { after, reports } = run({ 'src/a.tsx': source })
    const lines = after['src/a.tsx'].split('\n')
    // The import became two lines, so what follows it moved down by one.
    expect(reports.map(({ line, id }) => `${line}:${id}`)).toEqual(['5:STY-012', '8:STY-003'])
    expect(lines[4]).toContain('fontSizes[0]}px')
    expect(lines[7]).toContain('spin.name')
  })

  it('reports what reads the old output or the old tools in a file, line by line', () => {
    const out = run({
      'src/a.test.ts':
        "document.querySelector('style[data-emotion]')\ndocument.querySelector('[class^=\"css-\"]')\nexpect(el.className).toBe('css-1abc23-Button')\nexpect(el.className).toBe('css-in-js')\n/** @jsxImportSource @emotion/react */\nconst a = { jsxImportSource: '@emotion/react' }\nconst b = { jsxImportSource: 'react' }\nconst c = '@emotion/babel-plugin'\n",
      'tsconfig.app.json': '{ "compilerOptions": { "jsxImportSource": "@emotion/react" } }',
      'tsconfig.json': '{ "compilerOptions": { "jsxImportSource": "react" } }',
      'src/data.json': '{ "jsxImportSource": "@emotion/react" }',
      'babel.config.js': "module.exports = { presets: ['@emotion/babel-preset-css-prop'] }",
    })
    expect(out.reports.map(({ path, line, id }) => `${path}:${line}:${id}`)).toEqual([
      'babel.config.js:1:DEP-009',
      'src/a.test.ts:1:STY-011',
      'src/a.test.ts:2:STY-011',
      'src/a.test.ts:3:STY-011',
      'src/a.test.ts:5:DEP-009',
      'src/a.test.ts:6:DEP-009',
      'src/a.test.ts:8:DEP-009',
      'tsconfig.app.json:1:DEP-009',
    ])
  })
})

describe('the server extraction (STY-008)', () => {
  const FACTORY = "import createEmotionServer from '@emotion/server/create-instance'"
  const CACHE = "import { styleCache } from '@soroush.tech/design-system/engine'"
  const lines = (...items: string[]) => `${items.join('\n')}\n`

  it('reads styleServer where the factory made the functions, and takes the factory and the cache away', () => {
    const out = run({
      'src/render.tsx': lines(
        "import { renderToString } from 'react-dom/server'",
        FACTORY,
        CACHE,
        '',
        'export const render = () => {',
        '  const { extractCriticalToChunks, constructStyleTagsFromChunks: tags } = createEmotionServer(styleCache)',
        '  const html = renderToString(null)',
        '  return tags(extractCriticalToChunks(html))',
        '}'
      ),
    })
    expect(out.after['src/render.tsx']).toBe(
      lines(
        "import { renderToString } from 'react-dom/server'",
        "import { styleServer } from '@gild-ui/react/server'",
        '',
        'export const render = () => {',
        '  const html = renderToString(null)',
        '  return styleServer.constructStyleTagsFromChunks(styleServer.extractCriticalToChunks(html))',
        '}'
      )
    )
    expect(out.reports).toEqual([])
  })

  it('reads styleServer where the instance was read, under a name the file does not use, and keeps a cache read elsewhere', () => {
    const out = run({
      'src/render.ts': lines(
        FACTORY,
        CACHE,
        'const styleServer = 1',
        'const server = createEmotionServer(styleCache); const all = server.extractCritical',
        'export const styles = server.constructStyleTagsFromChunks(server.extractCriticalToChunks(html))',
        'export const cache = [styleCache, styleServer, all]'
      ),
    })
    expect(out.after['src/render.ts']).toBe(
      lines(
        "import { styleCache } from '@gild-ui/react/engine'",
        "import { styleServer as styleServer2 } from '@gild-ui/react/server'",
        'const styleServer = 1',
        ' const all = styleServer2.extractCritical',
        'export const styles = styleServer2.constructStyleTagsFromChunks(styleServer2.extractCriticalToChunks(html))',
        'export const cache = [styleCache, styleServer, all]'
      )
    )
    expect(out.reports).toEqual([])
  })

  it.each([
    [
      'a named import of the factory',
      "import { createInstance as createEmotionServer } from '@emotion/server/create-instance'\nconst s = createEmotionServer(styleCache)\n",
    ],
    [
      'two calls',
      `${FACTORY}\nconst a = createEmotionServer(styleCache)\nconst b = createEmotionServer(styleCache)\n`,
    ],
    [
      'a factory that is not called',
      `${FACTORY}\nexport type S = ReturnType<typeof createEmotionServer>\n`,
    ],
    ['a call alone', `${FACTORY}\ncreateEmotionServer(styleCache)\n`],
    ['a call with no cache', `${FACTORY}\nconst s = createEmotionServer()\n`],
    ['a call that is part of a value', `${FACTORY}\nconst s = [createEmotionServer(styleCache)]\n`],
    ['a call that is passed on', `${FACTORY}\nconst s = use(createEmotionServer(styleCache))\n`],
    ['a let', `${FACTORY}\nlet s = createEmotionServer(styleCache)\n`],
    ['two declarations', `${FACTORY}\nconst s = createEmotionServer(styleCache), t = 1\n`],
    [
      'an export',
      `${FACTORY}\nexport const { extractCritical } = createEmotionServer(styleCache)\n`,
    ],
    [
      'a cache of its own',
      `${FACTORY}\nconst cache = createCache({ key: 'x' })\nconst s = createEmotionServer(cache)\n`,
    ],
    ['a cache that is not a name', `${FACTORY}\nconst s = createEmotionServer(caches[0])\n`],
    ['a list', `${FACTORY}\nconst [s] = createEmotionServer(styleCache)\n`],
    ['a rest', `${FACTORY}\nconst { ...s } = createEmotionServer(styleCache)\n`],
    [
      'a name that is no function of it',
      `${FACTORY}\nconst { cache } = createEmotionServer(styleCache)\n`,
    ],
    ['a default', `${FACTORY}\nconst { extractCritical = f } = createEmotionServer(styleCache)\n`],
    [
      'a function passed on',
      `${FACTORY}\nconst { extractCritical } = createEmotionServer(styleCache)\nuse(extractCritical)\n`,
    ],
    ['an instance passed on', `${FACTORY}\nconst s = createEmotionServer(styleCache)\nuse(s)\n`],
    [
      'a member read by its name',
      `${FACTORY}\nconst s = createEmotionServer(styleCache)\ns['extractCritical'](html)\n`,
    ],
    [
      'a member that is no function of it',
      `${FACTORY}\nconst s = createEmotionServer(styleCache)\ns.cache\n`,
    ],
  ])('reports %s, and changes nothing of it', (_name, body) => {
    const source = `${CACHE}\n${body}`
    const { after, reports } = run({ 'src/render.ts': source })
    expect(after['src/render.ts']).not.toContain('styleServer')
    expect(reports.map(({ id }) => id)).toContain('STY-008')
  })

  it('takes out a declaration that shares its line, and no more', () => {
    const out = run({
      'src/render.ts': lines(
        FACTORY,
        CACHE,
        'export const render = (html: string) => { const { extractCritical } = createEmotionServer(styleCache); return extractCritical(html) }'
      ),
    })
    expect(out.after['src/render.ts']).toBe(
      lines(
        "import { styleServer } from '@gild-ui/react/server'",
        'export const render = (html: string) => {  return styleServer.extractCritical(html) }'
      )
    )
  })

  it('names, in the item, the package to remove once no file imports it', () => {
    const message = inventoryMessage('STY-008')
    expect(message).toContain('remove that package from package.json')
    expect(message).toMatch(
      / The guide: https:\/\/github\.com\/soroush-tech\/gild-ui\/blob\/main\/packages\/react\/docs\/server\.md$/
    )
  })
})

describe('the global styles (STY-002)', () => {
  const HEAD = [
    "import { css, type Theme } from '@soroush.tech/design-system'",
    "import { Global, globalStyles } from '@soroush.tech/design-system/engine'",
    '',
  ]
  const USE =
    'export const GlobalStyles = () => <Global styles={[globalLocalStyles, globalStyles]} />'
  const lines = (...items: string[]) => `${items.join('\n')}\n`

  it('makes the style object of a css template of plain rules, typed with the theme of a style function', () => {
    const out = run({
      'src/GlobalStyles.tsx': lines(
        "import '@fontsource-variable/space-grotesk/wght.css'",
        ...HEAD,
        'const globalLocalStyles = (theme: Theme) => css`',
        '  html {',
        '    font-family: ${theme.fonts.body};',
        '  }',
        '',
        '  #root {',
        '    min-height: 100dvh;',
        '  }',
        '`',
        '',
        USE
      ),
    })
    expect(out.after['src/GlobalStyles.tsx']).toBe(
      lines(
        "import '@fontsource-variable/space-grotesk/wght.css'",
        "import { Global } from '@gild-ui/react/Global'",
        "import { globalStyles } from '@gild-ui/react/engine'",
        "import type { StyleTheme } from '@gild-ui/react'",
        '',
        'const globalLocalStyles = (theme: StyleTheme) => ({',
        '  html: { fontFamily: theme.fonts.body },',
        "  '#root': { minHeight: '100dvh' },",
        '})',
        '',
        USE
      )
    )
    expect(out.reports).toEqual([])
  })

  it('writes every value, property and selector as the object has them, in the quotes of the file', () => {
    const out = run({
      'src/a.tsx': lines(
        'import { css, type Theme } from "@soroush.tech/design-system"',
        'import { Global, globalStyles } from "@soroush.tech/design-system/engine"',
        'const StyleTheme = 1',
        'const local = theme => css`',
        '  h1, h2 { -webkit-font-smoothing: antialiased; -ms-flex: 1; --gap: 2px; font: ${theme.fonts.body}, "Mono"; }',
        '  a[href="x"] { font-family: "Mono"; color: ${theme.palette.text} ${theme.palette.bg}; }',
        '`',
        'const typed = (theme: Parameters<typeof globalStyles>[0]) => css`html { color: red; }`',
        'export const a = (theme: Theme) => [css`a { b: c; }`, theme]',
        'export const G = () => <><Global styles={local} /><Global styles={[typed]} /></>'
      ),
    })
    expect(out.after['src/a.tsx']).toBe(
      lines(
        'import { css } from "@gild-ui/react/css"',
        'import { type Theme } from "@gild-ui/core/theme"',
        // `globalStyles` was read in a type that is gone.
        'import { Global } from "@gild-ui/react/Global"',
        'import type { StyleTheme as StyleTheme2 } from "@gild-ui/react"',
        'const StyleTheme = 1',
        'const local = (theme: StyleTheme2) => ({',
        '  "h1, h2": { WebkitFontSmoothing: "antialiased", msFlex: "1", "--gap": "2px", font: `${theme.fonts.body}, "Mono"` },',
        '  "a[href=\\"x\\"]": { fontFamily: "\\"Mono\\"", color: `${theme.palette.text} ${theme.palette.bg}` },',
        '})',
        'const typed = (theme: StyleTheme2) => ({',
        '  html: { color: "red" },',
        '})',
        'export const a = (theme: Theme) => [css`a { b: c; }`, theme]',
        'export const G = () => <><Global styles={local} /><Global styles={[typed]} /></>'
      )
    )
  })

  it('types a parameter that had no type, in its parentheses', () => {
    const out = run({
      'src/a.tsx': lines(
        ...HEAD,
        'const globalLocalStyles = (theme) => css`html { color: ${theme.text.primary}; }`',
        USE
      ),
    })
    expect(out.after['src/a.tsx']).toContain('const globalLocalStyles = (theme: StyleTheme) => ({')
    // `Theme` was read nowhere it goes: it stays, as the step found it.
    expect(out.after['src/a.tsx']).toContain("import { type Theme } from '@gild-ui/core/theme'")
  })

  it('adds no type in JavaScript', () => {
    const out = run({
      'src/a.jsx': lines(
        ...HEAD.slice(1),
        "import { css } from '@soroush.tech/design-system'",
        'const local = (theme) => css`html { color: ${theme.text.primary}; }`',
        USE.replace('globalLocalStyles', 'local')
      ),
    })
    expect(out.after['src/a.jsx']).toContain(
      'const local = (theme) => ({\n  html: { color: theme.text.primary },\n})'
    )
    expect(out.after['src/a.jsx']).not.toContain('StyleTheme')
    expect(out.after['src/a.jsx']).not.toContain('/css')
  })

  it.each([
    [
      'a call in it',
      "css`html { scroll-margin: 9rem; } ${theme.breakpoints.up('lg')} { main { scroll-margin: 5rem; } }`",
    ],
    ['a nested rule', 'css`html { a { color: red; } }`'],
    ['an at-rule', 'css`@media print { html { color: red; } }`'],
    ['a comment', 'css`/* note */ html { color: red; }`'],
    ['!important', 'css`html { color: red !important; }`'],
    ['an escape', 'css`html { content: "\\\\201C"; }`'],
    ['a value that is no read of the theme', 'css`html { color: ${color}; }`'],
    ['a computed read', 'css`html { color: ${theme[key]}; }`'],
    ['the theme itself', 'css`html { color: ${theme}; }`'],
    ['a theme read in a selector', 'css`${theme.x} { color: red; }`'],
    ['no rules', 'css``'],
    ['a rule with no declarations', 'css`html { }`'],
    ['a declaration that is not one', 'css`html { color red; }`'],
    ['the same property twice', 'css`html { color: red; color: blue; }`'],
    ['the same selector twice', 'css`html { color: red; } html { margin: 0; }`'],
    ['a type argument', 'css<X>`html { color: red; }`'],
    ['another tag', 'other`html { color: red; }`'],
    ['an object', '({ html: { color: "red" } })'],
  ])('reports a template with %s, and changes nothing of it', (_name, body) => {
    const out = run({
      'src/a.tsx': lines(...HEAD, `const globalLocalStyles = (theme: Theme) => ${body}`, USE),
    })
    expect(out.after['src/a.tsx']).not.toContain('StyleTheme')
  })

  it.each([
    ['given elsewhere too', 'export const b = globalLocalStyles'],
    ['given in another prop', 'export const b = <Global other={globalLocalStyles} />'],
    ['given to another element', 'export const b = <Other styles={globalLocalStyles} />'],
    ['given to a member element', 'export const b = <x.Global styles={globalLocalStyles} />'],
    ['given in a nested list', 'export const b = <Global styles={[[globalLocalStyles]]} />'],
  ])('leaves global styles %s', (_name, extra) => {
    const out = run({
      'src/a.tsx': lines(
        ...HEAD,
        'const globalLocalStyles = (theme: Theme) => css`html { color: red; }`',
        USE,
        extra
      ),
    })
    expect(out.after['src/a.tsx']).not.toContain('StyleTheme')
    expect(out.reports.map(({ id }) => id)).toContain('STY-002')
  })

  it.each([
    ['exported', 'export const globalLocalStyles = (theme: Theme) => css`html { color: red; }`'],
    [
      'with two declarations',
      'const globalLocalStyles = (theme: Theme) => css`html { color: red; }`, x = 1',
    ],
    [
      'not an arrow',
      'const globalLocalStyles = function (theme: Theme) { return css`html { color: red; }` }',
    ],
    [
      'of two parameters',
      'const globalLocalStyles = (theme: Theme, x: number) => css`html { color: red; }`',
    ],
    [
      'of a destructured parameter',
      'const globalLocalStyles = ({ fonts }: Theme) => css`html { color: red; }`',
    ],
    ['unused', 'const unused = (theme: Theme) => css`html { color: red; }`'],
    ['a pattern', 'const [globalLocalStyles] = [(theme: Theme) => css`html { color: red; }`]'],
  ])('leaves a function %s', (_name, declaration) => {
    const out = run({ 'src/a.tsx': lines(...HEAD, declaration, USE) })
    expect(out.after['src/a.tsx']).not.toContain('StyleTheme')
  })

  it('needs both css and Global of the old package', () => {
    const source = lines(
      "import { css } from '@soroush.tech/design-system'",
      'const globalLocalStyles = (theme) => css`html { color: red; }`',
      'export const G = () => <Global styles={globalLocalStyles} />'
    )
    expect(run({ 'src/a.tsx': source }).after['src/a.tsx']).not.toContain('StyleTheme')
  })
})

describe('package.json', () => {
  const plan = (packageJson: Record<string, unknown>, files: Record<string, string> = {}) =>
    run(files, packageJson)

  it('adds what the imports reach and removes what the old packages brought', () => {
    const out = plan(
      {
        name: 'app',
        dependencies: { '@soroush.tech/design-system': '^2.2.0', react: '^19.2.8' },
        devDependencies: {
          '@soroush.tech/markdown': '^1.3.0',
          '@soroush.tech/hooks': '^0.1.0',
          '@emotion/react': '^11.0.0',
          '@emotion/styled': '^11.0.0',
        },
      },
      {
        'src/a.ts':
          "import { space } from '@soroush.tech/design-system'\nimport { Preview } from '@soroush.tech/markdown'\nimport { useCopyToClipboard } from '@soroush.tech/hooks/useCopyToClipboard'\nimport { createTheme } from '@soroush.tech/design-system/theme'\n",
        'src/b.ts': "import { css } from '@emotion/react'\n",
      }
    )
    expect(out.dependencies).toEqual([
      {
        kind: 'dependency',
        action: 'add',
        name: '@gild-ui/core',
        range: '^0.1.0',
        section: 'dependencies',
      },
      {
        kind: 'dependency',
        action: 'add',
        name: '@soroush.tech/styled-system',
        range: '6.1.1',
        section: 'dependencies',
      },
      {
        kind: 'dependency',
        action: 'add',
        name: '@gild-ui/react-markdown',
        range: '^0.1.0',
        section: 'devDependencies',
      },
      { kind: 'dependency', action: 'remove', name: '@soroush.tech/markdown' },
      {
        kind: 'dependency',
        action: 'add',
        name: '@gild-ui/hooks',
        range: '^0.1.0',
        section: 'devDependencies',
      },
      { kind: 'dependency', action: 'remove', name: '@soroush.tech/hooks' },
      { kind: 'dependency', action: 'remove', name: '@emotion/styled' },
    ])
  })

  it('adds a package the imports reach even when the old one was not listed, in the section of the design system', () => {
    const out = plan(
      { name: 'app', devDependencies: { '@soroush.tech/design-system': '^2.2.0' } },
      {
        'src/a.ts':
          "import { Preview } from '@soroush.tech/markdown'\nimport { useCopyToClipboard } from '@soroush.tech/hooks/useCopyToClipboard'\nimport { createTheme } from '@soroush.tech/design-system/theme'\n",
      }
    )
    expect(out.dependencies.filter((change) => change.action === 'add')).toEqual([
      {
        kind: 'dependency',
        action: 'add',
        name: '@gild-ui/core',
        range: '^0.1.0',
        section: 'devDependencies',
      },
      {
        kind: 'dependency',
        action: 'add',
        name: '@gild-ui/react-markdown',
        range: '^0.1.0',
        section: 'devDependencies',
      },
      {
        kind: 'dependency',
        action: 'add',
        name: '@gild-ui/hooks',
        range: '^0.1.0',
        section: 'devDependencies',
      },
    ])
  })

  it('raises React to 19.2.8 where it is lower, in the section it is in, and reports the other pins of React 18', () => {
    const out = plan({
      name: 'app',
      dependencies: { '@soroush.tech/design-system': '^2.2.0', 'react-dom': '^18.2.0' },
      devDependencies: {
        react: '~18.3.1',
        '@types/react': '^18.0.0',
        '@types/react-dom': '^19.0.0',
      },
      peerDependencies: {
        react: '^18 || ^19',
        'react-dom': 'latest',
        '@soroush.tech/markdown': '^1.3.0',
        '@soroush.tech/design-system': '^2.0.0',
      },
      overrides: { react: '18.3.1', 'react-dom': { x: 1 } },
      resolutions: { react: '^19.2.8' },
      pnpm: { overrides: { 'react-dom': '17.0.2' } },
      scripts: {
        setup: 'design-system init',
        start: 'vite',
        init: 'npx @soroush.tech/design-system init',
      },
    })
    expect(out.dependencies.filter((change) => change.action === 'update')).toEqual([
      { kind: 'dependency', action: 'update', name: 'react', range: '~19.2.8' },
      { kind: 'dependency', action: 'update', name: 'react-dom', range: '^19.2.8' },
    ])
    expect(
      out.changes
        .filter((change) => change.kind === 'report' && change.path === 'package.json')
        .map((change) => /^\[([A-Z0-9-]+)\]/.exec((change as { message: string }).message)?.[1])
    ).toEqual([
      'DEP-008',
      'DEP-008',
      'DEP-006',
      'DEP-006',
      'DEP-006',
      'DEP-006',
      'DEP-003',
      'DEP-003',
      'SET-001',
    ])
  })

  it('leaves a React range it cannot read, and an app with no React, alone', () => {
    const updates = (packageJson: Record<string, unknown>) =>
      plan(packageJson).dependencies.filter((change) => change.action === 'update')
    expect(
      updates({
        name: 'app',
        dependencies: { '@soroush.tech/design-system': '^2.2.0', react: 'latest' },
      })
    ).toEqual([])
    expect(
      updates({ name: 'app', dependencies: { '@soroush.tech/design-system': '^2.2.0' } })
    ).toEqual([])
  })

  it('reports no line for what no line shows: a Next.js app, the output and the types', () => {
    const out = plan({
      name: 'app',
      dependencies: { '@soroush.tech/design-system': '^2.2.0', next: '^16.0.0' },
    })
    expect(out.changes.filter((change) => change.kind === 'report')).toEqual([
      expect.objectContaining({ path: 'package.json', code: 'SET-001' }),
    ])
    expect(step.followUp).toMatch(
      /^Then run your type check .* https:\/\/github\.com\/soroush-tech\/gild-ui\/blob\/main\/packages\/cli\/docs\/command-line\.md#what-to-check-once-the-app-runs$/
    )
  })
})

describe('the pieces of the themes (THM-012)', () => {
  const retype = (source: string) => retypeThemePieces('src/a.ts', source).after
  const lines = (...items: string[]) => `${items.join('\n')}\n`

  it('types a piece with its scale, and imports the type in place of `Theme` once nothing uses it', () => {
    expect(
      retype(
        lines(
          "import { type Theme, createTheme } from '@gild-ui/core/theme'",
          "const layout: Theme['layout'] = {}",
          "const palette = {} satisfies Partial<Theme['palette']>",
          "const both: Record<string, Theme['radii'][]> = {}",
          "const name: Theme['name'] = 'a'",
          'export const t = createTheme({ layout, palette, both, name })'
        )
      )
    ).toBe(
      lines(
        "import { type ThemeLayout, type ThemePalette, type ThemeRadii, createTheme } from '@gild-ui/core/theme'",
        'const layout: ThemeLayout = {}',
        'const palette = {} satisfies Partial<ThemePalette>',
        'const both: Record<string, ThemeRadii[]> = {}',
        "const name: string = 'a'",
        'export const t = createTheme({ layout, palette, both, name })'
      )
    )
  })

  it('keeps `Theme` where it is still used, and adds the types beside it', () => {
    expect(
      retype(
        lines(
          "import type { Theme as T } from '@gild-ui/core/theme'",
          "const fonts: T['fonts'] = {}",
          "export const pick = (theme: T['palette']) => theme",
          "const blur: T['blur'] = ''",
          "const [first]: T['space'][] = []",
          'export type All = T'
        )
      )
    ).toContain("import type { Theme as T, ThemeFonts } from '@gild-ui/core/theme'")
    const used = lines(
      "import type { Theme } from '@gild-ui/core/theme'",
      "const blur: Theme['blur'] = ''",
      'export type All = Theme'
    )
    expect(retype(used)).toBe(used.replace("Theme['blur']", 'string'))
  })

  it('takes out an import of `Theme` that nothing needs, and adds no type already imported', () => {
    const only = "import { Theme } from '@gild-ui/core/theme'\nconst a: Theme['name'] = 'x'\n"
    expect(retype(only)).toBe("const a: string = 'x'\n")
    expect(retype(only.replaceAll('\n', '\r\n'))).toBe("const a: string = 'x'\r\n")
    expect(
      retype(
        "import { type ThemeLayout, type Theme } from '@gild-ui/core/theme'\nconst a: Theme['layout'] = {}\n"
      )
    ).toBe("import { type ThemeLayout } from '@gild-ui/core/theme'\nconst a: ThemeLayout = {}\n")
    expect(
      retype(
        "import Base, { type Theme, type ThemeLayout } from '@gild-ui/core/theme'\nconst a: Theme['layout'] = Base\n"
      )
    ).toBe(
      "import Base, { type ThemeLayout } from '@gild-ui/core/theme'\nconst a: ThemeLayout = Base\n"
    )
  })

  it('reports a key the theme does not have, and leaves a file it cannot read or with no `Theme`', () => {
    const unknown =
      "import type { Theme } from '@gild-ui/core/theme'\nconst m: Theme['mermaid'] = {}\n"
    const result = retypeThemePieces('src/a.ts', unknown)
    expect(result.after).toBe(unknown)
    expect(result.reports).toEqual([
      expect.objectContaining({ path: 'src/a.ts', line: 2, code: 'THM-012' }),
    ])
    for (const source of [
      "import type { Theme } from './own'\nconst m: Theme['layout'] = {}\n",
      "import type { Theme } from '@gild-ui/core/theme'\nconst m: Theme[0] = {}\nconst n: Other['layout'] = {}\n",
      'const = {',
    ])
      expect(retype(source)).toBe(source)
  })

  it('retypes the files the themes file imports, and no other', () => {
    const piece = (name: string) =>
      `import type { Theme } from '@soroush.tech/design-system'\nexport const ${name}: Theme['radii'] = { sq: '0', sm: '0', md: '0', lg: '0' }\n`
    const { after, changes } = run({
      'src/theme/themes.ts': [
        "import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'",
        "import { a } from './a'",
        "import { b } from '../b.js'",
        "import { c } from './c'",
        "import { d } from './missing'",
        "import data from './data.json'",
        'const themes = { light: createTheme(baseTheme, { radii: a }) }',
        '',
      ].join('\n'),
      'src/theme/a.ts': piece('a'),
      'src/b.ts': piece('b'),
      'src/theme/c/index.ts': piece('c'),
      'src/theme/data.json': '{}',
      'src/other.ts': piece('other'),
    })
    expect(after['src/theme/a.ts']).toContain('export const a: ThemeRadii')
    expect(after['src/b.ts']).toContain('export const b: ThemeRadii')
    expect(after['src/theme/c/index.ts']).toContain('export const c: ThemeRadii')
    expect(after['src/other.ts']).toContain("export const other: Theme['radii']")
    expect(changes).toContainEqual({
      kind: 'dependency',
      action: 'add',
      name: '@soroush.tech/styled-system',
      range: '6.1.1',
      section: 'dependencies',
    })
  })

  it('writes no opt-out of the style props where the app has one, and adds no package it lists', () => {
    const source = `import { baseTheme, createTheme } from "@soroush.tech/design-system/theme"\nconst themes = { light: createTheme(baseTheme, {}) }\n`
    const declared = run(
      {
        'src/a.ts': source,
        'src/values.d.ts':
          "declare module '@soroush.tech/styled-system' {\n  interface Register { values: 'wide' }\n}\n",
      },
      {
        name: 'app',
        dependencies: { '@soroush.tech/design-system': '^2.2.0' },
        devDependencies: { '@soroush.tech/styled-system': 'workspace:*' },
      }
    )
    expect(declared.after['src/a.ts']).toContain('declare module "@gild-ui/core/theme"')
    expect(declared.after['src/a.ts']).not.toContain('values')
    const listed = run(
      { 'src/a.ts': source },
      {
        name: 'app',
        dependencies: {
          '@soroush.tech/design-system': '^2.2.0',
          '@soroush.tech/styled-system': '6.0.0',
        },
      }
    )
    expect(listed.after['src/a.ts']).toContain('values: "wide"')
    expect(
      listed.dependencies.filter((change) => change.name === '@soroush.tech/styled-system')
    ).toEqual([
      { kind: 'dependency', action: 'update', name: '@soroush.tech/styled-system', range: '6.1.1' },
    ])
  })
})

describe("the app's own style-prop package", () => {
  const raised = (range: string, section = 'dependencies') =>
    run(
      {},
      {
        name: 'app',
        dependencies: { '@soroush.tech/design-system': '^2.2.0' },
        [section]: { '@soroush.tech/styled-system': range },
      }
    ).dependencies.filter((change) => change.name === '@soroush.tech/styled-system')

  it('takes exactly the version Gild UI pins where the range starts at it or below, so the app holds one copy', () => {
    expect(raised('6.0.0')).toEqual([
      { kind: 'dependency', action: 'update', name: '@soroush.tech/styled-system', range: '6.1.1' },
    ])
    expect(raised('^6.0.1', 'devDependencies')[0]).toMatchObject({ range: '6.1.1' })
    expect(raised('~6.0.3')[0]).toMatchObject({ range: '6.1.1' })
    expect(raised('6.1.0')[0]).toMatchObject({ range: '6.1.1' })
    expect(raised('^6.1.0')[0]).toMatchObject({ range: '6.1.1' })
    expect(raised('^6.1.1')[0]).toMatchObject({ range: '6.1.1' })
    for (const range of ['6.1.1', '^6.2.0', '6.1.2', 'workspace:*', '>=6.0.0', 'latest'])
      expect(raised(range)).toEqual([])
  })
})

describe('a file of an old package read by another path (IMP-INSIDE)', () => {
  const FILES = {
    'src/a.ts': [
      "import pkg from 'npm/@soroush.tech/design-system/package.json'",
      "import readme from 'npm/@soroush.tech/design-system/README.md?raw'",
      "import md from 'npm/@soroush.tech/markdown/package.json'",
      "import hooks from 'npm/@soroush.tech/hooks'",
      '',
    ].join('\n'),
    'src/b.ts': "import pkg from 'npm/@soroush.tech/design-system/package.json'\n",
  }
  const PACKAGE_JSON = {
    name: 'app',
    dependencies: {
      '@soroush.tech/design-system': '2.1.0',
      '@soroush.tech/markdown': '1.2.3',
      react: '^19.2.8',
    },
    devDependencies: { '@soroush.tech/hooks': 'workspace:*' },
  }

  /** package.json as the runner leaves it, after the step and the move to its version. */
  const planned = (packageJson: Record<string, unknown>, files: Record<string, string>) => {
    const all: Record<string, string> = {
      'package.json': `${JSON.stringify(packageJson, null, 2)}\n`,
      ...files,
    }
    const disk = { readFile: (path: string) => all[path], listFiles: () => Object.keys(all).sort() }
    const start = { package: '@soroush.tech/design-system', version: '2.1.0' }
    const [result] = planChain([step], disk, PM, start)
    const edit = result.plan.edits.find(({ path }) => path === 'package.json')!
    return { manifest: JSON.parse(edit.after), result }
  }

  it('keeps each package a file reads, as a devDependency at the version the app had', () => {
    const { manifest, result } = planned(PACKAGE_JSON, FILES)
    // Each new package takes the range style of the one it takes the place of: exact stays exact,
    // and `workspace:*`, which names no version, gives the caret.
    expect(manifest.dependencies).toEqual({
      '@gild-ui/react': '0.1.0',
      '@gild-ui/react-markdown': '0.1.0',
      react: '^19.2.8',
    })
    expect(manifest.devDependencies).toEqual({
      '@gild-ui/hooks': '^0.1.0',
      '@soroush.tech/design-system': '2.1.0',
      '@soroush.tech/hooks': 'workspace:*',
      '@soroush.tech/markdown': '1.2.3',
    })
    expect(result.reports.map(({ path, line, code }) => `${path}:${line}:${code}`)).toEqual([
      'src/a.ts:1:IMP-INSIDE',
      'src/a.ts:2:IMP-INSIDE',
      'src/a.ts:3:IMP-INSIDE',
      'src/a.ts:4:IMP-INSIDE',
      'src/b.ts:1:IMP-INSIDE',
      'package.json:1:SET-001',
    ])
    const messages = result.reports.map(({ message }) => message)
    expect(messages[1]).toBe(
      '[IMP-INSIDE] npm/@soroush.tech/design-system/README.md?raw reads `README.md` of @soroush.tech/design-system, so migrate keeps @soroush.tech/design-system as a devDependency instead of removing it: change this import (to the same file of @gild-ui/react, if that is what the page shows), then remove @soroush.tech/design-system from devDependencies.'
    )
    expect(messages[2]).toContain('to the same file of @gild-ui/react-markdown')
    expect(messages[3]).toContain('npm/@soroush.tech/hooks reads @soroush.tech/hooks, so migrate')
  })

  it('removes what no file reads any more, and says when a package it reads is not listed', () => {
    const { manifest, result } = planned(PACKAGE_JSON, { 'src/b.ts': FILES['src/b.ts'] })
    // Each new package takes the range style of the one it takes the place of: exact stays exact,
    // and `workspace:*`, which names no version, gives the caret.
    expect(manifest.dependencies).toEqual({
      '@gild-ui/react': '0.1.0',
      '@gild-ui/react-markdown': '0.1.0',
      react: '^19.2.8',
    })
    expect(manifest.devDependencies).toEqual({
      '@gild-ui/hooks': '^0.1.0',
      '@soroush.tech/design-system': '2.1.0',
    })
    const unlisted = planned(
      { name: 'app', devDependencies: { '@soroush.tech/design-system': '^2.2.0' } },
      { 'src/c.ts': "import md from 'npm/@soroush.tech/markdown/package.json'\n" }
    )
    expect(unlisted.manifest.devDependencies).toEqual({ '@gild-ui/react': '^0.1.0' })
    expect(unlisted.result.reports[0].message).toBe(
      '[IMP-INSIDE] npm/@soroush.tech/markdown/package.json reads `package.json` of @soroush.tech/markdown, which package.json does not list: change this import (to the same file of @gild-ui/react-markdown, if that is what the page shows).'
    )
    expect(result.reports.map(({ code }) => code)).toEqual(['IMP-INSIDE', 'SET-001'])
  })
})

describe('the files it reads', () => {
  it('reads only source files and the config files that can hold the old settings', () => {
    const out = run({
      'src/a.md': "import { Button } from '@soroush.tech/design-system/Button'\n",
      'src/a.css': '.css-1abc23 {}\n',
      'src/b.js': "const { Button } = require('@soroush.tech/design-system/Button')\n",
      'src/c.mjs': "import { Button } from '@soroush.tech/design-system/Button'\n",
      'src/d.cts': "import { Button } from '@soroush.tech/design-system/Button'\n",
      'src/e.ts':
        "const a = <T,>(x: T) => x\nconst b = <number>1\nimport { Button } from '@soroush.tech/design-system/Button'\n",
      'src/f.tsx':
        "import { Button } from '@soroush.tech/design-system/Button'\nconst a = <div />\n",
      'src/g.ts': 'export const x = 1\n',
    })
    expect(out.after['src/a.md']).toContain('@soroush.tech/design-system/Button')
    expect(out.after['src/a.css']).toBe('.css-1abc23 {}\n')
    expect(out.after['src/b.js']).toContain('@gild-ui/react/Button')
    expect(out.after['src/c.mjs']).toContain('@gild-ui/react/Button')
    expect(out.after['src/d.cts']).toContain('@gild-ui/react/Button')
    expect(out.after['src/e.ts']).toContain('@gild-ui/react/Button')
    expect(out.after['src/f.tsx']).toContain('@gild-ui/react/Button')
    expect(out.reports.filter(({ path }) => path === 'src/e.ts' || path === 'src/g.ts')).toEqual([])
  })

  it('reports a file it cannot read as source, and moves nothing in it', () => {
    const out = run({
      'src/a.ts': "import { Button } from '@soroush.tech/design-system/Button'\nconst = \n",
    })
    expect(out.after['src/a.ts']).toContain('@soroush.tech/design-system/Button')
    expect(out.reports).toEqual([{ path: 'src/a.ts', line: 1, id: 'PARSE' }])
  })

  it('skips a file that is listed and cannot be read', () => {
    const changes = step.plan({
      packageJson: PACKAGE,
      packageManager: PM,
      readFile: (path) => (path === 'package.json' ? JSON.stringify(PACKAGE) : undefined),
      listFiles: () => ['package.json', 'src/gone.ts'],
    })
    expect(changes.some((change) => change.kind === 'edit')).toBe(false)
  })
})

describe('the helpers', () => {
  it('finds the places a name is read, in code and in types, and no place that binds it', () => {
    const source = [
      "import { a } from 'x'",
      'const { a: b, c: a } = o',
      'export function f(a) { return o.a }',
      'export const g = (a) => [o[a], { a: 1 }, { [a]: 2 }, { a }, a()]',
      'export type T = typeof a',
      '',
    ].join('\n')
    const reads = findReferences(parseSource('src/a.ts', source)!, 'a').map(({ node }) =>
      source.slice(node.start! - 2, node.end! + 1)
    )
    // `o[a]`, `{ [a]: 2 }`, `{ a }`, `a()` and `typeof a`, each with the text around it.
    expect(reads).toEqual(['o[a]', ' [a]', '{ a ', ', a(', 'f a\n'])
  })

  it('reads and edits source text', () => {
    expect(isSourceFile('a.ts') && isSourceFile('a.tsx') && isSourceFile('a.mjs')).toBe(true)
    expect(isSourceFile('a.json')).toBe(false)
    expect(parseSource('a.ts', 'const =')).toBeUndefined()
    expect(lineAt('a\nb\nc', 4)).toBe(3)
    expect(
      applyEdits('abc', [
        { start: 1, end: 2, text: 'X' },
        { start: 3, end: 3, text: '!' },
      ])
    ).toBe('aXc!')
    expect(() =>
      applyEdits('abc', [
        { start: 0, end: 2, text: '' },
        { start: 1, end: 2, text: '' },
      ])
    ).toThrow('overlap')
  })

  it('answers from the inventory', () => {
    expect(inventoryMessage('EXP-001', 'Here.')).toMatch(/^\[EXP-001\] Here\. /)
    expect(() => inventoryMessage('NOPE')).toThrow('no message for NOPE')
    expect(() => inventoryMessage('IMP-COMP')).toThrow('no message for IMP-COMP')
    expect(resolveName('@soroush.tech/design-system/theme', 'ButtonOwnerState')).toEqual({
      to: '@gild-ui/react/Button',
    })
    expect(resolveName('@soroush.tech/design-system/theme', 'TabsVariants')).toEqual({
      removed: 'EXP-004',
    })
    expect(resolveName('@soroush.tech/design-system/theme', 'nope')).toBeUndefined()
    expect(resolveName('@soroush.tech/design-system', 'Theme')).toEqual({
      to: '@gild-ui/core/theme',
    })
    expect(resolveName('@soroush.tech/design-system', 'CSSObject')).toEqual({
      to: '@gild-ui/react',
    })
    expect(resolveName('@soroush.tech/design-system/style', 'StyleInput')).toEqual({
      removed: 'EXP-005',
    })
    expect(ruleOfPath('react')).toBeUndefined()
    expect(ruleOfPath('@soroush.tech/design-systemx')).toBeUndefined()
    expect(ruleOfPath('@soroush.tech/design-system/Button')).toEqual({
      kind: 'uniform',
      to: '@gild-ui/react/Button',
    })
    expect(ruleOfPath('@soroush.tech/design-system/theme')).toEqual({ kind: 'split' })
    expect(ruleOfPath('@soroush.tech/design-system/style')).toEqual({ kind: 'split' })
    expect(ruleOfPath('@soroush.tech/design-system/Nope')).toEqual({ kind: 'unknown' })
    expect(ruleOfPath('@soroush.tech/hooks')).toEqual({ kind: 'unknown' })
    expect(targetsOfPath('@soroush.tech/design-system/engine')).toEqual([
      '@gild-ui/react/Global',
      '@gild-ui/react/engine',
    ])
    expect(targetsOfPath('@soroush.tech/design-system/nope')).toEqual([])
  })
})

describe('the setup module', () => {
  const HEAD = "import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'\n"
  const THEMES = `${HEAD}export const themes = {\n  light: createTheme(baseTheme, { name: 'light' }),\n  dark: createTheme(baseTheme, { name: 'dark' }),\n}\n`
  const ROOT =
    "import { ThemeProvider } from '@soroush.tech/design-system/theme'\nimport { themes } from './theme'\n\ncreateRoot(el).render(<ThemeProvider theme={themes.light}>x</ThemeProvider>)\n"
  const created = (changes: Change[]) =>
    Object.fromEntries(
      changes.flatMap((change) => (change.kind === 'create' ? [[change.path, change.content]] : []))
    )
  const reportsOf = (changes: Change[], code: string) =>
    changes.filter((change) => change.kind === 'report' && change.code === code)

  it('writes setup.ts next to the themes, which configures the engine with the first of them', () => {
    const out = run({ 'src/theme.ts': THEMES, 'src/main.tsx': ROOT })
    const content = created(out.changes)['src/setup.ts']
    expect(content).toContain("import { configure } from '@gild-ui/react/engine'")
    expect(content).toContain("import { themes } from './theme'")
    expect(content).toContain('configure({ serverTheme: themes.light })')
    // The themes are exported by the name the module imports them by.
    expect(out.after['src/theme.ts']).toContain('export const themes = defineThemes({')
    expect(out.after['src/theme.ts']).not.toContain('configure')
  })

  it('imports the setup module first in the root, in the same edit as the root rewrite of its imports', () => {
    const out = run({ 'src/theme.ts': THEMES, 'src/main.tsx': ROOT })
    const edits = out.changes.filter(
      (change) => change.kind === 'edit' && change.path === 'src/main.tsx'
    )
    expect(edits).toHaveLength(1)
    expect(out.after['src/main.tsx']).toContain(
      "import { ThemeProvider } from '@gild-ui/react/ThemeProvider'"
    )
    expect(out.after['src/main.tsx'].startsWith("import './setup'\n")).toBe(true)
  })

  it('names a theme that is no identifier by its key', () => {
    const out = run({
      'src/theme.js': `${HEAD}const themes = { 'dark-mode': createTheme(baseTheme, {}) }\n`,
    })
    expect(created(out.changes)['src/setup.js']).toContain(
      "configure({ serverTheme: themes['dark-mode'] })"
    )
    expect(created(out.changes)['src/setup.js']).toContain('export function setup() {')
  })

  it('reports the lines to add, SET-002, for an entry it cannot edit', () => {
    const out = run({ 'src/theme.ts': THEMES })
    expect(reportsOf(out.changes, 'SET-002')).toEqual([
      expect.objectContaining({ path: 'package.json', line: 1 }),
    ])
  })

  it('reports SET-001, with the module to write, when no module collects the themes', () => {
    const out = run({ 'src/a.ts': "import { Card } from '@soroush.tech/design-system/Card'\n" })
    expect(reportsOf(out.changes, 'SET-001')).toEqual([
      expect.objectContaining({
        path: 'package.json',
        line: 1,
        message: expect.stringContaining('configure({ serverTheme: themes.light })'),
      }),
    ])
    expect(created(out.changes)).toEqual({})
  })

  it('writes nothing over a setup module the app has, and reports what it must hold', () => {
    const out = run({ 'src/theme.ts': THEMES, 'src/setup.ts': 'export {}\n' })
    expect(created(out.changes)).toEqual({})
    expect(reportsOf(out.changes, 'SET-001')).toEqual([
      expect.objectContaining({
        path: 'src/setup.ts',
        message: expect.stringContaining('exists, so migrate left it as it is'),
      }),
    ])
  })

  it('says nothing about an app that configures the engine already', () => {
    const out = run({ 'src/setup.ts': 'configure({ serverTheme: themes.light })\n' })
    expect(reportsOf(out.changes, 'SET-001')).toEqual([])
    expect(created(out.changes)).toEqual({})
  })
  // --- the theme the app starts in ---------------------------------------------------------

  const provider = (
    state: string,
    theme: string,
    element = 'ThemeProvider'
  ) => `import { useState } from 'react'
import { ThemeProvider } from '@soroush.tech/design-system/theme'
import { themes, dark, light } from './theme'

export function Mode({ children }) {
  ${state}
  return <${element} theme={${theme}}>{children}</${element}>
}
`
  const MULTI = `${HEAD}export const themes = {
  light: createTheme(baseTheme, { name: 'light' }),
  dark: createTheme(baseTheme, { name: 'dark' }),
}
`
  const configured = (state: string, theme: string, element?: string) => {
    const out = run({
      'src/theme.ts': MULTI,
      'src/Mode.tsx': provider(state, theme, element),
    })
    return {
      content: created(out.changes)['src/setup.ts'],
      unsure: reportsOf(out.changes, 'SET-003'),
    }
  }

  it.each([
    [
      'a boolean state read as the condition',
      'const [isDark] = useState(true)',
      'isDark ? dark : light',
      'dark',
    ],
    [
      'a boolean state that starts false',
      'const [isDark] = useState(false)',
      'isDark ? dark : light',
      'light',
    ],
    ['a negated state', 'const [isDark] = useState(true)', '!isDark ? light : dark', 'dark'],
    [
      'a string state compared with ===',
      "const [mode] = useState('dark')",
      "mode === 'dark' ? dark : light",
      'dark',
    ],
    [
      'a string state compared with ==',
      "const [mode] = useState('dark')",
      "mode == 'light' ? light : dark",
      'dark',
    ],
    [
      'a string state that names the theme',
      "const [mode, setMode] = useState('dark')",
      'themes[mode]',
      'dark',
    ],
  ])('starts in the theme of %s', (_name, state, theme, expected) => {
    const { content, unsure } = configured(state, theme)
    expect(content).toContain(`configure({ serverTheme: themes.${expected} })`)
    expect(unsure).toEqual([])
  })

  it.each([
    ['a state it cannot read', 'const [isDark] = useState(read())', 'isDark ? dark : light'],
    ['a number state', 'const [isDark] = useState(1)', 'isDark ? dark : light'],
    ['a state with no value', 'const [isDark] = useState()', 'isDark ? dark : light'],
    ['a state of another hook', 'const [isDark] = use(true)', 'isDark ? dark : light'],
    ['a state of a member call', 'const [isDark] = React.useState(true)', 'isDark ? dark : light'],
    ['a state that is not destructured', 'const isDark = useState(true)', 'isDark ? dark : light'],
    ['a state with no name', 'const [, isDark] = useState(true)', 'isDark ? dark : light'],
    ['a string state as a condition', "const [mode] = useState('dark')", 'mode ? dark : light'],
    [
      'a boolean state compared with a string',
      'const [mode] = useState(true)',
      "mode === 'dark' ? dark : light",
    ],
    [
      'a negated unknown',
      'const [x] = useState(read()); const [y] = useState(true)',
      '!x ? dark : light',
    ],
    [
      'a unary that is no negation',
      'const [isDark] = useState(true)',
      'void isDark ? dark : light',
    ],
    ['a condition that is a call', 'const [isDark] = useState(true)', 'check() ? dark : light'],
    [
      'a theme that is not a name',
      'const [isDark] = useState(true)',
      'isDark ? themes.dark : light',
    ],
    ['a boolean state as a key', 'const [isDark] = useState(true)', 'themes[isDark]'],
    ['a key that is not a state', "const [mode] = useState('dark')", "themes['dark']"],
    ['a theme that is a member', 'const [isDark] = useState(true)', 'themes.dark'],
    ['a theme that is a name', 'const [isDark] = useState(true)', 'dark'],
    [
      'a theme that is no theme of the app',
      'const [isDark] = useState(true)',
      'isDark ? other : light',
    ],
  ])('keeps the first theme and reports SET-003 for %s', (_name, state, theme) => {
    const { content, unsure } = configured(state, theme)
    expect(content).toContain('configure({ serverTheme: themes.light })')
    expect(unsure).toEqual([
      expect.objectContaining({
        path: 'src/setup.ts',
        message: expect.stringContaining('configures the first, light'),
      }),
    ])
  })

  it('reads the provider whatever else it has, and no other element', () => {
    const state = 'const [isDark] = useState(true)'
    const source = (element: string) => `import { useState } from 'react'
import { ThemeProvider } from '@soroush.tech/design-system/theme'
import { themes, dark, light } from './theme'

export function Mode({ children, ...rest }) {
  ${state}
  return (
    <>
      <${element} {...rest} theme="dark" />
      <${element} defaults={{}} theme={isDark ? dark : light}>{children}</${element}>
    </>
  )
}
`
    const read = (element: string) =>
      created(run({ 'src/theme.ts': MULTI, 'src/Mode.tsx': source(element) }).changes)[
        'src/setup.ts'
      ]
    expect(read('ThemeProvider')).toContain('themes.dark')
    expect(read('Other')).toContain('themes.light')
    expect(read('A.ThemeProvider')).toContain('themes.light')
  })

  it('does not ask which theme starts the app that has one', () => {
    const out = run({
      'src/theme.ts': `${HEAD}export const themes = { light: createTheme(baseTheme, {}) }\n`,
    })
    expect(reportsOf(out.changes, 'SET-003')).toEqual([])
    expect(created(out.changes)['src/setup.ts']).toContain('themes.light')
  })

  // --- an app of one theme -----------------------------------------------------------------

  const single = (text: string) => run({ 'src/theme.ts': `${HEAD}${text}` })

  it('collects the one theme of an app in defineThemes, registers it, and keeps its name', () => {
    const out = single(
      "import type { Theme } from '@soroush.tech/design-system'\nexport const editorTheme: Theme = createTheme(baseTheme, { name: 'editor' });\n"
    )
    expect(out.after['src/theme.ts']).toBe(
      `import { darkTheme, createTheme, defineThemes } from '@gild-ui/core/theme'\nexport const themes = defineThemes({ editor: createTheme(darkTheme, { name: 'editor' }) }, {});\n\nexport const editorTheme = themes.editor;\n${REGISTRATION}`
    )
    const content = created(out.changes)['src/setup.ts']
    expect(content).toContain("import { themes } from './theme'")
    expect(content).toContain('configure({ serverTheme: themes.editor })')
    expect(out.reports).toEqual([])
    expect(reportsOf(out.changes, 'SET-003')).toEqual([])
  })

  it('names the key after the theme, the themes by a name the file does not use, and moves its components', () => {
    const listed = single(
      'const themes = 1\nconst components = {}\nconst theme = createTheme(baseTheme, { components })\nexport { themes, theme }\n'
    )
    expect(listed.after['src/theme.ts']).toContain(
      'export const themes2 = defineThemes({ theme: createTheme(darkTheme, {}) }, components)\n\nconst theme = themes2.theme\nexport { themes, theme }\n'
    )
    expect(created(listed.changes)['src/setup.ts']).toContain('serverTheme: themes2.theme')
    // A const named `Theme` keeps its whole name as the key.
    expect(
      single('export const Theme = createTheme(baseTheme, {})\n').after['src/theme.ts']
    ).toContain('export const Theme = themes.Theme')
  })

  it("keeps a type of the app's own on the theme, and collects it only when its file holds every theme", () => {
    const own = single(
      "import type { Theme } from './brand'\nexport const brand: Theme = createTheme(baseTheme, {})\n"
    )
    expect(own.after['src/theme.ts']).toContain(
      "import type { Theme } from './brand'\nexport const themes = defineThemes({ brand: createTheme(darkTheme, {}) }, {})\n\nexport const brand: Theme = themes.brand\n"
    )
    const two = run({
      'src/theme.ts': `${HEAD}export const a = createTheme(baseTheme, {})\n`,
      'src/other.ts': `${HEAD}export const b = createTheme(baseTheme, {})\n`,
    })
    expect(two.after['src/theme.ts']).not.toContain('defineThemes')
    expect(two.after['src/other.ts']).not.toContain('defineThemes')
  })

  it('exports the one theme it cannot collect, with no registration', () => {
    const cases = [
      // `components` that is not a name moves nowhere.
      'const editorTheme = createTheme(baseTheme, { components: { Button: {} } })\n',
      'let editorTheme = createTheme(baseTheme, {})\n',
      'const editorTheme = createTheme(baseTheme, {}), other = 1\n',
    ]
    for (const text of cases) {
      const out = single(text)
      expect(out.after['src/theme.ts']).toContain('export ')
      expect(out.after['src/theme.ts']).not.toContain('defineThemes')
      expect(created(out.changes)['src/setup.ts']).toContain(
        'configure({ serverTheme: editorTheme })'
      )
      expect(out.reports.map(({ id }) => id)).toContain('THM-006')
    }
    const listed = single(
      "const editorTheme = createTheme(baseTheme, { components: { Button: {} } })\nconst other = 1\nexport { other, editorTheme }\nexport * from './x'\nexport { y } from './y'\n"
    )
    expect(listed.after['src/theme.ts']).not.toContain('export const')
    const declared = single('export let editorTheme = createTheme(baseTheme, {})\n')
    expect(declared.after['src/theme.ts']).not.toContain('export export')
  })

  it.each([
    [
      'two themes that no object collects',
      'const a = createTheme(baseTheme, {})\nconst b = createTheme(baseTheme, {})\n',
    ],
    ['a theme that is not the value of a constant', 'export default createTheme(baseTheme, {})\n'],
    [
      'a theme inside a function',
      'export function make() {\n  const t = createTheme(baseTheme, {})\n  return t\n}\n',
    ],
    ['a theme that is destructured', 'const { palette } = createTheme(baseTheme, {})\n'],
    ['a theme that is only part of the value', 'const t = wrap(createTheme(baseTheme, {}))\n'],
  ])('writes no setup module for %s, and reports SET-001', (_name, text) => {
    const out = single(text)
    expect(created(out.changes)).toEqual({})
    expect(reportsOf(out.changes, 'SET-001')).toHaveLength(1)
  })

  // --- the tests and the stories -----------------------------------------------------------

  const wired = (files: Record<string, string>) => {
    const out = run({ 'src/theme.ts': MULTI, 'src/main.tsx': ROOT, ...files })
    return { out, after: out.after, sets: reportsOf(out.changes, 'SET-004') }
  }
  const CALL = "import './setup'\n"

  it('imports the setup module first in the setup files of the Vitest config, and in the Storybook preview', () => {
    const { after, sets } = wired({
      'vitest.config.ts': `export default { test: { setupFiles: ['./src/setupTests.ts', "./src/missing.ts", './src/data.json', '/outside.ts'], setupFilesAfterEach: './src/after.ts' } }\n`,
      'src/setupTests.ts': "import '@testing-library/jest-dom/vitest'\n",
      'src/after.ts': 'export {}\n',
      'src/data.json': '{}',
      '.storybook/preview.tsx': 'export const parameters = {}\n',
      '.storybook/preview.css': 'a {}',
    })
    expect(after['src/setupTests.ts'].startsWith(CALL)).toBe(true)
    expect(after['src/after.ts'].startsWith(CALL)).toBe(true)
    expect(after['.storybook/preview.tsx'].startsWith("import '../src/setup'\n")).toBe(true)
    expect(after['src/data.json']).toBe('{}')
    expect(sets).toEqual([])
  })

  it('finds the setup files of a Jest config, and the ones named as such', () => {
    const { after } = wired({
      'jest.config.js':
        "module.exports = { setupFilesAfterEnv: ['<rootDir>/src/jest.setup.ts'], setupFiles: ['./src/setupTest.js'] }\n",
      'src/jest.setup.ts': "import 'jest-extended'\n",
      'src/setupTest.js': "import 'x'\n",
      'src/setupTests.browser.ts': "import 'y'\n",
      'src/vitest.setup.ts': "import 'z'\n",
    })
    for (const path of [
      'src/jest.setup.ts',
      'src/setupTest.js',
      'src/setupTests.browser.ts',
      'src/vitest.setup.ts',
    ]) {
      expect(after[path].startsWith(CALL)).toBe(true)
    }
  })

  it('edits a file once when the entry and the tests are the same, and leaves one that imports the setup module', () => {
    const { after, out } = wired({
      'src/setupTests.ts': "import './setup'\n",
      'src/main.tsx': ROOT,
    })
    expect(after['src/setupTests.ts']).toBe("import './setup'\n")
    expect(out.changes.filter((c) => c.kind === 'edit' && c.path === 'src/main.tsx')).toHaveLength(
      1
    )
    const same = run({
      'src/theme.ts': MULTI,
      'vitest.config.ts': "export default { test: { setupFiles: ['./src/main.tsx'] } }\n",
      'src/main.tsx': ROOT,
    })
    expect(same.changes.filter((c) => c.kind === 'edit' && c.path === 'src/main.tsx')).toHaveLength(
      1
    )
    expect(same.after['src/main.tsx'].match(/import '\.\/setup'/g)).toHaveLength(1)
  })

  it('reports SET-004, with the line to add, for a setup file written with require', () => {
    const { after, sets } = wired({
      'jest.config.js': "module.exports = { setupFiles: ['./jest.setup.js', './done.js'] }\n",
      'jest.setup.js': "require('jest-extended')\n",
      'done.js': "require('./src/setup').setup()\n",
    })
    expect(after['jest.setup.js']).toBe("require('jest-extended')\n")
    expect(sets).toEqual([
      expect.objectContaining({
        path: 'jest.setup.js',
        message: expect.stringContaining("require('./src/setup').setup()"),
      }),
    ])
  })

  // --- what the old engine leaves in package.json ------------------------------------------

  it('removes every @emotion package no file names after the step, and keeps one a file still names', () => {
    const out = run(
      {
        'src/a.ts':
          "import createEmotionServer from '@emotion/server/create-instance'\nimport { Card } from '@soroush.tech/design-system/Card'\n",
        'babel.config.js': "module.exports = { plugins: ['@emotion/babel-plugin'] }\n",
        'src/b.ts': "import { css } from '@emotion/react'\n",
      },
      {
        name: 'app',
        dependencies: { '@soroush.tech/design-system': '^2.2.0', '@emotion/react': '^11.0.0' },
        devDependencies: {
          '@emotion/server': '^11.0.0',
          '@emotion/babel-plugin': '^11.0.0',
          '@emotion/jest': '^11.0.0',
          '@emotion/cache': '^11.0.0',
          '@emotion/react': '^11.0.0',
        },
      }
    )
    const removed = out.dependencies.filter((c) => c.action === 'remove').map((c) => c.name)
    expect(removed).toContain('@emotion/jest')
    expect(removed).toContain('@emotion/cache')
    expect(removed).not.toContain('@emotion/server')
    expect(removed).not.toContain('@emotion/react')
    expect(removed).not.toContain('@emotion/babel-plugin')
  })
})
