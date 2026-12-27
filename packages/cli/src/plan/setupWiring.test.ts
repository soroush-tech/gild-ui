// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { VITE_ROOT } from '../testApp'
import {
  addSetupImport,
  addSetupToFunction,
  describeLateSetup,
  wireSetup,
  wireTestEntries,
  type WiringApp,
} from './setupWiring'

const app = (
  files: Record<string, string>,
  dependencies: Record<string, string> = {}
): WiringApp => ({
  packageJson: { dependencies },
  readFile: (path) => files[path],
  listFiles: () => Object.keys(files).sort(),
})

describe('addSetupImport', () => {
  it('adds the import that runs the module before the first import', () => {
    expect(addSetupImport("// The app.\nimport a from 'a'\n\nrun(a)\n", './setup')).toBe(
      "// The app.\nimport './setup'\nimport a from 'a'\n\nrun(a)\n"
    )
  })

  it('keeps the semicolons and the quotes of the file', () => {
    expect(addSetupImport('import a from "a";\nrun(a);\n', './setup')).toBe(
      'import "./setup";\nimport a from "a";\nrun(a);\n'
    )
  })

  it('starts a file with no import, after its directives', () => {
    expect(addSetupImport('run()\n', './setup')).toBe("import './setup'\nrun()\n")
    expect(addSetupImport("'use client';\n\nrun();\n", './setup')).toBe(
      "'use client';\nimport './setup';\n\nrun();\n"
    )
    expect(addSetupImport('#!/usr/bin/env node\n"use strict"\nrun()', './setup')).toBe(
      '#!/usr/bin/env node\n"use strict"\nimport \'./setup\'\nrun()'
    )
  })

  it('leaves a file that imports the module alone', () => {
    const source = "import { setup } from './setup'\nsetup()\n"
    expect(addSetupImport(source, './setup')).toBe(source)
    expect(addSetupImport(source.replaceAll("'", '"'), './setup')).toBe(source.replaceAll("'", '"'))
  })
})

describe('describeLateSetup', () => {
  it('says how to move an import of the module below other imports to the top', () => {
    const late = "import a from 'a'\nimport { setup } from './setup'\n\nsetup()\n"
    const text = describeLateSetup('src/main.tsx', late, './setup')
    expect(text).toContain('src/main.tsx imports ./setup below other imports')
    expect(text).toContain("as import './setup';")
  })

  it('says nothing of a file that imports it first, or not at all', () => {
    expect(describeLateSetup('a.ts', "import './setup'\nimport a from 'a'\n", './setup')).toBe(
      undefined
    )
    expect(describeLateSetup('a.ts', "import a from 'a'\n", './setup')).toBeUndefined()
  })
})

describe('addSetupToFunction', () => {
  it('calls setup first in an exported function, and imports it first', () => {
    const source = "import a from 'a'\n\nexport function register() {\n  a()\n}\n"
    expect(addSetupToFunction(source, 'register', './setup')).toBe(
      "import { setup } from './setup'\nimport a from 'a'\n\nexport function register() {\n  setup()\n  a()\n}\n"
    )
  })

  it('reads an async function with a return type, and an arrow function with a block', () => {
    expect(
      addSetupToFunction(
        "import a from 'a';\nexport async function register(): Promise<void> {\n\ta();\n}\n",
        'register',
        './setup'
      )
    ).toContain('Promise<void> {\n\tsetup();\n\ta();')
    expect(
      addSetupToFunction(
        'import a from "a"\nexport const register = async (context) => {\n    a()\n}\n',
        'register',
        './setup'
      )
    ).toContain('=> {\n    setup()\n    a()')
    expect(
      addSetupToFunction(
        "import a from 'a'\nexport const register: Hook = () => {}\n",
        'register',
        './setup'
      )
    ).toContain('=> {\n  setup()\n}')
  })

  it('leaves a file that imports the module alone, and gives up on a file with no such function', () => {
    const source = "import { setup } from './setup'\nexport function register() {}\n"
    expect(addSetupToFunction(source, 'register', './setup')).toBe(source)
    expect(addSetupToFunction('export default {}\n', 'register', './setup')).toBeUndefined()
    expect(
      addSetupToFunction('export const register = make()\n', 'register', './setup')
    ).toBeUndefined()
  })
})

