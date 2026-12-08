import {
  aspectRatio,
  bg,
  border,
  borderColor,
  borderRadius,
  borderStyle,
  borderWidth,
  cursor,
  display,
  height,
  m,
  opacity,
  order,
  p,
  position,
  width,
} from './storiesArgs'

/** The docs parameter of `View`'s stories, on every platform. */
export const viewDocs = {
  description: {
    component:
      'The base layout primitive. Renders as `<div>`. All styled-system prop groups are supported: space, layout, color, typography, flexbox, border, and position.',
  },
}

/** The controls the stories of `View` show, on every platform. */
export const viewControls: string[] = [
  'bg',
  'opacity',
  'p',
  'm',
  'width',
  'height',
  'display',
  'border',
  'borderWidth',
  'borderStyle',
  'borderColor',
  'borderRadius',
  'position',
  'cursor',
  'aspectRatio',
  'order',
]

/** The argTypes of `View`'s stories, on every platform. */
export const viewArgTypes = {
  bg,
  opacity,
  p,
  m,
  width,
  height,
  display,
  border,
  borderWidth,
  borderStyle,
  borderColor,
  borderRadius,
  position,
  cursor,
  aspectRatio,
  order,
} as const
