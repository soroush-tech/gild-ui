import { APP_PACKAGE_VERSION } from './designSystemPackage'
import { parseArgs } from 'node:util'
import { formatLibraries, runAdd } from './add/add'
import { runCreate } from './create/create'
import { LIBRARY_NAMES, UIS, type Library } from './create/libraries'
import { PACKAGE_MANAGERS } from './create/packageManager'
import { RENDERINGS, STARTERS, type Rendering } from './create/starters'
import { LAYOUTS, type Layout } from './create/workspace'
import type { PackageJson } from './detect/detect'
import { runInit } from './init'
import type { Io } from './io'
import type { PackageManagerName } from './plan/planInit'
import { findTagRefusal } from './registry'
import type { Scheme } from './templates/templates'
import { CancelledError } from './prompt'

const BIN = 'npx @gild-ui/cli'

/** The help with no command: the commands, and how to get each one's own help. */
export const USAGE = `Usage: ${BIN} <command> [options]

Commands:
  init            set up Gild UI in the React or Vue app in this folder
  create [name]   start a new app on Gild UI, in a new folder
  migrate         move the app in this folder to the latest Gild UI, step by step
  add <name>      add a library to the app in this folder, once it is on Gild UI

Each shows every change first, and writes nothing until you say yes.
For a command's options, run it with --help: ${BIN} create --help
`

const [defaultFramework, ...otherFrameworks] = Object.keys(STARTERS)

/** Each command's own help, by its name. */
export const HELP: Readonly<Record<string, string>> = {
  init: `Usage: ${BIN} init [options]

Sets Gild UI up in the React app in this folder, or in a workspace's root that holds
one app: @gild-ui/react; in an app of Next.js's App Router, @gild-ui/next too, with the
theme in its root layout and its instrumentation; in a Vike app, in its renderer
(vike-react's +Wrapper and +headHtmlEnd) and +onCreateGlobalContext; in a React Router
app in framework mode, in its root route; or in an app of React Native that runs on the web
too (react-dom), @gild-ui/react-hybrid. In a Vue app, @gild-ui/vue: in a Vike app of vike-vue
(+headHtmlEnd, +onCreateApp, +Layout.vue), an app rendered in the browser (its createApp entry
and root component), an Astro app with @astrojs/vue (its config and a middleware), or a Nuxt
app, with @gild-ui/nuxt (its config, app.vue and a plugin). It shows every change first, and
writes nothing until you say yes.

Options:
  -y, --yes               apply without asking
      --dry-run           show the changes and exit
      --force             no effect: init checks no git now (kept for older scripts)
      --scheme <name>     the default color scheme: light (the default) or dark
      --tag <tag>         the Gild UI version to install: alpha or rc (that tag's version on
                          npm), or a version (0.1.0-alpha.4); a prerelease is written exactly
  -h, --help              show this help

Example:
  ${BIN} init --scheme dark
`,
  migrate: `Usage: ${BIN} migrate [options]

Moves the app in this folder forward, from @soroush.tech/design-system 2.x or from an earlier
Gild UI version to the latest the command line knows: it finds the version the app is on, picks
the migration steps from there to the target, and shows every change of every step first - the
dependencies, the file edits, and what only you can decide, with its file and line. It writes
nothing until you say yes, then applies the steps in order and installs once.

It runs no git: committing the result is yours. Run it again after: an app that is on the latest
version has nothing to change.

Exit codes: 0 applied, nothing left for you; 2 applied, items left for you; 3 nothing to
migrate; 1 refused, or failed and was taken back (or a wrong command line). A dry run or a
preview exits as the run would: 0 nothing would be left for you, 2 items would be, 3 nothing
to migrate.

Options:
  -y, --yes               apply without asking
      --dry-run           show the changes and exit
      --to <version>      move to this version instead of the latest: every step up to it,
                          then the family's ranges at it; a prerelease (0.3.0-alpha.1) takes
                          the step of its release, and is written into package.json exactly
      --json              print the run as one JSON object on stdout, and nothing else there;
                          it never asks, so without --yes it is a preview
  -h, --help              show this help

Example:
  ${BIN} migrate --dry-run
`,
  add: `Usage: ${BIN} add <name> [options]

Adds one library to the app in this folder, an app already on Gild UI (set up by create or init),
or to the one app on Gild UI in a workspace's root: the library installed with the app's package
manager, a file of its own where the app has none, and its provider inside init's Providers in
their standard shape. A file the app has is never overwritten, and Providers of another shape are
left as they are: it prints the lines to add. It shows every change first, and writes nothing until
you say yes. It runs no git; a second run changes nothing.

Libraries:
${formatLibraries()}
Exit codes: 0 added, nothing left for you; 2 added, lines left for you to add; 3 nothing to
add; 1 refused, or failed and was taken back, or the install failed (or a wrong command line). A
dry run or a preview exits as the run would.

Options:
  -y, --yes               apply without asking
      --dry-run           show the changes and exit
      --json              print the run as one JSON object on stdout, and nothing else there;
                          it never asks, so without --yes it is a preview
  -h, --help              show this help

Example:
  ${BIN} add tanstack-query
`,
  create: `Usage: ${BIN} create [name] [options]

Starts a new app on Gild UI in ./<name>, my-app when it is not given: a new folder, or
an empty one. Its package.json takes the name in lowercase: testApp is test-app. It asks for what
the options do not say, shows every file first, and writes nothing until you say yes.

Options:
  -y, --yes               create without asking: TypeScript, a workspace, light, no sample data
      --dry-run           show the files and exit
      --title <text>      what the app's pages call it: the name when not given
      --framework <name>  the app's framework: ${[`${defaultFramework} (the default)`, ...otherFrameworks].join(', ')}
      --ui <name>         react (the default) or vue: with no --framework, the first framework of
                          that UI (vike-vue for vue), or the ones the question offers
      --ts, --js          TypeScript (the default) or JavaScript
      --pm <name>         the package manager: npm, pnpm, yarn or bun; the one that ran create
                          when not given
      --layout <name>     workspace (the default): the app in apps/web, with room for more
                          apps and services; or standalone: the app alone
      --render <name>     how pages render: isomorphic (the default), ssr, ssg, or spa, which
                          React Router and Vue Router write; Nuxt renders on a server (ssr)
      --with <names>      the libraries to add, by comma: ${LIBRARY_NAMES.join(', ')}; each of
                          its UI (pinia and vee-validate are Vue's; tanstack-query and msw, both);
                          not on an ssg or Next.js app, which take none yet
      --scheme <name>     the default color scheme: light (the default) or dark
      --sample-data       add a list of sample items, and a page for each
      --tag <tag>         the Gild UI version the app gets: alpha or rc (that tag's version on
                          npm), or a version (0.1.0-alpha.4); a prerelease is written exactly
      --no-git            no effect: create runs no git (kept for older scripts)
  -h, --help              show this help

Examples:
  ${BIN} create my-app
  ${BIN} create my-app --yes --js --sample-data
  ${BIN} create my-app --ui vue --with pinia,tanstack-query
`,
}

