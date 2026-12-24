// Gild UI 0.4 moved the style registry of the Next.js App Router out of `@gild-ui/react`: the entry
// `@gild-ui/react/next` is gone, and `StyleRegistry` is the package `@gild-ui/next`, released with the
// family at its version. The step rewrites the path of every import of the old entry in an app's
// sources (a static or dynamic import, an `export ... from`, a `require()`, a test's `vi.mock()`, a
// type's `import()`), keeping the quote the file wrote, and, when it rewrote one, adds `@gild-ui/next`
// to package.json in the range style of `@gild-ui/react`. The old path anywhere else in code is
// reported: only a person knows what it is there for.
import type { Node, StringLiteral, TemplateLiteral } from '@babel/types'
import type { Change, DependencySection, MigrationApp } from '#src/migrate/step'
import { rangeFor } from '#src/migrate/versions'
import { docsLink } from '../gild-ui-0.1.0/data'
import {
  applyEdits,
  isSourceFile,
  lineAt,
  parseSource,
  walk,
  type Edit,
} from '../gild-ui-0.1.0/source'

export const NEXT_PACKAGE = '@gild-ui/next'
/** The entry of `@gild-ui/react` that held the registry up to 0.3. */
export const OLD_ENTRY = '@gild-ui/react/next'
/** The code of the report items. */
export const NEXT_CODE = 'NEXT-001'

const VERSION = '0.4.0'
const REACT = '@gild-ui/react'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')
const FIX = `Gild UI 0.4 has the style registry of the Next.js App Router in a package of its own: \`StyleRegistry\` is imported from \`${NEXT_PACKAGE}\`, and an app that imports it lists \`${NEXT_PACKAGE}\` at the version of \`${REACT}\`.`

/** The calls whose first argument is a module: `require()`, `require.resolve()` and the mocks of a test runner. */
const MODULE_METHODS = new Set([
  'mock',
  'doMock',
  'unmock',
  'importActual',
  'requireActual',
  'resolve',
])

/** A string, or a template with no value in it, and its text. */
type Text = StringLiteral | TemplateLiteral

const textOf = (node: Node): string | undefined => {
  if (node.type === 'StringLiteral') return node.value
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
    return node.quasis[0].value.raw
  }
  return undefined
}

/** Whether `callee`, called with a module as its first argument, reads that module. */
function isModuleCall(callee: Node): boolean {
  if (callee.type === 'Identifier') return callee.name === 'require'
  if (callee.type !== 'MemberExpression' || callee.computed) return false
  return callee.property.type === 'Identifier' && MODULE_METHODS.has(callee.property.name)
}

/** Whether `node`, a string inside `parent`, is where a module is named. */
function isModulePosition(node: Node, parent: Node): boolean {
  switch (parent.type) {
    case 'ImportDeclaration':
    case 'ExportNamedDeclaration':
    case 'ExportAllDeclaration':
    case 'ImportExpression':
    case 'TSImportType':
      return parent.source === node
    case 'CallExpression':
      return parent.arguments[0] === node && isModuleCall(parent.callee)
    case 'TSExternalModuleReference':
      return parent.expression === node
    case 'TSModuleDeclaration':
      return parent.id === node
    default:
      return false
  }
}

/** The rewrites and the reports of one source file that names the old entry. */
function planFile(path: string, text: string): { change?: Change; reports: Change[] } {
  const ast = parseSource(path, text)
  if (!ast) {
    const message = `[PARSE] ${path} could not be read as source, so its imports of \`${OLD_ENTRY}\` were not rewritten: replace each with \`${NEXT_PACKAGE}\` by hand. ${FIX} The guide: ${GUIDE}`
    return { reports: [{ kind: 'report', path, line: 1, code: 'PARSE', message }] }
  }
  const edits: Edit[] = []
  const reports: Change[] = []
  walk(ast.program, (node, ancestors) => {
    if (node.type !== 'StringLiteral' && node.type !== 'TemplateLiteral') return
    const written = text.slice(node.start!, node.end!)
    if (textOf(node) === OLD_ENTRY && isModulePosition(node, ancestors.at(-1)!)) {
      const quote = written[0]
      edits.push({ start: node.start!, end: node.end!, text: `${quote}${NEXT_PACKAGE}${quote}` })
    } else if (written.includes(OLD_ENTRY)) {
      reports.push(reportAt(path, text, node))
    }
  })
  return {
    change: edits.length > 0 ? { kind: 'edit', path, after: applyEdits(text, edits) } : undefined,
    reports,
  }
}

function reportAt(path: string, text: string, node: Text): Change {
  const message = `[${NEXT_CODE}] \`${text.slice(node.start!, node.end!)}\` names \`${OLD_ENTRY}\` where migrate does not rewrite it: if it is the module of the registry, write \`${NEXT_PACKAGE}\` in its place. ${FIX} The guide: ${GUIDE}`
  return { kind: 'report', path, line: lineAt(text, node.start!), code: NEXT_CODE, message }
}

/** The section `@gild-ui/react` is in, where `@gild-ui/next` goes. */
const sectionOf = ({ packageJson }: MigrationApp): DependencySection =>
  packageJson.dependencies?.[REACT] === undefined &&
  packageJson.devDependencies?.[REACT] !== undefined
    ? 'devDependencies'
    : 'dependencies'

/** The imports of `@gild-ui/react/next` rewritten to `@gild-ui/next`, the package added, and what is left to a person. */
export function planNext(app: MigrationApp): Change[] {
  const planned = app
    .listFiles()
    .filter(isSourceFile)
    .flatMap((path) => {
      const text = app.readFile(path)!
      return text.includes(OLD_ENTRY) ? [planFile(path, text)] : []
    })
  const edits = planned.flatMap(({ change }) => (change ? [change] : []))
  const { dependencies, devDependencies } = app.packageJson
  const isListed =
    dependencies?.[NEXT_PACKAGE] !== undefined || devDependencies?.[NEXT_PACKAGE] !== undefined
  const added: Change[] =
    edits.length > 0 && !isListed
      ? [
          {
            kind: 'dependency',
            action: 'add',
            name: NEXT_PACKAGE,
            range: rangeFor(app, NEXT_PACKAGE, VERSION, REACT),
            section: sectionOf(app),
          },
        ]
      : []
  return [...edits, ...added, ...planned.flatMap(({ reports }) => reports)]
}
