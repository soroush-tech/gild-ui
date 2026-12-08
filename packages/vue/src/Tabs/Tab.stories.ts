import type { Args, Meta, StoryObj } from '@storybook/vue3-vite'
import { h, type VNodeChild } from 'vue'
import { tabCatalog } from '@gild-ui/core/catalog/entries'
import { exampleArgs, storyComponent } from '../testing/stories/renderExample'
import {
  backgroundTokens,
  borderRadiiTokens,
  buttonColorTokens,
  tabIconPositionTokens,
  textColorTokens,
  textInputSizeTokens,
} from '../testing/stories/storiesOptions'
import { Button } from '../Button'
import { Flex } from '../Flex'
import { Icon, icons, type IconName, type IconProps } from '../Icon'
import { Menu, MenuDivider } from '../Menu'
import { MenuItem } from '../MenuItem'
import { Typography } from '../Typography'
import { Tabs } from './Tabs'
import { Tab } from './Tab'

// The icon control picks one by name; the tab is given that icon, at the small size - its `icon`
// slot.
const iconNames = Object.keys(icons) as IconName[]
const iconMapping = {
  none: undefined,
  ...Object.fromEntries(
    iconNames.map((name) => [name, () => h(Icon, { name, size: 'sm', color: 'inherit' })])
  ),
}

const meta: Meta = {
  title: 'Theme/Tabs/Tab',
  component: storyComponent(Tab),
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      include: [
        'label',
        'icon',
        'iconPosition',
        'color',
        'textColor',
        'size',
        'bg',
        'selectedBg',
        'borderRadius',
        'disabled',
        'isWrapped',
        'closeLabel',
        'title',
      ],
    },
  },
  args: { ...exampleArgs(tabCatalog.example), disabled: false, isWrapped: false },
  argTypes: {
    label: {
      control: 'text',
      description: "The tab's label - text here; the `label` slot takes anything else.",
      table: { category: 'Content' },
    },
    icon: {
      control: { type: 'select' },
      options: ['none', ...iconNames],
      mapping: iconMapping,
      description:
        "The tab's icon - the `icon` slot, yours, at the size you give it; here one by name, small.",
      table: { category: 'Content' },
    },
    iconPosition: {
      control: { type: 'select' },
      options: tabIconPositionTokens,
      description: 'Where the icon sits around the label.',
      table: { category: 'Layout', defaultValue: { summary: 'top' } },
    },
    disabled: {
      control: 'boolean',
      description: "The tab can't be chosen, and the arrow keys pass it.",
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    isWrapped: {
      control: 'boolean',
      description: 'The label may take two lines.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    closeLabel: {
      control: 'text',
      description: "Makes the tab closable: its close button's tooltip. Delete closes it.",
      table: { category: 'Content' },
    },
    color: {
      control: { type: 'select' },
      options: buttonColorTokens,
      description: "The tab's accent - resolves to `theme.palette`. Its row's when unset.",
      table: { category: 'Visual', defaultValue: { summary: "its Tabs'" } },
    },
    textColor: {
      control: { type: 'select' },
      options: textColorTokens,
      description: "The label's color - resolves against `theme.text`. Its row's when unset.",
      table: { category: 'Visual', defaultValue: { summary: "its Tabs'" } },
    },
    size: {
      control: { type: 'select' },
      options: textInputSizeTokens,
      description: "Density - resolves against `theme.sizes`. Its row's when unset.",
      table: { category: 'Layout', defaultValue: { summary: "its Tabs'" } },
    },
    selectedBg: {
      control: { type: 'select' },
      options: backgroundTokens,
      description: "The tab's ground while selected - resolves against `theme.background`.",
      table: { category: 'Visual', defaultValue: { summary: "its Tabs' selectedBg" } },
    },
    bg: {
      control: { type: 'select' },
      options: backgroundTokens,
      description: "The tab's ground while unselected - resolves against `theme.background`.",
      table: { category: 'Visual' },
    },
    borderRadius: {
      control: { type: 'select' },
      options: borderRadiiTokens,
      description: 'Corner radius - resolves against `theme.radii`.',
      table: { category: 'Visual' },
    },
    title: {
      control: 'text',
      description: 'Hover text.',
      table: { category: 'Content' },
    },
  },
}

export default meta
type Story = StoryObj

const icon = (name: IconName, size?: IconProps['size']) => () =>
  h(Icon, { name, size, color: 'inherit' })

