import { StrictMode, useState } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { hostsOf, painted } from '#root/vitest.react-native'
import { Portal, PortalHost } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

// The layer of the host has no `testID`: it is the last view rendered, after the screens.
const layer = () => document.querySelector('[data-testid="screen"] ~ [data-host="View"]')

describe('Portal', () => {
  it('renders its content in place with no host around it', () => {
    const { container } = renderThemed(
      <section id="place">
        <Portal container={null}>
          <span id="content">content</span>
        </Portal>
      </section>
    )
    expect(container.querySelector('#place #content')).not.toBeNull()
  })

  it('renders its content into the host, over the screens, letting a touch through around it', () => {
    renderThemed(
      <PortalHost>
        <div data-testid="screen">
          <Portal>
            <span id="content">content</span>
          </Portal>
        </div>
      </PortalHost>
    )
    expect(document.querySelector('[data-testid="screen"] #content')).toBeNull()
    expect(layer()?.querySelector('#content')).not.toBeNull()
    expect(painted(hostsOf('View').at(-1) ?? {})).toEqual({
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      pointerEvents: 'box-none',
      // Over an app bar of the screens: on top of the stacking order, and raised over any surface.
      zIndex: darkTheme.zOrder.tooltip,
      elevation: 24,
    })
  })

  it('lays the portals over each other in the order they mounted, and follows their content', () => {
    function Screen() {
      const [count, setCount] = useState(0)
      return (
        <div data-testid="screen">
          <Portal>
            <button id="first" onClick={() => setCount(count + 1)}>
              {count}
            </button>
          </Portal>
          <Portal>
            <span id="second" />
          </Portal>
        </div>
      )
    }
    renderThemed(
      <PortalHost>
        <Screen />
      </PortalHost>
    )
    const ids = () => Array.from(layer()?.querySelectorAll('[id]') ?? []).map((node) => node.id)
    expect(ids()).toEqual(['first', 'second'])
    act(() => (document.getElementById('first') as HTMLButtonElement).click())
    expect(document.getElementById('first')?.textContent).toBe('1')
    expect(ids()).toEqual(['first', 'second'])
  })

  it('takes its content away when it unmounts, and the layer with the last one', () => {
    function Screen({ isShown }: { isShown: boolean }) {
      return <div data-testid="screen">{isShown && <Portal>content</Portal>}</div>
    }
    const ui = (isShown: boolean) => (
      <StrictMode>
        <ThemeProvider theme={darkTheme}>
          <PortalHost>
            <Screen isShown={isShown} />
          </PortalHost>
        </ThemeProvider>
      </StrictMode>
    )
    const { rerender } = render(ui(true))
    expect(layer()?.textContent).toBe('content')
    rerender(ui(false))
    expect(layer()).toBeNull()
  })
})
