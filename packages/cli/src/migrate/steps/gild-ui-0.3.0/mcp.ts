// The MCP server of Gild UI moved with 0.3: its package is `@gild-ui/mcp` (it was
// `@soroush.design/mcp`, and `@soroush.tech/mcp` before that), its bin `gild-ui-mcp`, and the hosted
// server answers at the root of https://mcp.gild-ui.soroush.design (it was
// https://mcp.soroush.design/mcp, which no longer answers, then `/mcp` of the new host, an alias the
// docs no longer give). The step moves the dependency, and rewrites the address and the package in
// the MCP client settings an app keeps in its folder; a place it cannot rewrite safely is reported.
import type { Change, DependencySection, MigrationApp } from '#src/migrate/step'
import { docsLink } from '../gild-ui-0.1.0/data'
import { lineAt } from '../gild-ui-0.1.0/source'
import { rangeFor } from '#src/migrate/versions'

export const MCP_PACKAGE = '@gild-ui/mcp'
const MCP_VERSION = '0.2.0'
/** The names the MCP server had, the latest first. */
export const OLD_PACKAGES = ['@soroush.design/mcp', '@soroush.tech/mcp'] as const
export const ADDRESS = 'https://mcp.gild-ui.soroush.design'
/** The MCP client settings an app keeps in its folder: Claude Code's, Cursor's and VS Code's. */
export const CONFIG_FILES = ['.mcp.json', '.cursor/mcp.json', '.vscode/mcp.json'] as const

/** The codes of the report items, a kind of their own. */
export const ADDRESS_CODE = 'MCP-001'
export const PACKAGE_CODE = 'MCP-002'

const GUIDE = docsLink('packages/cli/docs/command-line.md#from-gild-ui-02-to-03')
const ADDRESS_FIX = `Gild UI's hosted MCP server answers at ${ADDRESS} now, and https://mcp.soroush.design no longer answers: put the new address in its place.`
const PACKAGE_FIX = `The MCP server is \`${MCP_PACKAGE}\` now, and its bin \`gild-ui-mcp\`: replace \`@soroush.design/mcp\` or \`@soroush.tech/mcp\` with \`${MCP_PACKAGE}\` (a version it has, ${MCP_VERSION} or later), and \`soroush-mcp\` with \`gild-ui-mcp\`.`

/** A whole value that is a former address of the hosted server. */
const OLD_ADDRESS =
  /^https?:\/\/(?:mcp\.soroush\.design(?:\/mcp)?|mcp\.gild-ui\.soroush\.design\/mcp)\/?$/
/** A whole value that is a former package, to run its latest: `@soroush.design/mcp`, `...@latest`. */
const OLD_PACKAGE = /^@soroush\.(?:design|tech)\/mcp(@latest)?$/
/** A former address inside a longer text. */
const OLD_ADDRESS_TEXT =
  /(?<![\w.-])mcp\.soroush\.design|mcp\.gild-ui\.soroush\.design\/mcp(?![\w-])/
/** A former package, or the former bin, inside a longer text. */
const OLD_PACKAGE_TEXT = /@soroush\.(?:design|tech)\/mcp(?![\w-])|(?<![\w@/.-])soroush-mcp(?![\w-])/

/** Files that list every package installed, which the install rewrites. */
export const LOCKFILES = new Set([
  'pnpm-lock.yaml',
  'package-lock.json',
  'npm-shrinkwrap.json',
  'yarn.lock',
  'bun.lock',
])

const report = (path: string, line: number, code: string, detail: string): Change => ({
  kind: 'report',
  path,
  line,
  code,
  message: `[${code}] ${detail} ${code === ADDRESS_CODE ? ADDRESS_FIX : PACKAGE_FIX} The guide: ${GUIDE}`,
})

/** The reports of one line of text: a former address, and a former package or bin. */
function reportLine(path: string, line: number, text: string, where: string): Change[] {
  const reports: Change[] = []
  if (OLD_ADDRESS_TEXT.test(text)) {
    reports.push(
      report(path, line, ADDRESS_CODE, `${where} holds a former address of the hosted MCP server.`)
    )
  }
  if (OLD_PACKAGE_TEXT.test(text)) {
    reports.push(
      report(
        path,
        line,
        PACKAGE_CODE,
        `${where} names the former package of the MCP server, or its bin.`
      )
    )
  }
  return reports
}

/** The former packages go, and `@gild-ui/mcp` takes the place of the first, in its section and style. */
function planDependency(app: MigrationApp): Change[] {
  const { packageJson } = app
  const sections: DependencySection[] = ['dependencies', 'devDependencies']
  const listed = OLD_PACKAGES.flatMap((name) =>
    sections
      .filter((section) => packageJson[section]?.[name] !== undefined)
      .map((section) => ({ name, section }))
  )
  if (listed.length === 0) return []
  const removes = [...new Set(listed.map(({ name }) => name))].map((name): Change => ({
    kind: 'dependency',
    action: 'remove',
    name,
  }))
  const hasNew = sections.some((section) => packageJson[section]?.[MCP_PACKAGE] !== undefined)
  if (hasNew) return removes
  const [{ name, section }] = listed
  return [
    ...removes,
    {
      kind: 'dependency',
      action: 'add',
      name: MCP_PACKAGE,
      range: rangeFor(app, MCP_PACKAGE, MCP_VERSION, name),
      section,
    },
  ]
}

