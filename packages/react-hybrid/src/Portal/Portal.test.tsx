import { render, within } from '@testing-library/react'
import { platform } from '../../test/platform'
import { Typography } from '../Typography'
import { Portal, PortalHost } from '.'

describe('Portal', () => {
  it('renders out of place: into the body on the web, into the host on a phone', () => {
    const { container, rerender } = render(
      <PortalHost>
        <Portal>
          <Typography data-testid="content">First</Typography>
        </Portal>
      </PortalHost>
    )
    expect(platform.textOf('content')).toBe('First')
    expect(within(container).queryByTestId('content') !== null).toBe(
      platform.select({ web: false, native: true })
    )
    rerender(
      <PortalHost>
        <Portal>
          <Typography data-testid="content">Second</Typography>
        </Portal>
      </PortalHost>
    )
    expect(platform.textOf('content')).toBe('Second')
  })

  it('takes its content away when it goes', () => {
    const { rerender } = render(
      <PortalHost>
        <Portal>
          <Typography data-testid="content">Content</Typography>
        </Portal>
      </PortalHost>
    )
    rerender(<PortalHost>{null}</PortalHost>)
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('renders into the container it is given on the web, and into the host on a phone', () => {
    const box = document.body.appendChild(document.createElement('section'))
    try {
      render(
        <PortalHost>
          <Portal container={() => box}>
            <Typography data-testid="content">Content</Typography>
          </Portal>
        </PortalHost>
      )
      expect(within(box).queryByTestId('content') !== null).toBe(
        platform.select({ web: true, native: false })
      )
    } finally {
      box.remove()
    }
  })

  it('renders nothing on a server, and in place on a phone with no host', () => {
    vi.stubGlobal('document', undefined)
    try {
      expect(platform.renderToString(<Portal>Served</Portal>)).toBe(
        platform.select({ web: '', native: 'Served' })
      )
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
