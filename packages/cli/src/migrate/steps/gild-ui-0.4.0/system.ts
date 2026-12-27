// Gild UI 0.4 (UmberStyle 0.23) names `'system'` in the switch of a set of themes: the name
// `useSwitchTheme` returns is `'system'` while the switch follows the system's colour scheme, and its type,
// and the one `setTheme` takes, include it. 0.3 never gave `'system'`: under `defaultTheme="system"` the
// name was the theme the system picked, which the theme script also wrote on `<html>`; 0.4 writes nothing
// there while nothing is chosen. Only a person knows what each place meant, so the step reports, and
// edits nothing:
//
// - `SWITCH-001`: where the name reads a theme (`themes[name]`) or a switch goes over the names and
//   returns for each, with no case for `'system'`: in TypeScript neither type-checks any more. In an app
//   that follows the system (`defaultTheme="system"` anywhere in its code), every read of the name but
//   giving it back to `setTheme` or comparing it with `undefined`, in TypeScript or not, cast or not: the
//   value is `'system'` there now.
// - `SWITCH-002`: in an app that follows the system, a selector on the attribute of the switch
//   (`[data-theme="dark"]`) in a stylesheet or a string of a source file, which matches nothing while
//   nothing is chosen.
import type { File, Node, SwitchStatement } from '@babel/types'
import type { Change, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { isSourceFile, lineAt, nameOfKey, parseSource, walk } from '../gild-ui-0.1.0/source'

/** The code of the report items of the name. */
export const NAME_CODE = 'SWITCH-001'
/** The code of the report items of a selector on the attribute. */
export const SELECTOR_CODE = 'SWITCH-002'

const HOOK = 'useSwitchTheme'
const SYSTEM = 'system'
const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-03-to-04')
const NAME_FIX =
  "Gild UI 0.4 names 'system' in the switch: while it follows the system's colour scheme the name is 'system', and the type of the name includes it. Leave 'system' out first (`name === 'system' ? ... : themes[name]`), or read the theme shown with useTheme() (its `colorScheme`)."
const FOLLOWS =
  "This app follows the system's colour scheme (`defaultTheme=\"system\"`): there 0.3 gave the name of the theme the system picked, and 0.4 gives 'system' until a theme is chosen."
const SELECTOR_FIX =
  "Under `defaultTheme=\"system\"` Gild UI 0.4 writes nothing on <html> while nothing is chosen (0.3 wrote the theme the system picked), so this selector matches nothing then: style it with when('dark') or whenScheme('dark') of the platform's /css entry, or add the same rules under `@media (prefers-color-scheme: dark)` for `:root:not([data-theme])`."
/** The extensions of a stylesheet, whose selectors are read as text. */
const STYLESHEET = /\.(?:css|scss|sass|less|styl|pcss)$/
const SELECTOR = '[data-theme'
/** How a setting of a component names the default theme: `defaultTheme="system"`, `default-theme="system"`. */
const VUE_DEFAULT = /\b(?:defaultTheme|default-theme)\s*=\s*["']system["']/

/** One script of a file: its text and tree, how many lines it is below the top of the file, and its language. */
interface Script {
  text: string
  ast: File
  offset: number
  isTypeScript: boolean
}

const SCRIPTS = /<script\b([^>]*)>([\s\S]*?)<\/script>/g

/** The scripts of a file: the file itself, or each `<script>` of a Vue component; `undefined` when one does not parse. */
function scriptsOf(path: string, text: string): Script[] | undefined {
  if (!path.endsWith('.vue')) {
    const ast = parseSource(path, text)
    return ast && [{ text, ast, offset: 0, isTypeScript: /\.[cm]?tsx?$/.test(path) }]
  }
  const scripts: Script[] = []
  for (const match of text.matchAll(SCRIPTS)) {
    const lang = /\blang\s*=\s*["']?(\w+)/.exec(match[1])?.[1]
    const isTypeScript = lang === 'ts' || lang === 'tsx'
    // `<T>value` is a cast in TypeScript, so JSX is read only where the script's language has it.
    const ast = parseSource(`${path}.${lang === 'ts' ? 'ts' : 'tsx'}`, match[2])
    if (!ast) return undefined
    const start = match.index + match[0].indexOf('>') + 1
    scripts.push({ text: match[2], ast, offset: lineAt(text, start) - 1, isTypeScript })
  }
  return scripts
}

/** The text of a string, or of a template with no value in it. */
function textOf(node: Node | null | undefined): string | undefined {
  if (node?.type === 'StringLiteral') return node.value
  if (node?.type === 'TemplateLiteral' && node.expressions.length === 0) {
    return node.quasis[0].value.raw
  }
  return undefined
}

/** Whether a node of a script sets the default theme to `'system'`: an attribute, a property, or a parameter's default. */
function isSystemDefault(node: Node): boolean {
  if (node.type === 'JSXAttribute') {
    if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'defaultTheme') return false
    const { value } = node
    const given = value?.type === 'JSXExpressionContainer' ? value.expression : value
    return textOf(given) === SYSTEM
  }
  if (node.type !== 'ObjectProperty' || node.computed || nameOfKey(node.key) !== 'defaultTheme')
    return false
  const value = node.value.type === 'AssignmentPattern' ? node.value.right : node.value
  return textOf(value) === SYSTEM
}

/** Whether any file of the app sets the default theme of a provider (or of its own wrapper) to `'system'`. */
function followsSystem(files: readonly { path: string; text: string }[]): boolean {
  return files.some(({ path, text }) => {
    if (!text.includes('defaultTheme') && !text.includes('default-theme')) return false
    if (path.endsWith('.vue') && VUE_DEFAULT.test(text)) return true
    let found = false
    for (const { ast } of scriptsOf(path, text) ?? []) {
      walk(ast.program, (node) => {
        if (isSystemDefault(node)) found = true
        return !found
      })
    }
    return found
  })
}

/** The names a script imports `useSwitchTheme` under, and its namespace imports, from Gild UI. */
function readImports(ast: File) {
  const hooks = new Set<string>()
  const namespaces = new Set<string>()
  for (const statement of ast.program.body) {
    if (statement.type !== 'ImportDeclaration' || !statement.source.value.startsWith('@gild-ui/'))
      continue
    for (const specifier of statement.specifiers) {
      if (specifier.type === 'ImportNamespaceSpecifier') namespaces.add(specifier.local.name)
      else if (specifier.type === 'ImportSpecifier' && nameOfKey(specifier.imported) === HOOK) {
        hooks.add(specifier.local.name)
      }
    }
  }
  return { hooks, namespaces }
}

/** How a variable holds the switch: its name alone (`[name]`), or the pair (`const pair = ...`, read as `pair[0]`). */
interface Binding {
  name: string
  isPair: boolean
  /** The name of `setTheme`, when the pattern binds it. */
  setter?: string
  /** The function (or the program) the variable is declared in. */
  scope: Node
}

const FUNCTIONS = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
  'ObjectMethod',
  'ClassMethod',
])

