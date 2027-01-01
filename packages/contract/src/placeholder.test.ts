import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  findNpmCli,
  isValidName,
  nextSteps,
  parseArgs,
  placeholderFiles,
  publishArgs,
  publishedSteps,
  USAGE,
  writePlaceholder,
} from './placeholder'

describe('isValidName', () => {
  it('accepts a lowercase name, scoped or not', () => {
    expect(isValidName('@gild-ui/next')).toBe(true)
    expect(isValidName('gild-ui')).toBe(true)
  })

  it('refuses the rest', () => {
    for (const name of ['Gild', '@gild-ui', '@/next', 'a b', '-x', 'a;b', 'a'.repeat(215)]) {
      expect(isValidName(name), name).toBe(false)
    }
  })
})

describe('parseArgs', () => {
  it('reads one name', () => {
    expect(parseArgs(['@gild-ui/next'])).toEqual({ name: '@gild-ui/next' })
  })

  it('needs exactly one name', () => {
    expect(parseArgs([])).toEqual({ error: USAGE })
    expect(parseArgs(['@gild-ui/a', '@gild-ui/b'])).toEqual({ error: USAGE })
  })

  it('refuses a name npm does not take', () => {
    expect(parseArgs(['@gild-ui/Next'])).toEqual({
      error: '"@gild-ui/Next" is not a valid package name.',
    })
  })

  it('reads a one-time code given as --otp <code> or --otp=<code>, before or after the name', () => {
    expect(parseArgs(['@gild-ui/next', '--otp', '123456'])).toEqual({
      name: '@gild-ui/next',
      otp: '123456',
    })
    expect(parseArgs(['--otp=654321', '@gild-ui/next'])).toEqual({
      name: '@gild-ui/next',
      otp: '654321',
    })
  })

  it('refuses a code that is not 6 digits, a missing one, and a second one', () => {
    expect(parseArgs(['@gild-ui/next', '--otp=12345'])).toEqual({
      error: '"12345" is not a one-time code: it is 6 digits.',
    })
    expect(parseArgs(['@gild-ui/next', '--otp'])).toEqual({
      error: '"" is not a one-time code: it is 6 digits.',
    })
    expect(parseArgs(['@gild-ui/next', '--otp=111111', '--otp=222222'])).toEqual({ error: USAGE })
  })

  it('refuses an option it does not know', () => {
    expect(parseArgs(['@gild-ui/next', '--access'])).toEqual({ error: USAGE })
  })
})

describe('publishArgs', () => {
  it('publishes the folder, public, with the one-time code', () => {
    expect(publishArgs('/tmp/x', '123456')).toEqual([
      'publish',
      '/tmp/x',
      '--access',
      'public',
      '--otp',
      '123456',
    ])
  })
})

describe('findNpmCli', () => {
  const windows = join('C:', 'nodejs', 'node.exe')
  const unix = join('/usr', 'local', 'bin', 'node')
  const besideNode = join('C:', 'nodejs', 'node_modules', 'npm', 'bin', 'npm-cli.js')
  const inLib = join('/usr', 'local', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')
  const holding =
    (...paths: string[]) =>
    (path: string) =>
      paths.includes(path)

  it('finds npm beside node, as Windows installs it', () => {
    expect(findNpmCli(windows, holding(besideNode))).toBe(besideNode)
  })

  it('finds npm in the lib folder next to the bin of node, as other systems install it', () => {
    expect(findNpmCli(unix, holding(inLib))).toBe(inLib)
  })

  it('finds none when npm is in neither place', () => {
    expect(findNpmCli(unix, holding())).toBeUndefined()
  })

  it('finds the npm of the Node.js that runs it', () => {
    expect(findNpmCli(process.execPath, existsSync)).toMatch(/npm-cli\.js$/)
  })
})

describe('publishedSteps', () => {
  it('says it is published and gives the trusted publisher to set up', () => {
    const text = publishedSteps('@gild-ui/next').join('\n')
    expect(text).toContain('Published @gild-ui/next@0.0.0, and removed its folder.')
    expect(text).toContain('trusted publisher of @gild-ui/next')
  })
})

describe('placeholderFiles', () => {
  const files = placeholderFiles('@gild-ui/next', 'the license\n')

  it('is a 0.0.0 of the name, public, with its license and repository', () => {
    expect(JSON.parse(files['package.json'])).toEqual({
      name: '@gild-ui/next',
      version: '0.0.0',
      description: 'Reserved for Gild UI. The first release is on its way.',
      license: 'MIT',
      repository: { type: 'git', url: 'git+https://github.com/soroush-tech/gild-ui.git' },
      homepage: 'https://gild-ui.soroush.design/',
      publishConfig: { access: 'public' },
    })
    expect(files['package.json'].endsWith('}\n')).toBe(true)
    expect(files.LICENSE).toBe('the license\n')
  })

  it('has a README that says the name is reserved for Gild UI', () => {
    expect(files['README.md']).toMatch(/^# @gild-ui\/next\n\nThis name is reserved for Gild UI/)
  })
})

describe('writePlaceholder', () => {
  it('writes the files into a new temporary folder', () => {
    const dir = writePlaceholder('@gild-ui/next', 'the license\n')
    try {
      expect(dir.startsWith(join(tmpdir(), 'gild-ui-placeholder-'))).toBe(true)
      expect(readdirSync(dir).sort()).toEqual(['LICENSE', 'README.md', 'package.json'])
      expect(readFileSync(join(dir, 'package.json'), 'utf8')).toBe(
        placeholderFiles('@gild-ui/next', 'the license\n')['package.json']
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('nextSteps', () => {
  it('gives the command that publishes the folder, and the trusted publisher to set up after it', () => {
    const lines = nextSteps('@gild-ui/next', '/tmp/x')
    expect(lines).toContain('  npm publish "/tmp/x" --access public')
    expect(lines.join('\n')).toContain('trusted publisher of @gild-ui/next')
    expect(lines.join('\n')).toContain('workflow cd-packages.yml, environment cd-packages')
  })
})
