import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readText } from './detect'
import { filterAppFiles, isIgnored, readIgnoreRules, readOuterIgnoreRules } from './ignore'

/** Whether one `.gitignore` of the app's own folder ignores a path. */
const ignores = (text: string, path: string, isDirectory = false) =>
  isIgnored(readIgnoreRules(text, ''), path, isDirectory)

describe('readIgnoreRules and isIgnored', () => {
  it('match a name at any depth, and a pattern with a slash from the folder of its file', () => {
    expect(ignores('*.log', 'debug.log')).toBe(true)
    expect(ignores('*.log', 'logs/a/debug.log')).toBe(true)
    expect(ignores('*.log', 'debug.log.txt')).toBe(false)
    expect(ignores('/issues', 'issues', true)).toBe(true)
    expect(ignores('/issues', 'src/issues', true)).toBe(false)
    expect(ignores('workers/*/wrangler.json', 'workers/api/wrangler.json')).toBe(true)
    expect(ignores('workers/*/wrangler.json', 'workers/api/v1/wrangler.json')).toBe(false)
  })

  it('reads a trailing slash as a folder only', () => {
    expect(ignores('generated/', 'src/generated', true)).toBe(true)
    expect(ignores('generated/', 'src/generated', false)).toBe(false)
  })

  it('reads ** at the start, in the middle and at the end', () => {
    expect(ignores('**/cache', 'a/b/cache', true)).toBe(true)
    expect(ignores('**/cache', 'cache', true)).toBe(true)
    expect(ignores('docs/**/draft.md', 'docs/draft.md')).toBe(true)
    expect(ignores('docs/**/draft.md', 'docs/a/b/draft.md')).toBe(true)
    expect(ignores('out/**', 'out/a/b.js')).toBe(true)
    expect(ignores('out/**', 'out', true)).toBe(false)
  })

  it('reads ?, ranges and escapes, and keeps every other character as it is', () => {
    expect(ignores('file?.ts', 'file1.ts')).toBe(true)
    expect(ignores('file?.ts', 'file10.ts')).toBe(false)
    expect(ignores('*.sw[op]', 'a.swp')).toBe(true)
    expect(ignores('*.sw[!op]', 'a.swp')).toBe(false)
    expect(ignores('*.sw[!op]', 'a.swx')).toBe(true)
    expect(ignores('[\\]a', '\\a')).toBe(true)
    expect(ignores('a[b', 'a[b')).toBe(true)
    expect(ignores('a]b', 'a]b')).toBe(true)
    expect(ignores('\\*.ts', '*.ts')).toBe(true)
    expect(ignores('\\*.ts', 'a.ts')).toBe(false)
    expect(ignores('\\a.ts', 'a.ts')).toBe(true)
    expect(ignores('a\\', 'a\\')).toBe(true)
    expect(ignores('a.(b)+', 'a.(b)+')).toBe(true)
    expect(ignores('a.(b)+', 'aX(b)+')).toBe(false)
  })

  it('skips comments and blank lines, trims trailing spaces, and reads escaped ! and #', () => {
    const text = '# a comment\n\nbuild-log.txt   \r\n/\n\\#hash\n\\!bang\n'
    expect(ignores(text, 'build-log.txt')).toBe(true)
    expect(ignores(text, '#hash')).toBe(true)
    expect(ignores(text, '!bang')).toBe(true)
    expect(ignores(text, '# a comment')).toBe(false)
    expect(readIgnoreRules('/\n', '')).toEqual([])
  })

  it('keeps a space a backslash escapes, and a backslash with no space after it', () => {
    expect(ignores('kept\\   ', 'kept ')).toBe(true)
    expect(ignores('odd\\', 'odd\\')).toBe(true)
  })

  it('lets the last rule that matches decide, a negation included', () => {
    expect(ignores('*.json\n!keep.json', 'keep.json')).toBe(false)
    expect(ignores('*.json\n!keep.json', 'drop.json')).toBe(true)
    expect(ignores('!keep.json\n*.json', 'keep.json')).toBe(true)
  })

  it('reads a rule of a folder below the app for the paths in it only', () => {
    const rules = readIgnoreRules('/gen', 'src/')
    expect(isIgnored(rules, 'src/gen', true)).toBe(true)
    expect(isIgnored(rules, 'gen', true)).toBe(false)
    expect(isIgnored(rules, 'lib/gen', true)).toBe(false)
  })

  it('reads a rule of a folder above the app with the path from there', () => {
    const rules = readIgnoreRules('apps/web/generated/\nexamples/', '', 'apps/web/')
    expect(isIgnored(rules, 'generated', true)).toBe(true)
    expect(isIgnored(rules, 'src/generated', true)).toBe(false)
    expect(isIgnored(rules, 'src/examples', true)).toBe(true)
  })
})

