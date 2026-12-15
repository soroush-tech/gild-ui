import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ThemeRadii } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type AlertSeverity = 'success' | 'info' | 'warning' | 'error'
export type AlertVariant = 'standard' | 'contained' | 'outlined'

/**
 * Alert's own props: its severity and its look. Each platform adds the message, the icon, the action,
 * the close listener, `className`, `style`, `slotProps` and `data-testid`.
 */
export interface AlertOwnProps extends SpaceProps {
  /** Picks the icon and the palette color. Default: `'info'`. */
  severity?: AlertSeverity
  /** Tinted, filled, or only outlined. Default: `'standard'`. */
  variant?: AlertVariant
  /** Names the close control - no built-in English. */
  closeLabel?: string
  /** `'alert'` is announced at once; `'status'`, politely. Default: `'alert'`. */
  role?: 'alert' | 'status'
  /** Corner radius, resolves against `theme.radii`. Default: `theme.defaults.surfaceRadius`, else square. */
  borderRadius?: keyof Theme['radii']
}

/** The defaults a theme may set for every `Alert` - its `closeLabel` gives it a language. */
export interface AlertOwnerState {
  severity?: 'success' | 'info' | 'warning' | 'error'
  variant?: 'standard' | 'contained' | 'outlined'
  closeLabel?: string
  role?: 'alert' | 'status'
  borderRadius?: keyof ThemeRadii
}

/** The slots of Alert a theme can style with `styleOverrides`. */
export type AlertSlot = 'root' | 'icon' | 'message' | 'action' | 'closeButton'

/** What `theme.components.Alert` takes. */
export type AlertThemeConfig = ComponentConfig<AlertOwnerState, AlertSlot>
