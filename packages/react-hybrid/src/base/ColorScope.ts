import type { ColorScopeComponent, ColorScopeProps } from './ColorScope.types'

/**
 * The colour its content takes, unless it has one of its own: the web's content inherits the colour of
 * the element around it (CSS `color`) already, so the scope renders its content as it is.
 */
export const ColorScope: ColorScopeComponent = ({ children }: ColorScopeProps) => children

// The colour of the scope around, read by the content: one hook on both platforms.
export { useColorScope } from './scopeColor'
