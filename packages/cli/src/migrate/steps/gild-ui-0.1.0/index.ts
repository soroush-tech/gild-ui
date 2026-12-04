// The first step: an app on @soroush.tech/design-system 2.x moves to Gild UI 0.1.0. What changes,
// and what is left to people, is the inventory in `inventory/` (see README.md here); this file
// reads each file of the app once, makes the edits the inventory marks mechanical, and reports
// the rest with its file and line.
import type { Change, MigrationApp, MigrationStep } from '../../step'
import { finding, RELEVANT } from './data'
import { planManifest, type AppFacts } from './dependencies'
import { detectInSource, detectInText } from './detect'
import { ImportEditor, type FileReport } from './imports'
import { Names } from './names'
import { planSlotProps } from './slots'
import { applyEdits, isSourceFile, parseSource, shiftLine } from './source'
import { readStartTheme } from './start'
import { StyleLifter } from './styles'
import { planSetup, type ThemesFile } from './setup'
import { ThemeMigrator, type CollectedThemes } from './theme'

const CONFIG_FILE =
  /(?:^|\/)(?:tsconfig[^/]*\.json|jsconfig\.json|babel\.config\.[cm]?js|\.babelrc)$/

interface FileResult {
  after: string
  reports: FileReport[]
  modules: string[]
  collected?: CollectedThemes
  /** The theme the file's provider starts in, by the name of its key. */
  start?: string
}

/** The changes to one source file: its text after the step, what it reports, and the modules it imports. */
function planSource(path: string, text: string): FileResult {
  const ast = parseSource(path, text)
  if (!ast) {
    const { code, message } = finding(
      'PARSE',
      `${path} could not be read as TypeScript or JavaScript, so nothing in it was moved: change its imports of the old packages by hand (the inventory in the migration guide lists every path), and its styles, as the other files'.`
    )
    return { after: text, reports: [{ line: 1, code, message }], modules: [] }
  }
  const names = new Names(ast)
  const imports = new ImportEditor(text, ast, names)
  const styles = new StyleLifter(text, ast, imports, names)
  const theme = new ThemeMigrator(text, ast, imports, names)
  theme.dropUnused()
  const slots = planSlotProps(text, ast, imports)
  const edits = [
    ...imports.collectEdits(),
    ...styles.collectEdits(imports.importsEnd),
    ...theme.edits,
    ...slots.edits,
  ]
  // Each report on the line it is on in the file the step leaves, which is what a person opens.
  const reports = [
    ...imports.reports,
    ...styles.reports,
    ...theme.reports,
    ...slots.reports,
    ...detectInSource(text, ast, imports),
    ...detectInText(text),
  ].map((report) => ({ ...report, line: shiftLine(text, edits, report.line) }))
  // What the step writes has `\n`; a file with `\r\n` stays so.
  const after = applyEdits(text, edits)
  const body = text.includes('\r\n') ? after.replace(/\r?\n/g, '\r\n') : after
  return {
    after: body,
    reports,
    modules: [...imports.modules],
    collected: theme.collected,
    start: readStartTheme(ast),
  }
}

/** What the step does to one file of the app, what it learns of the app from it, and the text it leaves. */
function planFile(
  path: string,
  text: string,
  facts: AppFacts
): {
  changes: Change[]
  collected: CollectedThemes | undefined
  after: string
  start: string | undefined
} {
  const isSource = isSourceFile(path)
  const result: FileResult = isSource
    ? planSource(path, text)
    : { after: text, reports: detectInText(text), modules: [] }
  // What a file names once the step is done with it: a package it still names is still needed.
  facts.sources.push(result.after)
  for (const module of result.modules) facts.modules.add(module)
  const changes: Change[] = []
  if (result.after !== text) changes.push({ kind: 'edit', path, after: result.after })
  const reports = [...result.reports].sort((a, b) => a.line - b.line)
  for (const { line, code, message } of reports)
    changes.push({ kind: 'report', path, line, code, message })
  return { changes, collected: result.collected, after: result.after, start: result.start }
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
  const facts: AppFacts = { modules: new Set(), sources: [] }
  let themes: ThemesFile | undefined
  let start: string | undefined
  for (const path of app.listFiles()) {
    if (!isSourceFile(path) && !CONFIG_FILE.test(path)) continue
    const text = app.readFile(path)
    if (text === undefined || !RELEVANT.test(text)) continue
    const planned = planFile(path, text, facts)
    changes.push(...planned.changes)
    start ??= planned.start
    if (planned.collected && !themes) {
      themes = { path, source: planned.after, collected: planned.collected }
    }
  }
  const manifest = planManifest(app.packageJson, app.readFile('package.json')!, facts)
  changes.push(...manifest.changes)
  for (const { line, code, message } of manifest.reports)
    changes.push({ kind: 'report', path: 'package.json', line, code, message })
  changes.push(...planSetupChanges(app, themes, changes, start))
  return changes
}

export const step: MigrationStep = {
  id: 'gild-ui-0.1.0',
  from: { package: '@soroush.tech/design-system', range: '2.x' },
  to: { package: '@gild-ui/react', version: '0.1.0' },
  summary:
    'imports move to @gild-ui/*, css and style become StyleSheet entries, the theme gets defineThemes, and the previous engine goes',
  plan,
}
