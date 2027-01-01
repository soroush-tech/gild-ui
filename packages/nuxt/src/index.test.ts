import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface Definition {
  meta: object
  defaults: object
  moduleDependencies: object
  setup(options: object, nuxt: object): Promise<void>
}

// `@nuxt/kit`: `defineNuxtModule` keeps what it was given, so a test calls its setup.
const resolvePath = vi.fn<(path: string) => Promise<string>>()
const defined: Definition[] = []
vi.mock('@nuxt/kit', () => ({
  defineNuxtModule: (definition: Definition) => {
    defined.push(definition)
    return definition
  },
  resolvePath,
}))

const { default: gildModule } = await import('./index')
const [definition] = defined
const { meta, defaults, moduleDependencies, setup } = definition

/** A file that is there, and a folder, for the option `setup`. */
const folder = mkdtempSync(join(tmpdir(), 'gild-nuxt-'))
const SETUP = join(folder, 'gild.ts')
writeFileSync(SETUP, '')

/** The part of a Nuxt that the setup writes: the options of the engine's module. */
const createNuxt = () => ({ options: {} as { umber?: object } })

/** The options the engine's module gets for those of this module. */
async function engineOptions(options: object) {
  const nuxt = createNuxt()
  await setup({ ...defaults, setup: '~/gild.ts', ...options }, nuxt)
  return nuxt.options.umber
}

beforeEach(() => {
  resolvePath.mockReset()
  resolvePath.mockResolvedValue(SETUP)
})

describe('the module', () => {
  it('is the default export, with the key gild, nothing on by default, and the engine module as a dependency', () => {
    expect(gildModule).toBe(definition)
    expect(meta).toEqual({ name: '@gild-ui/nuxt', configKey: 'gild' })
    expect(defaults).toEqual({ themeScript: false, compile: false })
    expect(moduleDependencies).toEqual({ '@umber-style/nuxt': {} })
  })

  it('gives the engine module the set-up file, with nothing else on', async () => {
    expect(await engineOptions({})).toEqual({
      setup: '~/gild.ts',
      themeScript: false,
      compile: false,
    })
    expect(resolvePath).toHaveBeenCalledWith('~/gild.ts')
  })

  it('gives it the options of the theme script as they are', async () => {
    const themeScript = { names: ['light', 'dark'], defaultTheme: 'dark' }
    expect(await engineOptions({ themeScript })).toMatchObject({ themeScript })
  })

  it("names every package of Gild UI in compile's packages", async () => {
    expect(await engineOptions({ compile: true })).toMatchObject({
      compile: { packages: ['@gild-ui/*'] },
    })
    expect(await engineOptions({ compile: {} })).toMatchObject({
      compile: { packages: ['@gild-ui/*'] },
    })
  })

  it("adds the app's own packages after Gild UI's", async () => {
    expect(await engineOptions({ compile: { packages: ['@acme/ui'] } })).toMatchObject({
      compile: { packages: ['@gild-ui/*', '@acme/ui'] },
    })
  })

  it.each([undefined, ''])('throws, naming its own option, with no setup (%s)', async (file) => {
    const nuxt = createNuxt()
    await expect(setup({ ...defaults, setup: file }, nuxt)).rejects.toThrow(
      "@gild-ui/nuxt: the option gild.setup is missing. Name the file of the app that calls configure(), as in gild: { setup: '~/gild.ts' }."
    )
    expect(nuxt.options.umber).toBeUndefined()
  })

  it.each([`${SETUP}.gone`, folder])('throws when setup names no file (%s)', async (path) => {
    resolvePath.mockResolvedValue(path)
    await expect(setup({ ...defaults, setup: '~/gone' }, createNuxt())).rejects.toThrow(
      `@gild-ui/nuxt: the option gild.setup names "~/gone", and there is no file ${path}.`
    )
  })
})
