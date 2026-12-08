import { fireEvent, screen } from '@testing-library/react'
import { useRef, type ComponentType } from 'react'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { BasePressable, BaseTextInput, BaseView, keepFocusProps, useFieldFrame } from '.'

const Button = styled(BasePressable)()
const Frame = styled(BaseView)() as unknown as ComponentType<Record<string, unknown>>
const Field = styled(BaseTextInput)() as unknown as ComponentType<Record<string, unknown>>

describe('keepFocusProps', () => {
  it('keeps a press of the mouse from moving the focus on the web, and is nothing on a phone', () => {
    renderThemed(<Button data-testid="step" {...keepFocusProps} />)
    const isKept = platform.select({
      web: () => !fireEvent.mouseDown(screen.getByTestId('step')),
      native: () => keepFocusProps.onMouseDown === undefined,
    })()
    expect(isKept).toBe(true)
  })
})

describe('useFieldFrame', () => {
  function FieldInFrame() {
    const ref = useRef<HTMLInputElement>(null)
    return (
      <Frame data-testid="frame" {...useFieldFrame(ref)}>
        <Field data-testid="field" ref={ref} />
        <Button data-testid="control" />
      </Frame>
    )
  }

  it('puts the focus in the field on a press of the frame on the web, and is nothing on a phone', () => {
    renderThemed(<FieldInFrame />)
    const presses = platform.select({
      web: () => {
        // On the field itself, the press is the field's own: its caret.
        const onField = fireEvent.mouseDown(screen.getByTestId('field'))
        const onControl = fireEvent.mouseDown(screen.getByTestId('control'))
        return [onField, onControl, document.activeElement === screen.getByTestId('field')]
      },
      native: () => [platform.hostProps('frame').onMouseDown === undefined],
    })()
    expect(presses).toEqual(platform.select({ web: [true, false, true], native: [true] }))
  })
})
