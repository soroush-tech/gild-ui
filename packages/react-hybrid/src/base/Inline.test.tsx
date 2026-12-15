import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { BaseInline } from './Inline'

const Box = styled(BaseInline, { label: 'Box' })({ opacity: 0.5 })

describe('BaseInline', () => {
  it('is a `span` on the web, which may sit in a line of text, and the platform view on a phone', () => {
    renderThemed(
      <Box data-testid="box" aria-label="Box">
        Text
      </Box>
    )
    expect(platform.hostName('box')).toBe(platform.select({ web: 'span', native: 'View' }))
    expect(platform.hostProps('box')['aria-label']).toBe('Box')
    expect(platform.painted('box')).toMatchObject({ opacity: 0.5 })
    expect(platform.textOf('box')).toBe('Text')
  })

  it('renders the tag `as` names, and reports its layout', () => {
    const onLayout = vi.fn()
    renderThemed(<Box data-testid="box" as="section" onLayout={onLayout} />)
    expect(platform.hostName('box')).toBe(platform.select({ web: 'section', native: 'View' }))
    platform.layout('box', { width: 20, height: 10 })
    expect(onLayout).toHaveBeenLastCalledWith({
      nativeEvent: { layout: expect.objectContaining({ width: 20, height: 10 }) },
    })
  })
})
