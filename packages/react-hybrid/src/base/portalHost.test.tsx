import { render } from '@testing-library/react'
import { platform } from '../../test/platform'
import { Typography } from '../Typography'
import { View } from '../View'
import { BasePortal, PortalHost } from '.'

// The named hosts (`<PortalHost name>`) and the portals that name them (`<BasePortal host>`), on both
// platforms: a portal need not be inside its host, as the item of a rail is not inside the panel beside it.

describe('a named PortalHost', () => {
  it('draws the content of the portals that name it where it stands, after its own children', () => {
    render(
      <>
        <BasePortal host="panel">
          <Typography data-testid="content">Moved</Typography>
        </BasePortal>
        <View data-testid="panel">
          <PortalHost name="panel">Before </PortalHost>
        </View>
      </>
    )
    expect(platform.textOf('panel')).toBe('Before Moved')
  })

  it('draws nothing while no host has the name, and the content once one comes, until it goes', () => {
    const portal = (
      <BasePortal host="late">
        <Typography data-testid="content">Late</Typography>
      </BasePortal>
    )
    const { rerender } = render(<View data-testid="panel">{portal}</View>)
    expect(platform.textOf('panel')).toBe('')
    rerender(
      <View data-testid="panel">
        {portal}
        <PortalHost name="late" />
      </View>
    )
    expect(platform.textOf('panel')).toBe('Late')
    rerender(<View data-testid="panel">{portal}</View>)
    expect(platform.textOf('panel')).toBe('')
  })

  it('takes the content away when its portal goes', () => {
    const { rerender } = render(
      <View data-testid="panel">
        <PortalHost name="gone" />
        <BasePortal host="gone">Content</BasePortal>
      </View>
    )
    expect(platform.textOf('panel')).toBe('Content')
    rerender(
      <View data-testid="panel">
        <PortalHost name="gone" />
      </View>
    )
    expect(platform.textOf('panel')).toBe('')
  })

  it('keeps the newest host of a name when an older one goes', () => {
    const { rerender } = render(
      <>
        <View key="first" data-testid="first">
          <PortalHost name="twice" />
        </View>
        <View key="second" data-testid="second">
          <PortalHost name="twice" />
        </View>
        <BasePortal key="portal" host="twice">
          Content
        </BasePortal>
      </>
    )
    expect(platform.textOf('second')).toBe('Content')
    rerender(
      <>
        <View key="second" data-testid="second">
          <PortalHost name="twice" />
        </View>
        <BasePortal key="portal" host="twice">
          Content
        </BasePortal>
      </>
    )
    expect(platform.textOf('second')).toBe('Content')
  })

  it('renders a named portal in place with `disablePortal`', () => {
    render(
      <View data-testid="place">
        <BasePortal host="nowhere" disablePortal>
          In place
        </BasePortal>
      </View>
    )
    expect(platform.textOf('place')).toBe('In place')
  })

  it('renders nothing of a named portal on a server', () => {
    expect(platform.renderToString(<BasePortal host="served">Served</BasePortal>)).toBe('')
  })
})
