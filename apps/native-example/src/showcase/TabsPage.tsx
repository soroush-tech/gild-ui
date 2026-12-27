import { useState } from 'react'
import { Button } from '@gild-ui/react-native/Button'
import { Flex } from '@gild-ui/react-native/Flex'
import { Icon } from '@gild-ui/react-native/Icon'
import {
  Tab,
  TabContext,
  TabList,
  TabPanel,
  TabScrollButton,
  Tabs,
  type TabValue,
} from '@gild-ui/react-native/Tabs'
import { Typography } from '@gild-ui/react-native/Typography'
import { Page, Row, Section } from './Section'

const variants = ['underline', 'boxed', 'enclosed', 'tonal'] as const
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** One row of tabs the page holds. */
function Simple({ variant }: Readonly<{ variant: (typeof variants)[number] }>) {
  const [value, setValue] = useState<TabValue | null>('one')
  return (
    <Flex gap={1}>
      <Typography variant="body2" color="secondary">
        {variant}
      </Typography>
      <Tabs value={value} onChange={setValue} variant={variant} aria-label={`${variant} tabs`}>
        <Tab value="one" label="One" />
        <Tab value="two" label="Two" />
        <Tab value="three" label="Three" />
        <Tab value="four" label="Off" disabled />
      </Tabs>
    </Flex>
  )
}

