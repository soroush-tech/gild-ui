import { createRoot } from 'react-dom/client'
import { Button } from '@gild-ui/react/Button'
import { Preview } from '@gild-ui/react-markdown/Preview'

createRoot(document.getElementById('root')!).render(
  <>
    <Preview>{'# Hello'}</Preview>
    <Button variant="contained">Save</Button>
  </>
)
