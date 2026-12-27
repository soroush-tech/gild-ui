import type { ComponentType } from 'react'
import { fireEvent, screen } from '@testing-library/react'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { styled } from '../style/styled'
import { BasePressable, BaseText } from '.'

// The press contract of `BasePressable` and the link form of `BaseText`, as a component styles them.
const Press = styled(BasePressable)() as unknown as ComponentType<Record<string, unknown>>
const Label = styled(BaseText)() as unknown as ComponentType<Record<string, unknown>>

/** Holds a key back: the web's key event; a phone's hardware key event has nothing to hold back. */
const prevent = (event: { preventDefault?: () => void }) => event.preventDefault?.()

beforeEach(() => {
  platform.opened()
})

describe('BasePressable', () => {
  it('is a button on the web and the platform pressable on a phone, a button to the screen reader', () => {
    renderThemed(<Press data-testid="press">Press</Press>)
    expect(platform.hostName('press')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('press')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'button' },
        native: { role: 'button' },
      })
    )
  })

  it('tells its layout, as a view does', () => {
    const onLayout = vi.fn()
    renderThemed(<Press data-testid="press" onLayout={onLayout} />)
    platform.layout('press', { x: 4, y: 2, width: 30, height: 20 })
    expect(onLayout).toHaveBeenLastCalledWith({
      nativeEvent: { layout: { x: 4, y: 2, width: 30, height: 20 } },
    })
  })

  it('keeps the type it is given, and gives it to a button only', () => {
    renderThemed(
      <>
        <Press data-testid="submit" type="submit" />
        <Press data-testid="box" as="div" type="submit" disabled />
      </>
    )
    expect(platform.hostProps('submit').type).toBe(
      platform.select({ web: 'submit', native: undefined })
    )
    expect(platform.hostProps('box').type).toBeUndefined()
  })

  it('is the element `as` names on the web, and the platform pressable whatever the tag on a phone', () => {
    renderThemed(<Press data-testid="item" as="li" />)
    expect(platform.hostName('item')).toBe(platform.select({ web: 'li', native: 'Pressable' }))
  })

  it('makes any other element a button to the keyboard on the web', () => {
    const onClick = vi.fn()
    const onKeyDown = vi.fn()
    const onKeyUp = vi.fn()
    renderThemed(
      <Press data-testid="box" as="div" onClick={onClick} onKeyDown={onKeyDown} onKeyUp={onKeyUp} />
    )
    expect(platform.hostProps('box')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { role: 'button', tabindex: '0' },
        native: { role: 'button' },
      })
    )
    platform.key('box', 'Enter')
    platform.key('box', ' ')
    platform.key('box', 'a')
    // The web clicks it on Enter and on Space; a phone's keys reach the handlers only.
    expect(onClick).toHaveBeenCalledTimes(platform.select({ web: 2, native: 0 }))
    expect(onKeyDown).toHaveBeenCalledTimes(3)
    expect(onKeyUp).toHaveBeenCalledTimes(3)
  })

  it('leaves a key its own handler prevented, as a button does', () => {
    const onClick = vi.fn()
    renderThemed(<Press data-testid="box" as="div" onClick={onClick} onKeyDown={prevent} />)
    platform.key('box', 'Enter')
    platform.key('box', ' ')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps a role and a tab stop of its own', () => {
    renderThemed(<Press data-testid="tab" as="div" role="tab" tabIndex={-1} />)
    expect(platform.hostProps('tab')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { role: 'tab', tabindex: '-1' },
        native: { role: 'tab', tabIndex: -1 },
      })
    )
  })

  it('is not pressed while disabled, by the pointer or the keys', () => {
    const onClick = vi.fn()
    renderThemed(
      <>
        <Press data-testid="button" disabled onClick={onClick} />
        <Press data-testid="box" as="div" disabled onClick={onClick} />
      </>
    )
    platform.select({
      web: () => {
        platform.press('button')
        platform.press('box')
        platform.key('box', 'Enter')
        platform.key('box', ' ')
        expect(onClick).not.toHaveBeenCalled()
        expect(platform.hostProps('box')).toMatchObject({ 'aria-disabled': 'true', tabindex: '-1' })
        expect(platform.hostProps('button')).toHaveProperty('disabled')
      },
      // The platform's pressable takes `disabled` itself, and calls nothing while it holds.
      native: () => expect(platform.hostProps('box').disabled).toBe(true),
    })()
  })

  it('leaves the keyboard order with `focusable={false}`, and still presses', () => {
    const onClick = vi.fn()
    renderThemed(<Press data-testid="step" focusable={false} onClick={onClick} />)
    platform.press('step')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(platform.hostProps('step')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { tabindex: '-1' },
        native: { focusable: false },
      })
    )
  })

  it('tells a press going in and out, with where it went in', () => {
    const onPressIn = vi.fn()
    const onPressOut = vi.fn()
    const onPointerDown = vi.fn()
    renderThemed(
      <Press
        data-testid="press"
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPointerDown={onPointerDown}
      />
    )
    platform.pressIn('press')
    platform.pressOut('press')
    // A press that never went in does not come out.
    platform.pressOut('press')
    expect(onPressIn).toHaveBeenCalledTimes(1)
    expect(onPressIn.mock.lastCall?.[0].nativeEvent).toMatchObject({ locationX: 0, locationY: 0 })
    expect(onPressOut).toHaveBeenCalledTimes(platform.select({ web: 1, native: 2 }))
    expect(onPointerDown).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
  })

  it('tells no press of another button or of a disabled one, and ends a press that leaves it, on the web', () => {
    const onPressIn = vi.fn()
    const onPressOut = vi.fn()
    const handlers = { onPointerUp: vi.fn(), onPointerLeave: vi.fn(), onPointerCancel: vi.fn() }
    renderThemed(
      <>
        <Press data-testid="press" onPressIn={onPressIn} onPressOut={onPressOut} {...handlers} />
        <Press data-testid="off" disabled onPressIn={onPressIn} />
        <Press data-testid="plain" />
      </>
    )
    platform.select({
      web: () => {
        fireEvent.pointerDown(screen.getByTestId('press'), { button: 2 })
        platform.pressIn('off')
        platform.pressIn('plain')
        platform.pressOut('plain')
        expect(onPressIn).not.toHaveBeenCalled()
        platform.pressIn('press')
        fireEvent.pointerLeave(screen.getByTestId('press'))
        platform.pressIn('press')
        fireEvent.pointerCancel(screen.getByTestId('press'))
        expect(onPressOut).toHaveBeenCalledTimes(2)
        expect(handlers.onPointerLeave).toHaveBeenCalledTimes(1)
        expect(handlers.onPointerCancel).toHaveBeenCalledTimes(1)
      },
      native: () => expect(platform.hostName('press')).toBe('Pressable'),
    })()
  })

  describe('with `href`', () => {
    it('is an anchor on the web, with the `rel` a new tab needs, and a link on a phone', () => {
      renderThemed(<Press data-testid="link" href="https://example.com" target="_blank" />)
      expect(platform.hostName('link')).toBe(platform.select({ web: 'a', native: 'Pressable' }))
      expect(platform.hostProps('link')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { href: 'https://example.com', target: '_blank', rel: 'noopener noreferrer' },
          native: { role: 'link' },
        })
      )
      expect(platform.hostProps('link').type).toBeUndefined()
    })

    it('opens its address after `onClick`, unless `onClick` prevented it', () => {
      const order: string[] = []
      const onClick = vi.fn(() => order.push(`click ${platform.opened().length}`))
      const { rerender } = renderThemed(
        <Press data-testid="link" href="https://example.com" onClick={onClick} />
      )
      platform.press('link')
      expect(order).toEqual(['click 0'])
      expect(platform.opened()).toEqual(['https://example.com'])
      rerender(
        <Press
          data-testid="link"
          href="https://example.com"
          onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
        />
      )
      platform.press('link')
      expect(platform.opened()).toEqual([])
    })

    it('opens its address with no `onClick`', () => {
      renderThemed(<Press data-testid="link" href="/docs" />)
      platform.press('link')
      expect(platform.opened()).toEqual(['/docs'])
    })
  })

  it('is a toggle button that is checked on a phone, for `aria-pressed`', () => {
    renderThemed(
      <>
        <Press data-testid="on" aria-pressed />
        <Press data-testid="off" aria-pressed="false" />
        <Press data-testid="mixed" aria-pressed="mixed" />
      </>
    )
    expect(platform.hostProps('on')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'aria-pressed': 'true' },
        native: { role: 'togglebutton', 'aria-checked': true },
      })
    )
    expect(platform.hostProps('off')['aria-checked']).toBe(
      platform.select({ web: undefined, native: false })
    )
    expect(platform.hostProps('mixed')['aria-checked']).toBe(
      platform.select({ web: undefined, native: 'mixed' })
    )
  })
})

describe('BaseText with `href`', () => {
  it('is a link that opens its address on a press', () => {
    const onClick = vi.fn()
    renderThemed(
      <Label data-testid="link" as="a" href="/docs" onClick={onClick}>
        Docs
      </Label>
    )
    expect(platform.hostName('link')).toBe(platform.select({ web: 'a', native: 'Text' }))
    expect(platform.hostProps('link')).toMatchObject(
      platform.select<Record<string, unknown>>({ web: { href: '/docs' }, native: { role: 'link' } })
    )
    platform.press('link')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(platform.opened()).toEqual(['/docs'])
  })
})