describe('wireSetup, an app that starts in a file', () => {
  it('imports the setup module first in the one root, and in a server entry', () => {
    const wiring = wireSetup(
      app({ 'src/main.tsx': VITE_ROOT, 'src/entry-server.tsx': "import a from 'a'\nrender(a)\n" }),
      'src/theme/setup.ts'
    )
    expect(wiring.creates).toEqual([])
    expect(wiring.manual).toEqual([])
    expect(wiring.edits.map((edit) => edit.path)).toEqual(['src/main.tsx', 'src/entry-server.tsx'])
    expect(wiring.edits[0].after.startsWith("import './theme/setup.ts'\nimport")).toBe(true)
    expect(wiring.edits[1].after).toBe("import './theme/setup'\nimport a from 'a'\nrender(a)\n")
  })

  it('does nothing when the root imports it first already', () => {
    const wired =
      "import './theme/setup'\nimport { App } from './App'\ncreateRoot(el).render(<App />)\n"
    const wiring = wireSetup(app({ 'src/main.jsx': wired }), 'src/theme/setup.js')
    expect(wiring).toEqual({ creates: [], edits: [], manual: [] })
  })

  it('leaves a root an earlier init wired, below its imports, with a note on moving it up', () => {
    const wired =
      "import { App } from './App'\nimport { setup } from './theme/setup'\n\nsetup()\ncreateRoot(el).render(<App />)\n"
    const wiring = wireSetup(app({ 'src/main.jsx': wired }), 'src/theme/setup.js')
    expect(wiring.edits).toEqual([])
    expect(wiring.manual).toEqual([
      {
        path: 'src/main.jsx',
        text: expect.stringContaining('src/main.jsx imports ./theme/setup below other imports'),
      },
    ])
  })

  it('prints the lines when it finds no root, or several', () => {
    const none = wireSetup(app({ 'src/a.ts': 'export {}' }), 'src/theme/setup.ts')
    expect(none.manual).toEqual([
      {
        path: 'package.json',
        text: expect.stringContaining('No file that starts your app was found.'),
      },
    ])
    expect(none.manual[0].text).toContain("import './theme/setup'")
    expect(none.manual[0].text).toContain('as its first import, before any other')
    const several = wireSetup(
      app({
        'src/a.jsx': 'createRoot(a).render(<A />)',
        'src/b.jsx': 'createRoot(b).render(<B />)',
        'src/c.test.jsx': 'createRoot(c).render(<C />)',
      }),
      'src/theme/setup.js'
    )
    expect(several.manual[0].text).toContain(
      'More than one file starts your app (src/a.jsx, src/b.jsx).'
    )
  })

  it('prints the lines for a framework it has no entry for', () => {
    const wiring = wireSetup(
      app({ 'app/root.tsx': 'export {}' }, { gatsby: '5' }),
      'src/theme/setup.ts'
    )
    expect(wiring.manual).toEqual([
      {
        path: 'package.json',
        text: expect.stringContaining('each entry of your app that runs first'),
      },
    ])
  })
})

