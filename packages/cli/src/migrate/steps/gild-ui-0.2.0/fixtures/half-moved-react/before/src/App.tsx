import { Button } from '@gild-ui/react/Button'
import { Teams } from './Teams'
import { version } from './version'

export const App = () => (
  <>
    <Teams />
    <Button variant="outlined">Version {version}</Button>
  </>
)
