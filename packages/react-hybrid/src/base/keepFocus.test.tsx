import { fireEvent, screen } from '@testing-library/react'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { BasePressable, keepFocusProps } from '.'

const Button = styled(BasePressable)()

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
