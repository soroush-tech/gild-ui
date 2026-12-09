import { space } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { tabsSurfaceSystem } from './Tabs'

/** The panel keeps the style props to itself. */
export const tabPanelShouldForwardProp = createShouldForwardProp([...props])

/** The panel's style props: the space props, and its ground and corners. */
export const tabPanelSystemProps = [space, tabsSurfaceSystem]

/** The panel: focusable, with no outline of its own. */
export const tabPanelStyles = { outline: 'none' } as const
