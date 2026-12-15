import type { ComponentType } from 'react'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { BasePressable, BaseView } from '.'

// A box takes any attribute of the web here, as the tag given as `as` does.
const Box = styled(BaseView, { label: 'Box' })() as unknown as ComponentType<
  Record<string, unknown>
>
const Button = styled(BasePressable)()

describe('the roles a phone is told', () => {
  it.each([
    ['nav', 'navigation'],
    ['ul', 'list'],
    ['ol', 'list'],
    ['li', 'listitem'],
  ])('says <%s> is a %s on a phone, which the web knows from the tag', (tag, role) => {
    renderThemed(<Box data-testid="box" as={tag} />)
    expect(platform.hostName('box')).toBe(platform.select({ web: tag, native: 'View' }))
    expect(platform.hostProps('box').role).toBe(platform.select({ web: undefined, native: role }))
  })

  it('keeps a role of its own, and a pressable is a button whatever its tag', () => {
    renderThemed(
      <>
        <Box data-testid="tabs" as="ul" role="tablist" />
        <Button data-testid="item" as="li" />
      </>
    )
    expect(platform.hostProps('tabs').role).toBe('tablist')
    expect(platform.hostProps('item').role).toBe(
      platform.select({ web: 'button', native: 'button' })
    )
  })

  it('tells a phone that the current item is selected', () => {
    renderThemed(
      <>
        <Button data-testid="current" aria-current="page" />
        <Button data-testid="other" aria-current={false} />
        <Button data-testid="off" aria-current="false" />
        <Button data-testid="own" aria-current="page" aria-selected={false} />
      </>
    )
    expect(platform.hostProps('current')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-current': 'page' },
        native: { 'aria-selected': true },
      })
    )
    expect(platform.hostProps('current')['aria-current']).toBe(
      platform.select({ web: 'page', native: undefined })
    )
    expect(platform.hostProps('other')['aria-selected']).toBeUndefined()
    expect(platform.hostProps('off')['aria-selected']).toBeUndefined()
    expect(platform.hostProps('own')['aria-selected']).toBe(
      platform.select<unknown>({ web: 'false', native: false })
    )
  })
})
