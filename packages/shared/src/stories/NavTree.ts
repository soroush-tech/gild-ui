import { buttonColorTokens } from './storiesOptions'

/** The controls the stories of `NavTree` show, on every platform. */
export const navTreeControls: string[] = ['color']

/** The argTypes of `NavTree`'s stories, on every platform. */
export const navTreeArgTypes = {
  color: {
    control: { type: 'select' },
    options: buttonColorTokens,
    // Its tokens as the type: a `color` name otherwise gets a color picker, which takes a string.
    type: { name: 'enum', value: buttonColorTokens },
    description:
      "Color of the current page's pill, a hovered link and the focus ring - resolves to `theme.palette`.",
    table: { category: 'Visual', defaultValue: { summary: 'primary' } },
  },
} as const
