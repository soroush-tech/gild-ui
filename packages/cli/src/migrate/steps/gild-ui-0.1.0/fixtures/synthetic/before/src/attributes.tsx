import { Checkbox } from '@soroush.tech/design-system/Checkbox'
import { TextInput } from '@soroush.tech/design-system/TextInput'
import { Select } from '@soroush.tech/design-system/Select'
import { Tab, Tabs } from '@soroush.tech/design-system/Tabs'
import { Button } from '@soroush.tech/design-system/Button'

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
