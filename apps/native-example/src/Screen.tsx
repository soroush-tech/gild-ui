import { useState } from 'react'
import { Button } from '@gild-ui/react-native/Button'
import { Direction } from '@gild-ui/react-native/Direction'
import { Flex } from '@gild-ui/react-native/Flex'
import { Modal } from '@gild-ui/react-native/Modal'
import { TextInput } from '@gild-ui/react-native/TextInput'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import { Preview } from '@gild-ui/react-native-markdown/Preview'
import { source } from './sample'

interface ScreenProps {
  scheme: string
  dir: 'ltr' | 'rtl'
  onSwitch: () => void
  onDirection: () => void
}

/** One screen of every component of the first round, and the switch between the themes. */
export function Screen({ scheme, dir, onSwitch, onDirection }: Readonly<ScreenProps>) {
  const [name, setName] = useState('')
  const [isOpen, setOpen] = useState(false)

  return (
    <View bg="default" width="100%" height="100%" pt={6} px={3}>
      <Flex gap={3}>
        <Flex gap={1}>
          <Typography variant="h1">Gild UI</Typography>
          <Typography color="secondary">
            The same components on iOS, Android and the web. This is the {scheme} theme.
          </Typography>
        </Flex>

        <Flex gap={1}>
          <Button onClick={onSwitch}>Use the {scheme === 'light' ? 'dark' : 'light'} theme</Button>
          <Button variant="outlined" onClick={onDirection}>
            {dir === 'ltr' ? 'Right to left' : 'Left to right'}
          </Button>
          <Flex flexDirection="row" gap={1}>
            <Button variant="outlined" color="secondary">
              Outlined
            </Button>
            <Button variant="text" shape="pill">
              Text
            </Button>
            <Button disabled>Disabled</Button>
          </Flex>
          <Button loading>Saving</Button>
        </Flex>

        <Flex gap={1}>
          <TextInput
            variant="outlined"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            fullWidth
          />
          <Typography>{name === '' ? 'Type a name above.' : `Hello, ${name}.`}</Typography>
        </Flex>

        <View bg="paper" p={3} borderRadius="md">
          <Typography align="left">مرحبا بالعالم، هذا نص عربي</Typography>
          <Direction dir="ltr">
            <Typography align="left">Kept left to right</Typography>
          </Direction>
        </View>

        <Button variant="outlined" onClick={() => setOpen(true)}>
          Open the modal
        </Button>

        <View bg="paper" p={3} borderRadius="md">
          <Preview>{source}</Preview>
        </View>
      </Flex>

      <Modal isOpen={isOpen} onClose={() => setOpen(false)}>
        <View bg="modal" p={3} borderRadius="md" width="80%">
          <Flex gap={2}>
            <Typography variant="h3">A modal</Typography>
            <Typography>The back button of the phone, or a tap outside, closes it.</Typography>
            <Button onClick={() => setOpen(false)}>Close</Button>
          </Flex>
        </View>
      </Modal>
    </View>
  )
}