/** Each script of package.json that names a former package, its bin or address. */
function planScripts({ packageJson, readFile }: MigrationApp): Change[] {
  const text = readFile('package.json')!
  const scriptsAt = text.indexOf('"scripts"')
  return Object.entries(packageJson.scripts ?? {}).flatMap(([name, script]) => {
    const line = lineAt(text, text.indexOf(JSON.stringify(name), scriptsAt))
    return reportLine('package.json', line, script, `The script \`${name}\``)
  })
}

/** A string of a JSON file, where it starts and ends in the text, and whether it is a key. */
interface JsonString {
  start: number
  end: number
  value: string
  isKey: boolean
}

/** Where a comment that starts at `index` ends, or -1 when none starts there or it is not closed. */
function commentEnd(text: string, index: number): number {
  if (text.startsWith('//', index)) {
    const end = text.indexOf('\n', index)
    return end === -1 ? text.length : end
  }
  if (text.startsWith('/*', index)) {
    const end = text.indexOf('*/', index + 2)
    return end === -1 ? -1 : end + 2
  }
  return -1
}

/** `text` parsed as JSON, or `undefined` when it does not parse. */
function parseString(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/** The index of the next character that is neither space nor comment, from `index`. */
function skipBlank(text: string, index: number): number {
  let at = index
  for (;;) {
    while (at < text.length && /\s/.test(text[at])) at += 1
    const end = commentEnd(text, at)
    if (end === -1) return at
    at = end
  }
}

/** The string that opens at `index`, or `undefined` when it does not close or does not parse. */
function readString(text: string, index: number): JsonString | undefined {
  const close = /^"(?:[^"\\\n]|\\.)*"/.exec(text.slice(index))
  if (!close) return undefined
  const end = index + close[0].length
  const value = parseString(close[0]) as string | undefined
  if (value === undefined) return undefined
  return { start: index, end, value, isKey: text[skipBlank(text, end)] === ':' }
}

/** Whether the character at `index` is a comma that a `}` or a `]` follows: a trailing comma. */
function isTrailingComma(text: string, index: number): boolean {
  if (text[index] !== ',') return false
  const next = text[skipBlank(text, index + 1)]
  return next === '}' || next === ']'
}

/**
 * What starts at `index`: where it ends, the text it adds to the JSON that must parse, and the string
 * it is, if one; `undefined` when it is a string or a comment that does not close.
 */
function readToken(
  text: string,
  index: number
): { end: number; plain: string; string?: JsonString } | undefined {
  const char = text[index]
  if (char === '"') {
    const string = readString(text, index)
    return string && { end: string.end, plain: text.slice(index, string.end), string }
  }
  if (char === '/') {
    const end = commentEnd(text, index)
    return end === -1 ? undefined : { end, plain: '' }
  }
  return { end: index + 1, plain: isTrailingComma(text, index) ? '' : char }
}

/**
 * The strings of a JSON file, which may hold comments and trailing commas as VS Code's settings
 * do, or `undefined` when it does not read as JSON. The file is checked whole: with its comments
 * and trailing commas left out, it must parse.
 */
export function readJsonStrings(text: string): JsonString[] | undefined {
  const strings: JsonString[] = []
  let plain = ''
  let index = 0
  while (index < text.length) {
    const token = readToken(text, index)
    if (!token) return undefined
    if (token.string) strings.push(token.string)
    plain += token.plain
    index = token.end
  }
  return parseString(plain) === undefined ? undefined : strings
}

/**
 * One MCP client settings file: a value that is a former address, or a former package to run its
 * latest, is rewritten in place; a longer value that holds one is reported.
 */
function planConfig(path: string, text: string): Change[] {
  const strings = readJsonStrings(text)
  if (!strings) {
    const message = `[PARSE] ${path} could not be read as JSON, so its MCP servers were not looked at: replace a former address or package of the MCP server in it by hand. ${ADDRESS_FIX} The guide: ${GUIDE}`
    return [{ kind: 'report', path, line: 1, code: 'PARSE', message }]
  }
  const changes: Change[] = []
  let after = text
  for (const { start, end, value } of strings.filter(({ isKey }) => !isKey).reverse()) {
    const rename = OLD_PACKAGE.exec(value)
    const next = OLD_ADDRESS.test(value) ? ADDRESS : rename && `${MCP_PACKAGE}${rename[1] ?? ''}`
    if (next) after = `${after.slice(0, start)}${JSON.stringify(next)}${after.slice(end)}`
    else changes.unshift(...reportLine(path, lineAt(text, start), value, 'This setting'))
  }
  return after === text ? changes : [{ kind: 'edit', path, after }, ...changes]
}

/** Every line of another file of the app that holds a former address, package or bin. */
function planOtherFile(path: string, text: string): Change[] {
  if (text.includes('\u0000')) return []
  return text.split('\n').flatMap((line, index) => reportLine(path, index + 1, line, 'This line'))
}

/** What the move of the MCP server changes in the app, and what it leaves to a person. */
export function planMcp(app: MigrationApp): Change[] {
  const configs = new Set<string>(CONFIG_FILES)
  const others = app
    .listFiles()
    .filter(
      (path) =>
        path !== 'package.json' && !configs.has(path) && !LOCKFILES.has(path.split('/').at(-1)!)
    )
  return [
    ...planDependency(app),
    ...planScripts(app),
    ...CONFIG_FILES.flatMap((path) => {
      const text = app.readFile(path)
      return text === undefined ? [] : planConfig(path, text)
    }),
    ...others.flatMap((path) => planOtherFile(path, app.readFile(path)!)),
  ]
}
