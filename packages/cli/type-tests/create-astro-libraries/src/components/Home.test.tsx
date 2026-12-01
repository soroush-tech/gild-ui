import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import Counter from './Counter'
import Greeting from './Greeting'
import Home from './Home'
import { setup } from '../theme/setup'

// Each island renders inside its own providers, so a test renders it as it is.
describe('the home page', () => {
  // The engine is configured once, as the app does it, before any island renders.
  beforeAll(setup)

  // Vitest has no globals here, so Testing Library cannot clean up on its own.
  afterEach(cleanup)

  it('shows the app title', () => {
    render(<Home />)
    expect(screen.getByRole('heading', { name: 'My App' })).toBeTruthy()
  })

  it('counts each press of its button', () => {
    render(<Counter />)
    fireEvent.click(screen.getByRole('button', { name: 'Count' }))
    expect(screen.getByText('Count: 1')).toBeTruthy()
  })

  it('shows the greeting the mock API answers', async () => {
    render(<Greeting />)
    expect(await screen.findByText('Hello from the mock API')).toBeTruthy()
  })
})
