// The registration of the app's themes (THM-006), over the files as the rest of the step leaves
// them. In the TypeScript file that exports the `defineThemes` result the step writes the
// `Register` of the core theme, as `init` does, and beside it the opt-out that keeps the style props
// taking raw values, as they did in 2.x. `Theme` is the registered theme then, so a piece of a theme
// typed with it (`const layout: Theme['layout'] = ...`) in that file, or in a file it imports, reads
// the type of the themes it is part of: each takes the type of its own scale (THM-012).
import { posix } from 'node:path'
import type { ImportDeclaration, ImportSpecifier, Node, TSIndexedAccessType } from '@babel/types'
import { createRegistration } from '#src/templates/templates'
import type { Change, DependencySection, MigrationApp } from '#src/migrate/step'
import { CORE, docsLink, inventoryFinding, STYLED_SYSTEM, STYLED_SYSTEM_VERSION } from './data'
import { applyEdits, type Edit, isSourceFile, lineAt, parseSource, walk } from './source'

const THEME = `${CORE}/theme`
const THEMES_DOCS = docsLink('packages/react/docs/theming.md#defining-and-registering-your-themes')

/** The type of each key of the theme's shape, as `@gild-ui/core/theme` exports it. */
const SCALE_TYPES: Record<string, string> = {
  name: 'string',
  defaults: 'ThemeDefaults',
  space: 'ThemeSpace',
  breakpoints: 'ThemeBreakpoints',
  layout: 'ThemeLayout',
  border: 'ThemeBorder',
  text: 'ThemeText',
  background: 'ThemeBackground',
  typography: 'ThemeTypographyVariants',
  fonts: 'ThemeFonts',
  lineHeights: 'ThemeLineHeights',
  letterSpacings: 'ThemeLetterSpacings',
  fontSizes: 'number[]',
  radii: 'ThemeRadii',
  borderWidths: 'ThemeBorderWidths',
  avatar: 'ThemeAvatarSizes',
  icon: 'ThemeIconSizes',
  skeleton: 'ThemeSkeleton',
  switch: 'ThemeSwitch',
  shadow: 'ThemeShadow',
  sizes: 'ThemeSizes',
  colorScheme: "'light' | 'dark'",
  blur: 'string',
  logoFilter: 'string',
  portraitBlend: 'string',
  portraitOpacity: 'number',
  shadows: 'string[]',
  fontWeights: 'ThemeFontWeights',
  palette: 'ThemePalette',
  zOrder: 'ThemeZOrder',
  transitions: 'ThemeTransitions',
}

/** A `declare module` of `module` with `interface Register`: the app registers it already. */
const registers = (module: string) =>
  new RegExp(String.raw`declare\s+module\s+['"]${module}['"][\s\S]*?\binterface\s+Register\b`)
const REGISTERS_THEMES = registers(THEME)
const REGISTERS_VALUES = registers(STYLED_SYSTEM)

/** The opt-out of the style props: they take raw values (`p="13px"`) beside the tokens, as in 2.x. */
const wideValues = (quote: string) => `
// Style props take raw values (p="13px") as in 2.x; remove this block and they take only your themes' tokens: ${THEMES_DOCS}
declare module ${quote}${STYLED_SYSTEM}${quote} {
  interface Register {
    values: ${quote}wide${quote}
  }
}
`

/** The file of the app a relative specifier names, as the bundler finds it, or `undefined`. */
export function resolveRelative(files: ReadonlySet<string>, from: string, specifier: string) {
  const base = posix.join(posix.dirname(from), specifier)
  const stem = base.replace(/\.[cm]?jsx?$/, '')
  return ['', '.ts', '.tsx', '.mts', '.cts', '/index.ts', '/index.tsx']
    .flatMap((ending) => [base + ending, stem + ending])
    .find((path) => files.has(path) && isSourceFile(path))
}

