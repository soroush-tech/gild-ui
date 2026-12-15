import { render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { platform } from '../../test/platform'
import { styled } from '../style/styled'
import { BaseView, useFocusTrap, type FocusTrapOptions } from '.'

const Box = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

function Trap(options: Partial<FocusTrapOptions>) {
  const { ref, props } = useFocusTrap({
    isEnabled: true,
    shouldAutoFocus: true,
    shouldTrapFocus: true,
    shouldEnforceFocus: true,
    shouldRestoreFocus: true,
    ...options,
  })
  return (
    <Box data-testid="trap" ref={ref} {...props}>
      <Box as="button" data-testid="inside">
        Inside
      </Box>
    </Box>
  )
}

const view = { view: 'trap' }
/** The view a phone gives the ref when it comes; the web's element is in the page already. */
const attach = () =>
  platform.select({
    web: () => {},
    native: () => (platform.hostProps('trap').ref as (node: unknown) => void)(view),
  })()

describe('useFocusTrap', () => {
  it('gives the element what the platform needs: tabIndex on the web, aria-modal on a phone', () => {
    render(<Trap shouldTrapFocus={false} />)
    const props = platform.hostProps('trap')
    expect(props.tabindex).toBe(platform.select({ web: '-1', native: undefined }))
    expect(props['aria-modal']).toBe(platform.select({ web: undefined, native: false }))
  })

  it('moves focus in: the keyboard on the web, the screen reader on a phone', () => {
    render(<Trap />)
    attach()
    expect(document.activeElement?.getAttribute('data-testid') ?? undefined).toBe(
      platform.select({ web: 'inside', native: undefined })
    )
    expect(platform.screenReaderFocus()).toEqual(platform.select({ web: [], native: [view] }))
  })

  it('moves nothing while it is not enabled', () => {
    render(<Trap isEnabled={false} />)
    attach()
    expect(document.activeElement).toBe(document.body)
    expect(platform.screenReaderFocus()).toEqual([])
  })
})
