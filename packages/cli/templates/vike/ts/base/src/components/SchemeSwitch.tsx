// @if !ssg
import { Flex } from '@gild-ui/react/Flex'
import { Icon } from '@gild-ui/react/Icon'
import { Switch } from '@gild-ui/react/Switch'
import { Typography } from '@gild-ui/react/Typography'
import { useSwitchTheme } from '@gild-ui/react/useSwitchTheme'

/**
 * The switch between the light and the dark theme, on when dark, with the scheme's icon. The browser
 * keeps the choice, and the page's head applies it before the first paint; the name is known once
 * the page has hydrated, so the switch shows the default until then.
 */
export function SchemeSwitch() {
  const [scheme, setTheme] = useSwitchTheme()
  const isDark = (scheme ?? '__SCHEME__') === 'dark'
  return (
    <Flex flexDirection="row" alignItems="center" gap={2}>
      {/* Hidden on a phone, so the bar fits: the switch keeps its label. */}
      <Typography
        variant="caption"
        letterSpacing="widest"
        color="primary"
        display={['none', 'block']}
      >
        MODE
      </Typography>
      <Switch
        checked={isDark}
        onChange={() => setTheme(isDark ? 'light' : 'dark')}
        variant="inside"
        color="primary"
        size="sm"
        aria-label="Toggle theme"
      />
      <Icon name={isDark ? 'dark_mode' : 'light_mode'} size={14} color="primary" />
    </Flex>
  )
}
// @endif