describe('wireSetup, Vike', () => {
  const deps = { vike: '0.4' }

  it('adds the call to the hook the app has', () => {
    const wiring = wireSetup(
      app(
        {
          'pages/+onCreateGlobalContext.ts':
            "import a from 'a'\n\nexport function onCreateGlobalContext() {\n  a()\n}\n",
        },
        deps
      ),
      'src/theme/setup.ts'
    )
    expect(wiring.edits[0].after.startsWith("import { setup } from '../src/theme/setup'\n")).toBe(
      true
    )
    expect(wiring.edits[0].after).toContain('onCreateGlobalContext() {\n  setup()\n  a()')
  })

  it('prints the lines for a hook that is not the standard shape', () => {
    const wiring = wireSetup(
      app({ 'pages/+onCreateGlobalContext.ts': 'export default {}\n' }, deps),
      'src/theme/setup.ts'
    )
    expect(wiring.edits).toEqual([])
    expect(wiring.manual[0].path).toBe('pages/+onCreateGlobalContext.ts')
    expect(wiring.manual[0].text).toContain("import { setup } from '../src/theme/setup'")
    expect(wiring.manual[0].text).toContain('export function onCreateGlobalContext() {')
  })

  it('prints the lines when the hook runs on one side, or there are several', () => {
    const server = wireSetup(
      app({ 'pages/+onCreateGlobalContext.server.ts': 'export {}' }, deps),
      'src/theme/setup.ts'
    )
    expect(server.manual[0].text).toContain('with no .server or .client in its name')
    const two = wireSetup(
      app(
        { 'a/+onCreateGlobalContext.ts': 'export {}', 'b/+onCreateGlobalContext.ts': 'export {}' },
        deps
      ),
      'src/theme/setup.ts'
    )
    expect(two.manual).toHaveLength(1)
  })

  it('creates the hook next to the shallowest global file, in the language of the setup module', () => {
    const files = {
      'src/pages/index/+Page.tsx': 'export {}',
      'src/pages/+config.ts': 'export {}',
      'src/pages/deep/er/+config.ts': 'export {}',
      'src/renderer/+onRenderHtml.tsx': 'export {}',
    }
    const ts = wireSetup(app(files, deps), 'src/theme/setup.ts')
    expect(ts.creates).toEqual([
      {
        path: 'src/pages/+onCreateGlobalContext.ts',
        content: expect.stringContaining(
          'export function onCreateGlobalContext(): void {\n  setup()\n}'
        ),
      },
    ])
    expect(ts.creates[0].content).toContain("import { setup } from '../theme/setup'")
    const js = wireSetup(app(files, deps), 'src/theme/setup.js')
    expect(js.creates[0].path).toBe('src/pages/+onCreateGlobalContext.js')
    expect(js.creates[0].content).toContain('export function onCreateGlobalContext() {')
  })

  it('prints the lines when the app has no global Vike file at all', () => {
    const wiring = wireSetup(app({ 'src/a.ts': 'export {}' }, deps), 'src/theme/setup.ts')
    expect(wiring.creates).toEqual([])
    expect(wiring.manual[0].text).toContain(
      'Add a +onCreateGlobalContext.ts next to your global Vike files'
    )
  })
})

describe('wireSetup, Next.js', () => {
  const deps = { next: '16' }
  const layout =
    "import './globals.css'\n\nexport default function Layout({ children }) {\n  return children\n}\n"

  it('creates instrumentation.ts and instrumentation-client.ts, and imports the setup module first in the layout', () => {
    const wiring = wireSetup(
      app({ 'app/layout.tsx': layout, 'app/theme.ts': 'export {}' }, deps),
      'app/setup.ts'
    )
    expect(wiring.creates.map((file) => file.path)).toEqual([
      'instrumentation.ts',
      'instrumentation-client.ts',
    ])
    expect(wiring.creates[0].content).toContain("import { setup } from './app/setup'")
    expect(wiring.creates[0].content).toContain('export function register(): void {\n  setup()\n}')
    expect(wiring.creates[1].content).toContain("\nimport './app/setup'\n")
    expect(wiring.edits[0].path).toBe('app/layout.tsx')
    expect(wiring.edits[0].after.startsWith("import './setup'\nimport './globals.css'")).toBe(true)
    expect(wiring.manual).toEqual([])
  })

  it('works in a src folder, in JavaScript, and edits the files the app has', () => {
    const wiring = wireSetup(
      app(
        {
          'src/app/layout.js': layout,
          'src/instrumentation.js': "export function register() {\n  console.log('start')\n}\n",
          'src/instrumentation-client.js': "console.log('client')\n",
        },
        deps
      ),
      'src/app/setup.js'
    )
    expect(wiring.creates).toEqual([])
    expect(wiring.edits.map((edit) => edit.path)).toEqual([
      'src/instrumentation.js',
      'src/instrumentation-client.js',
      'src/app/layout.js',
    ])
    expect(wiring.edits[0].after).toContain("from './app/setup'")
    expect(wiring.edits[0].after).toContain('register() {\n  setup()\n')
    expect(wiring.edits[1].after).toBe("import './app/setup'\nconsole.log('client')\n")
  })

  it('creates the files in JavaScript for a JavaScript app', () => {
    const wiring = wireSetup(app({ 'app/layout.jsx': layout }, deps), 'app/setup.js')
    expect(wiring.creates.map((file) => file.path)).toEqual([
      'instrumentation.js',
      'instrumentation-client.js',
    ])
    expect(wiring.creates[0].content).toContain('export function register() {')
  })

  it('does not write instrumentation-client for a Next.js that does not run it, and says where to call setup()', () => {
    const wiring = wireSetup(app({ 'app/layout.tsx': layout }, { next: '^14.2.0' }), 'app/setup.ts')
    expect(wiring.creates.map((file) => file.path)).toEqual(['instrumentation.ts'])
    expect(wiring.manual).toEqual([
      {
        path: 'package.json',
        text: expect.stringContaining('does not run instrumentation-client (15.3 or later does)'),
      },
    ])
    expect(wiring.manual[0].text).toContain("import './setup'")
    const recent = wireSetup(app({ 'app/layout.tsx': layout }, { next: '^15.3.0' }), 'app/setup.ts')
    expect(recent.creates.map((file) => file.path)).toContain('instrumentation-client.ts')
    const tagged = wireSetup(app({ 'app/layout.tsx': layout }, { next: 'latest' }), 'app/setup.ts')
    expect(tagged.manual).toEqual([])
  })

  it('prints the lines for files that are not the standard shape, and for an app with no root layout', () => {
    const wiring = wireSetup(
      app({ 'instrumentation.ts': 'export default {}\n', 'pages/_app.tsx': 'export {}' }, deps),
      'lib/setup.ts'
    )
    expect(wiring.manual.map((item) => item.path)).toEqual(['instrumentation.ts', 'package.json'])
    expect(wiring.manual[0].text).toContain('export function register() {')
    expect(wiring.manual[1].text).toContain('pages/_app')
    expect(wiring.manual[1].text).toContain("import '../lib/setup'")
  })
})

