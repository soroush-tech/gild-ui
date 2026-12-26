// The reads of the name `useSwitchTheme` returns, which 0.4 may give as 'system', and the selectors on the
// attribute of the switch in an app that follows the system, over a few files at a time. The fixtures run
// the same over whole apps (step.test.ts).
import { describe, expect, it } from 'vitest'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import type { Change } from '#src/migrate/step'
import { NAME_CODE, SELECTOR_CODE, planSystem } from './system'

type Tree = Record<string, string>

/** The changes of the app made of `tree`. */
const plan = (tree: Tree): Change[] =>
  planSystem({
    packageJson: {},
    packageManager: { name: 'pnpm', isYarnBerry: false },
    readFile: (file) => tree[file],
    listFiles: () => Object.keys(tree),
  })

/** The reports of an app, as `path:line code`. */
const reports = (tree: Tree) =>
  plan(tree).flatMap((change) =>
    change.kind === 'report' ? [`${change.path}:${change.line} ${change.code}`] : []
  )

const lines = (...text: string[]) => `${text.join('\n')}\n`
const HOOK = "import { useSwitchTheme } from '@gild-ui/react/useSwitchTheme'"
/** A provider that follows the system, which every case of an app that follows it holds. */
const FOLLOWS = {
  'src/Root.tsx': lines('export const Root = () => <Providers defaultTheme="system" />'),
}