/** The variables of a script that hold what `useSwitchTheme()` returns. */
function readBindings(ast: File): Binding[] {
  const { hooks, namespaces } = readImports(ast)
  if (hooks.size === 0 && namespaces.size === 0) return []
  const isHook = (callee: Node) =>
    callee.type === 'Identifier'
      ? hooks.has(callee.name)
      : callee.type === 'MemberExpression' &&
        !callee.computed &&
        callee.object.type === 'Identifier' &&
        namespaces.has(callee.object.name) &&
        nameOfKey(callee.property) === HOOK
  const bindings: Binding[] = []
  walk(ast.program, (node, ancestors) => {
    if (node.type !== 'VariableDeclarator' || node.init?.type !== 'CallExpression') return
    if (!isHook(node.init.callee)) return
    const scope = ancestors.findLast((ancestor) => FUNCTIONS.has(ancestor.type)) ?? ast.program
    const { id } = node
    if (id.type === 'Identifier') {
      bindings.push({ name: id.name, isPair: true, scope })
      return
    }
    if (id.type !== 'ArrayPattern') return
    const [first, second] = id.elements
    const name = first?.type === 'AssignmentPattern' ? first.left : first
    if (name?.type !== 'Identifier') return
    const setter = second?.type === 'Identifier' ? second.name : undefined
    bindings.push({ name: name.name, isPair: false, setter, scope })
  })
  return bindings
}