describe('filterAppFiles', () => {
  const files = (tree: Record<string, string>, outer = readIgnoreRules('', '')) =>
    filterAppFiles(
      Object.keys(tree).filter((path) => !path.endsWith('.gitignore')),
      (path) => tree[path],
      outer
    )

  it('leaves out the folders of output and dependencies at any depth, with no .gitignore', () => {
    expect(
      files({
        'src/a.ts': '',
        'storybook-static/assets/x.js': '',
        'packages/ui/dist/index.js': '',
        'apps/web/.next/server/page.js': '',
        'apps/web/out/index.html': '',
        'node_modules/x/index.js': '',
        'apps/web/src/b.ts': '',
      })
    ).toEqual(['src/a.ts', 'apps/web/src/b.ts'])
  })

  it('reads the .gitignore of each folder, for what is below it', () => {
    expect(
      files({
        '.gitignore': '*.log\nreports/\n',
        'src/.gitignore': 'generated/\n!keep.log\n',
        'a.log': '',
        'src/keep.log': '',
        'src/other.log': '',
        'src/generated/x.ts': '',
        'generated/y.ts': '',
        'reports/z.json': '',
        'src/index.ts': '',
      })
    ).toEqual(['src/keep.log', 'generated/y.ts', 'src/index.ts'])
  })

  it('keeps out a file in an ignored folder, even when a rule takes the file back', () => {
    expect(
      files({
        '.gitignore': 'gen/\n!gen/keep.ts\n',
        'gen/keep.ts': '',
        'gen/deep/x.ts': '',
      })
    ).toEqual([])
  })

  it('takes rules from above the app as given', () => {
    const outer = readIgnoreRules('apps/web/generated\n', '', 'apps/web/')
    expect(files({ 'generated/a.ts': '', 'src/a.ts': '' }, outer)).toEqual(['src/a.ts'])
  })
})

describe('readOuterIgnoreRules', () => {
  const tempFolder = () => realpathSync(mkdtempSync(join(tmpdir(), 'design-system-ignore-')))

  it('reads every .gitignore from the root of the repository down to the app, the highest first', () => {
    const repo = tempFolder()
    mkdirSync(join(repo, '.git'))
    mkdirSync(join(repo, 'apps/web'), { recursive: true })
    writeFileSync(join(repo, '.gitignore'), 'storybook.log\n')
    writeFileSync(join(repo, 'apps/.gitignore'), 'web/generated/\n')
    const rules = readOuterIgnoreRules(join(repo, 'apps/web'), readText)
    expect(rules.map(({ prefix }) => prefix)).toEqual(['apps/web/', 'web/'])
    expect(isIgnored(rules, 'generated', true)).toBe(true)
    expect(isIgnored(rules, 'storybook.log', false)).toBe(true)
    expect(isIgnored(rules, 'src/a.ts', false)).toBe(false)
    // A folder on the way with no .gitignore adds nothing.
    mkdirSync(join(repo, 'apps/web/site'))
    const deeper = readOuterIgnoreRules(join(repo, 'apps/web/site'), readText)
    expect(deeper.map(({ prefix }) => prefix)).toEqual(['apps/web/site/', 'web/site/'])
  })

  it('reads none at the root of a repository, or outside of one', () => {
    const repo = tempFolder()
    mkdirSync(join(repo, '.git'))
    expect(readOuterIgnoreRules(repo, readText)).toEqual([])
    expect(readOuterIgnoreRules(tempFolder(), readText)).toEqual([])
  })
})
