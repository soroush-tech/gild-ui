import { lastColor, overrides } from './overrides'

/** The override a slot test gives: a class, an entry and two attributes, named after the slot. */
export const mark = (slot: string) => ({
  className: `c-${slot}`,
  style: overrides.first,
  'data-mark': slot,
  'aria-description': slot,
})

/** What of `mark(slot)` an element carries: whether it has the class, the attributes, the entry's color. */
export const marksOf = (element: HTMLElement, slot: string) => ({
  hasClass: element.classList.contains(`c-${slot}`),
  dataMark: element.getAttribute('data-mark'),
  description: element.getAttribute('aria-description'),
  color: lastColor(element),
})

/** What `marksOf` finds on an element that took `mark(slot)`, for a test to compare with. */
export const marked = (slot: string) => ({
  hasClass: true,
  dataMark: slot,
  description: slot,
  color: 'rgb(1, 2, 3)',
})