/** The patterns a function declares its own variables with: its parameters, and the variables of its body. */
function patternsOf(node: Node): Node[] {
  if (
    node.type !== 'FunctionDeclaration' &&
    node.type !== 'FunctionExpression' &&
    node.type !== 'ArrowFunctionExpression' &&
    node.type !== 'ObjectMethod' &&
    node.type !== 'ClassMethod'
  ) {
    return []
  }
  const statements = node.body.type === 'BlockStatement' ? node.body.body : []
  return [
    ...node.params,
    ...statements.flatMap((statement) =>
      statement.type === 'VariableDeclaration' ? statement.declarations.map(({ id }) => id) : []
    ),
  ]
}

/** The names a pattern binds: `name`, `[name = 'light']`, `{ a: name, ...rest }`, not the defaults it reads. */
function namesOf(pattern: Node): string[] {
  switch (pattern.type) {
    case 'Identifier':
      return [pattern.name]
    case 'AssignmentPattern':
      return namesOf(pattern.left)
    case 'RestElement':
      return namesOf(pattern.argument)
    case 'ArrayPattern':
      return pattern.elements.flatMap((element) => (element ? namesOf(element) : []))
    case 'ObjectPattern':
      return pattern.properties.flatMap((property) =>
        namesOf(property.type === 'ObjectProperty' ? property.value : property)
      )
    default:
      return []
  }
}

/** Whether a function declares `name` itself: as a parameter, or a variable of its body. */
const declares = (node: Node, name: string): boolean =>
  patternsOf(node).some((pattern) => namesOf(pattern).includes(name))

/** Whether an identifier, inside `parent`, is a read of a variable, not a key, a property or a declaration. */
function isRead(node: Node, parent: Node): boolean {
  switch (parent.type) {
    case 'MemberExpression':
    case 'OptionalMemberExpression':
      return parent.object === node || parent.computed
    case 'ObjectProperty':
      return parent.value === node
    case 'VariableDeclarator':
      return parent.init === node
    case 'AssignmentPattern':
      return parent.right === node
    case 'ArrayPattern':
      return false
    default:
      return true
  }
}

/** Whether `parent` passes the value of `node` on as it is: `name!`, `name ?? 'light'`, `name satisfies Name`. */
const isWrapper = (parent: Node, node: Node) =>
  parent.type === 'TSNonNullExpression' ||
  parent.type === 'TSSatisfiesExpression' ||
  (parent.type === 'LogicalExpression' && parent.left === node && parent.operator !== '&&')

/** Whether `parent` casts its value to another type: `name as Name`, `<Name>name`. */
const isCastOf = (parent: Node) =>
  parent.type === 'TSAsExpression' || parent.type === 'TSTypeAssertion'

/** A read of the name with the wrappers it stays the name through, the node above them, and whether one was a cast. */
function climb(read: Node, ancestors: readonly Node[]) {
  let node = read
  let isCast = false
  let index = ancestors.length - 1
  // The program is above every read, and is neither.
  while (isWrapper(ancestors[index], node) || isCastOf(ancestors[index])) {
    isCast ||= isCastOf(ancestors[index])
    node = ancestors[index]
    index -= 1
  }
  return { node, parent: ancestors[index], isCast }
}

