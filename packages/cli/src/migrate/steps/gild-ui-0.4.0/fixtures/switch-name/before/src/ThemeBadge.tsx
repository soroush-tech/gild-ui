import { Chip } from '@gild-ui/react/Chip'
import { useSwitchTheme } from '@gild-ui/react/useSwitchTheme'
import themes from './themes'

/** The label of the chosen theme. */
function useLabel(): string {
  const [name] = useSwitchTheme()
  switch (name) {
    case 'light':
    case undefined:
      return 'Light'
    case 'dark':
      return 'Dark'
  }
}

/** A chip with the theme's name and colour scheme. */
export function ThemeBadge() {
  const [name, setTheme] = useSwitchTheme()
  const theme = themes[name ?? 'light']
  const isDark = (name ?? 'light') === 'dark'
  const cast = themes[name as 'light' | 'dark']
  return (
    <Chip
      label={`${useLabel()} ${theme.colorScheme} ${cast.colorScheme}`}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    />
  )
}
