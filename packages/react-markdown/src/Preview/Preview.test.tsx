import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { renderWithTheme } from '@gild-ui/react/utils/test/renderWithTheme'
import { ThemeProvider } from '@gild-ui/react'
import { createTheme, darkTheme } from '@gild-ui/core/theme'
import { syntaxDark } from '@gild-ui/shared/markdown/codeBlockData'
import { Preview } from './Preview'

// mermaid is browser-only and lazily imported by <Mermaid>; stub it so a ```mermaid block
// renders a diagram in jsdom.
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: '<svg data-testid="mermaid-svg"></svg>' }),
  },
}))

const content = [
  '# Heading 1',
  '## Heading 2',
  '### Heading 3',
  '#### Heading 4',
  '##### Heading 5',
  '###### Heading 6',
  '',
  'A paragraph with **bold**, *italic*, `inline code` and a [link](https://example.com).',
  '',
  '- bullet one',
  '- bullet two',
  '',
  '1. number one',
  '2. number two',
  '',
  '- [ ] unchecked task',
  '- [x] checked task',
  '',
  '> a quoted line',
  '',
  '```js',
  'const block = true',
  '```',
  '',
  '| Name | Role  |',
  '| :--- | ----: |',
  '| Ada  | Dev   |',
  '',
  '---',
  '',
  '![alt text](https://example.com/img.png)',
].join('\n')

const syntaxTheme = createTheme(darkTheme, { syntax: syntaxDark })
const renderPreview = () =>
  render(
    <ThemeProvider theme={syntaxTheme}>
      <Preview>{content}</Preview>
    </ThemeProvider>
  )

describe('Preview', () => {
  it('maps headings to styled Typography elements', () => {
    renderPreview()
    for (let level = 1; level <= 6; level++) {
      expect(screen.getByRole('heading', { level, name: `Heading ${level}` })).toBeInTheDocument()
    }
  })

  it("gives every heading GitHub's anchor id, so a link to its section lands on it", () => {
    renderPreview()
    for (let level = 1; level <= 6; level++) {
      expect(screen.getByRole('heading', { level, name: `Heading ${level}` })).toHaveAttribute(
        'id',
        `heading-${level}`
      )
    }
    const { container } = render(
      <ThemeProvider theme={darkTheme}>
        <Preview>{'## Rows from data\n\n## Rows from data\n\n### `MenuItem` props'}</Preview>
      </ThemeProvider>
    )
    expect([...container.querySelectorAll('h2, h3')].map((heading) => heading.id)).toEqual([
      'rows-from-data',
      'rows-from-data-1',
      'menuitem-props',
    ])
  })

  it('maps inline elements: paragraph, bold, italic and link', () => {
    renderPreview()
    expect(screen.getByText('bold').tagName).toBe('STRONG')
    expect(screen.getByText('italic').tagName).toBe('EM')
    const link = screen.getByRole('link', { name: 'link' })
    expect(link).toHaveAttribute('href', 'https://example.com')
  })

  it('maps unordered and ordered lists', () => {
    renderPreview()
    expect(screen.getByText('bullet one').closest('ul')).toBeInTheDocument()
    expect(screen.getByText('number one').closest('ol')).toBeInTheDocument()
  })

  it('renders GFM task-list items as checkboxes reflecting their state', () => {
    renderPreview()
    const checkboxes = screen.getAllByRole('checkbox', { name: 'Task item' })
    expect(checkboxes).toHaveLength(2)
    expect(checkboxes[0]).not.toBeChecked()
    expect(checkboxes[1]).toBeChecked()
    expect(screen.getByText('unchecked task')).toBeInTheDocument()
    expect(screen.getByText('checked task')).toBeInTheDocument()
  })

  it('maps blockquotes', () => {
    renderPreview()
    expect(screen.getByText('a quoted line').closest('blockquote')).toBeInTheDocument()
  })

  it('maps inline code and highlighted fenced code blocks', () => {
    const { container } = renderPreview()
    expect(screen.getByText('inline code').tagName).toBe('CODE')

    // rehype-highlight tokenises the block into <span class="hljs-*"> children,
    // so assert on the reassembled text plus a highlighted token.
    const pre = container.querySelector('pre')
    expect(pre).toBeInTheDocument()
    expect(pre).toHaveTextContent('const block = true')
    expect(pre?.querySelector('.hljs-keyword')).toHaveTextContent('const')
  })

  it('maps GFM tables with aligned cells', () => {
    renderPreview()
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument()
    // the `----:` column is right-aligned via an inline style
    expect(screen.getByRole('columnheader', { name: 'Role' })).toHaveStyle({ textAlign: 'right' })
    expect(screen.getByRole('cell', { name: 'Ada' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Dev' })).toHaveStyle({ textAlign: 'right' })
  })

  it('maps horizontal rules and images', () => {
    renderPreview()
    expect(document.querySelector('hr')).toBeInTheDocument()
    expect(screen.getByAltText('alt text')).toHaveAttribute('src', 'https://example.com/img.png')
  })

  it("merges slotProps over an element's default props", () => {
    const { container } = renderWithTheme(
      <Preview slotProps={{ p: { className: 'custom-para', color: 'primary' } }}>
        {'a paragraph'}
      </Preview>
    )
    expect(container.querySelector('.custom-para')).toHaveTextContent('a paragraph')
  })

  it('keeps the rendered DOM nodes when slotProps changes identity', () => {
    const { rerender } = renderWithTheme(
      <Preview slotProps={{ p: { color: 'primary' } }}>{'a paragraph'}</Preview>
    )
    const paragraph = screen.getByText('a paragraph')
    // A new inline slotProps object must not remount the tree - same node, updated props.
    rerender(<Preview slotProps={{ p: { color: 'secondary' } }}>{'a paragraph'}</Preview>)
    expect(screen.getByText('a paragraph')).toBe(paragraph)
  })

  it('renders a mermaid fence as a diagram instead of a code block', async () => {
    // `Mermaid` renders a `CodeBlock` fallback until its diagram resolves, so this needs syntax too.
    render(
      <ThemeProvider theme={syntaxTheme}>
        <Preview>{'```mermaid\ngraph TD; A-->B\n```'}</Preview>
      </ThemeProvider>
    )
    expect(await screen.findByTestId('mermaid-svg')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Expand diagram' })).toBeInTheDocument()
  })

  it('forwards mermaid slotProps to the diagram viewer', async () => {
    render(
      <ThemeProvider theme={syntaxTheme}>
        <Preview slotProps={{ mermaid: { diagram: { expandable: false } } }}>
          {'```mermaid\ngraph TD; A-->B\n```'}
        </Preview>
      </ThemeProvider>
    )
    expect(await screen.findByTestId('mermaid-svg')).toBeInTheDocument()
    // expandable: false → the diagram viewer omits its expand-to-fullscreen control.
    expect(screen.queryByRole('button', { name: 'Expand diagram' })).toBeNull()
  })
})
