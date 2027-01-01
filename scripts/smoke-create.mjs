// Proves that an app `create` starts works, on this checkout's code rather than npm's:
//
// 1. builds and packs the React package an app imports from and the workspace packages it depends
//    on, and builds the cli;
// 2. runs the built cli's `create` in a temp folder, through its own `main`, with an Io whose
//    install first points the new app at those tarballs;
// 3. typechecks (TypeScript) and builds the app, checks that the build prerendered its pages,
//    serves the build, and checks the HTML: Gild UI's styles and the starter's content
//    on `/` and `/about`, and the 404 page. With `--sample-data`, the list of sample items and the
//    page of each, too. An SPA's HTML is the same shell on every path: its pages render in the
//    browser. A Next.js app is served by `next start`, as it runs.
//
// With `--init`, it runs `init` instead, on a copy of an app a framework's own tool writes, in
// TypeScript - packages/cli/fixtures/next-app (create-next-app, the default), vike-react-app
// (`npm create vike -- --react`, with `--framework vike`), vike-vue-app (`npm create vike -- --vue`,
// with `--framework vike-vue`), vue-app (create-vue with TypeScript and Vue Router, with
// `--framework vue-router`, an SPA whose shell is checked), nuxt-app (the minimal template of `npm create
// nuxt`, with `--framework nuxt`) or react-router-app (create-react-router, with `--framework
// react-router`) - installing the packed packages, then typechecks, builds and
// serves the app, and checks that the head of its server HTML carries Gild UI's base styles and the
// theme script, and, but in Next.js, the styles of a Button the script adds to its home page. A second
// run of `init` must change nothing. With `--add <name>`, it then runs `add <name>` on that app, from
// npm, before it builds: its file and its package must be there, and a second run must change nothing.
//
// In a React Router app a page styles as its module loads (#339), so the engine must be configured
// before the entry imports it: with `create`, a test the script adds starts the app as index.html
// does; with `--init`, the server HTML of the home page must carry the element its module styled.
//
//   node scripts/smoke-create.mjs [--lang ts|js] [--pm npm|pnpm]
//     [--framework vike|astro|react-router|next|vike-vue|vue-router|astro-vue|nuxt]
//     [--layout standalone|workspace]
//     [--render isomorphic|spa|ssg] [--with <libraries>] [--sample-data] [--keep]
//   node scripts/smoke-create.mjs --init
//     [--framework next|vike|react-router|vike-vue|vue-router|astro-vue|nuxt]
//     [--add <library>] [--pm npm|pnpm] [--keep]
//
// A Vue app (vike-vue, vue-router, astro-vue, nuxt) installs Gild UI's Vue package, typechecks with vue-tsc, and carries its
// styles in one `<style data-style>` element, which `extractPageStyles` writes. A Nuxt app installs Gild UI's Nuxt
// module too, and is rendered by the server its build writes (`.output/server/index.mjs`): pass `--render ssr`.
//
// In a workspace, the app is apps/web, and its scripts run from the workspace's root.
//
// The temp folder is removed when every check passes, and kept, with its path printed, when one
// fails, or with --keep.
import { spawn, spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath, pathToFileURL } from 'node:url'

