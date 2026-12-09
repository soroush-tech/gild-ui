import { createRef, useContext, type ComponentType } from 'react'
import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { ColorScope } from './ColorScope'
import { useColorScope } from './scopeColor'
import { FormHost } from './FormHost'
import { FormSubmitContext } from './FormSubmitContext'
import { HiddenInput } from './HiddenInput'
import { BasePressable } from './Pressable'
import { BaseText } from './Text'
import { BaseTextInput } from './TextInput'

// The seams of the form fields, each as a component styles it: Gild UI's `styled` maps what a phone
// reads differently.
const Form = styled(FormHost, { label: 'Form' })()
const Field = styled(BaseTextInput)() as unknown as ComponentType<Record<string, unknown>>
const Label = styled(BaseText)()
const Button = styled(BasePressable)()

/** A submit button as a component writes it: the form's submit on a phone, the element's own on the web. */
function Submit() {
  const form = useContext(FormSubmitContext)
  return <Button data-testid="submit" type="submit" onClick={(event) => form?.submit(event)} />
}

describe('FormHost', () => {
  it('is a form on the web and a view with the role of one on a phone', () => {
    renderThemed(
      <Form data-testid="form" id="signup" noValidate>
        <Label>Sign up</Label>
      </Form>
    )
    expect(platform.hostName('form')).toBe(platform.select({ web: 'form', native: 'View' }))
    expect(platform.hostProps('form')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'signup', novalidate: '' },
        native: { id: 'signup', role: 'form' },
      })
    )
    expect(platform.hostProps('form')).not.toHaveProperty('noValidate')
  })

  it('is submitted by a submit button in it, once', () => {
    const onSubmit = vi.fn((event: { preventDefault?: () => void }) => event.preventDefault?.())
    renderThemed(
      <Form data-testid="form" onSubmit={onSubmit}>
        <Submit />
      </Form>
    )
    platform.press('submit')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('is submitted by nothing with no listener, and gives a control outside it no submit', () => {
    const seen: unknown[] = []
    function Reader() {
      seen.push(useContext(FormSubmitContext))
      return null
    }
    renderThemed(
      <>
        <Form data-testid="form">
          <Submit />
        </Form>
        <Reader />
      </>
    )
    platform.select({
      // The browser would leave the page: the test keeps it.
      web: () => {},
      native: () => platform.press('submit'),
    })()
    expect(seen).toEqual([null])
  })
})

describe('HiddenInput', () => {
  it('is a hidden field on the web, and nothing on a phone', () => {
    const { container } = render(<HiddenInput name="age" value={3} />)
    expect(container.innerHTML).toBe(
      platform.select({ web: '<input type="hidden" value="3" name="age">', native: '' })
    )
  })
})

describe('ColorScope', () => {
  it('gives a text with no colour of its own its colour on a phone, as the web inherits it', () => {
    const seen: (string | undefined)[] = []
    function Reader() {
      seen.push(useColorScope())
      return null
    }
    renderThemed(
      <ColorScope color="#123456">
        <Label data-testid="scoped">Scoped</Label>
        <ColorScope>
          <Reader />
        </ColorScope>
      </ColorScope>
    )
    expect(seen).toEqual([platform.select({ web: undefined, native: '#123456' })])
    const scoped = platform.painted('scoped').color
    expect(scoped).toBe(platform.select({ web: scoped, native: '#123456' }))
  })

  it('leaves the theme its text colour outside a scope', () => {
    renderThemed(<Label data-testid="plain">Plain</Label>)
    const plain = platform.painted('plain').color
    expect(plain).toBe(
      platform.select({ web: plain, native: darkTheme.text.initial.toLowerCase() })
    )
  })
})

