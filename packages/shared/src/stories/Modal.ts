import { focusArgType } from './storiesOverlay'
import { modalScrollTokens, zOrderTokens } from './storiesOptions'

/** The controls the stories of `Modal` show, on every platform. */
export const modalControls: string[] = [
  'scroll',
  'layer',
  'hasBackdrop',
  'shouldUsePortal',
  'shouldKeepMounted',
  'shouldLockScroll',
  'shouldAutoFocus',
  'shouldTrapFocus',
  'shouldEnforceFocus',
  'shouldRestoreFocus',
]

/** The argTypes of `Modal`'s stories, on every platform. */
export const modalArgTypes = {
  layer: {
    control: { type: 'select' },
    options: zOrderTokens,
    description: 'Stacking layer - resolves from `theme.zOrder`.',
    table: { category: 'Layout', defaultValue: { summary: 'modal' } },
  },
  scroll: {
    control: { type: 'inline-radio' },
    options: modalScrollTokens,
    description:
      'Whether long content scrolls within the surface (paper) or the whole root (body).',
    table: { category: 'Layout', defaultValue: { summary: 'paper' } },
  },
  hasBackdrop: {
    control: 'boolean',
    description: 'Render the dimmed backdrop behind the content.',
    table: { category: 'Visual', defaultValue: { summary: 'true' } },
  },
  shouldUsePortal: {
    control: 'boolean',
    description: 'Portal the modal into the document body.',
    table: { category: 'Visual', defaultValue: { summary: 'true' } },
  },
  shouldKeepMounted: {
    control: 'boolean',
    description: 'Keep the children mounted while the modal is closed.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldLockScroll: {
    control: 'boolean',
    description: 'Lock body scroll while the modal is open.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldAutoFocus: focusArgType('Move focus into the modal on open.'),
  shouldTrapFocus: focusArgType('Trap Tab focus within the modal.'),
  shouldEnforceFocus: focusArgType('Pull focus back into the modal whenever it escapes.'),
  shouldRestoreFocus: focusArgType('Restore focus to the trigger on close.'),
} as const
