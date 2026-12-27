// @vitest-environment node
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import manifest from '../package.json'

const root = process.cwd()
const require = createRequire(join(root, 'dist', 'x.cjs'))
const published = Object.entries(manifest.publishConfig.exports) as [
  string,
  { import: { default: string }; require: { default: string } },
][]

// The workspace serves @gild-ui/core, @gild-ui/shared, @gild-ui/react-core and @gild-ui/hooks as
// source; the built package requires their builds (the web's, for react-core).
const Module = require('node:module')
const resolveFilename = Module._resolveFilename
const coreDist = join(root, '..', 'core', 'dist')
const sharedDist = join(root, '..', 'shared', 'dist')
const reactCoreDist = join(root, '..', 'react-core', 'dist', 'web')
const hooksDist = join(root, '..', 'hooks', 'dist')

beforeAll(() => {
  Module._resolveFilename = (request: string, ...rest: unknown[]) =>
    resolveFilename.call(
      Module,
      request
        .replace(/^@gild-ui\/core\/(.*)$/, (_, path) => join(coreDist, `${path}.cjs`))
        .replace(/^@gild-ui\/shared\/(.*)$/, (_, path) => join(sharedDist, `${path}.cjs`))
        .replace(/^@gild-ui\/react-core\/(.*)$/, (_, path) => join(reactCoreDist, `${path}.cjs`))
        .replace(/^@gild-ui\/hooks\/(.*)$/, (_, path) => join(hooksDist, `${path}.cjs`)),
      ...rest
    )
})

afterAll(() => {
  Module._resolveFilename = resolveFilename
})

describe('the CommonJS build', () => {
  it.each(published)(
    '%s loads and exports what its ES module does',
    async (subpath, files) => {
      const cjs = require(join(root, files.require.default))
      const names = Object.keys(
        await import(/* @vite-ignore */ pathToFileURL(join(root, files.import.default)).href)
      )
      expect(Object.keys(cjs).sort()).toEqual(names.sort())
    },
    60_000
  )

  it('renders a styled Button on the server', () => {
    const { createElement } = require('react')
    const { renderToString } = require('react-dom/server')
    const { ThemeProvider } = require(join(root, 'dist/ThemeProvider.cjs'))
    const { Button } = require(join(root, 'dist/Button.cjs'))
    const html: string = renderToString(
      createElement(ThemeProvider, null, createElement(Button, null, 'Save'))
    )
    expect(html).toMatch(/<button[^>]* class="[^"]*gild-/)
    expect(html).toContain('<style')
  })
})