/** The story's tab: its args as props, and the icon the control picked as its `icon` slot. */
const argsTab = (args: Args, slots: Record<string, () => VNodeChild> = {}) => {
  const { icon: iconSlot, ...props } = args
  return h(Tab, props, iconSlot === undefined ? slots : { ...slots, icon: iconSlot })
}

// A tab only makes sense in a row - the story's tab sits first, its neighbours fixed.
export const Default: Story = {
  render: (args: Args) => ({
    render: () =>
      h(Tabs, { 'aria-label': 'Views', defaultValue: 'canvas', variant: 'boxed' }, () => [
        argsTab(args),
        h(Tab, { value: 'system', label: 'Design system' }),
      ]),
  }),
}

// As a table cell's: each tab takes its row's look, and its own value wins - an unsaved file in
// the error color (its accent, shown selected and under the pointer), a pinned one on a ground of
// its own, a quieter, smaller one.
export const OwnLook: Story = {
  parameters: { controls: { include: [] } },
  render: () => ({
    render: () =>
      h(
        Tabs,
        { 'aria-label': 'Files', defaultValue: 'tabs', variant: 'enclosed', color: 'primary' },
        () => [
          h(Tab, { value: 'readme', label: 'README.md' }),
          h(Tab, { value: 'tabs', label: 'Tabs.tsx ●', color: 'error' }),
          h(Tab, { value: 'theme', label: 'theme.ts', selectedBg: 'default', bg: 'paper' }),
          h(Tab, { value: 'notes', label: 'notes', size: 'sm', textColor: 'secondary' }),
        ]
      ),
  }),
}

export const WithIcon: Story = {
  args: { iconPosition: 'start' },
  render: (args: Args) => ({
    render: () =>
      h(Tabs, { 'aria-label': 'Views', defaultValue: 'canvas' }, () => [
        argsTab({ ...args, icon: icon('folder', 'sm') }),
        h(
          Tab,
          { value: 'code', label: 'Code', iconPosition: args.iconPosition },
          { icon: icon('code', 'sm') }
        ),
      ]),
  }),
}

// The tab's own menu, opened from its secondary action - its keys stay the menu's.
export const SecondaryAction: Story = {
  render: (args: Args) => ({
    render: () =>
      h(
        Tabs,
        { 'aria-label': 'Views', defaultValue: 'canvas', variant: 'boxed', size: 'sm' },
        () => [
          argsTab(args, {
            secondaryAction: () =>
              h(
                Menu,
                { align: 'end' },
                {
                  trigger: () =>
                    h(
                      Button,
                      { size: 'sm', variant: 'text', 'aria-label': 'Canvas options' },
                      () => '⋮'
                    ),
                  default: () => [
                    h(MenuItem, { value: 'rename' }, () => 'Rename...'),
                    h(MenuItem, { value: 'duplicate' }, () => 'Duplicate'),
                    h(MenuDivider),
                    h(MenuItem, { value: 'close' }, () => 'Close'),
                  ],
                }
              ),
          }),
          h(Tab, { value: 'system', label: 'Design system' }),
        ]
      ),
  }),
}

// ---------------------------------------------------------------------------------------------
// Every way a tab can carry its icon, at every size - each row a Tabs of its own, captioned
// with what it shows. The icon is the caller's, at the size the caller gives it; it inherits
// the tab's text color, as it would in an app.

const scenario = (title: string, content: () => VNodeChild, key?: string) =>
  h(Flex, { key, flexDirection: 'column', gap: 1 }, () => [
    h(Typography, { variant: 'caption', color: 'secondary' }, () => title),
    content(),
  ])

const scenarios = (content: () => VNodeChild) =>
  h(Flex, { flexDirection: 'column', gap: 4 }, content)

const fixed = { controls: { include: [] } }

