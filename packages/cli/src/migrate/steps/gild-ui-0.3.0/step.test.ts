// The step over its fixture apps: `fixtures/<name>/before` is an app on an earlier version, `after`
// what migrate must make of it, and `reports.json` what it must leave to a person, each report with
// its step. An app on 0.2.x takes this step alone; one on 0.1 or on `@soroush.tech/design-system` 2.x
// takes every step from there in one run. `UPDATE_FIXTURES=1 vitest run` writes `after` and
// `reports.json` from the output, to be read in the diff.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { filterAppFiles } from '../../../detect/ignore'
import { buildChain, startPackages } from '../../chain'
import { detectStart } from '../../detectVersion'
import { planChain } from '../../simulate'
import { compareVersions } from '../../versions'
import { runMigrate } from '../../migrate'
import type { Change, MigrationApp } from '../../step'
import { STEPS } from '../index'
import inventory from '../gild-ui-0.1.0/inventory/inventory.json'
import { expectSecondRunChangesNothing, readTree, writeTree, type Tree } from '../../testFixtures'
import { createTestApp, createTestIo } from '../../../testApp'
import { CLI_CODE, planCli } from './cli'
import { ADDRESS, ADDRESS_CODE, PACKAGE_CODE, planMcp, readJsonStrings } from './mcp'
import { FAMILY, step } from './index'

const ROOT = join(import.meta.dirname, 'fixtures')
const PM = { name: 'pnpm', isYarnBerry: false } as const

/** An app for `plan`, from its package.json and its other files. */
function appOf(packageJson: object, files: Tree = {}): MigrationApp {
  const tree: Tree = { 'package.json': JSON.stringify(packageJson, null, 2), ...files }
  return {
    packageJson: JSON.parse(tree['package.json']),
    packageManager: PM,
    readFile: (path) => tree[path],
    listFiles: () => Object.keys(tree).sort(),
  }
}

const codes = (changes: Change[]) =>
  changes.map((change) =>
    change.kind === 'report' ? `${change.path}:${change.line} ${change.code}` : change.kind
  )

describe('the step', () => {
  it('starts from any package of the family at 0.2, ends on 0.3.0, and is in the registry', () => {
    expect(step.from).toEqual({ package: ['@gild-ui/react', ...FAMILY], range: '0.2.x' })
    expect(startPackages(step)).toContain('@gild-ui/react-hybrid')
    expect(step.to).toEqual({ package: '@gild-ui/react', version: '0.3.0' })
    expect(STEPS).toContain(step)
  })

  it('moves each package of the family the app lists, in its own section and range style', () => {
    const app = appOf({
      dependencies: { '@gild-ui/react-hybrid': '^0.2.0', '@gild-ui/core': '0.2.2' },
      devDependencies: { '@gild-ui/vue-markdown': '~0.2.1' },
    })
    expect(step.plan(app)).toEqual(
      [
        ['@gild-ui/core', '0.3.0'],
        ['@gild-ui/react-hybrid', '^0.3.0'],
        ['@gild-ui/vue-markdown', '~0.3.0'],
      ].map(([name, range]) => ({ kind: 'dependency', action: 'update', name, range }))
    )
    expect(FAMILY).not.toContain('@gild-ui/react')
  })

  it('links to a heading the docs on GitHub have', () => {
    const repository = join(import.meta.dirname, '../../../../../..')
    const [item] = planMcp(appOf({ scripts: { mcp: 'soroush-mcp' } }))
    const [, file, anchor] = /blob\/main\/(\S+)#(\S+)$/.exec(
      item.kind === 'report' ? item.message : ''
    )!
    const headings = readFileSync(join(repository, file), 'utf8')
      .split('\n')
      .filter((line) => line.startsWith('#'))
      .map((line) =>
        line
          .replace(/^#+\s*/, '')
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s/g, '-')
      )
    expect(headings).toContain(anchor)
  })

  it('reports with codes of their own, which no item of the first step has', () => {
    const ids = (inventory as { id: string }[]).map(({ id }) => id)
    expect(ids).not.toContain(ADDRESS_CODE)
    expect(ids).not.toContain(PACKAGE_CODE)
    expect(ids).not.toContain(CLI_CODE)
  })
})

