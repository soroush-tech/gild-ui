import { Checkbox } from '@gild-ui/react/Checkbox'
import { TextInput } from '@gild-ui/react/TextInput'
import { Select } from '@gild-ui/react/Select'
import { Tab, Tabs } from '@gild-ui/react/Tabs'
import { Button } from '@gild-ui/react/Button'

export const Attributes = ({ rest }) => (
  <>
    <Checkbox data-testid="terms" aria-label="Terms" className="box" />
    <TextInput data-testid="name" data-row={2} m={2} {...rest} />
    <Select native data-testid="size" />
    <Select data-testid="color" />
    <Tabs id="sections" aria-label="Sections">
      <Tab label="One" data-testid="one" />
    </Tabs>
    <Button data-testid="save">Save</Button>
  </>
)