export const IconPositions: Story = {
  parameters: fixed,
  render: () => ({
    render: () =>
      scenarios(() => [
        scenario('iconPosition - top when unset, then each side', () =>
          h(Tabs, { 'aria-label': 'Icon positions', defaultValue: 'unset' }, () => [
            h(Tab, { value: 'unset', label: 'unset' }, { icon: icon('table', 'sm') }),
            ...tabIconPositionTokens.map((position) =>
              h(
                Tab,
                { key: position, value: position, label: position, iconPosition: position },
                { icon: icon('folder', 'sm') }
              )
            ),
          ])
        ),
        scenario('Icon only - no label; title names it', () =>
          h(Tabs, { 'aria-label': 'Icon only', defaultValue: 'files' }, () => [
            h(Tab, { value: 'files', title: 'Files' }, { icon: icon('folder', 'sm') }),
            h(Tab, { value: 'code', title: 'Code' }, { icon: icon('code', 'sm') }),
            h(Tab, { value: 'history', title: 'History' }, { icon: icon('history', 'sm') }),
          ])
        ),
        scenario('Mixed in one row - every label on the same line', () =>
          h(Tabs, { 'aria-label': 'Mixed', defaultValue: 'plain' }, () => [
            h(Tab, { value: 'plain', label: 'Plain' }),
            h(
              Tab,
              { value: 'start', label: 'Start', iconPosition: 'start' },
              { icon: icon('folder', 'sm') }
            ),
            h(Tab, { value: 'top', label: 'Top' }, { icon: icon('table', 'sm') }),
            h(
              Tab,
              { value: 'end', label: 'End', iconPosition: 'end' },
              { icon: icon('link', 'sm') }
            ),
          ])
        ),
        scenario("Below the label - labels on the row's first line", () =>
          h(Tabs, { 'aria-label': 'Icons below', defaultValue: 'files' }, () => [
            h(
              Tab,
              { value: 'files', label: 'Files', iconPosition: 'bottom' },
              { icon: icon('folder', 'sm') }
            ),
            h(
              Tab,
              { value: 'code', label: 'Code', iconPosition: 'bottom' },
              { icon: icon('code', 'md') }
            ),
            h(
              Tab,
              { value: 'history', label: 'History', iconPosition: 'bottom' },
              { icon: icon('history') }
            ),
          ])
        ),
      ]),
  }),
}

const tabSizes = ['sm', 'md', 'lg'] as const
const iconSizes = [undefined, 'sm', 'md', 'lg'] as const
const iconSizeName = (size: (typeof iconSizes)[number]) => size ?? 'unset'

export const IconSizes: Story = {
  parameters: fixed,
  render: () => ({
    render: () =>
      scenarios(() =>
        (['start', 'top'] as const).flatMap((position) =>
          tabSizes.map((tabSize) =>
            scenario(
              `Tabs size="${tabSize}", iconPosition="${position}" - an icon of every size`,
              () =>
                h(
                  Tabs,
                  {
                    'aria-label': `${position} icons, ${tabSize} tabs`,
                    size: tabSize,
                    defaultValue: 'unset',
                  },
                  () =>
                    iconSizes.map((iconSize) =>
                      h(
                        Tab,
                        {
                          key: iconSizeName(iconSize),
                          value: iconSizeName(iconSize),
                          label: `icon ${iconSizeName(iconSize)}`,
                          iconPosition: position,
                        },
                        { icon: icon(position === 'top' ? 'table' : 'folder', iconSize) }
                      )
                    )
                ),
              `${position}-${tabSize}`
            )
          )
        )
      ),
  }),
}

