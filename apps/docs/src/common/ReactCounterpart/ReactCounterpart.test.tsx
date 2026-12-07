import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithTheme } from 'src/test/utils/wrapper'
import { ReactCounterpart } from './ReactCounterpart'

describe('ReactCounterpart', () => {
  it('sends a component of Vue or React Native to its React page, with the live example', () => {
    const { container } = renderWithTheme(<ReactCounterpart section="vue" name="Button" />)
    expect(screen.getByRole('link', { name: 'the React page of Button' })).toHaveAttribute(
      'href',
      '/react/Button/'
    )
    expect(container.textContent).toBe(
      'Same props as in @gild-ui/react: the live example and the full props table are on the React page of Button.'
    )
  })

  it('sends a markdown component to the page of the React markdown package', () => {
    const { container } = renderWithTheme(
      <ReactCounterpart section="react-native-markdown" name="Preview" />
    )
    expect(screen.getByRole('link', { name: 'the React page of Preview' })).toHaveAttribute(
      'href',
      '/react/markdown/Preview/'
    )
    expect(container.textContent).toBe(
      'Same props as in @gild-ui/react-markdown: the full props are on the React page of Preview.'
    )
  })

  it('sends a component React documents on a docs page to that page', () => {
    const { container } = renderWithTheme(
      <ReactCounterpart section="react-native" name="Direction" />
    )
    expect(screen.getByRole('link', { name: 'the React docs' })).toHaveAttribute(
      'href',
      '/react/engine/#right-to-left'
    )
    expect(container.textContent).toBe(
      'Same props as in @gild-ui/react: Direction is described in the React docs.'
    )
  })
})
