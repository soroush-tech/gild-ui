// The first step: an app on @soroush.tech/design-system 2.x moves to Gild UI 0.1.0. What changes,
// and what is left to people, is the inventory in `inventory/` (see README.md here); this file
// reads each file of the app once, makes the edits the inventory marks mechanical, and reports
// the rest with its file and line.
import type { Change, MigrationApp, MigrationStep } from '#src/migrate/step'
import { BaseThemeMigrator } from './baseTheme'
import { docsLink, finding, OLD_PACKAGES, RELEVANT } from './data'
import { planManifest, sectionOf, type AppFacts } from './dependencies'
import { detectInSource, detectInText } from './detect'
import { planGlobalStyles } from './globals'
import { ImportEditor, type FileReport } from './imports'
import { Names } from './names'
import { isPending } from './pending'
import { planSlotProps } from './slots'
import { applyEdits, isSourceFile, parseSource, shiftLine } from './source'
import { readStartTheme } from './start'
import { StyleLifter } from './styles'
import { planRegistration, type Registrable } from './register'
import { planServerExtraction } from './server'
import { planSetup, type ThemesFile } from './setup'
import { ThemeMigrator, type CollectedThemes } from './theme'

const CONFIG_FILE =
  /(?:^|\/)(?:tsconfig[^/]*\.json|jsconfig\.json|babel\.config\.[cm]?js|\.babelrc)$/