/** Whether a switch has a case for `'system'`, a default clause, and whether every case returns or throws. */
function readSwitch(statement: SwitchStatement) {
  const hasSystem = statement.cases.some(({ test }) => textOf(test) === SYSTEM)
  const fallback = statement.cases.find(({ test }) => test === null)
  const isReturning =
    fallback === undefined &&
    statement.cases.every(({ consequent }, index) => {
      const last = consequent.at(-1)
      if (last === undefined) return index < statement.cases.length - 1
      return last.type === 'ReturnStatement' || last.type === 'ThrowStatement'
    })
  return { hasSystem, fallback, isReturning }
}

const isNothing = (node: Node) =>
  (node.type === 'Identifier' && node.name === 'undefined') || node.type === 'NullLiteral'

/** The parameters of the functions a script declares by name, and its type aliases. */
interface Declarations {
  functions: Map<string, Node[]>
  aliases: Map<string, Node>
}

const DECLARATIONS = new WeakMap<File, Declarations>()

function readDeclarations(ast: File): Declarations {
  const cached = DECLARATIONS.get(ast)
  if (cached) return cached
  const declarations: Declarations = { functions: new Map(), aliases: new Map() }
  walk(ast.program, (node) => {
    if (node.type === 'FunctionDeclaration' && node.id) {
      declarations.functions.set(node.id.name, node.params)
    } else if (
      node.type === 'VariableDeclarator' &&
      node.id.type === 'Identifier' &&
      (node.init?.type === 'ArrowFunctionExpression' || node.init?.type === 'FunctionExpression')
    ) {
      declarations.functions.set(node.id.name, node.init.params)
    } else if (node.type === 'TSTypeAliasDeclaration') {
      declarations.aliases.set(node.id.name, node.typeAnnotation)
    }
  })
  DECLARATIONS.set(ast, declarations)
  return declarations
}

/**
 * Whether a type may hold `'system'`, as far as the file shows: `false` only for one made of other
 * names alone - string literals, `keyof`, `undefined`, `null`, and types of the file made of them.
 * Anything else (`string`, a type of another module) may.
 */
function admitsSystem(type: Node, aliases: Map<string, Node>, seen: ReadonlySet<string>): boolean {
  switch (type.type) {
    case 'TSLiteralType':
      return type.literal.type !== 'StringLiteral' || type.literal.value === SYSTEM
    case 'TSUnionType':
      return type.types.some((member) => admitsSystem(member, aliases, seen))
    case 'TSTypeOperator':
      return type.operator !== 'keyof'
    case 'TSUndefinedKeyword':
    case 'TSNullKeyword':
      return false
    case 'TSTypeReference': {
      const name = type.typeName.type === 'Identifier' ? type.typeName.name : ''
      const alias = seen.has(name) ? undefined : aliases.get(name)
      return alias === undefined || admitsSystem(alias, aliases, new Set([...seen, name]))
    }
    default:
      return true
  }
}

/** The function of the script a call gives the name to, when the parameter that takes it holds no `'system'`. */
function narrowCallee(script: Script, call: Node, argument: Node): string | undefined {
  if (call.type !== 'CallExpression' || call.callee.type !== 'Identifier') return undefined
  const { functions, aliases } = readDeclarations(script.ast)
  const name = call.callee.name
  const args: readonly Node[] = call.arguments
  const param = functions.get(name)?.[args.indexOf(argument)]
  const target = param?.type === 'AssignmentPattern' ? param.left : param
  if (target?.type !== 'Identifier' || target.typeAnnotation?.type !== 'TSTypeAnnotation') {
    return undefined
  }
  return admitsSystem(target.typeAnnotation.typeAnnotation, aliases, new Set()) ? undefined : name
}

/** What a reported read of the name is used for: the words for it, and the code to show. */
interface Judged {
  what: string
  shown: string
}

/** Whether `node` is the key a theme is read by: `themes[name]`, `themes?.[name]`. */
const isIndexOf = (parent: Node, node: Node) =>
  (parent.type === 'MemberExpression' || parent.type === 'OptionalMemberExpression') &&
  parent.computed &&
  parent.property === node

