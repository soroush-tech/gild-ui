import { useState } from 'react'
import { Autocomplete } from '@gild-ui/react-native/Autocomplete'
import { Button } from '@gild-ui/react-native/Button'
import { Checkbox } from '@gild-ui/react-native/Checkbox'
import { Chip } from '@gild-ui/react-native/Chip'
import { Form } from '@gild-ui/react-native/Form'
import { FormControl } from '@gild-ui/react-native/FormControl'
import { FormHelperText } from '@gild-ui/react-native/FormHelperText'
import { FormLabel } from '@gild-ui/react-native/FormLabel'
import { Icon } from '@gild-ui/react-native/Icon'
import { MenuItem } from '@gild-ui/react-native/MenuItem'
import { NumberInput } from '@gild-ui/react-native/NumberInput'
import { Radio } from '@gild-ui/react-native/Radio'
import { RangeInput } from '@gild-ui/react-native/RangeInput'
import { Rating } from '@gild-ui/react-native/Rating'
import { Select, type SelectValue } from '@gild-ui/react-native/Select'
import { Switch } from '@gild-ui/react-native/Switch'
import { TextInput } from '@gild-ui/react-native/TextInput'
import { TransferList } from '@gild-ui/react-native/TransferList'
import { Typography } from '@gild-ui/react-native/Typography'
import { Page, Row, Section } from './Section'

const colors = ['primary', 'secondary', 'success', 'error', 'info', 'warning', 'default'] as const
const sizes = ['sm', 'md', 'lg'] as const
const tags = ['Design', 'Code', 'Motion', 'Docs', 'Tests'] as const
const fruits = ['Apple', 'Pear', 'Plum'] as const

