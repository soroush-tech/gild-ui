import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'

/** What the panel reads. */
export interface TabPanelStyleProps {
  isHidden: boolean
}

/** The panel: not laid out while its tab is not selected; on the web focusable, with no outline of its own. */
export const tabPanelStyles: SharedStyleFunction<StyleTheme, TabPanelStyleProps> = ({
  isHidden,
}) => ({
  ...(isHidden && { display: 'none' }),
  web: { outlineStyle: 'none' },
})
