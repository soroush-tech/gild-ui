import { useState } from 'react'
import { ThemeProvider, useSwitchTheme, useTheme } from '@gild-ui/react-native'
import { Button } from '@gild-ui/react-native/Button'
import { ButtonGroup } from '@gild-ui/react-native/ButtonGroup'
import { Direction } from '@gild-ui/react-native/Direction'
import { Flex } from '@gild-ui/react-native/Flex'
import { FocusTrap } from '@gild-ui/react-native/FocusTrap'
import { Icon } from '@gild-ui/react-native/Icon'
import { Image } from '@gild-ui/react-native/Image'
import { Link } from '@gild-ui/react-native/Link'
import { Modal } from '@gild-ui/react-native/Modal'
import { Pressable } from '@gild-ui/react-native/Pressable'
import { Quote } from '@gild-ui/react-native/Quote'
import { TextInput } from '@gild-ui/react-native/TextInput'
import { ToggleButton, ToggleButtonGroup } from '@gild-ui/react-native/ToggleButton'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import { CodeBlock } from '@gild-ui/react-native-markdown/CodeBlock'
import { Preview } from '@gild-ui/react-native-markdown/Preview'
import { source } from '../sample'
import { themes } from '../theme/themes'
import { Page, Row, Section } from './Section'

const colors = ['primary', 'secondary', 'success', 'error', 'info', 'warning', 'default'] as const
const sizes = ['sm', 'md', 'lg'] as const

type Selection = string | number | (string | number)[] | null

/** The switch of the nested provider below: its own theme, apart from the app's. */
function SwitchedBox() {
  const [name, setTheme] = useSwitchTheme<typeof themes>('demo')
  return (
    <View bg="paper" p={2} borderRadius="md" gap={1}>
      <Typography>This box is in the {String(name)} theme.</Typography>
      <Button variant="outlined" onClick={() => setTheme(name === 'dark' ? 'light' : 'dark')}>
        Switch this box
      </Button>
    </View>
  )
}