/** Whether `name` is read anywhere in `statement`. */
function isNamedIn(statement: Node, name: string): boolean {
  let isNamed = false
  walk(statement, (inner) => {
    if (inner.type === 'Identifier' && inner.name === name) isNamed = true
  })
  return isNamed
}

/**
 * A switch over the name with no case for `'system'`: reported in an app that follows the system, and in
 * TypeScript where it returns for each case or its default reads the name (a check that all are covered).
 */
function judgeSwitch(
  statement: SwitchStatement,
  node: Node,
  binding: Binding,
  script: Script,
  isFollowing: boolean
): Judged | undefined {
  const { hasSystem, fallback, isReturning } = readSwitch(statement)
  if (hasSystem) return undefined
  const isChecked = fallback?.consequent.some((inner) => isNamedIn(inner, binding.name)) ?? false
  const isBroken = isFollowing || (script.isTypeScript && (isReturning || isChecked))
  const what = "goes over the names `useSwitchTheme` returns, with no case for 'system'"
  return isBroken ? { what, shown: `switch (${snippet(script.text, node)})` } : undefined
}

/** In an app that follows the system, whether a read is reported: not the name given back to the setter, nor a comparison with nothing. */
function isOtherReadReported(parent: Node, node: Node, binding: Binding): boolean {
  if (
    parent.type === 'CallExpression' &&
    parent.callee.type === 'Identifier' &&
    parent.callee.name === binding.setter
  ) {
    return false
  }
  if (parent.type !== 'BinaryExpression' || !/^[!=]==?$/.test(parent.operator)) return true
  return !isNothing(parent.left === node ? parent.right : parent.left)
}

/** What a read of the name is used for, when it is reported: the words for it, and the code to show. */
function judge(
  read: Node,
  ancestors: readonly Node[],
  binding: Binding,
  script: Script,
  isFollowing: boolean
): Judged | undefined {
  const { node, parent, isCast } = climb(read, ancestors)
  const shown = snippet(script.text, parent)
  if (isIndexOf(parent, node)) {
    const isBroken = isFollowing || (script.isTypeScript && !isCast)
    const what = 'reads a theme by the name `useSwitchTheme` returns'
    return isBroken ? { what, shown } : undefined
  }
  if (parent.type === 'SwitchStatement' && parent.discriminant === node) {
    return judgeSwitch(parent, node, binding, script, isFollowing)
  }
  const callee = script.isTypeScript ? narrowCallee(script, parent, node) : undefined
  if (callee !== undefined) {
    return { what: `is given to \`${callee}\`, which takes the names of the themes alone`, shown }
  }
  if (!isFollowing || !isOtherReadReported(parent, node, binding)) return undefined
  return { what: 'reads the name `useSwitchTheme` returns', shown }
}

/** A short form of the code at a place, for the message: its first line, cut at 60 characters. */
function snippet(text: string, node: Node): string {
  const [line] = text.slice(node.start!, node.end!).split('\n')
  return line.length > 60 ? `${line.slice(0, 57)}...` : line
}