describe('the name of the switch', () => {
  it('reports a theme read by the name, and a switch over the names that returns for each, in TypeScript', () => {
    const tree = {
      'src/Badge.tsx': lines(
        HOOK,
        "import themes from './themes'",
        'export function Badge() {',
        '  const [name] = useSwitchTheme()',
        "  const theme = themes[name ?? 'light']",
        '  const other = themes[name!]',
        "  const same = themes?.[(name satisfies string | undefined) ?? 'light']",
        '  return theme && other && same',
        '}',
        'export function labelOf() {',
        "  const [name = 'light'] = useSwitchTheme()",
        '  switch (name) {',
        "    case 'light':",
        "      return 'Light'",
        "    case 'dark':",
        "      throw new Error('dark')",
        '  }',
        '}',
        'export function checked() {',
        '  const [name] = useSwitchTheme()',
        '  switch (name) {',
        "    case 'light':",
        "      return 'Light'",
        '    default: {',
        '      const never: never = name',
        '      return never',
        '    }',
        '  }',
        '}'
      ),
    }
    expect(reports(tree)).toEqual([
      'src/Badge.tsx:5 SWITCH-001',
      'src/Badge.tsx:6 SWITCH-001',
      'src/Badge.tsx:7 SWITCH-001',
      'src/Badge.tsx:12 SWITCH-001',
      'src/Badge.tsx:21 SWITCH-001',
    ])
    const [first, , , switched] = plan(tree)
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[SWITCH-001\] `themes\[name \?\? 'light'\]` reads a theme by the name `useSwitchTheme` returns\. Gild UI 0\.4 names 'system' .* useTheme\(\) .* The guide: https:\/\/\S+$/
    )
    expect(switched.kind === 'report' && switched.message).toMatch(
      /^\[SWITCH-001\] `switch \(name\)` goes over the names `useSwitchTheme` returns, with no case for 'system'\. /
    )
    expect(first.kind === 'report' && first.message).not.toMatch(/This app follows/)
  })

  it('reports the name given to a function of the file whose parameter takes the names of the themes alone', () => {
    const tree = {
      'src/Use.tsx': lines(
        HOOK,
        "import themes from './themes'",
        'type Name = keyof typeof themes',
        "type Mode = Name | 'auto' | undefined",
        'type Loop = Other',
        'type Other = Loop',
        'function labelOf(name: Name): string { return name }',
        'const short = (name?: Mode) => name',
        'const loose = function (name: string) { return name }',
        'function wide(name: Name | string) { return name }',
        'function other(name: Theme) { return name }',
        'function self(name: Loop) { return name }',
        "function sys(name: 'light' | 'system') { return name }",
        'function num(name: 1 | null) { return name }',
        'function obj({ name }: { name: Name }) { return name }',
        "function def(name: Name = 'light') { return name }",
        'function untyped(name) { return name }',
        'function qualified(name: ns.Name) { return name }',
        'function query(name: typeof themes) { return name }',
        'function list(name: readonly string[]) { return name }',
        'export default function (name: Name) { return name }',
        'export function Use() {',
        '  const [name] = useSwitchTheme()',
        '  labelOf(name!)',
        '  short(name)',
        '  def(name ?? "light")',
        '  return [loose(name), wide(name), other(name), self(name), sys(name), num(name), obj(name),',
        '    untyped(name), qualified(name), query(name), list(name), missing(name), labelOf(...[name]),',
        '    window.labelOf(name), labelOf(1, name)]',
        '}'
      ),
      'src/use.js': lines(
        HOOK,
        'function labelOf(name) { return name }',
        'export function Use() {',
        '  const [name] = useSwitchTheme()',
        '  return labelOf(name)',
        '}'
      ),
    }
    expect(reports(tree)).toEqual([
      'src/Use.tsx:24 SWITCH-001',
      'src/Use.tsx:25 SWITCH-001',
      'src/Use.tsx:26 SWITCH-001',
    ])
    const [first] = plan(tree)
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[SWITCH-001\] `labelOf\(name!\)` is given to `labelOf`, which takes the names of the themes alone\. /
    )
  })

  it('leaves what still type-checks and runs as before in an app that does not follow the system', () => {
    const tree = {
      'src/Switch.tsx': lines(
        HOOK,
        "import * as gild from '@gild-ui/react'",
        "import themes from './themes'",
        'export function SchemeSwitch() {',
        '  const [scheme, setTheme] = useSwitchTheme()',
        "  const isDark = (scheme ?? 'light') === 'dark'",
        "  const cast = themes[scheme as 'light' | 'dark']",
        "  setTheme(isDark ? 'light' : 'dark')",
        '  switch (scheme) {',
        "    case 'light':",
        "      return 'Light'",
        "    case 'system':",
        "      return 'System'",
        '  }',
        '  switch (scheme) {',
        "    case 'light':",
        '      console.log(cast)',
        '  }',
        '  switch (scheme) {',
        "    case 'light':",
        "      return 'Light'",
        '    default:',
        "      return 'Other'",
        '  }',
        '  switch (scheme) {',
        "    case 'light':",
        "      return 'Light'",
        '    case undefined:',
        '  }',
        '}',
        'export function Pair() {',
        '  const pair = gild.useSwitchTheme()',
        '  const all = pair',
        "  const others = [gild.other(), gild['useSwitchTheme'](), items[0].useSwitchTheme(), (0, useSwitchTheme)()]",
        '  return all && others && pair[1] && pair[0] && themes[pair[0] as "light"]',
        '}',
        'export function Shadow() {',
        '  const [name] = useSwitchTheme()',
        '  const names = Object.keys(themes).map((name) => themes[name as "light"])',
        '  const keyed = { name: 1, [name ?? "light"]: 2, other: { name } }',
        '  const each = names.map(function each() { const name = 1; return themes[name] })',
        '  const rest = ([, ...b] = [], { a: { ...name } }) => themes[name] && b',
        '  class Keeper { constructor(private readonly name: string) {} }',
        "  if (keyed) { const name = 'x'; void name }",
        '  return each && rest && keyed.name && Keeper',
        '}'
      ),
      'src/assert.ts': lines(
        HOOK,
        "import themes from './themes'",
        'export function pick() {',
        '  const [name] = useSwitchTheme()',
        "  return themes[<'light'>name] && (name || 'light') && (name && 1)",
        '}'
      ),
      'src/plain.js': lines(
        HOOK,
        "import themes from './themes'",
        'export function Plain() {',
        '  const [name] = useSwitchTheme()',
        "  switch (name) { case 'light': return themes[name] }",
        '}'
      ),
    }
    expect(reports(tree)).toEqual([])
  })

  it('reports every read of the name, in an app that follows the system, but setTheme and a check for nothing', () => {
    const tree = {
      ...FOLLOWS,
      'src/Header.jsx': lines(
        "import { useSwitchTheme as useSwitch } from '@gild-ui/react'",
        'export function Header({ themes, track }) {',
        '  const [name, setTheme] = useSwitch()',
        '  const pair = useSwitch()',
        "  const isDark = name === 'dark'",
        '  if (name === undefined || null != name) return null',
        '  setTheme(name)',
        '  const theme = themes[name]',
        "  track(name, console.log(name + '!'))",
        '  switch (name) { default: return <p title={pair[0]}>{isDark && theme && (name && 1)}</p> }',
        '}'
      ),
    }
    expect(reports(tree)).toEqual([
      'src/Header.jsx:5 SWITCH-001',
      'src/Header.jsx:8 SWITCH-001',
      'src/Header.jsx:9 SWITCH-001',
      'src/Header.jsx:10 SWITCH-001',
    ])
    const [first] = plan(tree)
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[SWITCH-001\] `name === 'dark'` reads the name `useSwitchTheme` returns\. .* This app follows the system's colour scheme \(`defaultTheme="system"`\): .* The guide: https:\/\/\S+$/
    )
  })

  it('shows the first line of a long place, cut at 60 characters', () => {
    const tree = {
      'src/Long.tsx': lines(
        HOOK,
        'export function Long() {',
        '  const [name] = useSwitchTheme()',
        "  return themesOfTheWholeApplicationWithAVeryLongName.inside.more[name ?? 'light']",
        '}'
      ),
    }
    const [report] = plan(tree)
    expect(report.kind === 'report' && report.message).toMatch(
      /^\[SWITCH-001\] `themesOfTheWholeApplicationWithAVeryLongName\.inside\.more\[\.\.\.` reads/
    )
  })

  it('reads a Vue component: its scripts, and the ref of the name', () => {
    const tree = {
      'src/Badge.vue': lines(
        '<template><p>{{ label }}</p></template>',
        '<script lang="tsx">export const a = <b /></script>',
        '<script setup lang="ts">',
        "import { useSwitchTheme } from '@gild-ui/vue'",
        "import themes from './themes'",
        'const [name] = useSwitchTheme()',
        "const label = themes[name.value ?? 'light'].colorScheme",
        '</script>'
      ),
      'src/Other.vue': lines(
        '<script>',
        "import { useSwitchTheme } from '@gild-ui/vue'",
        "const defaultTheme = 'light'",
        'const [name] = useSwitchTheme()',
        "export const label = name.value === 'dark'",
        '</script>'
      ),
    }
    expect(reports(tree)).toEqual(['src/Badge.vue:7 SWITCH-001'])
    const followed = {
      ...tree,
      'src/App.vue': lines(
        '<template><ThemeProvider :themes="themes" default-theme="system" /></template>'
      ),
    }
    expect(reports(followed)).toEqual(['src/Badge.vue:7 SWITCH-001', 'src/Other.vue:5 SWITCH-001'])
  })

  it('reads no file that does not name the hook of Gild UI, and reports one it cannot parse', () => {
    const tree = {
      'src/a.ts': lines(
        "import { useSwitchTheme } from './mine'",
        'const [name] = useSwitchTheme()',
        'themes[name]'
      ),
      'src/b.ts': lines(
        HOOK,
        'const name = useSwitchTheme',
        'themes[name]',
        'const [n] = other()',
        'themes[n]'
      ),
      'src/c.ts': lines(
        HOOK,
        "import gild from '@gild-ui/react'",
        'const [{ name }] = useSwitchTheme()',
        'const [,] = useSwitchTheme()',
        'const { 0: zero } = useSwitchTheme()',
        'const x = gild.useSwitchTheme()[0]',
        'themes[name]'
      ),
      'src/d.ts': lines(HOOK, 'const [name] = useSwitchTheme(', ''),
      'src/e.vue': lines(
        '<script>',
        "import { useSwitchTheme } from '@gild-ui/vue'",
        'const [',
        '</script>'
      ),
      'README.md': "useSwitchTheme from '@gild-ui/react'",
    }
    expect(reports(tree)).toEqual(['src/d.ts:1 PARSE', 'src/e.vue:1 PARSE'])
    const parse = plan(tree).find((change) => change.kind === 'report')
    expect(parse?.kind === 'report' && parse.message).toMatch(
      /^\[PARSE\] src\/d\.ts could not be read as source, .* The guide: https:\/\/\S+$/
    )
  })

  it('reports with a code of its own, which no item of the first step has', () => {
    expect(inventory.map(({ id }) => id)).not.toContain(NAME_CODE)
    expect(inventory.map(({ id }) => id)).not.toContain(SELECTOR_CODE)
  })
})