// The React package an app depends on and imports from, whose React range `create` reads, and the
// command line that runs `create`: built, never packed, since an app does not install it.
const REACT_PACKAGE = '@gild-ui/react'
// The package a Vue app depends on and imports from.
const VUE_PACKAGE = '@gild-ui/vue'
const CLI_PACKAGE = '@gild-ui/cli'
// The style registry of the Next.js App Router, which a Next.js app installs next to the React package.
const NEXT_PACKAGE = '@gild-ui/next'
// Gild UI's Nuxt module, which a Nuxt app installs next to the Vue package.
const NUXT_PACKAGE = '@gild-ui/nuxt'
const APP = 'smokeApp'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const { values } = parseArgs({
  options: {
    lang: { type: 'string', default: 'ts' },
    pm: { type: 'string', default: 'npm' },
    framework: { type: 'string' },
    layout: { type: 'string', default: 'standalone' },
    render: { type: 'string', default: 'isomorphic' },
    with: { type: 'string', default: '' },
    'sample-data': { type: 'boolean', default: false },
    init: { type: 'boolean', default: false },
    add: { type: 'string' },
    keep: { type: 'boolean', default: false },
  },
})
const { lang, pm, layout, render, with: libraries } = values
const isInit = values.init
// init is tried on an app of Next.js unless --framework names another.
const framework = values.framework ?? (isInit ? 'next' : 'vike')
// The frameworks of a Vue app, whose package is Gild UI's Vue package.
const VUE_FRAMEWORKS = ['vike-vue', 'vue-router', 'astro-vue', 'nuxt']
const isVue = VUE_FRAMEWORKS.includes(framework)
const APP_PACKAGE = isVue ? VUE_PACKAGE : REACT_PACKAGE
const hasSampleData = values['sample-data']
if (
  !['ts', 'js'].includes(lang) ||
  !['npm', 'pnpm'].includes(pm) ||
  !['vike', 'astro', 'react-router', 'next', ...VUE_FRAMEWORKS].includes(framework) ||
  (isInit && framework === 'astro') ||
  !['standalone', 'workspace'].includes(layout) ||
  !['isomorphic', 'ssr', 'spa', 'ssg'].includes(render) ||
  (values.add !== undefined && !isInit)
) {
  console.error(
    '--lang is ts or js, --pm is npm or pnpm, --framework is vike, astro, react-router, next, vike-vue, vue-router, astro-vue or nuxt (with --init: next, vike, react-router, vike-vue, vue-router, astro-vue or nuxt), --layout is standalone or workspace, --render is isomorphic, ssr, spa or ssg, and --add goes with --init.'
  )
  process.exit(1)
}
const isSpa = render === 'spa'
// The element an SPA's shell mounts the app in: Vue's own name for it, or React's.
const SPA_SHELL = isVue ? '<div id="app"></div>' : '<div id="root"></div>'
const isWorkspace = layout === 'workspace'
const isAstro = framework === 'astro' || framework === 'astro-vue'
const isNext = framework === 'next'
const isNuxt = framework === 'nuxt'
// React Router's root route renders the whole document, so React puts the styles in its head, as
// `<style data-precedence>` elements, as it does for an Astro island.
const isReactRouterInit = isInit && framework === 'react-router'
// An SSR app renders each page on its own server, which the build writes: a Nuxt app always.
const isServer = render === 'ssr' || isNuxt
function serverEntry() {
  if (isNuxt) return '.output/server/index.mjs'
  return isAstro ? 'dist/server/entry.mjs' : 'dist/server/index.mjs'
}
const SERVER_ENTRY = serverEntry()
// Where the build writes the pages and their files: Vike's client build, Astro's dist - its
// client folder, for a server - Vite's dist, for an SPA, or Nuxt's .output/public.
function pagesDir() {
  if (isNuxt) return '.output/public'
  return (isAstro && !isServer) || isSpa ? 'dist' : 'dist/client'
}
const PAGES_DIR = pagesDir()
// Gild UI's styles are drawn with the cache key `gild` in every starter. Vike's
// renderer writes them as `<style data-umber>` elements, one for the base styles and one for the
// classes. An Astro island is rendered by React alone, which writes one
// `<style data-precedence data-href>` element in front of it: its `data-href` lists the base styles
// (the root theme and the global rules) and the classes.
// In Next.js, the registry writes the base styles and the client components' classes in one
// `<style data-umber>` element, and React writes the server components' classes as Astro's are.
const STYLE_KEY = 'gild'
// A Vue app's server writes one `<style data-style>` element, `extractPageStyles`'s: the base styles
// (the root theme and the global rules, `body` among them) and the classes, in its CSS.
const VUE_STYLES = `<style data-style="${STYLE_KEY}" data-options="[^"]*">[^<]*`
/** The element that holds the base styles, by framework. */
function baseStylesPattern() {
  if (isVue) return new RegExp(String.raw`${VUE_STYLES}\bbody\{`)
  if (isAstro || isReactRouterInit) {
    return new RegExp(`<style data-precedence="${STYLE_KEY}" data-href="[^"]*${STYLE_KEY}-global-`)
  }
  if (isNext) return new RegExp(`<style data-umber="${STYLE_KEY} [^"]*${STYLE_KEY}-global-`)
  return new RegExp(`<style data-umber="${STYLE_KEY}-global `)
}
const BASE_STYLES = baseStylesPattern()
/** The element that holds the components' classes, by framework. */
function componentStylesPattern() {
  if (isVue) return new RegExp(String.raw`${VUE_STYLES}\.${STYLE_KEY}-(?!root-|global-)[A-Za-z0-9]`)
  if (isAstro || isNext || isReactRouterInit) {
    return new RegExp(
      `<style data-precedence="${STYLE_KEY}" data-href="[^"]*${STYLE_KEY}-(?!root-|global-)[^" ]`
    )
  }
  return new RegExp(`<style data-umber="${STYLE_KEY} [^"]`)
}
const COMPONENT_STYLES = componentStylesPattern()

// ThemeScript, in the head of a page rendered ahead, puts the stored theme on <html>.
const THEME_SCRIPT = /<script[^>]*>[^<]*localStorage/

