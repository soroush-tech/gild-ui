import { act, render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { installPopover } from '@gild-ui/shared/dom/installPopover'
import { platform } from '../../test/platform'
import { styled } from '../style/styled'
import { BaseView } from '.'
import { panelToggleProps, usePopoverPanel } from './popoverPanel'
import type { PopoverPanelBinding } from './popoverPanel.types'

const Panel = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>

// What the hook gave on each render, the last at the end.
const seen: PopoverPanelBinding[] = []
function Probe({ onClose }: { onClose: () => void }) {
  const binding = usePopoverPanel('panel', { isOpen: true, onClose, shouldLockScroll: false })
  seen.push(binding)
  const { panelProps } = binding
  return <Panel id="panel" {...panelProps} />
}

describe('usePopoverPanel', () => {
  it("is dismissed by a phone's backdrop; the web's browser dismisses it itself", () => {
    const uninstall = installPopover()
    const onClose = vi.fn()
    render(<Probe onClose={onClose} />)
    expect(seen.at(-1)!.isShown).toBe(true)
    act(() => seen.at(-1)!.dismiss({}))
    expect(onClose).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
    uninstall()
  })
})

describe('panelToggleProps', () => {
  it('names the panel on the web, and finds it by its id on a phone', () => {
    const onClick = vi.fn()
    const props = panelToggleProps('panel', 'show', onClick)
    expect(Object.keys(props).toSorted()).toEqual(
      platform.select({
        web: ['onClick', 'popoverTarget', 'popoverTargetAction'],
        native: ['onClick'],
      })
    )
    ;(props.onClick as (event: unknown) => void)({})
    // A phone's toggle of a panel that is not there does nothing more.
    expect(onClick).toHaveBeenCalledOnce()
    platform.select({
      web: () => {},
      native: () => (panelToggleProps('none', 'toggle').onClick as (event: unknown) => void)({}),
    })()
  })
})
