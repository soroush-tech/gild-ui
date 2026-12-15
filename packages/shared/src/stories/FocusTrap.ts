import { focusArgType } from './storiesOverlay'

/** The controls the stories of `FocusTrap` show, on every platform. */
export const focusTrapControls: string[] = [
  'isEnabled',
  'shouldAutoFocus',
  'shouldTrapFocus',
  'shouldEnforceFocus',
  'shouldRestoreFocus',
]

/** The argTypes of `FocusTrap`'s stories, on every platform. */
export const focusTrapArgTypes = {
  isEnabled: {
    control: 'boolean',
    description: 'When false, focus is neither moved nor trapped.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldAutoFocus: focusArgType('Move focus into the trap when it activates.'),
  shouldTrapFocus: focusArgType('Keep Tab / Shift+Tab cycling within the trap.'),
  shouldEnforceFocus: focusArgType('Pull focus back inside whenever it escapes the trap.'),
  shouldRestoreFocus: focusArgType(
    'Restore focus to the previously focused element when the trap deactivates.'
  ),
} as const