/** Runs a command, showing its output, and throws when it fails. */
function run(command, args, cwd) {
  console.log(`
$ ${[command, ...args].join(' ')}   (in ${cwd})`)
  // Windows starts a package manager's .cmd shim only through the shell, so it gets one command
  // line, each argument quoted. The arguments are this script's own constants and paths.
  const result =
    process.platform === 'win32'
      ? spawnSync([command, ...args.map((arg) => `"${arg}"`)].join(' '), {
          cwd,
          stdio: 'inherit',
          shell: true,
        })
      : spawnSync(command, args, { cwd, stdio: 'inherit' })
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed`)
}

/** Every workspace package by its name: its folder and its manifest. */
function readWorkspacePackages() {
  const packages = new Map()
  for (const entry of readdirSync(join(repoRoot, 'packages'), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const dir = join(repoRoot, 'packages', entry.name)
    try {
      const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
      packages.set(manifest.name, { dir, manifest })
    } catch {
      // a folder with no package.json is no package
    }
  }
  return packages
}

/**
 * The React package and every workspace package it depends on, however deep, and the registry of
 * Next.js with its own for an app of Next.js.
 */
function collectShipped(packages) {
  const names = new Set()
  const visit = (name) => {
    if (names.has(name)) return
    names.add(name)
    const { dependencies = {} } = packages.get(name).manifest
    for (const [dependency, range] of Object.entries(dependencies)) {
      if (range.startsWith('workspace:')) visit(dependency)
    }
  }
  visit(APP_PACKAGE)
  if (isNext) visit(NEXT_PACKAGE)
  if (isNuxt) visit(NUXT_PACKAGE)
  return [...names]
}

/** Packs each package, as it publishes, into `destination`. Returns each tarball by its name. */
function pack(names, packages, destination) {
  const tarballs = {}
  for (const name of names) {
    const before = new Set(readdirSync(destination))
    run('pnpm', ['pack', '--pack-destination', destination], packages.get(name).dir)
    const file = readdirSync(destination).find((entry) => !before.has(entry))
    tarballs[name] = join(destination, file)
  }
  return tarballs
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)

/**
 * Points the new app at the tarballs: each package it lists as a dependency, and every package of
 * the React package's tree as an override, in the root's package.json, where each package
 * manager reads them. `rootDir` is where the install runs; `appDir` is the app's own folder.
 */
function useTarballs(rootDir, appDir, tarballs) {
  const toSpec = (name) => `file:${tarballs[name].replaceAll('\\', '/')}`
  const appManifest = readJson(join(appDir, 'package.json'))
  for (const name of Object.keys(appManifest.dependencies)) {
    if (name in tarballs) appManifest.dependencies[name] = toSpec(name)
  }
  writeJson(join(appDir, 'package.json'), appManifest)
  const rootManifest = readJson(join(rootDir, 'package.json'))
  const overrides = Object.fromEntries(Object.keys(tarballs).map((name) => [name, toSpec(name)]))
  if (pm === 'pnpm') rootManifest.pnpm = { overrides }
  else rootManifest.overrides = overrides
  writeJson(join(rootDir, 'package.json'), rootManifest)
}

// Where Next.js writes the HTML of a prerendered page: `.next/server/app/<route>.html`.
const NEXT_PAGES_DIR = '.next/server/app'

/** The name Next.js gives the prerendered page of `route`. */
function nextPageName(route) {
  if (route === '/') return 'index'
  if (route === '404') return '_not-found'
  return route.slice(1)
}

/** The file the build prerendered for `route` (`/`, `/about`, `/items/<id>`; `404` for the 404 page). */
function prerenderedFile(route) {
  if (isNext) return `${NEXT_PAGES_DIR}/${nextPageName(route)}.html`
  if (route === '404') return `${PAGES_DIR}/404.html`
  const folder = route === '/' ? '' : `${route.slice(1)}/`
  return `${PAGES_DIR}/${folder}index.html`
}

/** Throws unless `condition` holds. */
function check(condition, message) {
  if (!condition) throw new Error(message)
  console.log(`  ok  ${message}`)
}

/**
 * Checks the sample data pages: the list, built from its +data, and the page of each item it
 * links to, prerendered and served.
 */
async function checkSampleDataPages(appDir, fetchPage) {
  const list = await fetchPage('/items')
  if (isSpa) {
    // An SPA's HTML holds no page: its items are the folders the build wrote.
    check(list.status === 200, '/items answers 200')
  } else {
    check(list.status === 200 && list.html.includes('>Items</h2>'), '/items answers with its page')
  }
  // An SPA's HTML holds no link: its items are the ones its sample data holds.
  const ids = isSpa
    ? [...readSampleData(appDir).matchAll(/^ {4}id: '([^']+)',$/gm)].map(([, id]) => id)
    : [...list.html.matchAll(/href="\/items\/([^"]+)"/g)].map(([, id]) => id)
  check(ids.length > 0, `/items lists the sample items: ${ids.join(', ')}`)
  const items = await Promise.all(ids.map((id) => fetchPage(`/items/${id}`)))
  for (const [index, id] of ids.entries()) {
    // A server renders each item as it is asked for, and an SPA in the browser; a build writes
    // them all.
    if (!isServer && !isSpa) {
      const file = prerenderedFile(`/items/${id}`)
      check(existsSync(join(appDir, file)), `the build prerendered ${file}`)
    }
    const item = items[index]
    // Vue writes the markers of a slot's fragment around the text of a link that passes its slot on.
    check(
      item.status === 200 &&
        (isSpa || /><!--\[-->All items<!--\]--><\/a>|>All items<\/a>/.test(item.html)),
      `/items/${id} answers with its page`
    )
  }
  if (!isSpa) {
    const unknown = await fetchPage('/items/no-such-item')
    check(
      unknown.status === 404 && unknown.html.includes('Page not found'),
      '/items/no-such-item answers 404, with the 404 page'
    )
  }
}

/** The source of the app's sample data, in TypeScript or JavaScript. */
function readSampleData(appDir) {
  const path = join(appDir, `src/data/items.${lang}`)
  return readFileSync(path, 'utf8')
}

/**
 * Waits until the `server` it started answers at `base` - asking every half second, up to 60 times,
 * while it runs - and returns its address and how to stop it. `name` is the server, as an error
 * names it.
 */
async function waitForServer(server, base, name) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      await fetch(base)
      break
    } catch (error) {
      if (attempt === 60 || server.exitCode !== null) {
        server.kill()
        throw new Error(`${name} did not answer: ${error}`, { cause: error })
      }
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
  const stop = () =>
    new Promise((resolve) => {
      server.once('exit', resolve)
      server.kill()
    })
  return { base, stop }
}

/**
 * Starts the server an SSR build wrote, as `npm start` does, on a free port, and waits until it
 * answers.
 */
async function startBuiltServer(appDir) {
  const port = 4500 + Math.floor(Math.random() * 400)
  // Next.js serves its build with `next start`, as the app's `npm start` does.
  const entry = isNext
    ? [createRequire(join(appDir, 'package.json')).resolve('next/dist/bin/next'), 'start']
    : [SERVER_ENTRY]
  const server = spawn(process.execPath, entry, {
    cwd: appDir,
    env: { ...process.env, NODE_ENV: 'production', HOST: 'localhost', PORT: String(port) },
    stdio: 'inherit',
  })
  return waitForServer(server, `http://localhost:${port}/`, 'The server of the build')
}