describe('a selector on the attribute of the switch', () => {
  const css = lines(
    '/* [data-theme="dark"] in a comment */',
    'body { margin: 0 }',
    '[data-theme="dark"] body {',
    '  color: white;',
    '}'
  )
  const source = lines(
    'export const dark = \'[data-theme="dark"] &\'',
    'export const styles = { [`[data-theme="dark"] &`]: { color: "white" }, other: "[data-mode]" }',
    'export const template = `${x} [data-theme="light"]`'
  )

  it('reports each line of a stylesheet and each string of a source file that selects on it, in an app that follows the system', () => {
    expect(
      reports({
        ...FOLLOWS,
        'src/app.css': css,
        'src/styles.ts': source,
        'src/b.scss': '[data-theme] a {}\n',
      })
    ).toEqual([
      'src/styles.ts:1 SWITCH-002',
      'src/styles.ts:2 SWITCH-002',
      'src/styles.ts:3 SWITCH-002',
      'src/app.css:3 SWITCH-002',
      'src/b.scss:1 SWITCH-002',
    ])
    const [first] = plan({ ...FOLLOWS, 'src/app.css': css })
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[SWITCH-002\] A selector on `data-theme`, the attribute of the theme switch\. .*when\('dark'\).* The guide: https:\/\/\S+$/
    )
  })

  it('reports once a line that also reads the name', () => {
    const tree = {
      ...FOLLOWS,
      'src/Mode.tsx': lines(
        HOOK,
        'export function Mode() {',
        '  const [name] = useSwitchTheme()',
        "  return name === 'dark' ? '[data-theme=\"dark\"]' : ''",
        '}'
      ),
    }
    expect(reports(tree)).toEqual(['src/Mode.tsx:4 SWITCH-001'])
  })

  it('reports nothing in an app that does not follow the system', () => {
    expect(reports({ 'src/app.css': css, 'src/styles.ts': source })).toEqual([])
  })

  it('knows an app that follows the system by a provider, ThemeScript, a property or a default of a wrapper', () => {
    const followed = [
      'export const a = <ThemeScript names={names} defaultTheme={"system"} />',
      'export const b = <Providers defaultTheme={`system`} />',
      "export const c = themeScript({ names, defaultTheme: 'system' })",
      "export function D({ defaultTheme = 'system' }) { return defaultTheme }",
    ]
    for (const text of followed) {
      expect(reports({ 'src/x.tsx': text, 'src/app.css': css })).toEqual([
        'src/app.css:3 SWITCH-002',
      ])
    }
    const named = [
      'export const a = <Providers defaultTheme="light" />',
      'export const b = <Providers defaultTheme />',
      'export const c = <Providers {...props} theme="system" />',
      'export const d = <x.Provider defaultTheme={`${x}`} />',
      "export const e = { defaultTheme: 'light', [defaultTheme]: 'system' }",
      "export function F({ defaultTheme = 'light' }) { return defaultTheme }",
      'export const g = <Providers defaultTheme={<b />} />',
      'export const h = defaultTheme(',
      'export const i = \'<Providers default-theme="system" />\'',
      'export const j = <a x:defaultTheme="system" />',
    ]
    for (const text of named) {
      expect(reports({ 'src/x.tsx': text, 'src/app.css': css })).toEqual([])
    }
  })
})
