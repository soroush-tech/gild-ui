import { createTheme, darkTheme } from '@gild-ui/core/theme'

const px = (value: number) => `${value}px`

export const wide = createTheme(darkTheme, { radii: { md: '8px' }, blur: px(4) })
