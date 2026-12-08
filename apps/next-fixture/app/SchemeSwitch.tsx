'use client'

import { Button } from '@gild-ui/react/Button'
import { useSwitchTheme } from '@gild-ui/react/useSwitchTheme'

export function SchemeSwitch() {
  const [scheme, setTheme] = useSwitchTheme()
  return (
    <Button
      variant="outlined"
      onClick={() => setTheme(scheme === 'dark' ? 'light' : 'dark')}
      data-testid="switch"
    >
      Switch theme
    </Button>
  )
}
