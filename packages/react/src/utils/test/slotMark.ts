import { expect } from 'vitest'
import { lastColor, overrides } from './overrides'

/** The override a slot test gives: a class, an entry and two attributes, named after the slot. */
export const mark = (slot: string) => ({
  className: `c-${slot}`,
  style: overrides.first,
  'data-mark': slot,
  'aria-description': slot,
})

/** Checks that `element` carries everything `mark(slot)` gave: its class, attributes and entry. */
export const expectMarked = (element: HTMLElement, slot: string) => {
  expect(element).toHaveClass(`c-${slot}`)
  expect(element).toHaveAttribute('data-mark', slot)
  expect(element).toHaveAttribute('aria-description', slot)
  expect(lastColor(element)).toBe('rgb(1, 2, 3)')
}
