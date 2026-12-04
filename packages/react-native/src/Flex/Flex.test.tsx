import { render } from '@testing-library/react'
import { baseTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../ThemeProvider'
import { hostProps, painted } from '../../vitest.react-native'
import { Flex } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={baseTheme}>{ui}</ThemeProvider>)

describe('Flex', () => {
  it('is a column by default, with the gap and padding of the theme as real values', () => {
    renderThemed(<Flex data-testid="flex" gap={1} p={2} />)
    expect(painted('flex')).toMatchObject({
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      padding: 16,
    })
  })

  it('takes the flexbox props, and a row', () => {
    renderThemed(
      <Flex
        data-testid="flex"
        flexDirection="row"
        alignItems="center"
        justifyContent="space-between"
      />
    )
    expect(painted('flex')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    })
  })

  it('takes `slotProps.root` and `aria-*`', () => {
    renderThemed(
      <Flex
        data-testid="flex"
        aria-label="Toolbar"
        slotProps={{ root: { 'aria-live': 'polite' } }}
      />
    )
    expect(hostProps('flex')).toMatchObject({ 'aria-label': 'Toolbar', 'aria-live': 'polite' })
  })
})