describe('the move of the MCP server', () => {
  it('replaces a former package with @gild-ui/mcp in its section, keeping the range style', () => {
    const cases: [string, string][] = [
      ['0.1.5', '0.2.0'],
      ['^0.1.2', '^0.2.0'],
      ['~0.1.0', '~0.2.0'],
      ['latest', '^0.2.0'],
    ]
    for (const [from, to] of cases) {
      expect(planMcp(appOf({ devDependencies: { '@soroush.tech/mcp': from } }))).toEqual([
        { kind: 'dependency', action: 'remove', name: '@soroush.tech/mcp' },
        {
          kind: 'dependency',
          action: 'add',
          name: '@gild-ui/mcp',
          range: to,
          section: 'devDependencies',
        },
      ])
    }
  })

  it('removes both former packages, and adds none when the app lists @gild-ui/mcp already', () => {
    const both = {
      dependencies: { '@soroush.design/mcp': '^0.1.5' },
      devDependencies: { '@soroush.tech/mcp': '^0.1.0', '@soroush.design/mcp': '^0.1.5' },
    }
    expect(planMcp(appOf(both))).toEqual([
      { kind: 'dependency', action: 'remove', name: '@soroush.design/mcp' },
      { kind: 'dependency', action: 'remove', name: '@soroush.tech/mcp' },
      {
        kind: 'dependency',
        action: 'add',
        name: '@gild-ui/mcp',
        range: '^0.2.0',
        section: 'dependencies',
      },
    ])
    const moved = { ...both, dependencies: { '@gild-ui/mcp': '^0.2.0' } }
    expect(codes(planMcp(appOf(moved)))).toEqual(['dependency', 'dependency'])
  })

  it('reports the scripts that name a former package, its bin or address, at their lines', () => {
    const app = appOf({
      scripts: {
        dev: 'vite',
        mcp: 'npx -y @soroush.design/mcp',
        local: 'soroush-mcp --stdio',
        inspect: 'mcp-inspector https://mcp.soroush.design/mcp',
        own: 'gild-ui-mcp && npx my-soroush-mcp',
      },
    })
    expect(codes(planMcp(app))).toEqual([
      'package.json:4 MCP-002',
      'package.json:5 MCP-002',
      'package.json:6 MCP-001',
    ])
  })

  it('rewrites the settings of a client and reports what it cannot rewrite', () => {
    const settings = [
      '{',
      '  "servers": {',
      '    "a": { "url": "https://mcp.soroush.design" },',
      '    "b": { "url": "https://mcp.soroush.design/mcp/" },',
      `    "c": { "url": "${ADDRESS}", "note": "https://mcp.gild-ui.soroush.design/mcp?x" },`,
      '    "d": { "args": ["@soroush.tech/mcp", "@soroush.design/mcp@latest"] },',
      '    "e": { "command": "soroush-mcp" },',
      '    "https://mcp.soroush.design/mcp": true',
      '  }',
      '}',
      '',
    ].join('\n')
    const changes = planMcp(appOf({}, { '.cursor/mcp.json': settings }))
    expect(codes(changes)).toEqual([
      'edit',
      '.cursor/mcp.json:5 MCP-001',
      '.cursor/mcp.json:7 MCP-002',
    ])
    const [edit] = changes
    expect(edit.kind === 'edit' && edit.after).toBe(
      settings
        .replace('"https://mcp.soroush.design"', `"${ADDRESS}"`)
        .replace('"https://mcp.soroush.design/mcp/"', `"${ADDRESS}"`)
        .replace('"@soroush.tech/mcp"', '"@gild-ui/mcp"')
        .replace('"@soroush.design/mcp@latest"', '"@gild-ui/mcp@latest"')
    )
  })

  it('leaves settings that name nothing former as they are', () => {
    const settings = `{ "servers": { "gild-ui": { "url": "${ADDRESS}" } } }`
    expect(planMcp(appOf({}, { '.vscode/mcp.json': settings }))).toEqual([])
  })

  it('reports a settings file that does not read as JSON, and edits nothing in it', () => {
    for (const text of ['{ "a": "b" ', '{ "a": "b', '{ "a": "\\x" }', '{ /* "a": 1 }', '{ / }']) {
      const changes = planMcp(appOf({}, { '.mcp.json': text }))
      expect(codes(changes)).toEqual(['.mcp.json:1 PARSE'])
      expect(changes[0].kind === 'report' && changes[0].message).toMatch(
        /^\[PARSE\] .*https:\/\/\S+$/
      )
    }
  })

  it('reads the strings of JSON with comments and trailing commas', () => {
    const text = '{\n  // a server\n  "a": ["b", /* c */ "d",],\n} // end'
    expect(readJsonStrings(text)?.map(({ value, isKey }) => `${value}${isKey ? ':' : ''}`)).toEqual(
      ['a:', 'b', 'd']
    )
    expect(readJsonStrings('[1, 2] /* open')).toBeUndefined()
  })

  it('reports each line of another file, and reads no lockfile or binary file', () => {
    const app = appOf(
      {},
      {
        'README.md':
          'Docs: https://gild-ui.soroush.design/mcp/\nRun `npx @soroush.design/mcp` or https://mcp.soroush.design/mcp\n',
        'pnpm-lock.yaml': "'@soroush.design/mcp':\n",
        'apps/web/yarn.lock': '"@soroush.tech/mcp@^0.1.0":\n',
        'logo.png': '\u0000@soroush.design/mcp',
      }
    )
    expect(codes(planMcp(app))).toEqual(['README.md:2 MCP-001', 'README.md:2 MCP-002'])
  })
})

