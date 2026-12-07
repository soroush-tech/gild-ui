import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from '@gild-ui/react/utils/test/renderWithTheme'
import { rootSlotCases } from '../utils/describeRootSlot'
import { Editor } from './Editor'

describe('Editor overrides', () => {
  it.each(
    rootSlotCases(
      (props) => <Editor {...props} />,
      () =>
        screen
          .getByRole('textbox', { name: 'Markdown source' })
          .closest('[class*="MarkdownEditor"]') as HTMLElement
    )
  )('$name', ({ run, expected }) => {
    expect(run()).toEqual(expected)
  })
})

describe('Editor props', () => {
  it('puts its id, data-* and aria-* on the textarea, and its className on the root', () => {
    renderWithTheme(
      <Editor id="source" className="own" data-testid="editor" aria-description="the article" />
    )
    const textarea = screen.getByTestId('editor')
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveAttribute('id', 'source')
    expect(textarea).toHaveAttribute('aria-description', 'the article')
    const root = textarea.closest('[class*="MarkdownEditor"]') as HTMLElement
    expect(root).toHaveClass('own')
    expect(root).not.toHaveAttribute('data-testid')
  })

  it('names the textarea "Markdown source" unless given a label', () => {
    renderWithTheme(<Editor aria-label="Article body" />)
    expect(screen.getByRole('textbox', { name: 'Article body' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Markdown source' })).toBeNull()
  })

  it('reads a given description before the shortcut hint, or alone without the hint', () => {
    const { unmount } = renderWithTheme(<Editor aria-describedby="note" />)
    const [given, hint] = screen.getByRole('textbox').getAttribute('aria-describedby')!.split(' ')
    expect(given).toBe('note')
    expect(document.getElementById(hint)).toHaveTextContent('Tab inserts a tab')
    unmount()
    renderWithTheme(<Editor aria-describedby="note" showShortcutHint={false} />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'note')
  })
})
