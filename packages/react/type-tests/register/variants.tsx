// Type-level test, against the built declarations (`pnpm test:types`): a look the app adds in
// `components.X.variants` is a value of that component's prop, end to end, and a misspelt one is not.
import { Button } from '@gild-ui/react/Button'
import { Tabs } from '@gild-ui/react/Tabs'
import { useDefaultProps } from '@gild-ui/react/useDefaultProps'

export const Added = <Button variant="pill">Go</Button>
export const AddedGlass = <Button variant="glass">Go</Button>
export const AddedTabs = <Tabs variant="segmented" />
export const BuiltIn = [
  <Button key="c" variant="contained">
    Go
  </Button>,
  <Button key="o" variant="outlined">
    Go
  </Button>,
  <Button key="t" variant="text">
    Go
  </Button>,
]
// @ts-expect-error -- `pil` is no look of Button: the registered one is `pill`
export const Misspelt = <Button variant="pil">Go</Button>
// @ts-expect-error -- `glsas` is no look of Button: the registered one is `glass`
export const MisspeltGlass = <Button variant="glsas">Go</Button>
// @ts-expect-error -- `segmeted` is no look of Tabs
export const MisspeltTabs = <Tabs variant="segmeted" />
// @ts-expect-error -- `segmented` is a look of Tabs, not of Button
export const WrongComponent = <Button variant="segmented">Go</Button>

export const Defaults = () => {
  const defaults = useDefaultProps('Button')
  const variant: 'pill' | 'glass' | 'contained' | 'outlined' | 'text' | undefined = defaults.variant
  return variant
}
