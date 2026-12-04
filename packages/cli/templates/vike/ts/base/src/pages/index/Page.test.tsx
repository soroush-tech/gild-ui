// @if ssg
import { cleanup, render, screen } from '@testing-library/react'
// @else
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
// @endif
// @if tanstack-query
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// @endif
// @if redux-toolkit
import { Provider as StoreProvider } from 'react-redux'
// @endif
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
// @if redux-toolkit
import { store } from '../../state/store'
// @endif
import { Providers } from '../../theme/Providers'
import { setup } from '../../theme/setup'
import Page from './+Page'

/** The home page, inside the providers the app gives it. */
function renderPage() {
  render(
    <Providers>
      {/* @if tanstack-query && redux-toolkit */}
      <QueryClientProvider client={new QueryClient()}>
        <StoreProvider store={store}>
          <Page />
        </StoreProvider>
      </QueryClientProvider>
      {/* @elif tanstack-query */}
      <QueryClientProvider client={new QueryClient()}>
        <Page />
      </QueryClientProvider>
      {/* @elif redux-toolkit */}
      <StoreProvider store={store}>
        <Page />
      </StoreProvider>
      {/* @else */}
      <Page />
      {/* @endif */}
    </Providers>
  )
}

describe('the home page', () => {
  // The engine is configured once, as the app does it, before any page renders.
  beforeAll(setup)

  // Vitest has no globals here, so Testing Library cannot clean up on its own.
  afterEach(cleanup)

  it('shows the app title', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: '__TITLE_STRING__' })).toBeTruthy()
  })
  // @if !ssg

  it('counts each press of its button', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Count' }))
    expect(screen.getByText('Count: 1')).toBeTruthy()
  })
  // @endif
  // @if msw

  it('shows the greeting the mock API answers', async () => {
    renderPage()
    expect(await screen.findByText('Hello from the mock API')).toBeTruthy()
  })
  // @endif
})