const CREATE_THEME = /\bcreateTheme\s*\(/

interface FileResult {
  after: string
  reports: FileReport[]
  modules: string[]
  /** The old packages the file reads a file of by another path (IMP-INSIDE). */
  readsInside?: Set<string>
  collected?: CollectedThemes
  /** The name the file exports its `defineThemes` result as. */
  registrable?: string
  /** The theme the file's provider starts in, by the name of its key. */
  start?: string
}

/** The changes to one source file: its text after the step, what it reports, and the modules it imports. */
function planSource(
  path: string,
  text: string,
  listed: ReadonlySet<string>,
  isOnlyThemeFile: boolean
): FileResult {
  const ast = parseSource(path, text)
  if (!ast) {
    const { code, message } = finding(
      'PARSE',
      `${path} could not be read as TypeScript or JavaScript, so nothing in it was moved: change its imports of the old packages by hand (the inventory in the migration guide lists every path), and its styles, as the other files'.`
    )
    return { after: text, reports: [{ line: 1, code, message }], modules: [] }
  }
  const names = new Names(ast)
  const imports = new ImportEditor(text, ast, names, listed)
  const styles = new StyleLifter(text, ast, imports, names)
  const theme = new ThemeMigrator(text, ast, imports, names, isOnlyThemeFile)
  theme.dropUnused()
  const slots = planSlotProps(text, ast, imports)
  const server = planServerExtraction(text, ast, imports, names)
  const globals = planGlobalStyles(text, ast, imports, names, /\.[cm]?tsx?$/.test(path))
  const base = new BaseThemeMigrator(text, ast, imports, names)
  // The imports are rendered once for where they end, then again once `baseTheme` has settled
  // what it imports.
  imports.collectEdits()
  const others = [
    ...styles.collectEdits(imports.importsEnd),
    ...theme.edits,
    ...slots.edits,
    ...server.edits,
    ...globals.edits,
  ]
  base.settle(others)
  const edits = [...imports.collectEdits(), ...others, ...base.edits]
  // Each report on the line it is on in the file the step leaves, which is what a person opens.
  const reports = [
    ...imports.reports,
    ...styles.reports,
    ...theme.reports,
    ...slots.reports,
    ...detectInSource(text, ast, imports, new Set([...server.handled, ...globals.handled])),
    ...detectInText(text),
  ].map((report) => ({ ...report, line: shiftLine(text, edits, report.line) }))
  // What the step writes has `\n`; a file with `\r\n` stays so.
  const after = applyEdits(text, edits)
  const body = text.includes('\r\n') ? after.replace(/\r?\n/g, '\r\n') : after
  return {
    after: body,
    reports,
    modules: [...imports.modules],
    readsInside: imports.readsInside,
    collected: theme.collected,
    registrable: theme.registrable,
    start: readStartTheme(ast),
  }
}

/** What the step does to one file of the app, what it learns of the app from it, and the text it leaves. */
function planFile(
  path: string,
  text: string,
  facts: AppFacts,
  isOnlyThemeFile: boolean
): {
  changes: Change[]
  result: FileResult
} {
  const isSource = isSourceFile(path)
  const result: FileResult = isSource
    ? planSource(path, text, facts.listed, isOnlyThemeFile)
    : { after: text, reports: detectInText(text), modules: [] }
  // What a file names once the step is done with it: a package it still names is still needed.
  facts.sources.push(result.after)
  for (const module of result.modules) facts.modules.add(module)
  for (const name of result.readsInside ?? []) facts.inside.add(name)
  const changes: Change[] = []
  if (result.after !== text) changes.push({ kind: 'edit', path, after: result.after })
  const reports = [...result.reports].sort((a, b) => a.line - b.line)
  for (const { line, code, message } of reports)
    changes.push({ kind: 'report', path, line, code, message })
  return { changes, result }
}

/** Whether a file of the app already configures the engine, as a setup module does. */
const hasSetup = (app: MigrationApp) =>
  app
    .listFiles()
    .some((path) => isSourceFile(path) && /serverTheme\s*:/.test(app.readFile(path) ?? ''))

/**
 * The setup module and its wiring, over the files as the step leaves them: an entry the step
 * edited already gets its call in the same text, as one edit.
 */
function planSetupChanges(
  app: MigrationApp,
  themes: ThemesFile | undefined,
  changes: Change[],
  start: string | undefined
): Change[] {
  if (!themes && hasSetup(app)) return []
  const edited = new Map(
    changes.flatMap((change) => (change.kind === 'edit' ? [[change.path, change.after]] : []))
  )
  const read = (path: string) => edited.get(path) ?? app.readFile(path)
  const planned: Change[] = []
  for (const change of planSetup(app, themes, read, start)) {
    const earlier =
      change.kind === 'edit'
        ? changes.find((item) => item.kind === 'edit' && item.path === change.path)
        : undefined
    if (earlier?.kind === 'edit' && change.kind === 'edit') earlier.after = change.after
    else planned.push(change)
  }
  return planned
}

function plan(app: MigrationApp): Change[] {
  const changes: Change[] = []
  const { dependencies, devDependencies } = app.packageJson
  const listed = new Set<string>(
    OLD_PACKAGES.filter((name) => dependencies?.[name] ?? devDependencies?.[name])
  )
  const facts: AppFacts = { modules: new Set(), sources: [], listed, inside: new Set() }
  let themes: ThemesFile | undefined
  let start: string | undefined
  let registrable: Registrable | undefined
  // An app whose `createTheme` calls are all in one file: a single theme there is the app's theme.
  const themeFiles = app
    .listFiles()
    .filter((path) => isSourceFile(path) && CREATE_THEME.test(app.readFile(path) ?? ''))
  for (const path of app.listFiles()) {
    if (!isSourceFile(path) && !CONFIG_FILE.test(path)) continue
    const text = app.readFile(path)
    if (text === undefined || !RELEVANT.test(text)) continue
    const isOnlyThemeFile = themeFiles.length === 1 && themeFiles[0] === path
    const { changes: fileChanges, result } = planFile(path, text, facts, isOnlyThemeFile)
    changes.push(...fileChanges)
    start ??= result.start
    if (result.collected && !themes) {
      themes = { path, source: result.after, collected: result.collected }
    }
    if (result.registrable && !registrable) registrable = { path, binding: result.registrable }
  }
  const manifest = planManifest(
    app.packageJson,
    app.readFile('package.json')!,
    facts,
    app.readFile('.npmrc')
  )
  changes.push(...manifest.changes)
  for (const { line, code, message } of manifest.reports)
    changes.push({ kind: 'report', path: 'package.json', line, code, message })
  changes.push(...planSetupChanges(app, themes, changes, start))
  const section = sectionOf(app.packageJson, '@soroush.tech/design-system') ?? 'dependencies'
  return planRegistration(app, changes, registrable, section)
}

export const step: MigrationStep = {
  id: 'gild-ui-0.1.0',
  from: { package: '@soroush.tech/design-system', range: '2.x' },
  to: { package: '@gild-ui/react', version: '0.1.0' },
  summary:
    'imports move to @gild-ui/*, css and style become StyleSheet entries, the theme gets defineThemes, and the previous engine goes',
  followUp: `Then run your type check and your tests, and look at the screens: some colours, layouts, types and test results changed, and the files it created have no tests. What to check: ${docsLink('packages/cli/docs/command-line.md#what-to-check-once-the-app-runs')}`,
  isPending,
  plan,
}
