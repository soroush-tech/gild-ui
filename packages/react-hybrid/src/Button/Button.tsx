'use client'

import type { ComponentType, Ref } from 'react'
import { ButtonFrame } from './ButtonFrame'
import { ButtonRoot } from './buttonParts'
import type { ButtonProps } from '../../../react/src/Button/Button.types'

const root = ButtonRoot as unknown as ComponentType<Record<string, unknown>>

/**
 * A button in one of the theme's variants (`contained`, `outlined`, `text`), colours, sizes and shapes,
 * with icons and a loading indicator: a `button` on the web (an anchor with `href`), the platform's
 * pressable on a phone. In a `ButtonGroup` it takes the group's defaults and draws its place in it. Its
 * props are `@gild-ui/react`'s; `ref` is the element (a phone's pressable on a phone).
 */
export function Button(props: Readonly<ButtonProps & { ref?: Ref<HTMLButtonElement> }>) {
  return <ButtonFrame root={root} {...props} />
}
