import { describe, it, expect } from 'vitest'
import { ENDPOINT, handleRequest } from './http'
import * as entry from './worker'

describe('the Worker entry', () => {
  it('exports its handler alone: the runtime refuses a named export that is not one', () => {
    expect(Object.keys(entry)).toEqual(['default'])
    expect(entry.default.fetch).toBe(handleRequest)
  })

  it('answers a request through it', async () => {
    const response = await entry.default.fetch(new Request(`${ENDPOINT}/index.txt`))
    expect(response.status).toBe(200)
  })
})
