// Two steps for the tests, on a fake package: @test/a 1.x -> 2.0.0 -> 3.0.0. They are not in the
// registry. Step 1 renames a call, reports another and swaps a helper package; step 2 reads the
// file as step 1 left it, renames again, and creates a file. A third moves a family of packages.
import type { Change, MigrationStep } from './step'

const SOURCE = /^src\/.*\.ts$/

export const STEP_TWO: MigrationStep = {
  id: 'test-a-2.0.0',
  from: { package: '@test/a', range: '1.x' },
  to: { package: '@test/a', version: '2.0.0' },
  summary: 'oldName is newName',
  plan: (app) => {
    const changes: Change[] = []
    for (const path of app.listFiles().filter((file) => SOURCE.test(file))) {
      const text = app.readFile(path)!
      changes.push({ kind: 'edit', path, after: text.replaceAll('oldName', 'newName') })
      text.split('\n').forEach((line, index) => {
        if (line.includes('legacy(')) {
          const message = 'legacy() has no successor: decide'
          changes.push({ kind: 'report', path, line: index + 1, code: 'T-LEGACY', message })
        }
      })
    }
    changes.push(
      { kind: 'dependency', action: 'add', name: '@test/helper', range: '^1.0.0' },
      { kind: 'dependency', action: 'remove', name: '@test/old' }
    )
    return changes
  },
}

export const STEP_THREE: MigrationStep = {
  id: 'test-a-3.0.0',
  from: { package: '@test/a', range: '2.x' },
  to: { package: '@test/a', version: '3.0.0' },
  summary: 'newName is latestName',
  plan: (app) => [
    {
      kind: 'edit',
      path: 'src/main.ts',
      after: app.readFile('src/main.ts')!.replaceAll('newName', 'latestName'),
    },
    { kind: 'create', path: 'src/generated.ts', content: `// ${app.listFiles().length} files\n` },
    { kind: 'report', path: 'src/main.ts', code: 'T-BUILD', message: 'check the build' },
  ],
}

export const TEST_STEPS = [STEP_TWO, STEP_THREE]

/** A family released at one version: @test/a, @test/b or @test/c 3.x, each moved to 4.0.0 in place. */
export const STEP_FAMILY: MigrationStep = {
  id: 'test-family-4.0.0',
  from: { package: ['@test/a', '@test/b', '@test/c'], range: '3.x' },
  to: { package: '@test/a', version: '4.0.0' },
  summary: 'the family moves together',
  plan: (app) =>
    ['@test/b', '@test/c']
      .filter((name) => app.packageJson.dependencies?.[name] !== undefined)
      .map((name) => ({ kind: 'dependency', action: 'update', name, range: '^4.0.0' })),
}

/** An app on @test/a 1.x: package.json and the source the steps work on. */
export const TEST_APP_FILES = {
  'package.json':
    JSON.stringify(
      {
        name: 'test-app',
        dependencies: { '@test/a': '^1.2.0', '@test/old': '^1.0.0', react: '^19.0.0' },
      },
      null,
      2
    ) + '\n',
  'src/main.ts': "import { oldName } from '@test/a'\noldName()\nlegacy()\n",
}