describe('BaseTextInput', () => {
  it('is a field with the props each platform names', () => {
    renderThemed(
      <Field
        data-testid="field"
        id="email"
        name="email"
        required
        type="password"
        value={42}
        inputSize={3}
        autoComplete="current-password"
        placeholderTextColor="#ff0000"
        accessibilityLabel="Email"
        accessibilityHint="Your work address"
        accessibilityLabelledBy="email-label"
      />
    )
    expect(platform.hostProps('field')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {
          id: 'email',
          name: 'email',
          required: '',
          type: 'password',
          value: '42',
          size: '3',
          autocomplete: 'current-password',
        },
        native: {
          id: 'email',
          secureTextEntry: true,
          editable: true,
          value: '42',
          autoComplete: 'current-password',
          placeholderTextColor: '#ff0000',
          accessibilityLabel: 'Email',
          accessibilityHint: 'Your work address',
          accessibilityLabelledBy: 'email-label',
        },
      })
    )
    const names = Object.keys(platform.hostProps('field'))
    for (const name of platform.select({
      web: ['placeholdertextcolor', 'accessibilitylabel', 'accessibilityhint'],
      native: ['name', 'required', 'inputSize', 'size'],
    }))
      expect(names).not.toContain(name)
  })

  it('leaves out an autofill hint a phone does not know', () => {
    renderThemed(<Field data-testid="field" autoComplete="on" />)
    expect(platform.hostProps('field').autoComplete).toBe(
      platform.select({ web: undefined, native: undefined })
    )
    expect(platform.hostProps('field').autocomplete).toBe(
      platform.select({ web: 'on', native: undefined })
    )
  })

  it('gives `onKeyDown` the key, and the return key of a field of one line', () => {
    // A handler may stop what the key does, on both platforms.
    const onKeyDown = vi.fn((event: { key: string; preventDefault: () => void }) =>
      event.preventDefault()
    )
    const onSubmitEditing = vi.fn()
    renderThemed(
      <Field data-testid="field" onKeyDown={onKeyDown} onSubmitEditing={onSubmitEditing} />
    )
    platform.keyDown('field', 'Backspace')
    platform.submitEditing('field')
    expect(onKeyDown.mock.calls.map(([event]) => event.key)).toEqual(['Backspace', 'Enter'])
    // The return key is a key down on the web, and the web has no submit of a field of its own.
    expect(onSubmitEditing).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
  })

  it('gives `onKeyDown` one Enter for one press of the return key, and Enter in a field of lines', () => {
    const onKeyDown = vi.fn()
    renderThemed(
      <>
        <Field data-testid="field" onKeyDown={onKeyDown} />
        <Field data-testid="area" as="textarea" onKeyDown={onKeyDown} />
      </>
    )
    // A phone reports the return key of a field of one line as a key press (iOS) and as its submit.
    platform.select({
      web: () => platform.submitEditing('field'),
      native: () => {
        platform.keyDown('field', 'Enter')
        platform.submitEditing('field')
      },
    })()
    expect(onKeyDown).toHaveBeenCalledOnce()
    // A field of lines takes the return key as a new line, which no submit reports.
    platform.keyDown('area', 'Enter')
    expect(onKeyDown.mock.calls.map(([event]) => event.key)).toEqual(['Enter', 'Enter'])
  })

  it('submits a field of one line with no key listener', () => {
    const onSubmitEditing = vi.fn()
    renderThemed(
      <>
        <Field data-testid="field" onSubmitEditing={onSubmitEditing} />
        <Field data-testid="plain" />
      </>
    )
    platform.submitEditing('field')
    platform.submitEditing('plain')
    expect(onSubmitEditing).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
    expect(platform.hostProps('plain')).not.toHaveProperty('onSubmitEditing')
    expect(platform.hostProps('plain')).not.toHaveProperty('onKeyPress')
  })

  it("steps by a phone's screen reader with `onAdjust`, and by the wheel on the web", () => {
    const onAdjust = vi.fn()
    const onWheelStep = vi.fn()
    renderThemed(<Field data-testid="field" onAdjust={onAdjust} onWheelStep={onWheelStep} />)
    expect(platform.hostProps('field').accessibilityActions).toEqual(
      platform.select({
        web: undefined,
        native: [{ name: 'increment' }, { name: 'decrement' }],
      })
    )
    platform.screenReaderAction('field', 'increment')
    platform.screenReaderAction('field', 'decrement')
    expect(onAdjust.mock.calls).toEqual(platform.select({ web: [], native: [[1], [-1]] }))
    // The wheel steps only a field with the focus.
    platform.wheel('field', -1)
    platform.focus('field')
    platform.wheel('field', -1)
    platform.wheel('field', 1)
    expect(onWheelStep.mock.calls).toEqual(platform.select({ web: [[1], [-1]], native: [] }))
  })

  it('stops stepping by the wheel when its listener goes', () => {
    const onWheelStep = vi.fn()
    const { rerender } = renderThemed(<Field data-testid="field" onWheelStep={onWheelStep} />)
    rerender(<Field data-testid="field" />)
    platform.focus('field')
    platform.wheel('field', -1)
    expect(onWheelStep).not.toHaveBeenCalled()
  })

  it('is the element `host` names, with the props mapped', () => {
    const seen: Record<string, unknown>[] = []
    const Host = (props: Record<string, unknown>) => {
      seen.push(props)
      return null
    }
    renderThemed(<Field data-testid="field" host={Host} disabled />)
    expect(seen.at(-1)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'data-testid': 'field', disabled: true },
        native: { testID: 'field', editable: false },
      })
    )
  })

  it('gives its ref the element', () => {
    const ref = createRef<unknown>()
    renderThemed(<Field data-testid="field" ref={ref} />)
    // A phone's stand-in holds no element: its host is given the ref.
    expect(
      platform.select({ web: ref.current, native: platform.hostProps('field').ref })
    ).toBeTruthy()
  })

  describe('growing with its text', () => {
    // jsdom lays nothing out: the lines and the text's height are given.
    const metrics = (lineHeight: string, scrollHeight: number) => {
      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        lineHeight,
        fontSize: '10px',
        paddingTop: '2px',
        paddingBottom: '2px',
      } as CSSStyleDeclaration)
      vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight)
    }
    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('takes the height of its text between its rows, and scrolls beyond them', () => {
      metrics('20px', 100)
      const onChange = vi.fn()
      renderThemed(
        <Field
          data-testid="field"
          as="textarea"
          autoResize
          minRows={2}
          maxRows={3}
          onChange={onChange}
        />
      )
      platform.type('field', 'More text')
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { style: 'height: 64px; overflow: auto;' },
          native: { multiline: true },
        })
      )
    })

    it('takes the height of its text with no bounds, from its font size with no line height', () => {
      metrics('normal', 30)
      renderThemed(<Field data-testid="field" as="textarea" autoResize />)
      platform.type('field', 'Text')
      expect(platform.hostProps('field').style).toEqual(
        platform.select<unknown>({ web: 'height: 30px; overflow: hidden;', native: [] })
      )
    })
  })
})
