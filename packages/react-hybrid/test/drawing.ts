import { screen } from '@testing-library/react'
import type { Drawing } from './drawing.types'

const SHAPES = 'svg, path, circle, rect, line, polyline'

/** React's name of an attribute (`strokeWidth`); `aria-*` and `data-*` keep theirs. */
const camel = (name: string) =>
  /^(?:aria|data)-/.test(name)
    ? name
    : name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

/** An attribute as React was given it: a number as a number, any other value as it is. */
const given = (value: string): unknown =>
  /^-?\d+(?:\.\d+)?$/.test(value) ? Number.parseFloat(value) : value

/** The web's drawing: the `svg` element (the element itself, or in it) and its shapes, with their attributes. */
export const drawing: Drawing = (testId) => {
  const root = screen.getByTestId(testId)
  const elements = [...(root.matches(SHAPES) ? [root] : []), ...root.querySelectorAll(SHAPES)]
  return elements.map((element) => ({
    name: element.tagName.toLowerCase(),
    props: Object.fromEntries(
      [...element.attributes]
        .filter(({ name }) => name !== 'class' && name !== 'data-testid')
        .map(({ name, value }) => [camel(name), given(value)])
    ),
  }))
}
