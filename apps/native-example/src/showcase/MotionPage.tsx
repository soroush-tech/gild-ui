import { useEffect, useState } from 'react'
import { styled } from '@gild-ui/react-native'
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionGroup,
  AccordionSummary,
} from '@gild-ui/react-native/Accordion'
import { Button } from '@gild-ui/react-native/Button'
import { CircularProgress } from '@gild-ui/react-native/CircularProgress'
import { Collapse } from '@gild-ui/react-native/Collapse'
import { Drawer, DrawerToggle } from '@gild-ui/react-native/Drawer'
import { Fade } from '@gild-ui/react-native/Fade'
import { Flex } from '@gild-ui/react-native/Flex'
import { Grow } from '@gild-ui/react-native/Grow'
import { LinearProgress } from '@gild-ui/react-native/LinearProgress'
import { Sidebar, SidebarItem } from '@gild-ui/react-native/Sidebar'
import { Skeleton } from '@gild-ui/react-native/Skeleton'
import { Slide } from '@gild-ui/react-native/Slide'
import { Snackbar } from '@gild-ui/react-native/Snackbar'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import { Zoom } from '@gild-ui/react-native/Zoom'
import {
  animation,
  easeInOut,
  easeInOutBack,
  keyframes,
  transition,
  useLayoutTransition,
} from '@gild-ui/react-native/motion'
import { Page, Row, Section } from './Section'

// Loops: keyframes and animation(), one style each, nothing per frame from JavaScript.
const spin = keyframes({ from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } })
const pulse = keyframes({
  '0%': { opacity: 1, transform: 'scale(1)' },
  '50%': { opacity: 0.4, transform: 'scale(0.85)' },
  '100%': { opacity: 1, transform: 'scale(1)' },
})
const bounce = keyframes({
  '0%': { transform: 'translateY(0px)' },
  '50%': { transform: 'translateY(-16px)' },
  '100%': { transform: 'translateY(0px)' },
})

// The animation is named in an object style, so the engine wraps the view in its animated one from
// the first render; the color of the theme comes from a function style after it.
const Spinner = styled('div', { label: 'Spinner' })(
  {
    width: 40,
    height: 40,
    borderRadius: 8,
    ...animation({ keyframes: spin, duration: 1200, easing: 'linear', iterations: 'infinite' }),
  },
  ({ theme }) => ({ backgroundColor: theme.palette.primary.main })
)

const Pulse = styled('div', { label: 'Pulse' })(
  {
    width: 40,
    height: 40,
    borderRadius: 20,
    ...animation({ keyframes: pulse, duration: 1400, easing: easeInOut, iterations: 'infinite' }),
  },
  ({ theme }) => ({ backgroundColor: theme.palette.secondary.main })
)

const Bouncer = styled('div', { label: 'Bouncer' })(
  {
    width: 40,
    height: 40,
    borderRadius: 20,
    ...animation({ keyframes: bounce, duration: 800, easing: easeInOut, iterations: 'infinite' }),
  },
  ({ theme }) => ({ backgroundColor: theme.palette.warning.main })
)

// A state with two values, eased by transition(): only the transform moves.
const Mover = styled('div', {
  label: 'Mover',
  shouldForwardProp: (prop) => prop !== 'isMoved',
})<{ isMoved: boolean }>(
  {
    width: 48,
    height: 48,
    borderRadius: 8,
    ...transition({ property: 'transform', duration: 600, easing: easeInOutBack }),
  },
  ({ theme, isMoved }) => ({
    backgroundColor: theme.palette.info.main,
    transform: isMoved ? 'translateX(160px) rotate(180deg)' : 'translateX(0px) rotate(0deg)',
  })
)

function Box({ text }: Readonly<{ text: string }>) {
  return (
    <View bg="paper" p={2} borderRadius="md" borderWidth="thin" borderColor="default">
      <Typography>{text}</Typography>
    </View>
  )
}

/** A value that moves on its own: 0 to 100 and round again. */
function useTicker(step: number, every: number) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setValue((now) => (now + step > 100 ? 0 : now + step)), every)
    return () => clearInterval(timer)
  }, [step, every])
  return value
}

// The moving values live in the examples that draw them: a tick draws the bars again, not the page.