/** Checks `/`: its page and styles in the HTML, or an SPA's empty shell and its script. */
function checkHome(home) {
  check(home.status === 200, '/ answers 200')
  if (isSpa) {
    check(home.html.includes(SPA_SHELL), "/ is the SPA's empty shell")
    check(/<script[^>]* type="module"/.test(home.html), '/ loads the script that renders it')
    return
  }
  check(BASE_STYLES.test(home.html), "/ carries the page's base styles")
  check(COMPONENT_STYLES.test(home.html), "/ carries its components' styles")
  check(home.html.includes(`>${APP}</h2>`), "/ has the starter's heading")
  checkHomeParts(home)
  if (render === 'ssg') check(!home.html.includes('<script'), '/ ships no script')
}

/** Checks the counter and the greeting of `/`, as each framework renders them. */
function checkHomeParts(home) {
  const hasGreeting = /tanstack-query|swr|msw/.test(libraries)
  if (isAstro && !isVue) {
    checkAstroIslands(home, hasGreeting)
    return
  }
  if (render !== 'ssg') checkCounter(home)
  if (hasGreeting) {
    check(
      home.html.includes('Asking the API for a greeting'),
      '/ has the greeting, which the browser asks the API for'
    )
  }
}

/** Checks the counter of `/`, at 0 in the HTML of a page that is not prerendered as static. */
function checkCounter(home) {
  if (isAstro) {
    // Astro + Vue renders its home page as one island, its counter and greeting in it.
    check(
      /<astro-island[^>]*component-url="[^"]*\/Home\./.test(home.html),
      '/ hydrates its home page as an island'
    )
    check(home.html.includes('Count: 0'), '/ has its counter, at 0')
  } else {
    // React's server HTML puts a comment between the text and the number.
    check(/Count: (<!-- -->)?0/.test(home.html), '/ has its counter, at 0')
  }
}

/**
 * Checks the islands of the counter and the greeting of an Astro app of React's `/`: they render in
 * the browser only, so the HTML holds where each one goes.
 */
function checkAstroIslands(home, hasGreeting) {
  const island = (name) => new RegExp(String.raw`<astro-island[^>]*component-url="[^"]*/${name}\.`)
  if (render !== 'ssg') {
    check(home.html.includes('<astro-island'), "/ hydrates its parts as Astro's islands")
    check(island('Counter').test(home.html), '/ has the island of its counter')
  }
  if (hasGreeting) check(island('Greeting').test(home.html), '/ has the island of its greeting')
}

/**
 * Serves the app's build with its own server - Vite's preview for Vike, Astro's own for Astro -
 * and returns its address and how to stop it.
 */
async function startServer(appDir) {
  if (isServer || isNext) return startBuiltServer(appDir)
  const require = createRequire(join(appDir, 'package.json'))
  if (isAstro) {
    const { preview } = await import(pathToFileURL(require.resolve('astro')).href)
    const server = await preview({ root: appDir, logLevel: 'warn', server: { port: 4400 } })
    return { base: `http://localhost:${server.port}/`, stop: () => server.stop() }
  }
  const { preview } = await import(pathToFileURL(require.resolve('vite')).href)
  // Vike takes the folder it runs in for the app's root.
  const cwd = process.cwd()
  process.chdir(appDir)
  const server = await preview({ root: appDir, logLevel: 'warn', preview: { port: 0 } })
  return {
    base: server.resolvedUrls.local[0],
    stop: async () => {
      await server.close()
      process.chdir(cwd)
    },
  }
}

/** Serves the app's build, and checks the HTML of its pages. */
async function checkServedPages(appDir) {
  const { base, stop } = await startServer(appDir)
  try {
    const fetchPage = async (path) => {
      const response = await fetch(new URL(path, base))
      return { status: response.status, html: await response.text() }
    }
    console.log(`\nChecking the pages ${base} serves:`)
    checkHome(await fetchPage('/'))
    const about = await fetchPage('/about')
    check(
      about.status === 200 && (isSpa || about.html.includes('>About</h2>')),
      '/about answers with its page'
    )
    const missing = await fetchPage('/no-such-page')
    if (isSpa) {
      // Every path answers with the shell, where the router shows the error page.
      check(
        missing.status === 200 && missing.html.includes(SPA_SHELL),
        "/no-such-page answers with the SPA's shell"
      )
    } else {
      check(missing.status === 404, '/no-such-page answers 404')
      check(missing.html.includes('Page not found'), '/no-such-page shows the 404 page')
    }
    if (hasSampleData) await checkSampleDataPages(appDir, fetchPage)
  } finally {
    await stop()
  }
}

