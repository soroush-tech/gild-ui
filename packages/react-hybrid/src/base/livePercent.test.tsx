import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { ThemeProvider } from '../ThemeProvider'
import { styled } from '../style/styled'
import { BaseView, useLivePercent, type LivePercent } from '.'

const Placed = styled(BaseView)<{ at: LivePercent }>(({ at }) => ({
  position: 'absolute',
  insetInlineStart: at,
}))

/** The classes the web's engine wrote rules for: a move writes the live value, and no class. */
const webClasses = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')
    .match(/\.[\w-]+ \{/g)

function Thumb({ percent }: { percent: number }) {
  return <Placed data-testid="thumb" at={useLivePercent(percent)} />
}

describe('useLivePercent', () => {
  it('places an element by a percent, a live value on the web and the percentage on a phone', () => {
    const { rerender } = renderThemed(<Thumb percent={40} />)
    const before = platform.select({ web: webClasses(), native: null })
    expect(platform.painted('thumb').insetInlineStart).toBe('40%')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <Thumb percent={65} />
      </ThemeProvider>
    )
    expect(platform.painted('thumb').insetInlineStart).toBe('65%')
    // The web writes no rule for the move.
    expect(platform.select({ web: webClasses(), native: null })).toEqual(before)
  })
})