/** The help of `command`, or the one with no command. */
const getHelp = (command: string | undefined) =>
  command && Object.hasOwn(HELP, command) ? HELP[command] : USAGE

const OPTIONS = {
  yes: { type: 'boolean', short: 'y' },
  'dry-run': { type: 'boolean' },
  scheme: { type: 'string' },
  help: { type: 'boolean', short: 'h' },
  force: { type: 'boolean' },
  to: { type: 'string' },
  json: { type: 'boolean' },
  framework: { type: 'string' },
  ui: { type: 'string' },
  title: { type: 'string' },
  ts: { type: 'boolean' },
  js: { type: 'boolean' },
  pm: { type: 'string' },
  layout: { type: 'string' },
  render: { type: 'string' },
  with: { type: 'string' },
  'sample-data': { type: 'boolean' },
  'no-git': { type: 'boolean' },
  tag: { type: 'string' },
} as const

/** The options only one command takes. */
const OWN_OPTIONS: Record<string, readonly string[]> = {
  init: ['force'],
  migrate: ['to'],
  add: [],
  create: [
    'framework',
    'ui',
    'title',
    'ts',
    'js',
    'pm',
    'layout',
    'render',
    'with',
    'sample-data',
    'no-git',
  ],
}

/** Why the command line is wrong for `command`, or `undefined` when it is right. */
function findMisuse(command: string, extra: string[], used: string[]): string | undefined {
  const others = Object.entries(OWN_OPTIONS).filter(([name]) => name !== command)
  for (const [other, options] of others) {
    const option = used.find((name) => options.includes(name))
    if (option) return `--${option} is an option of ${other}, not of ${command}.`
  }
  const shared = ['scheme', 'tag'].find((name) => used.includes(name))
  if ((command === 'migrate' || command === 'add') && shared) {
    return `--${shared} is an option of init and create, not of ${command}.`
  }
  if (command !== 'migrate' && command !== 'add' && used.includes('json')) {
    return `--json is an option of migrate and add, not of ${command}.`
  }
  const maxPositionals = command === 'create' || command === 'add' ? 1 : 0
  return extra.length > maxPositionals
    ? `Unknown command: ${command} ${extra.join(' ')}`
    : undefined
}

/** `--with`'s libraries, named by comma; `--with ''` adds none. */
const readLibraries = (names: string | undefined) =>
  names
    ?.split(',')
    .map((name) => name.trim())
    .filter(Boolean)

/** The UIs, as the names an option's value is checked against. */
const UI_NAMES: readonly string[] = UIS

/** The options whose values are checked. */
interface OptionValues {
  scheme?: string
  ui?: string
  ts?: boolean
  js?: boolean
  render?: string
  layout?: string
  pm?: string
  tag?: string
}

