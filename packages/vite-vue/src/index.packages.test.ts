import { describe, expect, it, vi } from 'vitest'

const umber = vi.fn(() => ({ name: 'umber-style:vue' }))
vi.mock('@umber-style/vite-vue', () => ({ umber }))

const { gild } = await import('./index')

describe('gild', () => {
  it("tells the engine's compiler that the setup comes through Gild UI's packages", () => {
    gild()
    expect(umber).toHaveBeenCalledWith({ packages: ['@gild-ui/*'] })
  })
})
