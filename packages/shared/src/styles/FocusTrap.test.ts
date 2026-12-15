import { describe, expect, it } from 'vitest'
import { focusTrapStyles } from './FocusTrap'

describe('the styles of FocusTrap', () => {
  it('shows no outline on the wrapper', () => {
    expect(focusTrapStyles).toEqual({ outline: 'none' })
  })
})
