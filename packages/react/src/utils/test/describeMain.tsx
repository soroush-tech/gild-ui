import { describe, it, expect } from 'vitest'
import type { ReactElement } from 'react'
import type { StyleOverride } from '@gild-ui/react-core/style/overrides'
import { getStyleRulesFor } from './getStyleRulesFor'
import { renderWithTheme } from './renderWithTheme'
import { overrides } from './overrides'

interface MainProps {
  style?: StyleOverride
  className?: string
  id?: string
  'data-mark'?: string
  'aria-description'?: string
}

interface MainOptions {
  /** The outermost box, which takes `style` and `className`. */
  root: () => HTMLElement
  /** The element with the role, that the user works, which takes `data-*`, `aria-*` and `id`. */
  main: () => HTMLElement
  /** Whether the component takes an `id` for its main element. */
  hasId?: boolean
}

// What an override decides is its rule in the overrides layer, whatever the order of the sheet.
const overrideColor = (element: Element): string | undefined =>
  getStyleRulesFor(element)
    .filter((rule) => !rule.selectorText.includes(':'))
    .filter((rule) => (rule.parentRule as CSSLayerBlockRule | null)?.name?.endsWith('overrides'))
    .map((rule) => rule.style.color)
    .findLast(Boolean)

/**
 * The test of a component whose main element is not its root (see "Where props go" in
 * design-system.md): its `style` and `className` land on the root, and its `data-*`, `aria-*` and
 * `id` on the main element, and not on the root.
 */
export function describeMain(
  name: string,
  render: (props: MainProps) => ReactElement,
  { root, main, hasId = false }: MainOptions
) {
  describe(`${name} props`, () => {
    it('puts style and className on the root, and data-*, aria-* and id on the main element', () => {
      renderWithTheme(
        render({
          className: 'own',
          style: overrides.first,
          'data-mark': 'a',
          'aria-description': 'b',
          ...(hasId && { id: 'main-id' }),
        })
      )
      expect({
        rootClass: root().classList.contains('own'),
        rootColor: overrideColor(root()),
        rootMark: root().dataset.mark,
        rootDescription: root().getAttribute('aria-description'),
        mainMark: main().dataset.mark,
        mainDescription: main().getAttribute('aria-description'),
        mainId: hasId ? main().id : 'main-id',
      }).toEqual({
        rootClass: true,
        rootColor: 'rgb(1, 2, 3)',
        rootMark: undefined,
        rootDescription: null,
        mainMark: 'a',
        mainDescription: 'b',
        mainId: 'main-id',
      })
    })
  })
}
