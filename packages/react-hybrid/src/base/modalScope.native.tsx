import type { UseModalScope } from './modalScope.types'

/**
 * A phone's platform modal keeps itself: the screen behind it is out of reach, the screen reader stays
 * inside, and modals stack. The root takes the screen reader's escape (`'escapeKey'`).
 */
export const useModalScope: UseModalScope = ({ onClose }) => ({
  rootProps: { onAccessibilityEscape: () => onClose(new Event('escapeKey'), 'escapeKey') },
  rootRef: null,
  isTopModal: () => true,
})
