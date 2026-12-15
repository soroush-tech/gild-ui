import type { ComponentConfig } from '../theme/themes'

/** How a link is underlined: always, drawn in on hover, or never. */
export type LinkUnderline = 'always' | 'hover' | 'none'

/** Link's own props. Each platform adds Typography's props and the attributes of its anchor. */
export interface LinkOwnProps {
  /** When the underline shows. Default: `'always'`, overridable via `theme.defaults.linkUnderline`. */
  underline?: LinkUnderline
}

/** The resolved props Link's styled elements receive - what `ownerState` exposes. */
export type LinkOwnerState = Record<string, unknown>

/** The slots of Link a theme can style with `styleOverrides`. */
export type LinkSlot = 'root'

/** What `theme.components.Link` takes. */
export type LinkThemeConfig = ComponentConfig<LinkOwnerState, LinkSlot>
