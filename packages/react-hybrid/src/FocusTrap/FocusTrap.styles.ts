import type { SharedStyleObject } from '../engine/styleEngine'

/**
 * The trap's root draws no ring of its own: on the web it is focused only when it holds nothing that can
 * be (`outline` has no form on a phone, whose view draws none).
 */
export const focusTrapStyles: SharedStyleObject = { web: { outline: 'none' } }