/** Every control that takes a value. */
export function InputsPage({ label }: Readonly<{ label: string }>) {
  const [wifi, setWifi] = useState(true)
  const [accepted, setAccepted] = useState(false)
  const [fruit, setFruit] = useState<string>('Apple')
  const [chosen, setChosen] = useState<string[]>(['Design'])
  const [deletable, setDeletable] = useState<string[]>(['Berlin', 'Lisbon', 'Oslo'])
  const [volume, setVolume] = useState<number | number[]>(40)
  const [price, setPrice] = useState<number | number[]>([20, 80])
  const [quantity, setQuantity] = useState<number | null>(1)
  const [platform, setPlatform] = useState<SelectValue>('ios')
  const [score, setScore] = useState<number | null>(3)
  const [city, setCity] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState('')

  const toggle = (tag: string) =>
    setChosen(chosen.includes(tag) ? chosen.filter((each) => each !== tag) : [...chosen, tag])

  return (
    <Page label={label}>
      <Section title="Switch" hint="Every color, checked and not; the thumb moves at once.">
        <Switch checked={wifi} onChange={(event) => setWifi(event.target.checked)} marked>
          Wi-Fi (controlled, marked)
        </Switch>
        {colors.map((color) => (
          <Row key={color}>
            <Switch color={color} defaultChecked>
              {color}
            </Switch>
            <Switch color={color}>off</Switch>
          </Row>
        ))}
        <Row>
          {sizes.map((size) => (
            <Switch key={size} size={size} defaultChecked>
              {size}
            </Switch>
          ))}
        </Row>
        <Row>
          <Switch variant="inside" defaultChecked>
            Inside
          </Switch>
          <Switch variant="outside" defaultChecked>
            Outside
          </Switch>
          <Switch variant="inside" marked>
            Inside, marked
          </Switch>
        </Row>
        <Row>
          <Switch disabled>Disabled</Switch>
          <Switch disabled defaultChecked>
            Disabled, on
          </Switch>
        </Row>
      </Section>

      <Section title="Checkbox" hint="Checked, unchecked, indeterminate, colors, sizes, disabled.">
        <Checkbox checked={accepted} onChange={(event) => setAccepted(event.target.checked)}>
          I accept the terms
        </Checkbox>
        <Checkbox indeterminate>Indeterminate</Checkbox>
        <Row>
          {colors.map((color) => (
            <Checkbox key={color} color={color} defaultChecked>
              {color}
            </Checkbox>
          ))}
        </Row>
        <Row>
          {sizes.map((size) => (
            <Checkbox key={size} size={size} defaultChecked>
              {size}
            </Checkbox>
          ))}
        </Row>
        <Row>
          <Checkbox disabled>Disabled</Checkbox>
          <Checkbox disabled defaultChecked>
            Disabled, checked
          </Checkbox>
        </Row>
      </Section>

      <Section title="Radio" hint="A group the app holds: one fruit at a time.">
        <Row>
          {fruits.map((each) => (
            <Radio key={each} value={each} checked={fruit === each} onChange={() => setFruit(each)}>
              {each}
            </Radio>
          ))}
        </Row>
        <Row>
          {colors.map((color) => (
            <Radio key={color} color={color} checked onChange={() => undefined}>
              {color}
            </Radio>
          ))}
        </Row>
        <Row>
          {sizes.map((size) => (
            <Radio key={size} size={size} checked onChange={() => undefined}>
              {size}
            </Radio>
          ))}
          <Radio disabled>Disabled</Radio>
        </Row>
      </Section>

      <Section
        title="Chip"
        hint="Tap to select: a selected chip is filled, and should not change size."
      >
        <Row>
          {tags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              color="primary"
              variant={chosen.includes(tag) ? 'contained' : 'outlined'}
              icon={chosen.includes(tag) ? <Icon name="check" size="sm" /> : undefined}
              onClick={() => toggle(tag)}
            />
          ))}
        </Row>
        <Row>
          {deletable.map((each) => (
            <Chip
              key={each}
              label={each}
              onDelete={() => setDeletable(deletable.filter((city) => city !== each))}
              deleteLabel={`Remove ${each}`}
            />
          ))}
          <Button
            variant="text"
            size="sm"
            onClick={() => setDeletable(['Berlin', 'Lisbon', 'Oslo'])}
          >
            Reset
          </Button>
        </Row>
        <Row>
          {colors.map((color) => (
            <Chip key={color} label={color} color={color} />
          ))}
        </Row>
        <Row>
          <Chip label="Text" variant="text" color="secondary" />
          <Chip label="Square" shape="square" />
          <Chip label="Pill" shape="pill" />
          <Chip label="Small" size="sm" />
          <Chip label="Large" size="lg" />
          <Chip label="Disabled" disabled />
        </Row>
      </Section>

      <Section title="RangeInput" hint="A slider, a range with marks, a value label and disabled.">
        <RangeInput
          value={volume}
          onChange={(_, value) => setVolume(value)}
          valueLabel="auto"
          aria-label="Volume"
        />
        <Typography color="secondary">Volume {String(volume)}</Typography>
        <RangeInput
          value={price}
          onChange={(_, value) => setPrice(value)}
          step={10}
          marks
          color="secondary"
          getAriaLabel={(index) => (index === 0 ? 'Minimum price' : 'Maximum price')}
        />
        <Typography color="secondary">
          Price {Array.isArray(price) ? price.join(' to ') : price}
        </Typography>
        <RangeInput defaultValue={30} disabled aria-label="Disabled" />
      </Section>

      <Section title="NumberInput" hint="Type, or hold a button to step.">
        <NumberInput
          value={quantity}
          onChange={setQuantity}
          min={0}
          max={99}
          incrementLabel="Increase"
          decrementLabel="Decrease"
          endContent="pcs"
        />
        <NumberInput defaultValue={5} variant="underline" size="sm" aria-label="Small" />
        <NumberInput defaultValue={3} disabled aria-label="Disabled" />
      </Section>

      <Section title="Select" hint="One choice, several, disabled..">
        <Select variant="outlined" value={platform} aria-label="Platform" onChange={setPlatform}>
          <MenuItem value="web">Web</MenuItem>
          <MenuItem value="android">Android</MenuItem>
          <MenuItem value="ios">iOS</MenuItem>
        </Select>
        <Select variant="outlined" multiple defaultValue={['red']} aria-label="Colors">
          <MenuItem value="red">Red</MenuItem>
          <MenuItem value="green">Green</MenuItem>
          <MenuItem value="blue">Blue</MenuItem>
        </Select>
        <Select variant="underline" disabled placeholder="Disabled" aria-label="Disabled">
          <MenuItem value="none">None</MenuItem>
        </Select>
      </Section>

      <Section title="Autocomplete" hint="Type to filter the list.">
        <Autocomplete
          options={['Berlin', 'Lisbon', 'Oslo', 'Paris', 'Rome', 'Tehran', 'Vienna']}
          aria-label="City"
          placeholder="A city"
          noOptionsText="No city matches"
          onChange={(_, value) => setCity(value)}
        />
        <Typography color="secondary">City: {city ?? 'none'}</Typography>
      </Section>

      <Section title="Rating" hint="Half stars, read only, sizes.">
        <Rating value={score} onChange={(_, value) => setScore(value)} precision={0.5} />
        <Rating value={4} readOnly size="sm" />
        <Rating defaultValue={2} size="lg" disabled />
      </Section>

      <Section
        title="Form, FormControl, FormLabel and FormHelperText"
        hint="Submit fills the line under it."
      >
        <Form
          onSubmit={() => setSubmitted(email === '' ? 'Nothing to send.' : `Sent to ${email}.`)}
        >
          <FormControl id="email" required fullWidth error={email !== '' && !email.includes('@')}>
            <FormLabel>Email</FormLabel>
            <TextInput
              variant="outlined"
              placeholder="me@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <FormHelperText>An address with an @.</FormHelperText>
          </FormControl>
          <Button type="submit">Send</Button>
        </Form>
        <Typography color="secondary">{submitted}</Typography>
      </Section>

      <Section title="TransferList" hint="Pick items and move them across.">
        <TransferList
          items={[
            { value: 'a', label: 'Apple' },
            { value: 'b', label: 'Banana' },
            { value: 'c', label: 'Cherry' },
            { value: 'd', label: 'Date' },
          ]}
          leftLabel="Choices"
          rightLabel="Chosen"
          moveRightLabel="Move right"
          moveLeftLabel="Move left"
        />
      </Section>
    </Page>
  )
}
