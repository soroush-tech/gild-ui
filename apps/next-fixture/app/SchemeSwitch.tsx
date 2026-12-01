'use client'

import { Button } from '@gild-ui/react/Button'
import { setScheme, useScheme } from './scheme'

export function SchemeSwitch() {
  const scheme = useScheme()
  return (
    <Button
      variant="outlined"
      onClick={() => setScheme(scheme === 'dark' ? 'light' : 'dark')}
      data-testid="switch"
    >
      Switch theme
    </Button>
  )
}