describe('wireSetup, Astro', () => {
  const deps = { astro: '5' }
  const config =
    "import react from '@astrojs/react'\nimport { defineConfig } from 'astro/config'\n\nexport default defineConfig({\n  integrations: [react()],\n})\n"

  it('adds the integration after the imports, and lists it first', () => {
    const wiring = wireSetup(app({ 'astro.config.mjs': config }, deps), 'src/theme/setup.ts')
    const [edit] = wiring.edits
    expect(edit.after).toContain('integrations: [setupEngine(), react()]')
    expect(edit.after).toContain("injectScript('before-hydration', run)")
    expect(edit.after).toContain("injectScript('page-ssr', run)")
    expect(edit.after).toContain("import { setup } from '/src/theme/setup.ts'; setup()")
    expect(edit.after.indexOf('function setupEngine')).toBeGreaterThan(
      edit.after.indexOf("from 'astro/config'")
    )
  })

  it('fills an empty list, and starts a config with no import', () => {
    const wiring = wireSetup(
      app({ 'astro.config.ts': 'export default {\n  integrations: [ ],\n}\n' }, deps),
      'src/theme/setup.ts'
    )
    expect(wiring.edits[0].after.startsWith('// Configures the engine once')).toBe(true)
    expect(wiring.edits[0].after).toContain('integrations: [setupEngine()]')
  })

  it('does nothing when the config has the integration already', () => {
    const wiring = wireSetup(
      app({ 'astro.config.mjs': 'const x = setupEngine()\n' }, deps),
      'src/theme/setup.ts'
    )
    expect(wiring).toEqual({ creates: [], edits: [], manual: [] })
  })

  it('prints the integration for a config with no list of integrations, or no config', () => {
    const none = wireSetup(
      app({ 'astro.config.mjs': 'export default {}\n' }, deps),
      'src/theme/setup.ts'
    )
    expect(none.manual[0].path).toBe('astro.config.mjs')
    expect(none.manual[0].text).toContain('function setupEngine()')
    const missing = wireSetup(app({ 'src/a.ts': 'export {}' }, deps), 'src/theme/setup.ts')
    expect(missing.manual[0]).toEqual({
      path: 'package.json',
      text: expect.stringContaining('astro.config.mjs'),
    })
  })
})

describe('a file with no import', () => {
  it('starts with the import, then a blank line', () => {
    expect(addSetupToFunction('export function register() {}\n', 'register', './setup')).toBe(
      "import { setup } from './setup'\n\nexport function register() {\n  setup()\n}\n"
    )
  })
})

describe('wireTestEntries', () => {
  it('imports the setup module first in the setup file of the tests, and in the Storybook preview', () => {
    const wiring = wireTestEntries(
      app({
        'vitest.config.ts': "export default { test: { setupFiles: ['./src/setupTests.ts'] } }",
        'src/setupTests.ts': "import '@testing-library/jest-dom'\n",
        '.storybook/preview.tsx': 'export default {}\n',
      }),
      'src/theme/setup.ts'
    )
    expect(wiring.edits.map(({ path, after }) => [path, after])).toEqual([
      ['.storybook/preview.tsx', "import '../src/theme/setup'\nexport default {}\n"],
      ['src/setupTests.ts', "import './theme/setup'\nimport '@testing-library/jest-dom'\n"],
    ])
  })
})
