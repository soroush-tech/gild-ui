// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchVersions, findTagRefusal, resolveTag, type PackageVersions } from './registry'

const NPM: PackageVersions = {
  distTags: { latest: '0.0.0', alpha: '0.1.0-alpha.4' },
  versions: ['0.0.0', '0.1.0-alpha.3', '0.1.0-alpha.4', '0.1.0'],
}
const readNpm = async () => NPM

describe('findTagRefusal', () => {
  it('takes alpha, rc and an exact version, and refuses anything else', () => {
    for (const tag of ['alpha', 'rc', '0.1.0-alpha.5', '0.1.0']) {
      expect(findTagRefusal(tag)).toBeUndefined()
    }
    for (const tag of ['beta', 'latest', '^0.1.0', '0.1']) {
      expect(findTagRefusal(tag)).toBe(
        `--tag is alpha, rc or a version (0.1.0-alpha.4), not ${tag}.`
      )
    }
  })
})

describe('resolveTag', () => {
  it('resolves a tag to its version on npm, and takes a version npm has as it is', async () => {
    const read = vi.fn(readNpm)
    expect(await resolveTag('alpha', 'create', read)).toEqual({ version: '0.1.0-alpha.4' })
    expect(read).toHaveBeenCalledWith('@gild-ui/react')
    expect(await resolveTag('0.1.0-alpha.3', 'init', readNpm)).toEqual({
      version: '0.1.0-alpha.3',
    })
    expect(await resolveTag('0.1.0', 'init', readNpm)).toEqual({ version: '0.1.0' })
  })

  it('refuses a tag npm does not have, and a version it does not have', async () => {
    expect(await resolveTag('rc', 'create', readNpm)).toEqual({
      refusal:
        '@gild-ui/react has no rc version on npm (its tags: latest, alpha). Nothing was written.',
    })
    const unpublished = async () => ({ distTags: {}, versions: [] })
    expect(await resolveTag('alpha', 'init', unpublished)).toEqual({
      refusal: '@gild-ui/react has no alpha version on npm (its tags: none). Nothing was written.',
    })
    expect(await resolveTag('0.1.0-alpha.9', 'init', readNpm)).toEqual({
      refusal: '@gild-ui/react 0.1.0-alpha.9 is not on npm. Nothing was written.',
    })
  })

  it('says why, with the reason of the network, when the registry cannot be read', async () => {
    const offline = async () => {
      throw new TypeError('fetch failed', {
        cause: new Error('getaddrinfo ENOTFOUND registry.npmjs.org'),
      })
    }
    expect(await resolveTag('alpha', 'create', offline)).toEqual({
      refusal:
        'create could not read the versions of @gild-ui/react from the npm registry: getaddrinfo ENOTFOUND registry.npmjs.org. Nothing was written: check the connection, or run it without --tag.',
    })
    const refused = async () => {
      throw new Error('the registry answered 500')
    }
    expect(await resolveTag('0.1.0', 'init', refused)).toEqual({
      refusal:
        'init could not read the versions of @gild-ui/react from the npm registry: the registry answered 500. Nothing was written: check the connection, or run it without --tag.',
    })
  })
})

describe('fetchVersions', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  /** A fetch that answers `status` with `body`, and keeps what it was asked. */
  function stubFetch(status: number, body: unknown = {}) {
    const fetch = vi.fn(async (_url: string, _init?: RequestInit) =>
      Response.json(body, { status })
    )
    vi.stubGlobal('fetch', fetch)
    return fetch
  }

  it("reads the tags and the versions from npm's registry, in the short form", async () => {
    vi.stubEnv('npm_config_registry', '')
    const fetch = stubFetch(200, {
      'dist-tags': { alpha: '0.1.0-alpha.4' },
      versions: { '0.1.0-alpha.4': {} },
    })
    expect(await fetchVersions('@gild-ui/react')).toEqual({
      distTags: { alpha: '0.1.0-alpha.4' },
      versions: ['0.1.0-alpha.4'],
    })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('https://registry.npmjs.org/@gild-ui%2freact')
    expect(init?.headers).toEqual({ accept: 'application/vnd.npm.install-v1+json' })
    expect(init?.signal).toBeInstanceOf(AbortSignal)
  })

  it('reads the registry npm runs with, and finds no version of a package it does not have', async () => {
    vi.stubEnv('npm_config_registry', 'https://npm.example.com/registry')
    const fetch = stubFetch(404)
    expect(await fetchVersions('@gild-ui/react')).toEqual({ distTags: {}, versions: [] })
    expect(fetch.mock.calls[0][0]).toBe('https://npm.example.com/registry/@gild-ui%2freact')
  })

  it('throws on any other answer than the document or a 404', async () => {
    stubFetch(503)
    await expect(fetchVersions('@gild-ui/react')).rejects.toThrow('the registry answered 503')
  })
})
