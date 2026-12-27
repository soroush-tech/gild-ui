import { afterAll, beforeAll, describe, it, expect, vi } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { ThemeProvider } from '@gild-ui/react'
import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'
import { syntaxDark } from '@gild-ui/shared/markdown/codeBlockData'
import { Mermaid } from './Mermaid'

// Against the real mermaid: what the unit tests mock.
describe('Mermaid with mermaid', () => {
  // jsdom has no canvas: `getContext` answers null, as jsdom does, without its "not implemented"
  // message, and mermaid measures the text without one.
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  })
  afterAll(() => {
    vi.restoreAllMocks()
  })

  it('keeps two diagrams of a page when a new theme draws them again', async () => {
    const page = (base: typeof lightTheme) => (
      <ThemeProvider theme={createTheme(base, { syntax: syntaxDark })}>
        <Mermaid chart="graph TD; A-->B" />
        <Mermaid chart="graph TD; C-->D" />
      </ThemeProvider>
    )
    const svgs = (container: HTMLElement) => [...container.querySelectorAll('svg.mermaid')]

    const { container, rerender } = render(page(lightTheme))
    await waitFor(() => expect(svgs(container)).toHaveLength(2), { timeout: 10_000 })
    const [first, second] = svgs(container)
    expect(first.id).not.toBe(second.id)
    expect(first.getAttribute('data-mermaid-version')).toMatch(/^13\./)

    rerender(page(darkTheme))
    await waitFor(() => expect(svgs(container)[0]).not.toBe(first), { timeout: 10_000 })
    await waitFor(() => expect(svgs(container)[1]).not.toBe(second), { timeout: 10_000 })

    expect(svgs(container).map((svg) => svg.id)).toEqual([first.id, second.id])
  })

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('fills the nodes with theme.mermaid.mainBkg on the %s theme', async (_, base) => {
    const theme = createTheme(base, { mermaid: { mainBkg: '#BB2528' }, syntax: syntaxDark })

    const { container } = render(
      <ThemeProvider theme={theme}>
        <Mermaid chart="graph TD; A-->B" />
      </ThemeProvider>
    )

    await waitFor(() => expect(container.querySelector('svg.mermaid')).not.toBeNull(), {
      timeout: 10_000,
    })
    expect(container.querySelector('svg.mermaid')?.getAttribute('style')).toContain(
      '--_mb:var(--mermaid-mainBkg,#BB2528)'
    )
  })
})
