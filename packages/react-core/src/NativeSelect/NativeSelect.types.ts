import type { SelectHTMLAttributes } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { NativeSelectOwnProps, NativeSelectSlot } from '@gild-ui/shared/props/NativeSelect'
import type { IconProps } from '../Icon/Icon.types'

export type {
  NativeSelectBackgroundToken,
  NativeSelectColor,
  NativeSelectOption,
  NativeSelectOwnerState,
  NativeSelectSize,
  NativeSelectSlot,
  NativeSelectTextColor,
  NativeSelectThemeConfig,
  NativeSelectVariant,
} from '@gild-ui/shared/props/NativeSelect'

export interface NativeSelectProps extends NativeSelectOwnProps {
  /** Fired with the selected option's original `value` (number values stay numbers). */
  onChange?: (value: string | number) => void
  /** Extra props for the dropdown icon. */
  iconProps?: Omit<IconProps, 'name'>
  /** Extra attributes spread onto the native `<select>`. Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  selectProps?: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'style'>
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<NativeSelectSlot>
}