/** The `Theme` of the core theme a file imports: its local name, its specifier and its statement. */
function findThemeImport(body: readonly Node[]) {
  for (const statement of body) {
    if (statement.type !== 'ImportDeclaration' || statement.source.value !== THEME) continue
    for (const spec of statement.specifiers) {
      if (spec.type === 'ImportSpecifier' && (spec.imported as { name: string }).name === 'Theme')
        return { statement, spec, local: spec.local.name }
    }
  }
  return undefined
}

/** The edit that imports `names` in place of the `Theme` specifier, or beside it while it is used. */
function importEdits(
  text: string,
  statement: ImportDeclaration,
  spec: ImportSpecifier,
  names: string[],
  isThemeUsed: boolean
): Edit[] {
  const imported = new Set(
    statement.specifiers.map((item) =>
      item.type === 'ImportSpecifier' ? (item.imported as { name: string }).name : ''
    )
  )
  const prefix = spec.importKind === 'type' ? 'type ' : ''
  const added = names.filter((name) => !imported.has(name)).map((name) => prefix + name)
  if (isThemeUsed) {
    return added.length > 0
      ? [{ start: spec.end!, end: spec.end!, text: `, ${added.join(', ')}` }]
      : []
  }
  if (added.length > 0) return [{ start: spec.start!, end: spec.end!, text: added.join(', ') }]
  const { specifiers } = statement
  if (specifiers.length === 1) {
    const end = text[statement.end!] === '\r' ? statement.end! + 2 : statement.end! + 1
    return [{ start: statement.start!, end, text: '' }]
  }
  const index = specifiers.indexOf(spec)
  return index < specifiers.length - 1
    ? [{ start: spec.start!, end: specifiers[index + 1].start!, text: '' }]
    : [{ start: specifiers[index - 1].end!, end: spec.end!, text: '' }]
}

/**
 * A file whose values make the registered themes, with each `Theme['<key>']` that types a value
 * (`const x: Theme['layout']`, `satisfies Theme['palette']`, inside `Partial<...>` too) as the type
 * of that scale. A key the theme's shape does not have stays, and is reported.
 */
export function retypeThemePieces(path: string, text: string) {
  const ast = parseSource(path, text)
  const found = ast && findThemeImport(ast.program.body)
  if (!ast || !found) return { after: text, reports: [] }
  const pieces: TSIndexedAccessType[] = []
  const collect = (annotation: Node) =>
    walk(annotation, (node) => {
      if (
        node.type === 'TSIndexedAccessType' &&
        node.objectType.type === 'TSTypeReference' &&
        node.objectType.typeName.type === 'Identifier' &&
        node.objectType.typeName.name === found.local &&
        node.indexType.type === 'TSLiteralType' &&
        node.indexType.literal.type === 'StringLiteral'
      )
        pieces.push(node)
    })
  walk(ast.program, (node) => {
    if (
      node.type === 'VariableDeclarator' &&
      node.id.type === 'Identifier' &&
      node.id.typeAnnotation
    )
      collect(node.id.typeAnnotation)
    else if (node.type === 'TSSatisfiesExpression') collect(node.typeAnnotation)
  })
  const edits: Edit[] = []
  const reports: Extract<Change, { kind: 'report' }>[] = []
  const names = new Set<string>()
  for (const piece of pieces) {
    const key = (piece.indexType as { literal: { value: string } }).literal.value
    const type = Object.hasOwn(SCALE_TYPES, key) ? SCALE_TYPES[key] : undefined
    if (type) {
      edits.push({ start: piece.start!, end: piece.end!, text: type })
      if (type.startsWith('Theme')) names.add(type)
    } else {
      const { code, message } = inventoryFinding(
        'THM-012',
        `\`${found.local}['${key}']\` is a key the theme of Gild UI does not have, so it stays.`
      )
      reports.push({ kind: 'report', path, line: lineAt(text, piece.start!), code, message })
    }
  }
  if (edits.length === 0) return { after: text, reports }
  const isThemeUsed = (() => {
    let isUsed = false
    walk(ast.program, (node) => {
      if (node.type === 'ImportDeclaration') return false
      if (node.type === 'Identifier' && node.name === found.local) {
        isUsed ||= !edits.some((edit) => node.start! >= edit.start && node.start! < edit.end)
      }
    })
    return isUsed
  })()
  edits.push(
    ...importEdits(
      text,
      found.statement,
      found.spec,
      [...names].sort((a, b) => a.localeCompare(b)),
      isThemeUsed
    )
  )
  return { after: applyEdits(text, edits), reports }
}

