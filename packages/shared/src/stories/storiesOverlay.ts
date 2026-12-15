// The argTypes the overlays' stories build alike, on every platform's Storybook.

/** A focus option of an overlay: a boolean, on by default, in the Focus group, in its own words. */
export const focusArgType = (description: string) =>
  ({
    control: 'boolean',
    description,
    table: { category: 'Focus', defaultValue: { summary: 'true' } },
  }) as const
