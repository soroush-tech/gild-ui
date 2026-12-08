import { inject, type ComputedRef, type InjectionKey } from 'vue'

/** What an `AccordionSummary` and the rest read from the `Accordion` they sit in. */
export interface AccordionContextValue {
  /** The base of the ids that tie the summary and the region together. */
  baseId: string
  isExpanded: boolean
  disabled: boolean
  hasGutters: boolean
  /** Opens a closed accordion and closes an open one. */
  toggle: (event: Event) => void
}

/** The accordion a part sits in: the Vue form of the web's context, a computed value under this key. */
export const AccordionContext: InjectionKey<ComputedRef<AccordionContextValue>> =
  Symbol('Accordion')

/** The accordion a part sits in - a part with none is a mistake, so it says so. Call it in `setup`. */
export function useAccordion(part: string): ComputedRef<AccordionContextValue> {
  const accordion = inject(AccordionContext, undefined)
  if (!accordion) throw new Error(`An ${part} must be inside an Accordion.`)
  return accordion
}

/** What an `Accordion` reads from the `AccordionGroup` it sits in. */
export interface AccordionGroupContextValue {
  /** Opening one closes the others. */
  isExclusive: boolean
  /** The accordion open now - `undefined` until one is first toggled, `null` with none open. */
  openId: string | null | undefined
  setOpenId: (id: string | null) => void
}

/** The group an accordion sits in, a computed value under this key. */
export const AccordionGroupContext: InjectionKey<ComputedRef<AccordionGroupContextValue>> =
  Symbol('AccordionGroup')
