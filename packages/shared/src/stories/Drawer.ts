import { focusArgType } from './storiesOverlay'
import { anchorTokens } from './storiesOptions'

/** The controls the stories of `Drawer` show, on every platform. */
export const drawerControls: string[] = [
  'anchor',
  'elevation',
  'hasBackdrop',
  'transitionDuration',
  'shouldLockScroll',
  'shouldAutoFocus',
  'shouldTrapFocus',
  'shouldRestoreFocus',
]

/** The argTypes of `Drawer`'s stories, on every platform. */
export const drawerArgTypes = {
  shouldLockScroll: {
    control: 'boolean',
    description: 'With JavaScript: lock body scroll while open.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldAutoFocus: focusArgType('With JavaScript: move focus into the drawer when it opens.'),
  shouldTrapFocus: focusArgType('With JavaScript: keep Tab cycling within the open drawer.'),
  shouldRestoreFocus: focusArgType('With JavaScript: return focus to where it was when it closes.'),
  anchor: {
    control: { type: 'inline-radio' },
    options: anchorTokens,
    description: 'Edge the drawer slides in from.',
    table: { category: 'Layout', defaultValue: { summary: 'left' } },
  },
  elevation: {
    control: { type: 'range', min: 0, max: 24, step: 1 },
    description: 'Shadow depth of the panel (0-24), forwarded to Paper.',
    table: { category: 'Visual', defaultValue: { summary: '16' } },
  },
  hasBackdrop: {
    control: 'boolean',
    description: 'Render the dimmed backdrop behind the panel.',
    table: { category: 'Visual', defaultValue: { summary: 'true' } },
  },
  transitionDuration: {
    control: { type: 'number' },
    description: 'Slide duration in milliseconds.',
    table: { category: 'Visual', defaultValue: { summary: '225' } },
  },
} as const