// A module that styles as it loads (#339): an object sheet of StyleSheet.create, and an element made
// with it at its top, use the engine as the module is imported. The engine must be configured by
// then, which the entry does by importing the setup module before any other module.
const LOAD_TIME_NOTE = 'Styled as its module loads'
const LOAD_TIME_STYLES = `import { StyleSheet, apply } from '@gild-ui/react'
const loadTimeStyles = StyleSheet.create({ note: { fontStyle: 'italic' } })
const loadTimeNote = <p {...apply(loadTimeStyles.note)}>${LOAD_TIME_NOTE}</p>
`

/** Makes the page at `path` style as its module loads, and render the element under `after`. */
function addLoadTimeStyles(path, after) {
  const source = readFileSync(path, 'utf8')
  if (!source.includes(after)) throw new Error(`${path} has no ${after}`)
  const withNote = source.replace(after, `${after}\n{loadTimeNote}`)
  writeFileSync(path, `${LOAD_TIME_STYLES}${withNote}`)
}

// A test of the React Router app that starts it as index.html does: main imports every page, and
// the about page styles as its module loads, so main must configure the engine before that.
const MAIN_TEST = `import { expect, it, vi } from 'vitest'

// Only the order of the modules is tested: nothing renders, and msw's worker, which needs a browser,
// stays off.
vi.mock('react-dom/client', () => ({ createRoot: () => ({ render: () => {} }) }))

it('starts, with a page that styles as its module loads', async () => {
  vi.stubEnv('VITE_MSW', 'false')
  await expect(import('./main')).resolves.toBeDefined()
})
`

/** Runs `create` with the built cli, then checks, builds and serves the app it wrote. */
async function smokeCreate(cli, tarballs, designSystem) {
  // create reads the package manager that ran it from here.
  process.env.npm_config_user_agent = `${pm}/10.0.0 node/${process.version}`
  const nodeIo = cli.createNodeIo({ cwd: workDir })
  const io = {
    ...nodeIo,
    run: (command, args, options) => {
      if (command === pm && args[0] === 'install') {
        useTarballs(
          options.cwd,
          isWorkspace ? join(options.cwd, 'apps/web') : options.cwd,
          tarballs
        )
      }
      return nodeIo.run(command, args, options)
    },
  }
  const argv = ['create', APP, '--yes', `--${lang}`, '--framework', framework, '--no-git']
  argv.push('--layout', layout, '--render', render, '--with', libraries)
  if (hasSampleData) argv.push('--sample-data')
  console.log(`\n$ create ${argv.slice(1).join(' ')}   (with ${pm})`)
  const code = await cli.default(argv, io, designSystem)
  if (code !== 0) throw new Error(`create exited with ${code}`)

  const rootDir = join(workDir, APP)
  const appDir = isWorkspace ? join(rootDir, 'apps/web') : rootDir
  check(
    readJson(join(rootDir, 'package.json')).name === 'smoke-app',
    `${APP} is the package smoke-app`
  )
  if (isWorkspace) {
    check(
      readJson(join(appDir, 'package.json')).name === '@smoke-app/web',
      'apps/web is the package @smoke-app/web'
    )
    check(existsSync(join(rootDir, 'services/.gitkeep')), 'the workspace has its services folder')
  }
  if (framework === 'react-router') {
    const jsx = lang === 'ts' ? 'tsx' : 'jsx'
    addLoadTimeStyles(
      join(appDir, `src/pages/about/Page.${jsx}`),
      '<Typography variant="h2">About</Typography>'
    )
    writeFileSync(join(appDir, `src/main.test.${jsx}`), MAIN_TEST)
  }
  // In a workspace, the root's scripts run the app's: running them from there checks both.
  if (lang === 'ts') run(pm, ['run', 'typecheck'], rootDir)
  // Every app has its own tests, which must pass in the app they were written into.
  run(pm, ['run', 'test'], rootDir)
  run(pm, ['run', 'build'], rootDir)
  checkBuild(appDir)
  await checkServedPages(appDir)
}

/** Checks what the build of the app wrote: its server, the SPA's shell or the prerendered pages. */
function checkBuild(appDir) {
  console.log('\nChecking the build:')
  if (isServer) {
    check(existsSync(join(appDir, SERVER_ENTRY)), `the build wrote the server, ${SERVER_ENTRY}`)
    check(
      !existsSync(join(appDir, PAGES_DIR, 'index.html')),
      'the build prerendered no page: the server renders each one'
    )
  } else if (isSpa) {
    check(existsSync(join(appDir, PAGES_DIR, 'index.html')), "the build wrote the SPA's shell")
  } else {
    const routes = ['/', '/about', '404']
    if (hasSampleData) routes.push('/items')
    for (const file of routes.map(prerenderedFile)) {
      check(existsSync(join(appDir, file)), `the build prerendered ${file}`)
    }
  }
  // msw's plugin ships the mock API's worker with the build.
  if (libraries.includes('msw')) {
    check(
      existsSync(join(appDir, PAGES_DIR, 'mockServiceWorker.js')),
      "the build ships msw's worker"
    )
  }
}

