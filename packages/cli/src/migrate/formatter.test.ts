import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createTestApp } from '../testApp'
import { createFormatCommand, findFormatter } from './formatter'

const NPM = { name: 'npm', isYarnBerry: false } as const

describe('findFormatter', () => {
  it("reads the app's folder: a config file, then a dependency, then a script", () => {
    expect(findFormatter(createTestApp({ '.oxfmtrc.json': '{}' }), {})).toBe('oxfmt')
    expect(findFormatter(createTestApp({ '.oxfmtrc.jsonc': '{}' }), {})).toBe('oxfmt')
    expect(findFormatter(createTestApp({ '.prettierrc': '' }), {})).toBe('prettier')
    expect(findFormatter(createTestApp({ 'prettier.config.mjs': '' }), {})).toBe('prettier')
    const root = createTestApp()
    expect(findFormatter(root, { prettier: './config.json' } as never)).toBe('prettier')
    expect(findFormatter(root, { devDependencies: { oxfmt: '^0.63.0' } })).toBe('oxfmt')
    expect(findFormatter(root, { dependencies: { prettier: '^3.0.0' } })).toBe('prettier')
    // A config file wins over a dependency of the other.
    expect(
      findFormatter(createTestApp({ '.prettierrc.json': '{}' }), {
        devDependencies: { oxfmt: '^0.63.0' },
      })
    ).toBe('prettier')
    const script = (command: string) =>
      findFormatter(root, { scripts: { format: command } } as never)
    expect(script('oxfmt')).toBe('oxfmt')
    expect(script('pnpm lint && prettier --write .')).toBe('prettier')
    expect(script('prettier-plugin-x check')).toBeUndefined()
    expect(findFormatter(root, {})).toBeUndefined()
  })

  it('reads the folders above the app up to the root of its repository, as a workspace has it', () => {
    const repository = createTestApp({ '.oxfmtrc.json': '{}' })
    const app = join(repository, 'apps', 'web')
    mkdirSync(app, { recursive: true })
    expect(findFormatter(app, {})).toBe('oxfmt')
    const scripted = createTestApp({
      'package.json': JSON.stringify({ scripts: { format: 'prettier --write .' } }),
    })
    const nested = join(scripted, 'apps', 'web')
    mkdirSync(nested, { recursive: true })
    writeFileSync(join(nested, 'package.json'), '{}')
    expect(findFormatter(nested, {})).toBe('prettier')
    // The root of the repository is the last folder read.
    const bare = join(createTestApp(), 'apps', 'web')
    mkdirSync(bare, { recursive: true })
    expect(findFormatter(bare, {})).toBeUndefined()
  })

  it('reads only the app folder when it is in no repository', () => {
    const files = new Set(['/outer/.oxfmtrc.json'])
    const fileExists = (path: string) => files.has(path.replaceAll('\\', '/'))
    expect(findFormatter('/outer/app', {}, fileExists)).toBeUndefined()
    expect(findFormatter('/outer', {}, fileExists)).toBe('oxfmt')
  })
})

describe('createFormatCommand', () => {
  it("runs the app's formatter through its package manager, which installs nothing", () => {
    expect(createFormatCommand(NPM, 'oxfmt', ['a.ts', 'b.ts'])).toEqual({
      command: 'npm',
      args: ['exec', '--no', '--', 'oxfmt', 'a.ts', 'b.ts'],
      env: {},
    })
    expect(createFormatCommand({ name: 'pnpm', isYarnBerry: false }, 'oxfmt', ['a.ts'])).toEqual({
      command: 'pnpm',
      args: ['exec', 'oxfmt', 'a.ts'],
      env: {},
    })
    expect(
      createFormatCommand({ name: 'yarn', isYarnBerry: true }, 'prettier', ['a.ts']).args
    ).toEqual(['run', 'prettier', '--write', '--ignore-unknown', 'a.ts'])
    expect(createFormatCommand({ name: 'bun', isYarnBerry: false }, 'oxfmt', ['a.ts'])).toEqual({
      command: 'bun',
      args: ['run', 'oxfmt', 'a.ts'],
      env: {},
    })
  })
})
