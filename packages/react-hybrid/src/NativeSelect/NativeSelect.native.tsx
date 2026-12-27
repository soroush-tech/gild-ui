'use client'

import { MenuItem } from '../MenuItem/MenuItem'
import { Select } from '../Select/Select'
import type { SelectProps } from '@gild-ui/react-core/Select/Select.types'
import type { NativeSelectComponent } from './NativeSelect.types'

/**
 * A phone has no `<select>`, and React Native no picker of its own: its form of a choice from a list is
 * `Select`'s, a field a finger presses, which opens the list over the screens under it. So this is a
 * single `Select` with an option for each of `options`. Its `select` slot is the value `Select` shows;
 * of `selectProps`, only the accessible name is read. Its props are `@gild-ui/react`'s.
 */
export const NativeSelect: NativeSelectComponent = ({
  options,
  onChange,
  iconName = 'expand_more',
  selectProps,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  // A phone has no `aria-describedby`: its `FormHelperText` is read as the field's hint.
  'aria-describedby': _ariaDescribedby,
  ...rest
}) => (
  <Select
    {...rest}
    iconName={iconName}
    // A single select chooses one value, never a list.
    onChange={onChange as SelectProps['onChange']}
    aria-label={ariaLabel ?? selectProps?.['aria-label']}
    labelId={ariaLabelledby ?? selectProps?.['aria-labelledby']}
    slotProps={{ root: slotProps?.root, value: slotProps?.select }}
  >
    {options.map((option) => (
      <MenuItem key={String(option.value)} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
)