describe('the move of the command line', () => {
  it('replaces @soroush.design/cli with @gild-ui/cli in its section, keeping the range style', () => {
    const cases: [string, string][] = [
      ['0.3.2', '0.3.0'],
      ['^0.3.2', '^0.3.0'],
      ['~0.2.0', '~0.3.0'],
      ['latest', '^0.3.0'],
    ]
    for (const [from, to] of cases) {
      expect(planCli(appOf({ devDependencies: { '@soroush.design/cli': from } }))).toEqual([
        { kind: 'dependency', action: 'remove', name: '@soroush.design/cli' },
        {
          kind: 'dependency',
          action: 'add',
          name: '@gild-ui/cli',
          range: to,
          section: 'devDependencies',
        },
      ])
    }
  })

  it('only removes the former package when the app lists @gild-ui/cli already, and changes nothing without it', () => {
    const app = appOf({
      dependencies: { '@gild-ui/cli': '^0.3.0' },
      devDependencies: { '@soroush.design/cli': '^0.3.2' },
    })
    expect(planCli(app)).toEqual([
      { kind: 'dependency', action: 'remove', name: '@soroush.design/cli' },
    ])
    expect(planCli(appOf({ dependencies: { react: '^19.3.1' } }))).toEqual([])
  })

  it('reports each script and each line of another file that runs the former package', () => {
    const app = appOf(
      {
        scripts: {
          dev: 'vite',
          migrate: 'npx @soroush.design/cli migrate --yes',
          setup: 'soroush-design init',
          other: 'npx @soroush.design/cli-tools',
        },
      },
      {
        'README.md': 'Set up:\n`npx @soroush.design/cli@0.3.2 init`\n`npx @gild-ui/cli init`\n',
        'pnpm-lock.yaml': "'@soroush.design/cli':\n",
        'logo.png': '\u0000@soroush.design/cli',
      }
    )
    const changes = planCli(app)
    expect(codes(changes)).toEqual(['package.json:4 CLI-001', 'README.md:2 CLI-001'])
    for (const change of changes) {
      expect(change.kind === 'report' && change.message).toMatch(
        /^\[CLI-001\] .*`npx @gild-ui\/cli`.*https:\/\/\S+$/
      )
    }
  })
})

interface Fixture {
  name: string
  /** The steps the run takes, in order. */
  chain: string[]
}

/** The steps up to this one: the later ones have fixtures of their own that take this step on the way. */
const UP_TO_THIS = STEPS.filter(({ to }) => compareVersions(to.version, step.to.version) <= 0)

