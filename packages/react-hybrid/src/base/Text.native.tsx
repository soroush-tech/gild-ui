import { createContext, createElement, useContext } from 'react'
import { Text } from 'react-native'
import { useTheme } from '../engine/styleEngine'
import type { Base, BaseTextProps } from './types'

// A text on the web takes its colour from the page (`body` of the global styles is `text.initial`); a
// phone's text inherits only from a text around it. So the outermost text takes `text.initial` before
// its own styles, and a text inside another follows the outer one. The platform's text calls
// `onLayout` itself.
const InText = createContext(false)

function PhoneText({ style, ...props }: Record<string, unknown>) {
  const isNested = useContext(InText)
  const { text } = useTheme()
  if (isNested) return createElement(Text, { ...props, style } as never)
  return createElement(
    InText.Provider,
    { value: true },
    createElement(Text, {
      ...props,
      style: [{ color: text.initial }].concat(style as never),
    } as never)
  )
}

/** A text: the platform's text, in the theme's text colour unless it is inside another text. */
export const BaseText = PhoneText as unknown as Base<BaseTextProps>
