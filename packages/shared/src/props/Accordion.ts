import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeBackground, ThemeRadii, ThemeText } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

/**
 * Accordion's own props: whether it is open, and its surface. Each platform adds the summary and the
 * region, the change listener, the transition, `className`, `style`, `slotProps` and `data-testid`.
 */
export interface AccordionOwnProps extends SpaceProps {
  /** Whether it is open. Controlled with `onChange`. */
  isExpanded?: boolean
  /** Whether it is open at first, when uncontrolled. Default: `false`. */
  defaultExpanded?: boolean
  /** Stays as it is, and its summary is off. Default: `false`. */
  disabled?: boolean
  /** Side padding on the summary, the details and the actions. Default: `true`. */
  hasGutters?: boolean
  /** Corner radius, resolves against `theme.radii`. Default: `theme.defaults.surfaceRadius`, else square. */
  borderRadius?: keyof Theme['radii']
  /** Background, resolves against `theme.background`. Default: `'paper'`. */
  bg?: keyof Theme['background']
  /** Text color, resolves against `theme.text`. Default: `theme.defaults.textColor`, else `'initial'`. */
  textColor?: keyof Theme['text']
}

/** The defaults a theme may set for every `Accordion`. */
export interface AccordionOwnerState {
  hasGutters?: boolean
  borderRadius?: keyof ThemeRadii
  bg?: keyof ThemeBackground
  textColor?: keyof ThemeText
}

/** The slots of Accordion a theme can style with `styleOverrides`. */
export type AccordionSlot = 'root' | 'region'

/** What `theme.components.Accordion` takes. */
export type AccordionThemeConfig = ComponentConfig<AccordionOwnerState, AccordionSlot>