// The app `init` runs on, by framework: its fixture, what init writes into it, the text of its home
// page, and - but in Next.js - the page the script adds a Button to, after the line it puts it under.
const INIT_APPS = {
  next: {
    fixture: 'next-app',
    written: ['theme/setup.ts', 'instrumentation.ts', 'instrumentation-client.ts'],
    text: 'To get started',
  },
  vike: {
    fixture: 'vike-react-app',
    written: [
      'theme/setup.ts',
      'pages/+onCreateGlobalContext.ts',
      'pages/+Wrapper.tsx',
      'pages/+headHtmlEnd.tsx',
    ],
    text: 'My Vike app',
    page: 'pages/index/+Page.tsx',
    after: '<h1>My Vike app</h1>',
  },
  'vike-vue': {
    fixture: 'vike-vue-app',
    written: [
      'theme/setup.ts',
      'theme/Providers.vue',
      'theme/plugins.ts',
      'pages/+onCreateGlobalContext.ts',
      'pages/+headHtmlEnd.ts',
      'pages/+onCreateApp.ts',
    ],
    text: 'My Vike app',
    page: 'pages/index/+Page.vue',
    after: '<h1>My Vike app</h1>',
  },
  // Astro with Vue: init writes no part of a page, so the script adds one, a Button inside the
  // providers, and init writes no theme script into the app's own page.
  'astro-vue': {
    fixture: 'astro-vue-app',
    written: [
      'src/theme/setup.ts',
      'src/theme/Providers.vue',
      'src/vueApp.ts',
      'src/middleware.ts',
    ],
    text: '<h1>Astro</h1>',
    part: true,
    hasNoThemeScript: true,
  },
  // Nuxt: Gild UI's module runs the setup and writes each page's styles and the theme script.
  nuxt: {
    fixture: 'nuxt-app',
    written: [
      'app/theme/setup.ts',
      'app/theme/Providers.vue',
      'app/theme/plugins.ts',
      'app/plugins/gild.ts',
    ],
    text: 'Welcome to Nuxt!',
    page: 'app/app.vue',
    after: '<NuxtRouteAnnouncer />',
  },
  // An SPA: its server HTML is the shell, so the checks are the build's and the shell's.
  'vue-router': {
    fixture: 'vue-app',
    written: ['src/theme/setup.ts', 'src/theme/Providers.vue', 'src/theme/plugins.ts'],
    page: 'src/views/HomeView.vue',
    after: '<h1>You did it!</h1>',
    isSpa: true,
  },
  'react-router': {
    fixture: 'react-router-app',
    written: ['app/theme/setup.ts', 'app/theme/Providers.ts'],
    text: 'Welcome to React Router!',
    page: 'app/routes/home.tsx',
    after: '<h1>Welcome to React Router!</h1>',
  },
}

/** Adds Gild UI's Button to the app's home page, so the server HTML must carry a component's styles. */
function addButton(appDir, { page, after }) {
  const path = join(appDir, page)
  const source = readFileSync(path, 'utf8')
  if (!source.includes(after)) throw new Error(`${page} has no ${after}`)
  const withButton = source.replace(after, `${after}\n<Button>Gild UI</Button>`)
  // A Vue component imports it in its <script setup>.
  const script = /<script\b[^>]*\bsetup\b[^>]*>\n/
  const importLine = `import { Button } from '${APP_PACKAGE}/Button'\n`
  if (!isVue) writeFileSync(path, `${importLine}${withButton}`)
  else if (script.test(withButton))
    writeFileSync(path, withButton.replace(script, `$&${importLine}`))
  else writeFileSync(path, `<script setup lang="ts">\n${importLine}</script>\n\n${withButton}`)
}

// The part of a page the script adds to an Astro app of Vue: Gild UI's Button, inside the providers.
const VUE_PART = `<script setup lang="ts">
import { Button } from '${VUE_PACKAGE}/Button'
import Providers from '../theme/Providers.vue'
</script>

<template>
  <Providers>
    <Button>Gild UI</Button>
  </Providers>
</template>
`

/** Adds a Vue part of Gild UI to the home page of an Astro app, after its heading. */
function addVuePart(appDir) {
  mkdirSync(join(appDir, 'src/components'), { recursive: true })
  writeFileSync(join(appDir, 'src/components/GildPart.vue'), VUE_PART, { flag: 'wx' })
  const page = join(appDir, 'src/pages/index.astro')
  const source = readFileSync(page, 'utf8')
  const withPart = source
    .replace('---\n', "---\nimport GildPart from '../components/GildPart.vue'\n")
    .replace('<h1>Astro</h1>', '<h1>Astro</h1>\n\t\t<GildPart />')
  writeFileSync(page, withPart)
}

/**
 * Starts the server of the app's build - `next start`, `react-router-serve`, or Vite's preview for
 * Vike - and returns its address and how to stop it.
 */
async function startInitServer(appDir) {
  if (framework !== 'react-router') return startServer(appDir)
  // The bin of react-router-serve, by its own manifest: the package exports no such path.
  const serveDir = join(appDir, 'node_modules/@react-router/serve')
  const bin = readJson(join(serveDir, 'package.json')).bin['react-router-serve']
  const port = 4900 + Math.floor(Math.random() * 400)
  const server = spawn(process.execPath, [join(serveDir, bin), './build/server/index.js'], {
    cwd: appDir,
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port) },
    stdio: 'inherit',
  })
  return waitForServer(server, `http://localhost:${port}/`, 'react-router-serve')
}

