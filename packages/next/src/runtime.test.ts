import * as runtime from '@umber-style/turbopack-next/runtime'
import { describe, expect, it } from 'vitest'
import { compiled } from './runtime'

describe('the run time of the compiler', () => {
  it("is the engine's, re-exported as it is", () => {
    expect(compiled).toBe(runtime.compiled)
  })
})