export const IconsInEveryLook: Story = {
  parameters: fixed,
  render: () => ({
    render: () =>
      scenarios(() => [
        ...(['underline', 'boxed'] as const).map((variant) =>
          scenario(
            `variant="${variant}"`,
            () =>
              h(
                Tabs,
                { 'aria-label': `${variant} with icons`, variant, defaultValue: 'start' },
                () => [
                  h(
                    Tab,
                    { value: 'start', label: 'Start', iconPosition: 'start' },
                    { icon: icon('folder', 'sm') }
                  ),
                  h(Tab, { value: 'top', label: 'Top' }, { icon: icon('table', 'sm') }),
                  h(Tab, { value: 'plain', label: 'Plain' }),
                ]
              ),
            variant
          )
        ),
        scenario('fullWidth - the tabs share the row', () =>
          h(
            Tabs,
            { 'aria-label': 'Full width with icons', fullWidth: true, defaultValue: 'start' },
            () => [
              h(
                Tab,
                { value: 'start', label: 'Start', iconPosition: 'start' },
                { icon: icon('folder', 'sm') }
              ),
              h(Tab, { value: 'top', label: 'Top' }, { icon: icon('table', 'sm') }),
              h(
                Tab,
                { value: 'end', label: 'End', iconPosition: 'end' },
                { icon: icon('link', 'sm') }
              ),
            ]
          )
        ),
        scenario('orientation="vertical"', () =>
          h(Flex, { gap: 4 }, () => [
            h(
              Tabs,
              {
                'aria-label': 'Vertical start icons',
                orientation: 'vertical',
                defaultValue: 'files',
              },
              () => [
                h(
                  Tab,
                  { value: 'files', label: 'Files', iconPosition: 'start' },
                  { icon: icon('folder', 'sm') }
                ),
                h(
                  Tab,
                  { value: 'code', label: 'Code', iconPosition: 'start' },
                  { icon: icon('code', 'sm') }
                ),
                h(
                  Tab,
                  { value: 'history', label: 'History', iconPosition: 'start' },
                  { icon: icon('history', 'sm') }
                ),
              ]
            ),
            h(
              Tabs,
              {
                'aria-label': 'Vertical top icons',
                orientation: 'vertical',
                defaultValue: 'files',
              },
              () => [
                h(Tab, { value: 'files', label: 'Files' }, { icon: icon('folder', 'sm') }),
                h(Tab, { value: 'code', label: 'Code' }, { icon: icon('code', 'sm') }),
                h(Tab, { value: 'history', label: 'History' }, { icon: icon('history', 'sm') }),
              ]
            ),
          ])
        ),
        scenario('as="nav" - links', () =>
          h(
            Tabs,
            { 'aria-label': 'Navigation with icons', as: 'nav', defaultValue: 'files' },
            () => [
              h(
                Tab,
                { value: 'files', label: 'Files', href: '#files', iconPosition: 'start' },
                { icon: icon('folder', 'sm') }
              ),
              h(
                Tab,
                { value: 'code', label: 'Code', href: '#code', iconPosition: 'start' },
                { icon: icon('code', 'sm') }
              ),
            ]
          )
        ),
      ]),
  }),
}

export const IconsWithEveryState: Story = {
  parameters: fixed,
  render: () => ({
    render: () =>
      scenarios(() => [
        scenario('disabled', () =>
          h(Tabs, { 'aria-label': 'Disabled with icons', defaultValue: 'on' }, () => [
            h(
              Tab,
              { value: 'on', label: 'Enabled', iconPosition: 'start' },
              { icon: icon('folder', 'sm') }
            ),
            h(
              Tab,
              { value: 'off', label: 'Disabled', iconPosition: 'start', disabled: true },
              { icon: icon('lock', 'sm') }
            ),
          ])
        ),
        scenario('isWrapped - a long label on two lines', () =>
          h(Flex, { width: '16rem' }, () =>
            h(
              Tabs,
              { 'aria-label': 'Wrapped with icons', fullWidth: true, defaultValue: 'long' },
              () => [
                h(
                  Tab,
                  {
                    value: 'long',
                    label: 'A label long enough to wrap',
                    iconPosition: 'start',
                    isWrapped: true,
                  },
                  { icon: icon('folder', 'sm') }
                ),
                h(
                  Tab,
                  { value: 'top', label: 'Another long label here', isWrapped: true },
                  { icon: icon('table', 'sm') }
                ),
              ]
            )
          )
        ),
        scenario('closeLabel - closable, with an icon', () =>
          h(
            Tabs,
            { 'aria-label': 'Closable with icons', variant: 'boxed', defaultValue: 'button' },
            () => [
              h(
                Tab,
                {
                  value: 'button',
                  label: 'Button',
                  iconPosition: 'start',
                  closeLabel: 'Close Button',
                },
                { icon: icon('code', 'sm') }
              ),
              h(
                Tab,
                { value: 'card', label: 'Card', closeLabel: 'Close Card' },
                { icon: icon('table', 'sm') }
              ),
            ]
          )
        ),
        scenario('secondaryAction - a menu, with an icon', () =>
          h(
            Tabs,
            {
              'aria-label': 'Secondary action with icons',
              variant: 'boxed',
              defaultValue: 'light',
            },
            () => [
              h(
                Tab,
                { value: 'light', label: 'Light', iconPosition: 'start' },
                {
                  icon: icon('visibility', 'sm'),
                  secondaryAction: () =>
                    h(
                      Menu,
                      { align: 'end' },
                      {
                        trigger: () =>
                          h(
                            Button,
                            { size: 'sm', variant: 'text', 'aria-label': 'Light options' },
                            () => '⋮'
                          ),
                        default: () => h(MenuItem, { value: 'rename' }, () => 'Rename...'),
                      }
                    ),
                }
              ),
              h(Tab, { value: 'dark', label: 'Dark' }, { icon: icon('visibility', 'sm') }),
            ]
          )
        ),
      ]),
  }),
}
