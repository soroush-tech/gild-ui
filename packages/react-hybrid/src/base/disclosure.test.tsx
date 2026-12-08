import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { darkTheme as theme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import { View } from '../View'
import { BaseSummary, useDisclosure } from './disclosure'

const Summary = styled(BaseSummary, { label: 'Summary' })()

function Folding({ isOpen }: { isOpen: boolean }) {
  const disclosure = useDisclosure(isOpen)
  return (
    <View data-testid="root" {...disclosure.rootProps}>
      <Summary data-testid="summary" {...disclosure.summaryProps}>
        Name
      </Summary>
      {disclosure.content(<Typography data-testid="content">Content</Typography>)}
    </View>
  )
}

/** Whether the disclosure is open: the `details` element's own state on the web, the summary's on a phone. */
const isOpen = () =>
  platform.select({
    web: () => (document.querySelector('[data-testid="root"]') as HTMLDetailsElement).open,
    native: () => platform.hostProps('summary')['aria-expanded'],
  })()

describe('useDisclosure', () => {
  it('is a details and its summary on the web, and a button over a Collapse on a phone', () => {
    renderThemed(<Folding isOpen={false} />)
    expect(platform.hostName('root')).toBe(platform.select({ web: 'details', native: 'View' }))
    expect(platform.hostName('summary')).toBe(
      platform.select({ web: 'summary', native: 'Pressable' })
    )
    expect(platform.hostProps('summary')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { role: 'button', 'aria-expanded': false },
      })
    )
    expect(platform.textOf('content')).toBe('Content')
    expect(isOpen()).toBe(false)
  })

  it('opens as `isOpen` says, and again when it changes', () => {
    const { rerender } = renderThemed(<Folding isOpen />)
    expect(isOpen()).toBe(true)
    rerender(
      <ThemeProvider theme={theme}>
        <Folding isOpen={false} />
      </ThemeProvider>
    )
    expect(isOpen()).toBe(false)
  })

  it('folds and opens on a press of its summary', () => {
    renderThemed(<Folding isOpen={false} />)
    platform.press('summary')
    expect(isOpen()).toBe(true)
    platform.press('summary')
    expect(isOpen()).toBe(false)
  })
})
