// The app's `setup` module: one module that configures the engine, once for the whole program, with
// the theme the app starts in (the first of its themes: a 2.x app had no default, and rendered the
// theme its provider was given). The step writes it next to the module that collects the themes,
// and wires its call into the entry of the app's framework (`plan/setupWiring.ts`, the code `init`
// uses too): where an entry is not the standard shape, the lines to add are reported.
import { posix } from 'node:path'
import { readExtensionStyle, toImportSpecifier } from '../../../plan/importPath'
import { wireSetup } from '../../../plan/setupWiring'
import { createSetupSource } from '../../../templates/templates'
import type { Change, MigrationApp } from '../../step'
import { inventoryFinding, type Finding } from './data'
import type { CollectedThemes } from './theme'

/** The module that collects the app's themes, and what it collects. */
export interface ThemesFile {
  path: string
  /** The text of the file as the step leaves it. */
  source: string
  collected: CollectedThemes
}

const isTypeScript = (path: string) => /\.[cm]?tsx?$/.test(path)

const MARKER = '// Set up by @soroush.design/cli migrate.'

/** The theme the app starts in, as an expression over the name its themes are exported as. */
const themeOf = ({ binding, first, isSingle }: CollectedThemes) => {
  if (isSingle) return binding
  return /^[A-Za-z_$][\w$]*$/.test(first) ? `${binding}.${first}` : `${binding}['${first}']`
}

function report(path: string, found: Finding): Change {
  return { kind: 'report', path, line: 1, code: found.code, message: found.message }
}

const NO_THEMES = `The step found no module that collects your themes in one place (an object of createTheme calls, or consts gathered in one object), so it wrote no setup module, and wired none. Write one, next to your themes:

import { configure } from '@gild-ui/react/engine'
import { themes } from './themes'

export function setup() {
  configure({ serverTheme: themes.light })
}

and call setup() before anything renders, in each entry of your app that runs first: the file that starts a Vite app, +onCreateGlobalContext of Vike, an integration of Astro, instrumentation.ts and instrumentation-client.ts and the root layout of Next.js.`

/**
 * The changes that give the app its setup module and call it, as the files stand after the rest of
 * the step (`read`). Nothing is written over a file the app has.
 */
export function planSetup(
  app: MigrationApp,
  themes: ThemesFile | undefined,
  read: (path: string) => string | undefined
): Change[] {
  if (!themes) return [report('package.json', inventoryFinding('SET-001', NO_THEMES))]
  const extension = isTypeScript(themes.path) ? 'ts' : 'js'
  const setupPath = posix.join(posix.dirname(themes.path), `setup.${extension}`)
  const themesImport = toImportSpecifier(setupPath, themes.path, readExtensionStyle(themes.source))
  const content = createSetupSource({
    isTypeScript: extension === 'ts',
    lead: MARKER,
    themesImport,
    themes: { name: themes.collected.binding, isDefault: false },
    theme: themeOf(themes.collected),
  })
  if (read(setupPath) !== undefined) {
    return [
      report(
        setupPath,
        inventoryFinding(
          'SET-001',
          `${setupPath} exists, so the step left it as it is and wired nothing. It must hold:\n\n${content}\nand setup() must be called before anything renders, in each entry of your app that runs first.`
        )
      ),
    ]
  }
  const wiring = wireSetup({ ...app, readFile: read }, setupPath)
  return [
    { kind: 'create', path: setupPath, content },
    ...wiring.creates.map(({ path, content: text }): Change => ({
      kind: 'create',
      path,
      content: text,
    })),
    ...wiring.edits.map(({ path, after }): Change => ({ kind: 'edit', path, after })),
    ...wiring.manual.map(({ path, text }) => report(path, inventoryFinding('SET-002', text))),
  ]
}
