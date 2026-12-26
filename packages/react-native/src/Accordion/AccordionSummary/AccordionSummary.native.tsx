import { transition } from '@umber-style/motion'
import { at, state } from '@umber-style/react-native'
import {
  accordionSummaryButtonShouldForwardProp,
  accordionSummaryIconShouldForwardProp,
} from '@gild-ui/shared/styles/AccordionSummary'
import { getRegionId, getSummaryId } from '@gild-ui/shared/styles/Accordion'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '#src/platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import type { AccordionSummaryProps } from '@gild-ui/react-core/Accordion/AccordionSummary/AccordionSummary.types'
import { Icon } from '#src/Icon'
import { namesMotion } from '#src/transition/motion'
import { useAccordion } from '../AccordionContext'

// The phone's AccordionSummary, over the same props as the web's: a platform `Pressable` in a view
// the screen reader takes for a heading, with what it says as a `Text` in the accordion's text color
// and the icon turned over while open. It says whether it is open (`aria-expanded`); a phone has no
// `aria-controls` nor a heading's level, which it takes and does not tell.

const SummaryHeading = styled('div', {
  name: 'AccordionSummary',
  label: 'AccordionSummary',
})({})

const SummaryButton = styled('button', {
  name: 'AccordionSummary',
  slot: 'button',
  label: 'AccordionSummaryButton',
  shouldForwardProp: accordionSummaryButtonShouldForwardProp,
})<{ hasGutters: boolean }>(
  ({ theme, hasGutters }: { theme: StyleTheme; hasGutters: boolean }) => ({
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space[2],
    width: '100%',
    paddingTop: theme.space[2],
    paddingBottom: theme.space[2],
    paddingLeft: hasGutters ? theme.space[2] : 0,
    paddingRight: hasGutters ? theme.space[2] : 0,
    ...at(state('disabled'), { opacity: 0.5 }),
  })
)

const SummaryContent = styled('span', {
  name: 'AccordionSummary',
  slot: 'content',
  label: 'AccordionSummaryContent',
  shouldForwardProp: (prop) => prop !== 'textColor',
})<{ textColor: keyof Theme['text'] }>(
  ({ theme, textColor }: { theme: StyleTheme; textColor: keyof Theme['text'] }) => ({
    flex: 1,
    minWidth: 0,
    color: theme.text[textColor],
  })
)

// The icon turns over while open, as the web's does, over the theme's short time: a transform the
// motion driver eases. The turn is named in an object style, so the icon is an animated view from its
// first render; a user who asked for less motion sees it turn at once.
const SummaryIcon = styled('div', {
  name: 'AccordionSummary',
  slot: 'icon',
  label: 'AccordionSummaryIcon',
  shouldForwardProp: accordionSummaryIconShouldForwardProp,
})<{ isExpanded: boolean }>(
  namesMotion,
  ({ theme, isExpanded }: { theme: StyleTheme; isExpanded: boolean }) => ({
    flexShrink: 0,
    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
    ...transition({ property: 'transform', duration: theme.transitions.duration.short }),
  })
)

/**
 * @description The header of an `Accordion`: a button in a heading that opens and closes it, and
 * says whether it is open.
 */
export function AccordionSummary({
  children,
  expandIcon,
  headingLevel: headingLevelProp,
  className,
  style,
  slotProps,
  // Only `data-*` and `aria-*` are left: they go to the button, the element the user works.
  ...attributes
}: Readonly<AccordionSummaryProps>) {
  const dp = useDefaultProps('AccordionSummary')
  const headingLevel = headingLevelProp ?? dp.headingLevel ?? 3
  const { baseId, isExpanded, disabled, hasGutters, textColor, toggle } =
    useAccordion('AccordionSummary')
  return (
    <SummaryHeading
      role="heading"
      aria-level={headingLevel}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <SummaryButton
        {...mergeOverrides(slotProps?.button)}
        {...attributes}
        role="button"
        id={getSummaryId(baseId)}
        aria-expanded={isExpanded}
        aria-controls={getRegionId(baseId)}
        disabled={disabled}
        hasGutters={hasGutters}
        onClick={toggle}
      >
        <SummaryContent {...mergeOverrides(slotProps?.content)} textColor={textColor}>
          {children}
        </SummaryContent>
        <SummaryIcon {...mergeOverrides(slotProps?.icon)} isExpanded={isExpanded} aria-hidden>
          {expandIcon ?? <Icon name="expand_more" size="md" color={textColor} />}
        </SummaryIcon>
      </SummaryButton>
    </SummaryHeading>
  )
}
