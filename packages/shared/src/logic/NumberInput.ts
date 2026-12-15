import { themeDefault } from '@gild-ui/core/theme'
import type { NumberInputOwnerState, NumberInputOwnProps } from '../props/NumberInput'

type Stepping = 'spinButtons' | 'step' | 'smallStep' | 'largeStep' | 'shouldSnapOnStep'

/**
 * The look and the stepping of a NumberInput: each its own prop, else the theme's default prop, else
 * the default.
 */
export const resolveNumberInput = (
  theme: Parameters<typeof themeDefault>[0],
  own: Pick<NumberInputOwnProps, 'variant' | Stepping>,
  dp: Pick<NumberInputOwnerState, 'variant' | Stepping>
) => ({
  variant: own.variant ?? dp.variant ?? themeDefault(theme, 'inputVariant', 'default'),
  spinButtons: own.spinButtons ?? dp.spinButtons ?? 'stacked',
  step: own.step ?? dp.step ?? 1,
  smallStep: own.smallStep ?? dp.smallStep ?? 0.1,
  largeStep: own.largeStep ?? dp.largeStep ?? 10,
  shouldSnapOnStep: own.shouldSnapOnStep ?? dp.shouldSnapOnStep ?? false,
})
