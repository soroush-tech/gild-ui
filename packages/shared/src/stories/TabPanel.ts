import { p } from './storiesArgs'
import { backgroundTokens, borderRadiiTokens } from './storiesOptions'

/** The controls the stories of `TabPanel` show, on every platform. */
export const tabPanelControls: string[] = ['shouldKeepMounted', 'bg', 'borderRadius', 'p']

/** The args of `TabPanel`'s stories, on every platform, after its catalog example's. */
export const tabPanelArgs = { shouldKeepMounted: false, p: 2 } as const

/** The argTypes of `TabPanel`'s stories, on every platform. */
export const tabPanelArgTypes = {
  shouldKeepMounted: {
    control: 'boolean',
    description: 'Keep the content mounted while the panel is hidden.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  bg: {
    control: { type: 'select' },
    options: backgroundTokens,
    description: "The panel's ground - match its tab's selectedBg.",
    table: { category: 'Visual' },
  },
  borderRadius: {
    control: { type: 'select' },
    options: borderRadiiTokens,
    description: 'Corner radius - resolves against `theme.radii`.',
    table: { category: 'Visual' },
  },
  p,
} as const
