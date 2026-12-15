import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@gild-ui/react'
import { themes } from './theme/themes'
import { Teams } from './teams/Teams'

// Loaded once the page is up: the picker of the settings.
const Settings = lazy(() =>
  import('@gild-ui/react/TransferList').then((module) => ({ default: module.TransferList }))
)

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={themes.light}>
    <Teams members={[{ value: 'ada', label: 'Ada' }]} />
    <Suspense>
      <Settings items={[]} value={[]} onChange={() => {}} />
    </Suspense>
  </ThemeProvider>
)
