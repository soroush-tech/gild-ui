import { beforeEach, describe, expect, it, vi } from 'vitest'

const withUmber = vi.fn((..._args: unknown[]) => () => ({}))
vi.mock('@umber-style/turbopack-next', () => ({ withUmber }))

const { withGild } = await import('./config')

beforeEach(() => {
  withUmber.mockClear()
})

describe('withGild', () => {
  it("is the engine's withUmber, with every package of Gild UI named in packages", () => {
    const nextConfig = { reactStrictMode: true }
    const config = withGild(nextConfig)
    expect(withUmber).toHaveBeenCalledWith(nextConfig, { packages: ['@gild-ui/*'] })
    expect(config).toBe(withUmber.mock.results[0]?.value)
  })

  it('takes no config', () => {
    withGild()
    expect(withUmber).toHaveBeenCalledWith(undefined, { packages: ['@gild-ui/*'] })
  })
})
