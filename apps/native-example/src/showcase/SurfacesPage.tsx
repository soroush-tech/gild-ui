import { useState } from 'react'
import { Alert, AlertTitle } from '@gild-ui/react-native/Alert'
import { Avatar } from '@gild-ui/react-native/Avatar'
import { Backdrop } from '@gild-ui/react-native/Backdrop'
import { Badge } from '@gild-ui/react-native/Badge'
import { Button } from '@gild-ui/react-native/Button'
import { Card } from '@gild-ui/react-native/Card'
import { Fab } from '@gild-ui/react-native/Fab'
import { FabMenu, FabMenuItem } from '@gild-ui/react-native/FabMenu'
import { Flex } from '@gild-ui/react-native/Flex'
import { Icon } from '@gild-ui/react-native/Icon'
import { Paper } from '@gild-ui/react-native/Paper'
import { Popover } from '@gild-ui/react-native/Popover'
import { Tooltip, TooltipGroup } from '@gild-ui/react-native/Tooltip'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import { Page, Row, Section } from './Section'

const severities = ['success', 'info', 'warning', 'error'] as const
const alertVariants = ['standard', 'outlined', 'contained'] as const
const avatarSizes = ['sm', 'md', 'lg', 'xl'] as const

/** Messages, counts, people and the surfaces they sit on. */
export function SurfacesPage({ label }: Readonly<{ label: string }>) {
  const [isAlertShown, setAlertShown] = useState(true)
  const [unread, setUnread] = useState(4)
  const [isPopoverOpen, setPopoverOpen] = useState(false)
  const [isBackdropShown, setBackdropShown] = useState(false)
  const [lastFab, setLastFab] = useState('Press a button.')
  const [point, setPoint] = useState({ top: 0, left: 0 })

  return (
    <Page label={label}>
      <Section
        title="Alert and AlertTitle"
        hint="Every severity in every variant; the first closes."
      >
        {isAlertShown ? (
          <Alert severity="success" onClose={() => setAlertShown(false)} closeLabel="Dismiss">
            <AlertTitle>Saved</AlertTitle>
            Your changes are live.
          </Alert>
        ) : (
          <Button variant="text" onClick={() => setAlertShown(true)}>
            Show the alert again
          </Button>
        )}
        {alertVariants.map((variant) =>
          severities.map((severity) => (
            <Alert key={`${variant}-${severity}`} severity={severity} variant={variant}>
              A {variant} {severity} alert.
            </Alert>
          ))
        )}
      </Section>

      <Section title="Badge" hint="A count, a cap, a dot, hidden at zero, and the corners.">
        <Row>
          <Badge badgeContent={unread} badgeLabel={`${unread} unread`} color="primary">
            <Button variant="outlined">Inbox</Button>
          </Badge>
          <Button variant="text" onClick={() => setUnread(unread + 1)}>
            +1
          </Button>
          <Button variant="text" onClick={() => setUnread(0)}>
            Read all
          </Button>
        </Row>
        <Row>
          <Badge badgeContent={120} max={99} color="error">
            <Icon name="article" size="lg" />
          </Badge>
          <Badge variant="dot" color="success">
            <Icon name="cloud_done" size="lg" />
          </Badge>
          <Badge badgeContent={0} shouldShowZero color="secondary">
            <Icon name="star" size="lg" />
          </Badge>
          <Badge
            badgeContent={3}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'start' }}
            color="info"
          >
            <Avatar>AN</Avatar>
          </Badge>
          <Badge variant="dot" overlap="circular" color="error">
            <Avatar>JD</Avatar>
          </Badge>
        </Row>
      </Section>

      <Section
        title="Avatar"
        hint="Initials, a picture, a broken picture, shapes, sizes and a ring."
      >
        <Row>
          {avatarSizes.map((size) => (
            <Avatar key={size} size={size}>
              {size.toUpperCase()}
            </Avatar>
          ))}
        </Row>
        <Row>
          <Avatar src="https://picsum.photos/seed/avatar/96" alt="A picture" />
          <Avatar src="https://invalid.example/none.png" alt="Broken">
            NA
          </Avatar>
          <Avatar variant="rounded">RO</Avatar>
          <Avatar variant="square">SQ</Avatar>
          <Avatar ring ringColor="primary">
            RI
          </Avatar>
          <Avatar>
            <Icon name="groups" />
          </Avatar>
        </Row>
      </Section>

      <Section title="Card" hint="paper, bracketBox and interactive, with icon, title and caption.">
        <Card icon="info" title="Status" caption="Updated today">
          <Typography>Everything is running.</Typography>
        </Card>
        <Card variant="bracketBox" icon="terminal" title="Build" caption="Two minutes ago">
          <Typography>The brackets sit on two corners.</Typography>
        </Card>
        <Card variant="interactive" title="Interactive">
          <Typography>A phone draws it as paper.</Typography>
        </Card>
      </Section>

      <Section title="Paper" hint="Elevations 0 to 12, and a border.">
        <Row>
          {([0, 1, 3, 6, 12] as const).map((elevation) => (
            <Paper key={elevation} elevation={elevation} p={2}>
              <Typography>{elevation}</Typography>
            </Paper>
          ))}
          <Paper elevation={0} borderColor="default" borderWidth="thin" p={2}>
            <Typography>border</Typography>
          </Paper>
        </Row>
      </Section>

      <Section title="Tooltip and TooltipGroup" hint="Long-press a button, or press the icons.">
        <TooltipGroup>
          <Row>
            <Tooltip title="Starred">
              <Icon name="star" size="lg" color="warning" />
            </Tooltip>
            <Tooltip title="Save the file" placement="bottom" hasArrow>
              <Button>Save</Button>
            </Tooltip>
            <Tooltip title="Above, with an arrow" placement="top" hasArrow>
              <Button variant="outlined">Top</Button>
            </Tooltip>
            <Tooltip title="Help is on the way" shouldDescribeChild>
              <Icon name="info" size="lg" color="info" />
            </Tooltip>
          </Row>
        </TooltipGroup>
      </Section>

      <Section title="Popover" hint="Opens where the finger pressed..">
        <Button
          variant="outlined"
          onClick={(event) => {
            setPoint({ top: event.nativeEvent.pageY, left: event.nativeEvent.pageX })
            setPopoverOpen(true)
          }}
        >
          Open the popover
        </Button>
        <Popover
          open={isPopoverOpen}
          anchorReference="anchorPosition"
          anchorPosition={point}
          onClose={() => setPopoverOpen(false)}
        >
          <Flex gap={1} p={2}>
            <Typography variant="h6">A popover</Typography>
            <Typography>Its content is any view.</Typography>
            <Button size="sm" onClick={() => setPopoverOpen(false)}>
              Close
            </Button>
          </Flex>
        </Popover>
      </Section>

      <Section title="Backdrop" hint="The dimmed scrim over the view it is in; tap it to clear.">
        <View height={120} borderRadius="md" bg="secondary" p={2}>
          <Typography>Content under the backdrop.</Typography>
          <Button size="sm" variant="outlined" onClick={() => setBackdropShown(true)}>
            Dim
          </Button>
          {isBackdropShown ? <Backdrop onClick={() => setBackdropShown(false)} /> : null}
        </View>
      </Section>

      <Section
        title="Fab and FabMenu"
        hint="Circular, extended, colors, sizes, and a menu of actions."
      >
        <Row>
          <Fab aria-label="Add" onClick={() => setLastFab('Add')}>
            <Icon name="add" color="inherit" />
          </Fab>
          <Fab aria-label="Edit" color="secondary" size="sm" onClick={() => setLastFab('Edit')}>
            <Icon name="edit_note" color="inherit" />
          </Fab>
          <Fab
            variant="extended"
            startIcon={<Icon name="add" color="inherit" />}
            onClick={() => setLastFab('Create')}
          >
            Create
          </Fab>
          <Fab aria-label="Disabled" disabled>
            <Icon name="lock" color="inherit" />
          </Fab>
        </Row>
        <Flex height={220} justifyContent="flex-end" alignItems="flex-end">
          <FabMenu aria-label="Create">
            <FabMenuItem
              icon={<Icon name="article" color="inherit" />}
              onClick={() => setLastFab('New document')}
            >
              New document
            </FabMenuItem>
            <FabMenuItem
              icon={<Icon name="folder" color="inherit" />}
              onClick={() => setLastFab('New folder')}
            >
              New folder
            </FabMenuItem>
          </FabMenu>
        </Flex>
        <Typography color="secondary">Last: {lastFab}</Typography>
      </Section>
    </Page>
  )
}
