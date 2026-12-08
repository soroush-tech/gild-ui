import type { LayoutChangeEvent } from 'react-native'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import { menuPaperShouldForwardProp } from '@gild-ui/shared/styles/Menu'
import type { PaperElevation } from '@gild-ui/shared/props/Paper'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { styled } from '../../../react/src/style/styled'
import { nativeShadow } from '../Paper/elevation'

interface PaperProps {
  theme: StyleTheme
  elevation: PaperElevation
  borderRadius?: keyof Theme['radii']
  placement: { top: number; left: number } | null
}

/** The surface of a menu's list: hidden until it is laid out and placed. */
export const MenuPaper = styled('div', {
  name: 'Menu',
  slot: 'paper',
  label: 'MenuPaper',
  shouldForwardProp: (prop: string) => menuPaperShouldForwardProp(prop) && prop !== 'placement',
})<Omit<PaperProps, 'theme'> & { onLayout: (event: LayoutChangeEvent) => void }>(
  ({ theme, elevation, borderRadius, placement }: PaperProps) => ({
    position: 'absolute' as const,
    ...(placement === null ? { opacity: 0 } : placement),
    minWidth: 160,
    backgroundColor: get(theme, `background.${themeDefault(theme, 'surfaceBg', 'paper')}`),
    borderRadius: getSurfaceRadius(theme, borderRadius),
    ...nativeShadow(theme, elevation),
  })
)
