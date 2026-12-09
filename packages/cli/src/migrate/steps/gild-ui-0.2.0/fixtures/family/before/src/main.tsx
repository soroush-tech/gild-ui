import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@gild-ui/react'
import { Button } from '@gild-ui/react/Button'
import { Preview } from '@gild-ui/react-markdown/Preview'
import { themes } from './theme/themes'

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={themes.light}>
    <Button variant="contained">Save</Button>
    <Preview>{'# Notes'}</Preview>
  </ThemeProvider>
)
