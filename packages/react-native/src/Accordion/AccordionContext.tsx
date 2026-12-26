import { createContext, useContext, type ReactNode, type SyntheticEvent } from 'react'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { styled } from '@gild-ui/react-core/style/styled'
import { inTextRuns } from '#src/platform/textRuns'

// The phone's contexts of the Accordion family. The web's accordion gives its parts its state, and its
// text color cascades to them; a phone's text takes its color from its own element, so the accordion
// gives its parts its text color too. A phone has no `:first-of-type`: the group tells each accordion
// where it sits instead, for the joints of an attached group.

/** What an `AccordionSummary` and the rest read from the `Accordion` they sit in. */
export interface AccordionContextValue {
  /** The base of the ids that tie the summary and the region together. */
  baseId: string
  isExpanded: boolean
  disabled: boolean
  hasGutters: boolean
  /** The color of the accordion's text, a key of `theme.text`. */
  textColor: keyof Theme['text']
  /** Opens a closed accordion and closes an open one. */
  toggle: (event: SyntheticEvent) => void
}

export const AccordionContext = createContext<AccordionContextValue | null>(null)

/** The accordion a part sits in - a part with none is a mistake, so it says so. */
export function useAccordion(part: string): AccordionContextValue {
  const accordion = useContext(AccordionContext)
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

export const AccordionGroupContext = createContext<AccordionGroupContextValue | null>(null)

/** Where an accordion sits in an attached group: its joints are square, and only the first has a top border. */
export interface AccordionJoint {
  isFirst: boolean
  isLast: boolean
}

export const AccordionJointContext = createContext<AccordionJoint | null>(null)

const PlainText = styled('span', {
  label: 'AccordionText',
  shouldForwardProp: (prop) => prop !== 'textColor',
})<{ textColor: keyof Theme['text'] }>(
  ({ theme, textColor }: { theme: StyleTheme; textColor: keyof Theme['text'] }) => ({
    color: theme.text[textColor],
  })
)

/**
 * The children of a part, each run of text between its elements put in one platform `Text` of the
 * accordion's color: a phone draws no text outside one, and a text for each string would stack them in
 * lines.
 */
export const inText = (children: ReactNode, textColor: keyof Theme['text']) =>
  inTextRuns(children, (text, key) => (
    <PlainText key={key} textColor={textColor}>
      {text}
    </PlainText>
  ))
