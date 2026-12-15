import type { ComponentConfig } from '../theme/themes'

/** FormHelperText's own props: what it adds to Typography's. Each platform adds the text and Typography's props. */
export interface FormHelperTextOwnProps {
  /** Renders in the error color and announces via `role="alert"`. Falls back to the FormControl `error` value. */
  error?: boolean
}

/** The resolved props FormHelperText's styled elements receive - what `ownerState` exposes. */
export type FormHelperTextOwnerState = Record<string, unknown>

/** The slots of FormHelperText a theme can style with `styleOverrides`. */
export type FormHelperTextSlot = 'root'

/** What `theme.components.FormHelperText` takes. */
export type FormHelperTextThemeConfig = ComponentConfig<
  FormHelperTextOwnerState,
  FormHelperTextSlot
>