// What `add` writes in each app of INIT_APPS, by library: the files the smoke rows check.
const ADD_FILES = {
  'tanstack-query': isVue
    ? { files: ['data/queryClient.ts'], plugin: 'VueQueryPlugin' }
    : { files: ['data/queryClient.ts'], provider: 'QueryClientProvider' },
  pinia: { files: ['state/counter.ts'], plugin: 'createPinia' },
  'redux-toolkit': { files: ['state/store.ts'], provider: 'StoreProvider' },
  zustand: { files: ['state/counter.ts'] },
}

/** Runs `add <library> --yes` on the app init set up, then again, which must change nothing. */
async function smokeAdd(cli, io, app, library) {
  const appDir = io.cwd
  const expected = ADD_FILES[library]
  if (!expected) throw new Error(`--add takes ${Object.keys(ADD_FILES).join(', ')}`)
  console.log(`\n$ add ${library} --yes`)
  const code = await cli.default(['add', library, '--yes'], io, {})
  check(code === 0, `add ${library} exits 0`)
  // The app's code folder is the one above init's theme folder.
  const codeFolder = app.written[0].replace(/theme\/setup\.ts$/, '')
  for (const file of expected.files) {
    check(existsSync(join(appDir, codeFolder, file)), `add wrote ${codeFolder}${file}`)
  }
  if (expected.provider) {
    const providers = readFileSync(join(appDir, codeFolder, 'theme/Providers.ts'), 'utf8')
    check(providers.includes(expected.provider), `add put ${expected.provider} in Providers`)
  }
  if (expected.plugin) {
    const plugins = readFileSync(join(appDir, codeFolder, 'theme/plugins.ts'), 'utf8')
    check(plugins.includes(expected.plugin), `add put ${expected.plugin} in the plugins module`)
  }
  let againOutput = ''
  const again = { ...io, write: (text) => (againOutput += text) }
  check(
    (await cli.default(['add', library, '--yes'], again, {})) === 3,
    'add runs again, and exits 3'
  )
  check(againOutput.includes('add has nothing to change'), 'a second run of add changes nothing')
}

/**
 * The cli's io for the app at `appDir`: init adds Gild UI at its released version, so an install of
 * it takes the packed packages instead, and the overrides point the packages they depend on at theirs.
 */
function createInitIo(nodeIo, appDir, tarballs) {
  const toSpec = (name) => `${name}@file:${tarballs[name].replaceAll('\\', '/')}`
  return {
    ...nodeIo,
    run: (command, args, options) => {
      const added = args.map((arg) => /^(@gild-ui\/[^@]+)@/.exec(arg)?.[1])
      // add installs a library from npm: only an install of Gild UI takes the packed packages.
      if (command === pm && ['install', 'add'].includes(args[0]) && added.some(Boolean)) {
        // npm refuses an override of a package the command adds itself.
        const overrides = Object.fromEntries(
          Object.keys(tarballs)
            .filter((name) => !added.includes(name))
            .map((name) => [name, `file:${tarballs[name].replaceAll('\\', '/')}`])
        )
        const manifest = readJson(join(appDir, 'package.json'))
        if (pm === 'pnpm') manifest.pnpm = { overrides }
        else manifest.overrides = overrides
        writeJson(join(appDir, 'package.json'), manifest)
        const packed = args.map((arg, index) =>
          added[index] && added[index] in tarballs ? toSpec(added[index]) : arg
        )
        return nodeIo.run(command, packed, options)
      }
      return nodeIo.run(command, args, options)
    },
  }
}

/**
 * Runs `init` with the built cli on a copy of the app a framework's own tool writes, installing the
 * packed packages, then typechecks, builds and serves it, and runs `init` again, which must change
 * nothing.
 */
async function smokeInit(cli, tarballs, designSystem) {
  const app = INIT_APPS[framework]
  const appDir = join(workDir, APP)
  cpSync(join(repoRoot, 'packages/cli/fixtures', app.fixture), appDir, { recursive: true })
  // The app is pnpm's when its package.json says so: it has no lockfile yet.
  if (pm === 'pnpm') {
    writeJson(join(appDir, 'package.json'), {
      ...readJson(join(appDir, 'package.json')),
      packageManager: 'pnpm@10.13.1',
    })
  }
  const io = createInitIo(cli.createNodeIo({ cwd: appDir }), appDir, tarballs)
  console.log(`\n$ init --yes   (with ${pm}, in a copy of fixtures/${app.fixture})`)
  const code = await cli.default(['init', '--yes'], io, designSystem)
  if (code !== 0) throw new Error(`init exited with ${code}`)

  checkInitWrote(appDir, app)

  console.log('\n$ init --yes, again')
  let againOutput = ''
  const again = { ...io, write: (text) => (againOutput += text) }
  check((await cli.default(['init', '--yes'], again, designSystem)) === 0, 'init runs again')
  check(
    againOutput.startsWith('Gild UI is already set up here: init has nothing to change.'),
    'a second run of init changes nothing'
  )
  if (values.add) await smokeAdd(cli, io, app, values.add)

  if (app.page) addButton(appDir, app)
  if (app.part) addVuePart(appDir)
  if (framework === 'react-router') addLoadTimeStyles(join(appDir, app.page), app.after)
  // next build typechecks the app, which has no script of its own for it.
  if (framework === 'react-router') run(pm, ['run', 'typecheck'], appDir)
  if (framework === 'vike' || framework === 'vike-vue') {
    run(
      pm,
      pm === 'npm' ? ['exec', '--no', '--', 'tsc', '--noEmit'] : ['exec', 'tsc', '--noEmit'],
      appDir
    )
  }
  run(pm, ['run', 'build'], appDir)
  if (isNext) {
    console.log('\nChecking the build:')
    check(
      existsSync(join(appDir, prerenderedFile('/'))),
      `the build prerendered ${prerenderedFile('/')}`
    )
  }
  await checkInitPages(appDir, app)
}

