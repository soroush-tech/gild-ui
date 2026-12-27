import { useState } from 'react'
import { useWindowDimensions } from 'react-native'
import { StyleSheet } from '@gild-ui/react-native'
import { AppBar } from '@gild-ui/react-native/AppBar'
import { Button } from '@gild-ui/react-native/Button'
import { Flex } from '@gild-ui/react-native/Flex'
import { Icon } from '@gild-ui/react-native/Icon'
import { Menu, MenuDivider } from '@gild-ui/react-native/Menu'
import { MenuItem } from '@gild-ui/react-native/MenuItem'
import { Modal } from '@gild-ui/react-native/Modal'
import { PortalHost } from '@gild-ui/react-native/Portal'
import { Snackbar } from '@gild-ui/react-native/Snackbar'
import { Tab, TabContext, TabList, TabPanel } from '@gild-ui/react-native/Tabs'
import { Typography } from '@gild-ui/react-native/Typography'
import { View } from '@gild-ui/react-native/View'
import { BasicsPage } from './BasicsPage'
import { InputsPage } from './InputsPage'
import { MotionPage } from './MotionPage'
import { TabsPage } from './TabsPage'
import { SurfacesPage } from './SurfacesPage'
import { NavigationPage } from './NavigationPage'

interface ShowcaseProps {
  scheme: string
  dir: 'ltr' | 'rtl'
  onSwitch: () => void
  onDirection: () => void
}

const styles = StyleSheet.create({
  // A panel takes the room under the tabs, so the page in it scrolls.
  panel: { flex: 1 },
})

const pages = [
  { value: 'basics', label: 'Basics', icon: 'home', Page: BasicsPage },
  { value: 'inputs', label: 'Inputs', icon: 'edit_note', Page: InputsPage },
  { value: 'motion', label: 'Motion', icon: 'speed', Page: MotionPage },
  { value: 'tabs', label: 'Tabs', icon: 'web_asset', Page: TabsPage },
  { value: 'surfaces', label: 'Feedback', icon: 'info', Page: SurfacesPage },
  { value: 'navigation', label: 'Navigation', icon: 'account_tree', Page: NavigationPage },
] as const

/** The app: a bar with its menu, and a tab for each group of examples. */
export function Showcase({ scheme, dir, onSwitch, onDirection }: Readonly<ShowcaseProps>) {
  const [isAboutOpen, setAboutOpen] = useState(false)
  const [isToastOpen, setToastOpen] = useState(false)
  // The window's width, not 100%: the root `Direction` is as wide as its content on the web, where
  // Expo's root lays the app out in a row, so a percentage of it is the widest line of the page.
  const { width } = useWindowDimensions()

  const run = (value: string | number) => {
    if (value === 'theme') onSwitch()
    if (value === 'direction') onDirection()
    if (value === 'about') setAboutOpen(true)
    if (value === 'toast') setToastOpen(true)
  }

  return (
    <View bg="default" width={width} height="100%" pt={6}>
      {/* The host's layer covers the view it is in: this one, under the status bar's room, so a drawer
          or a snackbar stays clear of the clock and the notch. */}
      <Flex flex={1}>
        <PortalHost>
          <Flex flex={1}>
            <AppBar
              color="paper"
              position="sticky"
              flexDirection="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Flex flexDirection="row" alignItems="center" gap={1}>
                <Icon name="hub" color="primary" size="lg" />
                <Typography variant="h6">Gild UI</Typography>
              </Flex>
              <Menu
                aria-label="App menu"
                align="end"
                onSelect={run}
                trigger={
                  <Button variant="text" aria-label="Open the app menu">
                    <Icon name="more_vert" size="lg" />
                  </Button>
                }
              >
                <MenuItem
                  value="theme"
                  role="menuitemcheckbox"
                  selected={scheme === 'dark'}
                  startIcon={
                    <Icon name={scheme === 'dark' ? 'light_mode' : 'dark_mode'} size="sm" />
                  }
                >
                  Dark theme
                </MenuItem>
                <MenuItem
                  value="direction"
                  role="menuitemcheckbox"
                  selected={dir === 'rtl'}
                  startIcon={<Icon name="language" size="sm" />}
                >
                  Right to left
                </MenuItem>
                <MenuDivider />
                <MenuItem value="toast" startIcon={<Icon name="check_circle" size="sm" />}>
                  Show a snackbar
                </MenuItem>
                <MenuItem value="about" startIcon={<Icon name="info" size="sm" />}>
                  About
                </MenuItem>
              </Menu>
            </AppBar>

            <TabContext defaultValue="basics">
              <TabList aria-label="Examples" overflowBehavior="scroll" bg="paper">
                {pages.map(({ value, label, icon }) => (
                  <Tab
                    key={value}
                    value={value}
                    label={label}
                    iconPosition="start"
                    icon={<Icon name={icon} size="sm" />}
                  />
                ))}
              </TabList>
              {pages.map(({ value, label, Page }) => (
                <TabPanel key={value} value={value} p={0} style={styles.panel} shouldKeepMounted>
                  <Page label={label} />
                </TabPanel>
              ))}
            </TabContext>
          </Flex>

          <Snackbar
            isOpen={isToastOpen}
            onClose={() => setToastOpen(false)}
            autoHideDuration={4000}
            message={`The ${scheme} theme, ${dir === 'ltr' ? 'left to right' : 'right to left'}.`}
            action={
              <Button variant="text" onClick={() => setToastOpen(false)}>
                OK
              </Button>
            }
          />
        </PortalHost>
      </Flex>

      <Modal isOpen={isAboutOpen} onClose={() => setAboutOpen(false)}>
        <View bg="modal" p={3} borderRadius="md" width="80%">
          <Flex gap={2}>
            <Typography variant="h3">Gild UI</Typography>
            <Typography>
              The components of @gild-ui/react-native, one tab per group. The menu switches the
              theme and the direction of every tab.
            </Typography>
            <Button onClick={() => setAboutOpen(false)}>Close</Button>
          </Flex>
        </View>
      </Modal>
    </View>
  )
}