/** The linear bars, with a value that moves. */
function LinearProgressExamples() {
  const progress = useTicker(10, 700)
  return (
    <>
      <LinearProgress variant="determinate" value={progress} />
      <LinearProgress
        variant="determinate"
        value={progress}
        buffer
        valueBuffer={Math.min(100, progress + 20)}
        color="secondary"
        round
      />
      <LinearProgress />
      <LinearProgress variant="query" color="success" />
      <LinearProgress color="error" thickness={8} round />
    </>
  )
}

/** The rings, with a value that moves. */
function CircularProgressExamples() {
  const progress = useTicker(10, 700)
  return (
    <Row>
      <CircularProgress variant="determinate" value={progress} />
      <CircularProgress variant="determinate" value={progress} showTrack color="secondary" />
      <CircularProgress />
      <CircularProgress color="success" size={56} thickness={6} />
      <CircularProgress color="warning" size={24} />
    </Row>
  )
}

/** Every animation the phone components run. */
export function MotionPage({ label }: Readonly<{ label: string }>) {
  const [isCollapseOpen, setCollapseOpen] = useState(false)
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const [route, setRoute] = useState('home')
  const [shown, setShown] = useState({ fade: true, grow: true, zoom: true, slide: true })
  const [isMoved, setMoved] = useState(false)
  const [isWide, setWide] = useState(false)
  const [isSnackbarOpen, setSnackbarOpen] = useState(false)
  const layout = useLayoutTransition({ duration: 400, prop: 'layoutTransition', isOptional: true })

  const flip = (key: keyof typeof shown) => setShown({ ...shown, [key]: !shown[key] })

  return (
    <Page label={label}>
      <Section title="Collapse" hint="Opens by its height; the platform animates the frame.">
        <Button variant="outlined" onClick={() => setCollapseOpen(!isCollapseOpen)}>
          {isCollapseOpen ? 'Close' : 'Open'}
        </Button>
        <Collapse isShown={isCollapseOpen}>
          <Flex gap={1}>
            <Box text="The first line of what opens." />
            <Box text="A second one, so the move is long enough to see." />
            <Box text="And a third." />
          </Flex>
        </Collapse>
        <Collapse isShown={isCollapseOpen} collapsedSize={40}>
          <Typography>
            This one keeps 40 points closed, so a line and a half shows. Open, the rest of the text
            follows: the size moves to the content as it is laid out.
          </Typography>
        </Collapse>
      </Section>

      <Section title="Fade, Grow, Zoom and Slide" hint="Toggle each transition.">
        <Row>
          <Button size="sm" variant="outlined" onClick={() => flip('fade')}>
            Fade
          </Button>
          <Button size="sm" variant="outlined" onClick={() => flip('grow')}>
            Grow
          </Button>
          <Button size="sm" variant="outlined" onClick={() => flip('zoom')}>
            Zoom
          </Button>
          <Button size="sm" variant="outlined" onClick={() => flip('slide')}>
            Slide
          </Button>
        </Row>
        <Row>
          <Fade isShown={shown.fade}>
            <Box text="Fade" />
          </Fade>
          <Grow isShown={shown.grow}>
            <Box text="Grow" />
          </Grow>
          <Zoom isShown={shown.zoom}>
            <Box text="Zoom" />
          </Zoom>
          <Slide isShown={shown.slide} direction="left">
            <Box text="Slide" />
          </Slide>
        </Row>
      </Section>

      <Section title="Sidebar" hint="The rail opens and closes; the platform animates it.">
        <Button variant="outlined" onClick={() => setSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? 'Collapse the rail' : 'Expand the rail'}
        </Button>
        <Flex flexDirection="row" height={220} gap={2}>
          <Sidebar aria-label="Demo" isOpen={isSidebarOpen}>
            <SidebarItem
              icon="home"
              label="Home"
              isSelected={route === 'home'}
              onClick={() => setRoute('home')}
            />
            <SidebarItem
              icon="search"
              label="Search"
              isSelected={route === 'search'}
              onClick={() => setRoute('search')}
            />
            <SidebarItem
              icon="star"
              label="Starred"
              isSelected={route === 'star'}
              onClick={() => setRoute('star')}
            />
            <SidebarItem
              icon="history"
              label="History"
              isSelected={route === 'history'}
              onClick={() => setRoute('history')}
            />
          </Sidebar>
          <Flex flex={1} justifyContent="center">
            <Typography>Selected: {route}</Typography>
          </Flex>
        </Flex>
        <Flex flexDirection="row" height={220}>
          <Sidebar aria-label="Stacked" layout="stacked">
            <SidebarItem
              icon="home"
              label="Home"
              isSelected={route === 'home'}
              onClick={() => setRoute('home')}
            />
            <SidebarItem
              icon="search"
              label="Search"
              isSelected={route === 'search'}
              onClick={() => setRoute('search')}
            />
            <SidebarItem
              icon="settings_input_component"
              label="Settings"
              isSelected={route === 'settings'}
              onClick={() => setRoute('settings')}
            />
          </Sidebar>
        </Flex>
      </Section>

      <Section title="LinearProgress" hint="Determinate (moving), buffer, indeterminate and query.">
        <LinearProgressExamples />
      </Section>

      <Section
        title="CircularProgress"
        hint="Determinate (moving), with a track, and indeterminate."
      >
        <CircularProgressExamples />
      </Section>

      <Section title="Skeleton" hint="The pulse, the wave sweeping, and none.">
        <Row>
          <Skeleton variant="circular" width={48} height={48} />
          <Flex flex={1} gap={1}>
            <Skeleton variant="text" />
            <Skeleton variant="text" width="60%" />
          </Flex>
        </Row>
        <Skeleton variant="rectangular" height={80} animation="wave" />
        <Skeleton variant="rectangular" height={40} animation={false} />
      </Section>

      <Section
        title="Your own animation"
        hint="keyframes, animation() and transition() of /motion."
      >
        <Row>
          <Spinner />
          <Pulse />
          <Bouncer />
        </Row>
        <Button variant="outlined" onClick={() => setMoved(!isMoved)}>
          Move the square
        </Button>
        <Mover isMoved={isMoved} />
        <Button variant="outlined" onClick={() => setWide(!isWide)}>
          {isWide ? 'Narrow' : 'Widen'} (useLayoutTransition)
        </Button>
        <View
          {...layout}
          bg="primary"
          height={32}
          width={isWide ? '100%' : '30%'}
          borderRadius="sm"
        />
      </Section>

      <Section title="Accordion" hint="One open at a time; the region opens with Collapse.">
        <AccordionGroup isExclusive>
          <Accordion>
            <AccordionSummary>Shipping</AccordionSummary>
            <AccordionDetails>It leaves on Monday.</AccordionDetails>
            <AccordionActions>
              <Button variant="text">Track</Button>
            </AccordionActions>
          </Accordion>
          <Accordion>
            <AccordionSummary>Returns</AccordionSummary>
            <AccordionDetails>Within thirty days.</AccordionDetails>
          </Accordion>
          <Accordion disabled>
            <AccordionSummary>Disabled</AccordionSummary>
            <AccordionDetails>Never shown.</AccordionDetails>
          </Accordion>
        </AccordionGroup>
      </Section>

      <Section title="Drawer" hint="Slides in from an edge; a tap outside closes it.">
        <Row>
          <DrawerToggle drawer="drawer-left" variant="outlined">
            From the start
          </DrawerToggle>
          <DrawerToggle drawer="drawer-bottom" variant="outlined">
            From the bottom
          </DrawerToggle>
        </Row>
        <Drawer id="drawer-left" anchor="left">
          <Flex gap={2} p={3} width={260}>
            <Typography variant="h5">A drawer</Typography>
            <Typography>It slid in with Slide.</Typography>
            <DrawerToggle drawer="drawer-left" action="hide">
              Close
            </DrawerToggle>
          </Flex>
        </Drawer>
        <Drawer id="drawer-bottom" anchor="bottom">
          <Flex gap={2} p={3}>
            <Typography variant="h5">A bottom sheet</Typography>
            <DrawerToggle drawer="drawer-bottom" action="hide">
              Close
            </DrawerToggle>
          </Flex>
        </Drawer>
      </Section>

      <Section title="Snackbar" hint="Grows in at the bottom and hides after four seconds.">
        <Button variant="outlined" onClick={() => setSnackbarOpen(true)}>
          Show a snackbar
        </Button>
        <Snackbar
          isOpen={isSnackbarOpen}
          onClose={() => setSnackbarOpen(false)}
          autoHideDuration={4000}
          message="Saved"
          action={
            <Button variant="text" onClick={() => setSnackbarOpen(false)}>
              Undo
            </Button>
          }
        />
      </Section>
    </Page>
  )
}