/** Text, buttons, fields and the views everything else is made of. */
export function BasicsPage({ label }: Readonly<{ label: string }>) {
  const theme = useTheme()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [notes, setNotes] = useState('')
  const [isOpen, setOpen] = useState(false)
  const [presses, setPresses] = useState(0)
  const [align, setAlign] = useState<Selection>('left')
  const [marks, setMarks] = useState<Selection>(['bold'])

  return (
    <Page label={label}>
      <Section title="Typography" hint="The variants of the theme, and its text colors.">
        <Typography variant="h1">Heading 1</Typography>
        <Typography variant="h2">Heading 2</Typography>
        <Typography variant="h3">Heading 3</Typography>
        <Typography variant="h4">Heading 4</Typography>
        <Typography variant="h5">Heading 5</Typography>
        <Typography variant="h6">Heading 6</Typography>
        <Typography variant="body1">Body 1: the text of a page.</Typography>
        <Typography variant="body2">Body 2: smaller text.</Typography>
        <Typography variant="caption">Caption</Typography>
        <Row>
          <Typography color="primary">primary</Typography>
          <Typography color="secondary">secondary</Typography>
          <Typography color="success">success</Typography>
          <Typography color="error">error</Typography>
          <Typography color="info">info</Typography>
          <Typography color="warning">warning</Typography>
          <Typography color="disabled">disabled</Typography>
        </Row>
        <Typography color="secondary">
          useTheme(): primary is {theme.palette.primary.main}, the page is{' '}
          {theme.background.default}.
        </Typography>
      </Section>

      <Section title="Button" hint="Variants, colors, sizes, shapes and states.">
        <Row>
          <Button>Contained</Button>
          <Button variant="outlined">Outlined</Button>
          <Button variant="text">Text</Button>
        </Row>
        <Row>
          {colors.map((color) => (
            <Button key={color} color={color}>
              {color}
            </Button>
          ))}
        </Row>
        <Row>
          {colors.map((color) => (
            <Button key={color} color={color} variant="outlined">
              {color}
            </Button>
          ))}
        </Row>
        <Row>
          {sizes.map((size) => (
            <Button key={size} size={size}>
              Size {size}
            </Button>
          ))}
        </Row>
        <Row>
          <Button shape="pill">Pill</Button>
          <Button shape="square">Square</Button>
          <Button startIcon={<Icon name="add" size="sm" />}>Start icon</Button>
          <Button variant="outlined" endIcon={<Icon name="arrow_forward" size="sm" />}>
            End icon
          </Button>
        </Row>
        <Row>
          <Button disabled>Disabled</Button>
          <Button loading>Saving</Button>
        </Row>
        <Button fullWidth variant="outlined">
          Full width
        </Button>
      </Section>

      <Section title="ButtonGroup" hint="Buttons joined into one cluster, across and down.">
        <ButtonGroup aria-label="Text alignment">
          <Button>Left</Button>
          <Button>Center</Button>
          <Button>Right</Button>
        </ButtonGroup>
        <ButtonGroup variant="contained" color="secondary" aria-label="Pages">
          <Button>One</Button>
          <Button>Two</Button>
          <Button>Three</Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical" variant="text" aria-label="Sizes">
          <Button>Small</Button>
          <Button>Medium</Button>
          <Button>Large</Button>
        </ButtonGroup>
      </Section>

      <Section title="ToggleButton" hint="One choice (exclusive) and several choices.">
        <ToggleButtonGroup isExclusive value={align} onChange={setAlign} aria-label="Alignment">
          <ToggleButton value="left">Left</ToggleButton>
          <ToggleButton value="center">Center</ToggleButton>
          <ToggleButton value="right">Right</ToggleButton>
        </ToggleButtonGroup>
        <ToggleButtonGroup value={marks} onChange={setMarks} color="secondary" aria-label="Style">
          <ToggleButton value="bold">Bold</ToggleButton>
          <ToggleButton value="italic">Italic</ToggleButton>
          <ToggleButton value="underline">Underline</ToggleButton>
        </ToggleButtonGroup>
        <ToggleButton
          value="wrap"
          isSelected={presses % 2 === 1}
          onChange={() => setPresses(presses + 1)}
        >
          Alone: wrap lines
        </ToggleButton>
        <Typography color="secondary">
          Aligned {String(align)}; styled {Array.isArray(marks) ? marks.join(', ') : '-'}.
        </Typography>
      </Section>

      <Section title="TextInput" hint="Variants, a password, several lines, an error and disabled.">
        <TextInput
          variant="outlined"
          placeholder="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          fullWidth
        />
        <Typography>{name === '' ? 'Type a name above.' : `Hello, ${name}.`}</Typography>
        <TextInput
          variant="underline"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          fullWidth
        />
        <TextInput
          variant="outlined"
          placeholder="Notes, on several lines"
          multiline
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          fullWidth
        />
        <TextInput variant="outlined" placeholder="With an error" error fullWidth />
        <TextInput variant="outlined" placeholder="Disabled" disabled fullWidth />
        <Row>
          {sizes.map((size) => (
            <TextInput key={size} variant="outlined" size={size} placeholder={`Size ${size}`} />
          ))}
        </Row>
      </Section>

      <Section
        title="Direction"
        hint="Arabic reads right to left; the inner box stays left to right."
      >
        <Direction dir="rtl">
          <View bg="secondary" p={2} borderRadius="md">
            <Typography align="left">مرحبا بالعالم، هذا نص عربي</Typography>
            <Direction dir="ltr">
              <Typography align="left">Kept left to right</Typography>
            </Direction>
          </View>
        </Direction>
      </Section>

      <Section
        title="ThemeProvider and useSwitchTheme"
        hint="A nested provider with its own switch."
      >
        <ThemeProvider themes={themes} defaultTheme="dark" switchKey="demo">
          <SwitchedBox />
        </ThemeProvider>
      </Section>

      <Section title="View, Flex and Quote" hint="Backgrounds, borders, corners and a quote.">
        <Row>
          <View bg="primary" p={2} borderRadius="sm">
            <Typography>primary</Typography>
          </View>
          <View bg="secondary" p={2} borderRadius="md">
            <Typography>secondary</Typography>
          </View>
          <View bg="paper" p={2} borderRadius="lg" borderWidth="thin" borderColor="default">
            <Typography>bordered</Typography>
          </View>
        </Row>
        <Flex flexDirection="row" justifyContent="space-between">
          <Typography>start</Typography>
          <Typography>between</Typography>
          <Typography>end</Typography>
        </Flex>
        <Quote pl={2}>
          <Typography>Simplicity is prerequisite for reliability.</Typography>
        </Quote>
      </Section>

      <Section title="Icon" hint="The icons of the package, in colors and sizes.">
        <Row>
          <Icon name="home" />
          <Icon name="search" />
          <Icon name="star" color="warning" />
          <Icon name="star_border" />
          <Icon name="palette" />
          <Icon name="smartphone" color="info" />
          <Icon name="cloud_done" color="success" />
          <Icon name="error" color="error" />
        </Row>
        <Row>
          {sizes.map((size) => (
            <Icon key={size} name="hub" color="primary" size={size} />
          ))}
        </Row>
      </Section>

      <Section
        title="Link, Pressable and Image"
        hint="A link opens the browser; the card counts presses."
      >
        <Link href="https://gild-ui.soroush.design">The Gild UI docs</Link>
        <Pressable
          feedback="highlight"
          aria-label="Count a press"
          onClick={() => setPresses(presses + 1)}
        >
          <View bg="secondary" p={2} borderRadius="md">
            <Typography>Pressed {presses} times</Typography>
          </View>
        </Pressable>
        <Image
          src="https://picsum.photos/seed/gild/640/400"
          alt="A photo"
          objectFit="cover"
          width="100%"
          height={160}
        />
      </Section>

      <Section title="Modal and FocusTrap" hint="The back button, or a tap outside, closes it.">
        <Button variant="outlined" onClick={() => setOpen(true)}>
          Open the modal
        </Button>
      </Section>

      <Section title="Markdown" hint="Preview and CodeBlock of @gild-ui/react-native-markdown.">
        <Preview>{source}</Preview>
        <CodeBlock>{"const greeting = 'Hello'\nconsole.log(greeting)"}</CodeBlock>
      </Section>

      <Modal isOpen={isOpen} onClose={() => setOpen(false)}>
        <FocusTrap isEnabled={isOpen}>
          <View bg="modal" p={3} borderRadius="md" width="80%">
            <Flex gap={2}>
              <Typography variant="h3">A modal</Typography>
              <Typography>The screen reader stays inside it (FocusTrap).</Typography>
              <Button onClick={() => setOpen(false)}>Close</Button>
            </Flex>
          </View>
        </FocusTrap>
      </Modal>
    </Page>
  )
}