/** The reports of the name in one script. */
function planNameReads(
  path: string,
  script: Script,
  isFollowing: boolean,
  found: Map<number, Change>
) {
  for (const binding of readBindings(script.ast)) {
    walk(binding.scope, (node, ancestors) => {
      // A function inside that declares a variable of the same name reads its own.
      if (node !== binding.scope && declares(node, binding.name)) return false
      if (node.type !== 'Identifier' || node.name !== binding.name) return
      const parent = ancestors.at(-1)!
      if (!isRead(node, parent)) return
      let read: Node = node
      if (binding.isPair) {
        // The pair is read as `pair[0]`.
        const isName =
          parent.type === 'MemberExpression' &&
          parent.object === node &&
          parent.computed &&
          parent.property.type === 'NumericLiteral' &&
          parent.property.value === 0
        if (!isName) return
        read = parent
      } else if (
        parent.type === 'MemberExpression' &&
        parent.object === node &&
        !parent.computed &&
        nameOfKey(parent.property) === 'value'
      ) {
        // A ref of Vue: `name.value`.
        read = parent
      }
      const chain = read === node ? ancestors : ancestors.slice(0, -1)
      const judged = judge(read, chain, binding, script, isFollowing)
      if (judged === undefined) return
      const line = read.loc!.start.line + script.offset
      if (found.has(line)) return
      const detail = `\`${judged.shown}\` ${judged.what}.`
      const follows = isFollowing ? ` ${FOLLOWS}` : ''
      const message = `[${NAME_CODE}] ${detail} ${NAME_FIX}${follows} The guide: ${GUIDE}`
      found.set(line, { kind: 'report', path, line, code: NAME_CODE, message })
    })
  }
}

/** The lines of a stylesheet that select on the attribute, its comments left out. */
function stylesheetLines(text: string): number[] {
  // A comment keeps its line breaks, so every line stays where it is.
  const code = text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
  return code.split('\n').flatMap((line, index) => (line.includes(SELECTOR) ? [index + 1] : []))
}

/** The text of a string, or of the parts of a template; none for another node. */
function rawOf(node: Node): string | undefined {
  if (node.type === 'StringLiteral') return node.value
  if (node.type === 'TemplateLiteral') return node.quasis.map((quasi) => quasi.value.raw).join('')
  return undefined
}

/** The lines of a script whose strings select on the attribute. */
function scriptLines(script: Script): number[] {
  const lines = new Set<number>()
  walk(script.ast.program, (node) => {
    if (rawOf(node)?.includes(SELECTOR)) lines.add(node.loc!.start.line + script.offset)
  })
  return [...lines]
}

const selectorReport = (path: string, line: number): Change => ({
  kind: 'report',
  path,
  line,
  code: SELECTOR_CODE,
  message: `[${SELECTOR_CODE}] A selector on \`data-theme\`, the attribute of the theme switch. ${SELECTOR_FIX} The guide: ${GUIDE}`,
})

/** The reports of one source file: its reads of the name and, in an app that follows the system, its selectors. */
function planSource(path: string, text: string, isFollowing: boolean): Change[] {
  const isNamed = text.includes(HOOK) && text.includes('@gild-ui/')
  const hasSelector = isFollowing && text.includes(SELECTOR)
  if (!isNamed && !hasSelector) return []
  const scripts = scriptsOf(path, text)
  if (!scripts) {
    const message = `[PARSE] ${path} could not be read as source, so its reads of the name of \`${HOOK}\` were not looked at. ${NAME_FIX} The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  const found = new Map<number, Change>()
  for (const script of scripts) {
    if (isNamed) planNameReads(path, script, isFollowing, found)
    if (!hasSelector) continue
    for (const line of scriptLines(script)) {
      found.set(line, found.get(line) ?? selectorReport(path, line))
    }
  }
  return [...found].toSorted(([a], [b]) => a - b).map(([, change]) => change)
}

/** The reads of the name of the switch and, in an app that follows the system, the selectors on its attribute. */
export function planSystem(app: MigrationApp): Change[] {
  const paths = app.listFiles()
  const sources = paths
    .filter((path) => isSourceFile(path) || path.endsWith('.vue'))
    .map((path) => ({ path, text: app.readFile(path)! }))
  const isFollowing = followsSystem(sources)
  const changes = sources.flatMap(({ path, text }) => planSource(path, text, isFollowing))
  if (!isFollowing) return changes
  const stylesheets = paths.filter((file) => STYLESHEET.test(file))
  return [
    ...changes,
    ...stylesheets.flatMap((path) =>
      stylesheetLines(app.readFile(path)!).map((line) => selectorReport(path, line))
    ),
  ]
}
