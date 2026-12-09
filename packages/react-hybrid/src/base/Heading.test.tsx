import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { BaseHeading } from './Heading'
import { BasePressable } from './Pressable'

const Title = styled(BaseHeading, { label: 'Title' })({ marginTop: 0 })
const Press = styled(BasePressable, { label: 'Press' })()

describe('BaseHeading', () => {
  it('is the tag of its level on the web, and a view with the role of a heading on a phone, holding a button', () => {
    renderThemed(
      <Title data-testid="title" aria-level={5}>
        <Press data-testid="press">Open</Press>
      </Title>
    )
    expect(platform.hostName('title')).toBe(platform.select({ web: 'h5', native: 'View' }))
    expect(platform.hostProps('title')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { role: 'heading', 'aria-level': 5 },
      })
    )
    expect(platform.hostProps('title')).not.toHaveProperty(
      platform.select({ web: 'aria-level', native: 'as' })
    )
    expect(platform.hostName('press')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.painted('title')).toMatchObject({ marginTop: 0 })
  })

  it('is of level 2 with none, keeps a role it is given, and reports its layout', () => {
    const onLayout = vi.fn()
    renderThemed(
      <>
        <Title data-testid="title" onLayout={onLayout} />
        <Title data-testid="tab" role="tab" aria-level={3} />
      </>
    )
    expect(platform.hostName('title')).toBe(platform.select({ web: 'h2', native: 'View' }))
    expect(platform.hostProps('tab').role).toBe('tab')
    platform.layout('title', { width: 20, height: 10 })
    expect(onLayout).toHaveBeenLastCalledWith({
      nativeEvent: { layout: expect.objectContaining({ width: 20, height: 10 }) },
    })
  })
})
