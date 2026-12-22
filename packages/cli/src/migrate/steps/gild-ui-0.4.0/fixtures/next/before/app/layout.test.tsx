import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import RootLayout from './layout'

vi.mock('@gild-ui/react/next', () => ({
  StyleRegistry: ({ children }: { children: unknown }) => children,
}))

it('renders the page in the registry', () => {
  expect(renderToString(<RootLayout>page</RootLayout>)).toContain('page')
})