/** Every look and behaviour of a row of tabs. */
export function TabsPage({ label }: Readonly<{ label: string }>) {
  const [month, setMonth] = useState<TabValue | null>('Jan')
  const [iconTab, setIconTab] = useState<TabValue | null>('home')
  const [menuTab, setMenuTab] = useState<TabValue | null>('doc1')
  const [lastAction, setLastAction] = useState('Long-press a tab, or press its menu button.')
  const [files, setFiles] = useState(['index.ts', 'App.tsx', 'theme.ts'])
  const [file, setFile] = useState<TabValue | null>('index.ts')
  const [count, setCount] = useState(4)
  const [side, setSide] = useState<TabValue | null>('a')
  const [colorTab, setColorTab] = useState<TabValue | null>('one')

  const close = (value: TabValue) => {
    const next = files.filter((each) => each !== value)
    setFiles(next)
    if (file === value) setFile(next[0] ?? null)
  }

  const menuItems = (name: string) => [
    { value: 'rename', label: 'Rename', onClick: () => setLastAction(`Rename ${name}`) },
    { value: 'duplicate', label: 'Duplicate', onClick: () => setLastAction(`Duplicate ${name}`) },
    { type: 'divider' as const },
    { value: 'delete', label: 'Delete', onClick: () => setLastAction(`Delete ${name}`) },
  ]

  return (
    <Page label={label}>
      <Section title="Looks" hint="Underline, boxed, enclosed and tonal; the line follows the tab.">
        {variants.map((variant) => (
          <Simple key={variant} variant={variant} />
        ))}
      </Section>

      <Section title="Scrolling tabs" hint="Swipe the row; the selected tab is brought into view.">
        <Tabs value={month} onChange={setMonth} overflowBehavior="scroll" aria-label="Months">
          {months.map((each) => (
            <Tab key={each} value={each} label={each} />
          ))}
        </Tabs>
        <Tabs
          value={month}
          onChange={setMonth}
          overflowBehavior="scroll"
          scrollButtons="always"
          shouldShowScrollButtonsOnMobile
          variant="boxed"
          aria-label="Months with buttons"
        >
          {months.map((each) => (
            <Tab key={each} value={each} label={each} />
          ))}
        </Tabs>
        <Typography color="secondary">Month: {String(month)}</Typography>
      </Section>

      <Section title="Tabs with icons" hint="An icon on top, at the start, and alone.">
        <Tabs value={iconTab} onChange={setIconTab} fullWidth aria-label="Icons on top">
          <Tab value="home" label="Home" icon={<Icon name="home" size="sm" />} />
          <Tab value="search" label="Search" icon={<Icon name="search" size="sm" />} />
          <Tab value="star" label="Starred" icon={<Icon name="star" size="sm" />} />
        </Tabs>
        <Tabs value={iconTab} onChange={setIconTab} aria-label="Icons at the start">
          <Tab
            value="home"
            label="Home"
            iconPosition="start"
            icon={<Icon name="home" size="sm" />}
          />
          <Tab
            value="search"
            label="Search"
            iconPosition="start"
            icon={<Icon name="search" size="sm" />}
          />
          <Tab
            value="star"
            label="Starred"
            iconPosition="end"
            icon={<Icon name="star" size="sm" />}
          />
        </Tabs>
        <Tabs value={iconTab} onChange={setIconTab} isCentered aria-label="Icons alone">
          <Tab value="home" aria-label="Home" icon={<Icon name="home" />} />
          <Tab value="search" aria-label="Search" icon={<Icon name="search" />} />
          <Tab value="star" aria-label="Starred" icon={<Icon name="star" />} />
        </Tabs>
      </Section>

      <Section
        title="A tab's menu"
        hint="contextMenuItems: long-press a tab, or press the button of the selected one."
      >
        <Tabs value={menuTab} onChange={setMenuTab} aria-label="Documents">
          <Tab value="doc1" label="Report" contextMenuItems={menuItems('Report')} />
          <Tab value="doc2" label="Budget" contextMenuItems={menuItems('Budget')} />
          <Tab value="doc3" label="Notes" contextMenuItems={menuItems('Notes')} />
        </Tabs>
        <Typography color="secondary">{lastAction}</Typography>
      </Section>

      <Section title="Closable tabs" hint="The selected tab's button closes it; + adds one.">
        <Tabs
          value={file}
          onChange={setFile}
          onTabClose={close}
          variant="enclosed"
          overflowBehavior="scroll"
          aria-label="Open files"
          endContent={
            <Button
              variant="text"
              size="sm"
              aria-label="Open a file"
              onClick={() => {
                const name = `file${count}.ts`
                setFiles([...files, name])
                setFile(name)
                setCount(count + 1)
              }}
            >
              <Icon name="add" size="sm" />
            </Button>
          }
        >
          {files.map((each) => (
            <Tab key={each} value={each} label={each} closeLabel={`Close ${each}`} />
          ))}
        </Tabs>
        <Typography color="secondary">
          {file === null ? 'No file open.' : `Editing ${String(file)}.`}
        </Typography>
      </Section>

      <Section title="TabContext and TabPanel" hint="Each tab shows its own panel.">
        <TabContext defaultValue="a">
          <TabList aria-label="Sections" variant="tonal">
            <Tab value="a" label="First" />
            <Tab value="b" label="Second" />
            <Tab value="c" label="Third" />
          </TabList>
          <TabPanel value="a">
            <Typography>The first panel.</Typography>
          </TabPanel>
          <TabPanel value="b">
            <Typography>The second panel, with more text in it so it is taller.</Typography>
            <Typography>And a second line.</Typography>
          </TabPanel>
          <TabPanel value="c">
            <Button variant="outlined">A button in the third panel</Button>
          </TabPanel>
        </TabContext>
      </Section>

      <Section title="Vertical tabs" hint="The indicator moves down the column.">
        <Flex flexDirection="row" gap={2}>
          <Tabs value={side} onChange={setSide} orientation="vertical" aria-label="Settings">
            <Tab value="a" label="Profile" />
            <Tab value="b" label="Privacy" />
            <Tab value="c" label="Alerts" />
          </Tabs>
          <Flex flex={1} justifyContent="center">
            <Typography>Section {String(side)}</Typography>
          </Flex>
        </Flex>
      </Section>

      <Section
        title="Colors, sizes and start content"
        hint="An accent, a size, and a TabScrollButton."
      >
        <Tabs
          value={colorTab}
          onChange={setColorTab}
          color="secondary"
          size="lg"
          aria-label="Large secondary"
          startContent={<Icon name="palette" color="secondary" />}
        >
          <Tab value="one" label="One" />
          <Tab value="two" label="Two" />
        </Tabs>
        <Tabs
          value={colorTab}
          onChange={setColorTab}
          color="error"
          size="sm"
          aria-label="Small error"
        >
          <Tab value="one" label="One" />
          <Tab value="two" label="Two" />
        </Tabs>
        <Row>
          <TabScrollButton direction="start" aria-label="Back" />
          <Typography>TabScrollButton, on its own</Typography>
          <TabScrollButton direction="end" aria-label="Forward" />
        </Row>
      </Section>
    </Page>
  )
}
