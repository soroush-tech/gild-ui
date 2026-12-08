import type { ComponentConfig } from '../theme/themes'

/** FormLabel's own props: what it adds to Typography's. Each platform adds the label and Typography's props. */
export interface FormLabelOwnProps {
  /** Appends a `*` indicator. Falls back to the FormControl `required` value. */
  required?: boolean
  /** Target control id. Falls back to the FormControl id. */
  htmlFor?: string
}

/** The resolved props FormLabel's styled elements receive - what `ownerState` exposes. */
export type FormLabelOwnerState = Record<string, unknown>

/** The slots of FormLabel a theme can style with `styleOverrides`. */
export type FormLabelSlot = 'root'

/** What `theme.components.FormLabel` takes. */
export type FormLabelThemeConfig = ComponentConfig<FormLabelOwnerState, FormLabelSlot>
