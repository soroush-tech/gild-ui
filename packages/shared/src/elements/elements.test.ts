import { describe, it, expect } from 'vitest'
import { autocompleteElements } from './Autocomplete'
import { breadcrumbsElements } from './Breadcrumbs'
import { menuItemElements } from './MenuItem'
import { navGroupElements } from './NavGroup'
import { transferListElements } from './TransferList'

const modules: [string, Record<string, { name: string; slot?: string; label: string }>][] = [
  ['Autocomplete', autocompleteElements],
  ['Breadcrumbs', breadcrumbsElements],
  ['MenuItem', menuItemElements],
  ['NavGroup', navGroupElements],
  ['TransferList', transferListElements],
]

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

describe('elements', () => {
  it.each(modules)(
    "names %s's theme entry, and labels each element by its slot",
    (name, elements) => {
      expect(elements.root).toEqual(expect.objectContaining({ name, label: name }))
      expect(elements.root).not.toHaveProperty('slot')
      for (const [key, element] of Object.entries(elements)) {
        if (key === 'root') continue
        expect(element, key).toEqual(
          expect.objectContaining({ name, slot: key, label: name + capitalize(key) })
        )
      }
    }
  )

  it('keeps the props a styled element filters out, and the style props of a root', () => {
    expect(autocompleteElements.option.shouldForwardProp('isHighlighted')).toBe(false)
    expect(menuItemElements.entry.shouldForwardProp('hasSecondaryAction')).toBe(false)
    expect(transferListElements.list.shouldForwardProp('isError')).toBe(false)
    expect(transferListElements.root.systemProps).toHaveLength(1)
    expect(autocompleteElements.root.systemProps).toHaveLength(2)
  })
})
