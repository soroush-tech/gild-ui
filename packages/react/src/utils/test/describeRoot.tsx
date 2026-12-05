import { describe, it, expect } from 'vitest'
import type { ReactElement } from 'react'
import type { StyleOverride } from '#overrides'
import { renderWithTheme } from './renderWithTheme'
import { lastColor, overrides, type OverrideCase } from './overrides'

interface RootProps {
  style?: StyleOverride
  className?: string
  'data-mark'?: string
  'aria-description'?: string
}

/**
 * The cases every component with no `slotProps` shares: its only slot is its root, and its own
 * `style`, `className`, `data-*` and `aria-*` land on that element.
 */
export const rootCases = (
  render: (props: RootProps) => ReactElement,
  root: () => HTMLElement
): OverrideCase[] => [
  {
    name: 'puts its style, class name and attributes on the root',
    run: () => {
      renderWithTheme(
        render({
          className: 'own',
          style: overrides.first,
          'data-mark': 'a',
          'aria-description': 'b',
        })
      )
      return {
        own: root().classList.contains('own'),
        mark: root().dataset.mark,
        description: root().getAttribute('aria-description'),
        color: lastColor(root()),
      }
    },
    expected: { own: true, mark: 'a', description: 'b', color: 'rgb(1, 2, 3)' },
  },
  {
    name: 'takes a list of entries for style',
    run: () => {
      renderWithTheme(
        render({ style: [overrides.first, false, null, undefined, overrides.second] })
      )
      return lastColor(root())
    },
    expected: 'rgb(4, 5, 6)',
  },
]

/** `rootCases` as the tests of a component. */
export function describeRoot(
  name: string,
  render: (props: RootProps) => ReactElement,
  root: () => HTMLElement
) {
  describe(`${name} overrides`, () => {
    it.each(rootCases(render, root))('$name', ({ run, expected }) => {
      expect(run()).toEqual(expected)
    })
  })
}
