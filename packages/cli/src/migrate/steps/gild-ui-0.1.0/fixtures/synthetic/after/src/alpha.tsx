import { useTheme } from '@gild-ui/react/useTheme'
import { styled } from '@gild-ui/react/styled'
import { alpha } from '@gild-ui/core/utils'
import { alpha as styleAlpha } from '@gild-ui/react/css'

// The theme of a style function holds variables: there, the tint is the styling system's alpha.
export const Panel = styled.div`
  background: ${({ theme }) => styleAlpha(theme.background.paper, 0.8)};
  border-top: 1px solid ${({ theme }) => styleAlpha(theme.border.primary, 0.1)};
  color: ${({ theme }) => theme.text.primary}CC;
`

// The theme of useTheme() holds values: the hex helper stays.
export function Rule() {
  const theme = useTheme()
  return <hr color={alpha(theme.border.primary, 0.2)} />
}