/** Why an option's value is wrong, or `undefined` when every one is right. */
function findValueRefusal(
  { scheme, ui, ts, js, render, layout, pm, tag }: OptionValues,
  libraries: readonly string[] | undefined
): string | undefined {
  if (scheme !== undefined && scheme !== 'light' && scheme !== 'dark') {
    return `--scheme is light or dark, not ${scheme}.`
  }
  if (ts && js) return '--ts and --js do not go together: give one.'
  if (ui !== undefined && !UI_NAMES.includes(ui)) return `--ui is ${UIS.join(' or ')}, not ${ui}.`
  const unknownLibrary = libraries?.find((name) => !LIBRARY_NAMES.includes(name as Library))
  if (unknownLibrary !== undefined) {
    return `--with takes ${LIBRARY_NAMES.join(', ')}, not ${unknownLibrary}.`
  }
  if (render !== undefined && !RENDERINGS.includes(render as Rendering)) {
    return `--render is ${RENDERINGS.join(', ')}, not ${render}.`
  }
  if (layout !== undefined && !LAYOUTS.includes(layout as Layout)) {
    return `--layout is ${LAYOUTS.join(', ')}, not ${layout}.`
  }
  if (pm !== undefined && !PACKAGE_MANAGERS.includes(pm as PackageManagerName)) {
    return `--pm is ${PACKAGE_MANAGERS.join(', ')}, not ${pm}.`
  }
  return tag === undefined ? undefined : findTagRefusal(tag)
}

/**
 * Reads the command line and runs the command, for `designSystem`: the package of
 * `@gild-ui/react`, whose peer range for React `init` checks the app against.
 * Returns the exit code: 130 when the person stops it at a question, which is before anything is
 * written.
 */
export async function main(
  argv: readonly string[],
  io: Io,
  designSystem: PackageJson
): Promise<number> {
  try {
    return await runCommandLine(argv, io, designSystem)
  } catch (error) {
    if (!(error instanceof CancelledError)) throw error
    io.write('Stopped: nothing was written.\n')
    return 130
  }
}

async function runCommandLine(
  argv: readonly string[],
  io: Io,
  designSystem: PackageJson
): Promise<number> {
  let parsed
  try {
    parsed = parseArgs({ args: [...argv], allowPositionals: true, options: OPTIONS })
  } catch (error) {
    // The command line did not parse, so the command is the first word that names one.
    const command = argv.find((arg) => Object.hasOwn(HELP, arg))
    io.write(`${(error as Error).message}\n\n${getHelp(command)}`)
    return 1
  }
  const { values, positionals } = parsed
  const [command, ...extra] = positionals
  if (values.help) {
    io.write(getHelp(command))
    return 0
  }
  if (!command || !Object.hasOwn(OWN_OPTIONS, command)) {
    const unknown = command ? `Unknown command: ${positionals.join(' ')}\n\n` : ''
    io.write(unknown + USAGE)
    return 1
  }
  const misuse = findMisuse(command, extra, Object.keys(values))
  if (misuse) {
    io.write(`${misuse}\n\n${getHelp(command)}`)
    return 1
  }
  const libraries = readLibraries(values.with)
  const refusal = findValueRefusal(values, libraries)
  if (refusal) {
    io.write(`${refusal}\n`)
    return 1
  }
  const { pm, layout, render, tag } = values
  const scheme = values.scheme as Scheme | undefined
  const isConfirmed = Boolean(values.yes)
  const isDryRun = Boolean(values['dry-run'])
  if (command === 'create') {
    const isTypeScript = values.ts || values.js ? Boolean(values.ts) : undefined
    return runCreate(
      {
        name: extra[0],
        title: values.title,
        framework: values.framework,
        // The UI create writes: the one of its own list that --ui names.
        ui: UIS.find((name) => name === values.ui),
        isTypeScript,
        // The package manager create runs: the one of its own list that --pm names, never the text
        // as typed.
        packageManager: PACKAGE_MANAGERS.find((name) => name === pm),
        layout: layout as Layout | undefined,
        rendering: render as Rendering | undefined,
        libraries: libraries as Library[] | undefined,
        scheme,
        hasSampleData: values['sample-data'],
        tag,
        isConfirmed,
        isDryRun,
      },
      io
    )
  }
  if (command === 'add') {
    return runAdd({ name: extra[0], isConfirmed, isDryRun, isJson: Boolean(values.json) }, io)
  }
  if (command === 'migrate') {
    // Loaded only for migrate: its steps carry a source parser that init and create do not need.
    const { runMigrate } = await import('./migrate/migrate')
    return runMigrate(
      {
        isConfirmed,
        isDryRun,
        isJson: Boolean(values.json),
        to: values.to,
        ownVersion: APP_PACKAGE_VERSION,
      },
      io
    )
  }
  return runInit({ isConfirmed, isDryRun, scheme, tag }, io, designSystem)
}