/** Checks what init wrote into the app (`app`, of INIT_APPS): its files, its dependencies and edits. */
function checkInitWrote(appDir, app) {
  console.log('\nChecking what init wrote:')
  for (const file of app.written) {
    check(existsSync(join(appDir, file)), `init wrote ${file}`)
  }
  const manifest = readJson(join(appDir, 'package.json'))
  check(APP_PACKAGE in manifest.dependencies, `the app depends on ${APP_PACKAGE}`)
  if (isNext) {
    const layout = readFileSync(join(appDir, 'app/layout.tsx'), 'utf8')
    check(layout.includes('<StyleRegistry>'), 'init put the style registry in the root layout')
    check(NEXT_PACKAGE in manifest.dependencies, `the app depends on ${NEXT_PACKAGE}`)
  }
  if (framework === 'react-router') {
    const root = readFileSync(join(appDir, 'app/root.tsx'), 'utf8')
    check(root.includes('<Providers>'), 'init put the providers in the root route')
  }
  if (isNuxt) {
    const config = readFileSync(join(appDir, 'nuxt.config.ts'), 'utf8')
    check(
      config.includes(`modules: ['${NUXT_PACKAGE}']`),
      "init added Gild UI's module to the config"
    )
    check(NUXT_PACKAGE in manifest.dependencies, `the app depends on ${NUXT_PACKAGE}`)
    const root = readFileSync(join(appDir, 'app/app.vue'), 'utf8')
    check(root.includes('<Providers>'), 'init put the providers in app.vue')
  }
}

/** Serves the build of the app init set up (`app`, of INIT_APPS), and checks its home page. */
async function checkInitPages(appDir, app) {
  const { base, stop } = await startInitServer(appDir)
  try {
    console.log(`\nChecking the pages ${base} serves:`)
    const response = await fetch(base)
    const html = await response.text()
    // Next.js's registry writes its styles as the page streams: the whole page is checked there.
    const head = isNext ? html : html.slice(0, html.indexOf('</head>'))
    const where = isNext ? '' : ' in its head'
    check(response.status === 200, '/ answers 200')
    if (app.isSpa) {
      check(html.includes(SPA_SHELL), "/ is the SPA's shell, which the browser renders")
      check(/<script[^>]* type="module"/.test(html), '/ loads the script that renders it')
      return
    }
    check(BASE_STYLES.test(head), `/ carries the page's base styles${where}`)
    if (!app.hasNoThemeScript) {
      check(THEME_SCRIPT.test(head), `/ carries the script of the stored theme${where}`)
    }
    if (app.page || app.part) {
      check(COMPONENT_STYLES.test(head), `/ carries the Button's styles${where}`)
      check(html.includes('>Gild UI</'), '/ has the Button')
    }
    check(html.includes(app.text), "/ has the app's own page")
    if (framework === 'react-router') {
      check(html.includes(LOAD_TIME_NOTE), '/ has the element its module styled as it loaded')
    }
  } finally {
    await stop()
  }
}

const workDir = mkdtempSync(join(tmpdir(), 'smoke-create-'))
let isPassed = false
try {
  const packages = readWorkspacePackages()
  const shipped = collectShipped(packages)
  run(
    'pnpm',
    [...[...shipped, CLI_PACKAGE].flatMap((name) => ['--filter', name]), 'build'],
    repoRoot
  )
  const packDir = join(workDir, 'packs')
  mkdirSync(packDir)
  const tarballs = pack(shipped, packages, packDir)

  const cli = await import(
    pathToFileURL(join(packages.get(CLI_PACKAGE).dir, 'dist/index.mjs')).href
  )
  const { name, peerDependencies } = packages.get(REACT_PACKAGE).manifest
  const designSystem = { name, peerDependencies }
  await (isInit ? smokeInit : smokeCreate)(cli, tarballs, designSystem)
  isPassed = true
} finally {
  if (isPassed && values.keep) {
    console.log(`
The app is kept in ${workDir}`)
  } else if (isPassed) {
    try {
      rmSync(workDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 })
    } catch {
      // Windows can hold a file of the served build a moment longer: the folder is only temp.
      console.warn(`Could not remove ${workDir}; it is a temp folder, so it can stay.`)
    }
    const language = lang === 'ts' ? 'TypeScript' : 'JavaScript'
    console.log(
      isInit
        ? `\nThe app of fixtures/${INIT_APPS[framework].fixture} that init set up, with ${pm}, works.`
        : `\nThe ${framework} app in ${language} (${layout}), with ${pm}, works.`
    )
  } else {
    console.error(`\nThe smoke test failed. Its files are in ${workDir}`)
  }
}
