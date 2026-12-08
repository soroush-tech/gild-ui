import type { AccordionThemeConfig } from '@gild-ui/shared/props/Accordion'
import type { AccordionActionsThemeConfig } from '@gild-ui/shared/props/AccordionActions'
import type { AccordionDetailsThemeConfig } from '@gild-ui/shared/props/AccordionDetails'
import type { AccordionGroupThemeConfig } from '@gild-ui/shared/props/AccordionGroup'
import type { AccordionSummaryThemeConfig } from '@gild-ui/shared/props/AccordionSummary'
import type { ButtonThemeConfig } from '@gild-ui/shared/props/Button'
import type { CollapseThemeConfig } from '@gild-ui/shared/props/Collapse'
import type { FlexThemeConfig } from '@gild-ui/shared/props/Flex'
import type { IconThemeConfig } from '@gild-ui/shared/props/Icon'
import type { ModalThemeConfig } from '@gild-ui/shared/props/Modal'
import type { TextInputThemeConfig } from '@gild-ui/shared/props/TextInput'
import type { TypographyThemeConfig } from '@gild-ui/shared/props/Typography'
import type { ViewThemeConfig } from '@gild-ui/shared/props/View'

/**
 * Per-component theme customization, keyed by the name a styled element of this package gives the
 * theme: each key takes the component's `<Name>ThemeConfig` - its owner state, its slots, its default
 * props and variants - the same declaration `@gild-ui/react` has for it. The theme types of
 * `@gild-ui/shared` read it as `#theme-components` (see `tsconfig.json` and `tsdown.config.ts`). A
 * library adds its own components by declaration merging; an app checks its looks against it with
 * `satisfies ThemeComponents`.
 */
export interface ThemeComponents {
  Accordion?: AccordionThemeConfig
  AccordionActions?: AccordionActionsThemeConfig
  AccordionDetails?: AccordionDetailsThemeConfig
  AccordionGroup?: AccordionGroupThemeConfig
  AccordionSummary?: AccordionSummaryThemeConfig
  Button?: ButtonThemeConfig
  Collapse?: CollapseThemeConfig
  Flex?: FlexThemeConfig
  Icon?: IconThemeConfig
  Modal?: ModalThemeConfig
  TextInput?: TextInputThemeConfig
  Typography?: TypographyThemeConfig
  View?: ViewThemeConfig
}