const FIXTURES: Fixture[] = [
  { name: 'family', chain: ['gild-ui-0.3.0'] },
  { name: 'hybrid-only', chain: ['gild-ui-0.3.0'] },
  { name: 'theme', chain: ['gild-ui-0.3.0'] },
  { name: 'skeleton', chain: ['gild-ui-0.3.0'] },
  { name: 'from-0.1', chain: ['gild-ui-0.2.0', 'gild-ui-0.3.0'] },
  { name: 'from-2x', chain: ['gild-ui-0.1.0', 'gild-ui-0.2.0', 'gild-ui-0.3.0'] },
]

describe.each(FIXTURES)('migrate over the fixture $name', ({ name, chain: ids }) => {
  const folder = join(ROOT, name)
  const before = readTree(join(folder, 'before'))
  const listFiles = (tree: Tree) => () =>
    filterAppFiles(Object.keys(tree).sort(), (path) => tree[path])
  const start = detectStart(
    createTestApp(before),
    JSON.parse(before['package.json']),
    UP_TO_THIS
  ) as {
    package: string
    version: string
  }
  const result = buildChain(UP_TO_THIS, start)
  const chain = 'chain' in result ? result.chain : []
  const plans = planChain(
    chain,
    { readFile: (path) => before[path], listFiles: listFiles(before) },
    PM,
    start
  )
  const tree = { ...before }
  for (const { plan } of plans) {
    for (const edit of plan.edits) tree[edit.path] = edit.after
    for (const file of plan.creates) tree[file.path] = file.content
  }
  const reports = plans.flatMap(({ step: { id }, reports: items }) =>
    items.map(({ path, line, code }) => ({ step: id, path, line, id: code }))
  )
  const end = `${start.package.startsWith('@gild-ui/') ? start.package : '@gild-ui/react'} 0.3.0`

  if (process.env.UPDATE_FIXTURES) {
    writeTree(join(folder, 'after'), tree)
    writeFileSync(join(folder, 'reports.json'), `${JSON.stringify(reports, null, 2)}\n`)
  }

  it('takes every step from the version the app is on, in order', () => {
    expect(chain.map(({ id }) => id)).toEqual(ids)
  })

  it('makes exactly the files of after, and reports exactly reports.json', () => {
    expect(tree).toEqual(readTree(join(folder, 'after')))
    expect(reports).toEqual(JSON.parse(readFileSync(join(folder, 'reports.json'), 'utf8')))
    for (const { message } of plans.at(-1)!.reports)
      expect(message).toMatch(/^\[[A-Z0-9-]+\] .*https:\/\/\S+$/)
  })

  it('moves every package of the family it lists and the MCP server, with nothing left to edit', () => {
    const json = JSON.parse(tree['package.json'])
    const sections = [json.dependencies ?? {}, json.devDependencies ?? {}]
    const ranges = startPackages(step).flatMap((pkg) =>
      sections.map((section) => section[pkg]).filter(Boolean)
    )
    expect(ranges.length).toBeGreaterThan(0)
    // Each in the app's range style, at the step's version.
    expect(new Set(ranges.map((range: string) => range.replace(/^[~^]/, '')))).toEqual(
      new Set(['0.3.0'])
    )
    for (const section of sections) {
      expect(section['@soroush.design/mcp']).toBeUndefined()
      expect(section['@soroush.tech/mcp']).toBeUndefined()
      expect(section['@soroush.design/cli']).toBeUndefined()
    }
    const [again] = planChain(
      [step],
      { readFile: (path) => tree[path], listFiles: listFiles(tree) },
      PM,
      { package: end.split(' ')[0], version: '0.2.0' }
    )
    expect(again.plan.edits).toEqual([])
  })

  it('moves a copy through the runner in one run, and a second run changes nothing', async () => {
    const root = createTestApp(before)
    const first = createTestIo(root)
    expect(
      await runMigrate({ isConfirmed: true, isDryRun: false, to: undefined }, first.io, UP_TO_THIS)
    ).toBe(reports.length > 0 ? 2 : 0)
    const count = ids.length === 1 ? '1 step' : `${ids.length} steps`
    expect(first.getOutput()).toContain(
      `from ${start.package} ${start.version} to ${end} in ${count}:`
    )
    expect(readTree(root)).toMatchObject(tree)
    await expectSecondRunChangesNothing(
      root,
      UP_TO_THIS,
      `Already on ${end}: migrate has nothing to do.\n`
    )
  })
})
