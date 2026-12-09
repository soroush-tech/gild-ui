import { createElement, useContext } from 'react'
import { ScopeColor } from './scopeColor'
import type { ColorScopeComponent, ColorScopeProps } from './ColorScope.types'

/**
 * The colour its content takes, unless it has one of its own: a phone's text inherits no colour from a
 * view around it, so a frame that draws its content in a colour (a field, a button) says it with a
 * scope. With no `color`, the scope around it stays.
 */
export const ColorScope: ColorScopeComponent = ({ color, children }: ColorScopeProps) => {
  const around = useContext(ScopeColor)
  return createElement(ScopeColor.Provider, { value: color ?? around }, children)
}

// The colour of the scope around, read by the content: one hook on both platforms.
export { useColorScope } from './scopeColor'
