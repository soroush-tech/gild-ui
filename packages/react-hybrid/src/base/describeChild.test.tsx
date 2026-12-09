import { render, screen } from '@testing-library/react'
import { platform } from '../../test/platform'
import { describeChild, nativeRole } from '.'

const options = { id: 'tip', descriptionId: 'tip-description', text: 'Saves the file' }

describe('describeChild', () => {
  it('points at the shown element on the web, and gives a text as the hint on a phone', () => {
    const shown = describeChild({ ...options, own: 'own', isShown: true, isPersistent: false })
    expect(shown.childProps).toEqual(
      platform.select({
        web: { 'aria-describedby': 'own tip' },
        native: { accessibilityHint: 'Saves the file' },
      })
    )
    expect(shown.element).toBeNull()
    const hidden = describeChild({ ...options, isShown: false, isPersistent: false })
    expect(hidden.childProps['aria-describedby']).toBeUndefined()
  })

  it('describes by a hidden copy that is always there, on the web, when persistent', () => {
    const { childProps, element } = describeChild({
      ...options,
      isShown: false,
      isPersistent: true,
    })
    render(<>{element}</>)
    platform.select({
      web: () => {
        expect(childProps['aria-describedby']).toBe('tip-description')
        expect(document.getElementById('tip-description')!.textContent).toBe('Saves the file')
      },
      native: () => expect(element).toBeNull(),
    })()
  })

  it('gives a phone no hint for a title that is not text', () => {
    const { childProps } = describeChild({
      ...options,
      text: <span data-testid="node">Saves</span>,
      isShown: true,
      isPersistent: false,
    })
    expect(childProps).toEqual(platform.select({ web: { 'aria-describedby': 'tip' }, native: {} }))
    expect(screen.queryByTestId('node')).toBeNull()
  })
})

describe('nativeRole', () => {
  it('tells a phone the roles it lacks as the nearest it has', () => {
    expect(nativeRole('menuitemradio')).toBe(
      platform.select({ web: 'menuitemradio', native: 'radio' })
    )
    expect(nativeRole('menuitemcheckbox')).toBe(
      platform.select({ web: 'menuitemcheckbox', native: 'checkbox' })
    )
    expect(nativeRole('listbox')).toBe(platform.select({ web: 'listbox', native: 'list' }))
    expect(nativeRole('menuitem')).toBe('menuitem')
    expect(nativeRole(undefined)).toBeUndefined()
  })
})