/** Where the step registers the themes: the file that exports the `defineThemes` result, by that name. */
export interface Registrable {
  path: string
  binding: string
}

/**
 * The registration, and the files of the themes retyped: in the TypeScript file that exports the
 * `defineThemes` result, unless a file of the app declares the core theme's `Register` already. The
 * item that asks for it (THM-006) goes once the themes are registered, or in JavaScript. A file is
 * edited in the change the step has for it already.
 */
export function planRegistration(
  app: MigrationApp,
  changes: Change[],
  registrable: Registrable | undefined,
  section: DependencySection
): Change[] {
  const edited = new Map(
    changes.flatMap((change) => (change.kind === 'edit' ? [[change.path, change.after]] : []))
  )
  const read = (path: string) => edited.get(path) ?? app.readFile(path) ?? ''
  const files = app.listFiles()
  const sources = files.filter(isSourceFile).map(read)
  const isRegistered = sources.some((source) => REGISTERS_THEMES.test(source))
  if (!registrable && !isRegistered) return changes
  const kept = changes.filter((change) => change.kind !== 'report' || change.code !== 'THM-006')
  if (!registrable || isRegistered || !/\.[cm]?tsx?$/.test(registrable.path)) return kept
  const write = (path: string, after: string) => {
    const earlier = kept.find((change) => change.kind === 'edit' && change.path === path)
    if (earlier?.kind === 'edit') earlier.after = after
    else kept.push({ kind: 'edit', path, after })
  }
  // The file of the themes and the files it imports by a relative path: what their values are.
  const listed = new Set(files)
  const text = read(registrable.path)
  const imported = [...text.matchAll(/\bfrom\s+(['"])(\.{1,2}\/[^'"]+)\1/g)].flatMap(
    ([, , specifier]) => resolveRelative(listed, registrable.path, specifier) ?? []
  )
  for (const path of new Set([registrable.path, ...imported])) {
    const { after, reports } = retypeThemePieces(path, read(path))
    if (after !== read(path)) write(path, after)
    edited.set(path, after)
    kept.push(...reports)
  }
  const source = read(registrable.path)
  // The file imports `defineThemes` from the core theme: its quotes are the file's.
  const quote = /(['"])@gild-ui\/core\/theme\1/.exec(source)![1]
  const isWide = !sources.some((item) => REGISTERS_VALUES.test(item))
  const added = createRegistration(registrable.binding, quote) + (isWide ? wideValues(quote) : '')
  const lineBreak = source.includes('\r\n') ? '\r\n' : '\n'
  write(registrable.path, `${source.trimEnd()}${lineBreak}${added.replaceAll('\n', lineBreak)}`)
  // The opt-out augments the style props' package: the app names it, so it resolves, at exactly the
  // version Gild UI pins, so the registration reaches the copy Gild UI reads.
  const { dependencies, devDependencies } = app.packageJson
  if (isWide && !dependencies?.[STYLED_SYSTEM] && !devDependencies?.[STYLED_SYSTEM]) {
    kept.push({
      kind: 'dependency',
      action: 'add',
      name: STYLED_SYSTEM,
      range: STYLED_SYSTEM_VERSION,
      section,
    })
  }
  return kept
}
