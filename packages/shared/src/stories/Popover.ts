import type { PopoverOrigin } from '../props/Popover'
import {
  shouldAutoFocus,
  shouldEnforceFocus,
  shouldRestoreFocus,
  shouldTrapFocus,
} from './storiesArgs'
import { spaceTokens } from './storiesOptions'

const verticalOptions: PopoverOrigin['vertical'][] = ['top', 'center', 'bottom']
const horizontalOptions: PopoverOrigin['horizontal'][] = ['left', 'center', 'right']

/** The controls the stories of `Popover` show, on every platform. */
export const popoverControls: string[] = [
  'anchorReference',
  'anchorOriginVertical',
  'anchorOriginHorizontal',
  'transformOriginVertical',
  'transformOriginHorizontal',
  'marginThreshold',
  'elevation',
  'hasBackdrop',
  'disableScrollLock',
  'disableAriaHidden',
  'shouldAutoFocus',
  'shouldTrapFocus',
  'shouldEnforceFocus',
  'shouldRestoreFocus',
  'shouldKeepMounted',
  'layer',
]

/** The args of `Popover`'s stories, the origins split into one arg a side, on every platform. */
export const popoverArgs = {
  anchorReference: 'anchorEl',
  anchorOriginVertical: 'bottom',
  anchorOriginHorizontal: 'left',
  transformOriginVertical: 'top',
  transformOriginHorizontal: 'left',
  elevation: 8,
  marginThreshold: 2,
  hasBackdrop: false,
  disableScrollLock: false,
  disableAriaHidden: false,
  shouldAutoFocus: true,
  shouldTrapFocus: true,
  shouldEnforceFocus: true,
  shouldRestoreFocus: true,
  shouldKeepMounted: false,
  layer: 'modal',
} as const

/**
 * The argTypes of `Popover`'s stories, on every platform. A platform words `children`, `onClose`,
 * `action` or `marginThreshold` its own way over these.
 */
export const popoverArgTypes = {
  // -- Content / structural (managed by the demo, documented only) --
  open: {
    control: false,
    description: 'If true, the popover is shown.',
    table: { category: 'Content' },
  },
  children: {
    control: false,
    description: 'The content of the popover.',
    table: { category: 'Content' },
  },
  anchorEl: {
    control: false,
    description: 'Element (or getter) the popover is positioned against.',
    table: { category: 'Layout' },
  },
  anchorPosition: {
    control: false,
    description: "Client coordinates used when `anchorReference` is `'anchorPosition'`.",
    table: { category: 'Layout' },
  },
  anchorOrigin: {
    control: false,
    description: 'The point on the anchor the popover attaches to. Set via the split selects.',
    table: { category: 'Layout' },
  },
  transformOrigin: {
    control: false,
    description: 'The point on the popover that meets the anchor. Set via the split selects.',
    table: { category: 'Layout' },
  },
  onClose: {
    control: false,
    description: 'Fired on Escape or a click outside the surface.',
    table: { category: 'Behavior' },
  },
  container: {
    control: false,
    description: 'Portal target passed to the underlying Modal.',
    table: { category: 'Behavior' },
  },
  action: {
    control: false,
    description: 'Imperative handle exposing `updatePosition()`.',
    table: { category: 'Behavior' },
  },
  slotProps: {
    control: false,
    description: 'Overrides for the slots: `root` (the surface) and `positioner`.',
    table: { category: 'Visual' },
  },
  // -- Positioning --
  anchorReference: {
    control: { type: 'inline-radio' },
    options: ['anchorEl', 'anchorPosition', 'none'],
    description: 'Which anchor to position against.',
    table: { category: 'Layout', defaultValue: { summary: 'anchorEl' } },
  },
  anchorOriginVertical: {
    control: { type: 'select' },
    options: verticalOptions,
    description: 'Vertical point on the anchor the popover attaches to.',
    table: { category: 'Layout', defaultValue: { summary: 'bottom' } },
  },
  anchorOriginHorizontal: {
    control: { type: 'select' },
    options: horizontalOptions,
    description:
      'Horizontal point on the anchor the popover attaches to: `left` is its start side, `right` its end, mirrored right to left.',
    table: { category: 'Layout', defaultValue: { summary: 'left' } },
  },
  transformOriginVertical: {
    control: { type: 'select' },
    options: verticalOptions,
    description: 'Vertical point on the popover that meets the anchor.',
    table: { category: 'Layout', defaultValue: { summary: 'top' } },
  },
  transformOriginHorizontal: {
    control: { type: 'select' },
    options: horizontalOptions,
    description:
      'Horizontal point on the popover that meets the anchor: `left` is its start side, `right` its end, mirrored right to left.',
    table: { category: 'Layout', defaultValue: { summary: 'left' } },
  },
  marginThreshold: {
    control: { type: 'select' },
    // Every space step but `auto`, which is not a distance.
    options: spaceTokens.filter((token) => token !== 'auto'),
    description:
      'Minimum gap from the viewport edge as a spacing token (`theme.space`, e.g. `2` -> 16px).',
    table: { category: 'Layout', defaultValue: { summary: '2' } },
  },
  // -- Visual --
  elevation: {
    control: { type: 'range', min: 0, max: 24, step: 1 },
    description: 'Shadow depth of the surface - resolves against `theme.shadows`.',
    table: { category: 'Visual', defaultValue: { summary: '8' } },
  },
  // -- Behavior --
  hasBackdrop: {
    control: 'boolean',
    description: 'Render a dimmed backdrop instead of the invisible click-away layer.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  disableScrollLock: {
    control: 'boolean',
    description: 'Disable body scroll-lock; the popover then re-positions on scroll.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  disableAriaHidden: {
    control: 'boolean',
    description: 'Skip `aria-hidden` on background content (for non-modal popovers).',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldKeepMounted: {
    control: 'boolean',
    description: 'Keep the content mounted while closed.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  layer: {
    control: { type: 'select' },
    options: ['appBar', 'drawer', 'modal'],
    description: 'Stacking layer from `theme.zOrder`.',
    table: { category: 'Behavior', defaultValue: { summary: 'modal' } },
  },
  // -- Focus --
  shouldAutoFocus,
  shouldTrapFocus,
  shouldEnforceFocus,
  shouldRestoreFocus,
} as const

/** The origins of the placement stories: the popover opens on that side of the anchor. */
export const popoverPlacementArgs = {
  bottom: {
    anchorOriginVertical: 'bottom',
    anchorOriginHorizontal: 'left',
    transformOriginVertical: 'top',
    transformOriginHorizontal: 'left',
  },
  top: {
    anchorOriginVertical: 'top',
    anchorOriginHorizontal: 'left',
    transformOriginVertical: 'bottom',
    transformOriginHorizontal: 'left',
  },
  right: {
    anchorOriginVertical: 'top',
    anchorOriginHorizontal: 'right',
    transformOriginVertical: 'top',
    transformOriginHorizontal: 'left',
  },
  left: {
    anchorOriginVertical: 'top',
    anchorOriginHorizontal: 'left',
    transformOriginVertical: 'top',
    transformOriginHorizontal: 'right',
  },
} as const
