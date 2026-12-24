// The command line of Gild UI moved with 0.3: its package is `@gild-ui/cli` (it was
// `@soroush.design/cli`, which stays at 0.3.2), released with the family at its version; its bin,
// `soroush-design`, is the same. The step moves the dependency, and reports each place that runs the
// command line by its former package: a script of package.json, or a line of another file.
import type { Change, DependencySection, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { lineAt } from '../gild-ui-0.1.0/source'
import { rangeFor } from '#src/migrate/versions'
import { FORMER_CLI_MARKER } from '#src/templates/templates'
import { LOCKFILES } from './mcp'

export const CLI_PACKAGE = '@gild-ui/cli'
const CLI_VERSION = '0.3.0'
export const OLD_CLI_PACKAGE = '@soroush.design/cli'

/** The code of the report items, a kind of its own. */
export const CLI_CODE = 'CLI-001'

const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-02-to-03')
const FIX = `The command line is \`${CLI_PACKAGE}\` now, released with Gild UI at its version (\`${OLD_CLI_PACKAGE}\` stays at 0.3.2): write \`npx ${CLI_PACKAGE}\` in its place. Its bin, \`soroush-design\`, is the same.`

/** The former package inside a longer text. */
const OLD_CLI_TEXT = /@soroush\.design\/cli(?![\w-])/

const report = (path: string, line: number, where: string): Change => ({
  kind: 'report',
  path,
  line,
  code: CLI_CODE,
  message: `[${CLI_CODE}] ${where} runs the command line by its former package. ${FIX} The guide: ${GUIDE}`,
})

/** The former package goes, and `@gild-ui/cli` takes its place, in its section and range style. */
function planDependency(app: MigrationApp): Change[] {
  const { packageJson } = app
  const sections: DependencySection[] = ['dependencies', 'devDependencies']
  const section = sections.find((name) => packageJson[name]?.[OLD_CLI_PACKAGE] !== undefined)
  if (!section) return []
  const remove: Change = { kind: 'dependency', action: 'remove', name: OLD_CLI_PACKAGE }
  const hasNew = sections.some((name) => packageJson[name]?.[CLI_PACKAGE] !== undefined)
  if (hasNew) return [remove]
  const range = rangeFor(app, CLI_PACKAGE, CLI_VERSION, OLD_CLI_PACKAGE)
  return [remove, { kind: 'dependency', action: 'add', name: CLI_PACKAGE, range, section }]
}

/** Each script of package.json that runs the former package. */
function planScripts({ packageJson, readFile }: MigrationApp): Change[] {
  const text = readFile('package.json')!
  const scriptsAt = text.indexOf('"scripts"')
  return Object.entries(packageJson.scripts ?? {})
    .filter(([, script]) => OLD_CLI_TEXT.test(script))
    .map(([name]) =>
      report(
        'package.json',
        lineAt(text, text.indexOf(JSON.stringify(name), scriptsAt)),
        `The script \`${name}\``
      )
    )
}

/**
 * Every line of another file of the app that names the former package. The first line of a file init
 * wrote under that package (`FORMER_CLI_MARKER`) names it and runs nothing: init still knows the file by
 * it, so only the rest of that line is read.
 */
function planOtherFile(path: string, text: string): Change[] {
  if (text.includes('\u0000')) return []
  return text.split('\n').flatMap((line, index) => {
    const read =
      index === 0 && line.startsWith(FORMER_CLI_MARKER)
        ? line.slice(FORMER_CLI_MARKER.length)
        : line
    return OLD_CLI_TEXT.test(read) ? [report(path, index + 1, 'This line')] : []
  })
}

/** What the move of the command line changes in the app, and what it leaves to a person. */
export function planCli(app: MigrationApp): Change[] {
  const others = app
    .listFiles()
    .filter((path) => path !== 'package.json' && !LOCKFILES.has(path.split('/').at(-1)!))
  return [
    ...planDependency(app),
    ...planScripts(app),
    ...others.flatMap((path) => planOtherFile(path, app.readFile(path)!)),
  ]
}
