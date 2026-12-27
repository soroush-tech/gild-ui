import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { Image, Pressable, Text, TextInput, View } from 'react-native'
import { ThemeProvider } from '@umber-style/react-native'
import { darkTheme } from '@gild-ui/core/theme'
import { View as GildView } from '../View'
import { call, hostProps, painted } from '#react-native-stand-in'
import { hostOf, styled } from './styled.native'

// A component of the app's own, with a default style and a slot of its own.
const Action = ({
  startIcon,
  children,
  ...props
}: {
  startIcon?: ReactNode
  children?: ReactNode
}) => (
  <Pressable role="button" style={{ borderWidth: 1 }} {...props}>
    {startIcon}
    {children}
  </Pressable>
)

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

describe('the base elements', () => {
  it.each([
    ['div', View],
    ['section', View],
    ['ul', View],
    ['span', Text],
    ['p', Text],
    ['h3', Text],
    ['button', Pressable],
    ['input', TextInput],
    ['textarea', TextInput],
    ['img', Image],
  ])('is what a `%s` is on a phone', (tag, host) => {
    expect(hostOf(tag)).toBe(host)
  })

  it('is the component itself for a component', () => {
    expect(hostOf(Pressable)).toBe(Pressable)
  })
})

describe('styled', () => {
  const Box = styled('div', { label: 'Box' })({ padding: 4 })

  it('renders the base element, with the styles as real values', () => {
    renderThemed(<Box data-testid="box" />)
    expect(painted('box')).toEqual({ padding: 4 })
  })

  it('works without options', () => {
    const Bare = styled('div')()
    renderThemed(<Bare data-testid="bare" />)
    expect(hostProps('bare').testID).toBe('bare')
  })

  it('names the view by `data-testid`, or by `testID`, which wins', () => {
    renderThemed(
      <>
        <Box data-testid="web" />
        <Box testID="native" data-testid="web-too" />
      </>
    )
    expect(hostProps('web').testID).toBe('web')
    expect(hostProps('native').testID).toBe('native')
  })

  it('passes `aria-*`, `role` and the props the platform knows, and not `className`', () => {
    renderThemed(
      <Box data-testid="box" aria-label="x" role="group" accessibilityHint="hint" className="c" />
    )
    expect(hostProps('box')).toMatchObject({
      'aria-label': 'x',
      role: 'group',
      accessibilityHint: 'hint',
    })
    expect(hostProps('box')).not.toHaveProperty('className')
  })

  it('passes `data-*` as one `dataSet`, over the `dataSet` given, and `data-testid` as `testID`', () => {
    const Filtered = styled('div', { shouldForwardProp: (prop) => prop !== 'title' })()
    renderThemed(
      <>
        <Box data-testid="box" data-source-line="12" dataSet={{ kept: 'k' }} />
        <Filtered data-testid="filtered" data-source-line="3" />
        <GildView data-testid="component" data-source-line="7" />
      </>
    )
    expect(hostProps('box')).toMatchObject({
      testID: 'box',
      dataSet: { kept: 'k', sourceLine: '12' },
    })
    expect(hostProps('box')).not.toHaveProperty('data-source-line')
    expect(hostProps('filtered').dataSet).toEqual({ sourceLine: '3' })
    expect(hostProps('component')).toMatchObject({
      testID: 'component',
      dataSet: { sourceLine: '7' },
    })
  })

  it('applies the filter of a component to the props the web knows, and not to the others', () => {
    const Filtered = styled('div', { shouldForwardProp: (prop) => prop !== 'title' })()
    renderThemed(<Filtered data-testid="filtered" title="t" id="i" accessibilityHint="h" />)
    expect(hostProps('filtered')).not.toHaveProperty('title')
    expect(hostProps('filtered')).toMatchObject({ id: 'i', accessibilityHint: 'h' })
  })

  it('takes a tag in `as`, and says a heading to the screen reader', () => {
    renderThemed(
      <>
        <Box data-testid="heading" as="h2" />
        <Box data-testid="plain" as="span" />
        <Box data-testid="given" as="h2" role="note" />
        <Box data-testid="component" as={Pressable} />
        <Box data-testid="self" />
      </>
    )
    expect(hostProps('heading').role).toBe('heading')
    expect(hostProps('plain').role).toBeUndefined()
    expect(hostProps('given').role).toBe('note')
    expect(document.querySelectorAll('[data-host="Text"]')).toHaveLength(3)
    expect(document.querySelector('[data-testid="component"]')?.getAttribute('data-host')).toBe(
      'Pressable'
    )
    expect(hostProps('self').role).toBeUndefined()
  })

  it('takes a heading tag of its own as a heading', () => {
    const Title = styled('h1')()
    renderThemed(<Title data-testid="title" />)
    expect(hostProps('title').role).toBe('heading')
  })

  it('turns `onClick` into `onPress`, unless there is an `onPress`', () => {
    const onClick = vi.fn()
    const onPress = vi.fn()
    renderThemed(
      <>
        <Box data-testid="click" onClick={onClick} />
        <Box data-testid="press" onClick={onClick} onPress={onPress} />
      </>
    )
    call('click', 'onPress')
    call('press', 'onPress')
    expect(onClick).toHaveBeenCalledOnce()
    expect(onPress).toHaveBeenCalledOnce()
  })

  it('follows a list of styles a function returns, the later one winning', () => {
    const Listed = styled('div')(() => [{ opacity: 1, padding: 1 }, null, [{ opacity: 0.5 }]])
    renderThemed(<Listed data-testid="listed" />)
    expect(painted('listed')).toEqual({ opacity: 0.5, padding: 1 })
  })
})

describe('a component as the target, as the web compiles one', () => {
  it('gives the component a tag in `as`, and makes it once for each component', () => {
    const Probe = vi.fn((_props: { as?: string }) => null)
    const First = styled(Probe)()
    const Second = styled(Probe)({ opacity: 0.5 })
    renderThemed(
      <>
        <First as="section" />
        <Second />
      </>
    )
    expect(Probe.mock.calls[0][0]).toMatchObject({ as: 'section' })
    expect(Probe.mock.calls[1][0]).not.toHaveProperty('as')
  })

  it('takes both filters of a styled component styled again', () => {
    const Inner = styled('div', { shouldForwardProp: (prop) => prop !== 'tone' })()
    const Outer = styled(Inner, { shouldForwardProp: (prop) => prop !== 'aria-label' })()
    renderThemed(<Outer data-testid="both" tone="x" aria-label="y" aria-hidden />)
    expect(hostProps('both')).not.toHaveProperty('tone')
    expect(hostProps('both')).not.toHaveProperty('aria-label')
    expect(hostProps('both')['aria-hidden']).toBe(true)
  })

  it('leaves a text inside a text the color of the text around it', () => {
    const Inline = styled('span')()
    renderThemed(
      <Inline data-testid="outer">
        <Inline data-testid="inner" />
      </Inline>
    )
    expect(painted('outer').color).toBe(darkTheme.text.initial)
    // The inner text's own style, last of its list, sets no color: it follows the text around it.
    expect(hostProps('inner').style.at(-1)).toEqual({})
  })
})

describe('a component as the target', () => {
  it('takes the props of the component, and leaves its own defaults', () => {
    const Wide = styled(Action)({ minWidth: 100 })
    renderThemed(
      <Wide data-testid="wide" startIcon={<Text testID="icon" />}>
        Go
      </Wide>
    )
    expect(hostProps('wide').role).toBe('button')
    expect(hostProps('icon')).toBeDefined()
    expect(painted('wide')).toMatchObject({ minWidth: 100 })
  })

  it('takes the style props of View', () => {
    const Card = styled(GildView)({ opacity: 0.5 })
    renderThemed(<Card data-testid="card" p={2} bg="paper" />)
    renderThemed(<GildView data-testid="plain" p={2} bg="paper" />)
    expect(painted('card')).toEqual({ ...painted('plain'), opacity: 0.5 })
    expect(painted('card')).toMatchObject({ padding: 16 })
  })

  it('passes what its own filter lets through, and not `nestedText`', () => {
    const Probe = vi.fn((_props: { tone?: string; variant?: string }) => null)
    const Filtered = styled(Probe, { shouldForwardProp: (prop) => prop !== 'tone' })()
    renderThemed(<Filtered tone="x" variant="v" />)
    const props = Probe.mock.lastCall?.[0]
    expect(props).toMatchObject({ variant: 'v' })
    expect(props).not.toHaveProperty('tone')
    expect(props).not.toHaveProperty('nestedText')
    expect(props).not.toHaveProperty('role')
  })

  it('still passes a native element only the props the platform knows', () => {
    const Picture = styled(Image)<{ variant?: string }>()
    renderThemed(<Picture data-testid="picture" variant="v" accessibilityLabel="a" />)
    expect(hostProps('picture')).not.toHaveProperty('variant')
    expect(hostProps('picture').accessibilityLabel).toBe('a')
  })
})

describe('a text input', () => {
  const Field = styled('input')()
  const Area = styled('textarea')()
  const keyboards = { email: 'email-address', number: 'numeric', tel: 'phone-pad', url: 'url' }

  it('is editable, and not a password or a multiline, unless it says so', () => {
    renderThemed(<Field data-testid="field" />)
    expect(hostProps('field')).toMatchObject({ editable: true })
    expect(hostProps('field').secureTextEntry).toBeUndefined()
    expect(hostProps('field').multiline).toBeUndefined()
    expect(hostProps('field').keyboardType).toBeUndefined()
    expect(hostProps('field').numberOfLines).toBeUndefined()
  })

  it.each(Object.entries(keyboards))('has the keyboard of the type `%s`', (type, keyboard) => {
    renderThemed(<Field data-testid="field" type={type} />)
    expect(hostProps('field').keyboardType).toBe(keyboard)
  })

  it('hides a password, and takes no keyboard for a type it does not know', () => {
    renderThemed(
      <>
        <Field data-testid="password" type="password" />
        <Field data-testid="text" type="text" />
      </>
    )
    expect(hostProps('password').secureTextEntry).toBe(true)
    expect(hostProps('text').keyboardType).toBeUndefined()
  })

  it('is not editable when disabled or read only', () => {
    renderThemed(
      <>
        <Field data-testid="off" disabled />
        <Field data-testid="readonly" readOnly />
      </>
    )
    expect(hostProps('off').editable).toBe(false)
    expect(hostProps('readonly').editable).toBe(false)
  })

  it('is multiline as a textarea, with the number of lines of `rows`', () => {
    renderThemed(<Area data-testid="area" rows={4} />)
    expect(hostProps('area')).toMatchObject({ multiline: true, numberOfLines: 4 })
  })

  it('is multiline as an input given the tag of a textarea in `as`', () => {
    renderThemed(<Field data-testid="area" as="textarea" />)
    expect(hostProps('area').multiline).toBe(true)
  })

  it('gives `onChange` an event with `target.value`, and nothing without a handler', () => {
    const onChange = vi.fn()
    renderThemed(
      <>
        <Field data-testid="field" onChange={onChange} />
        <Field data-testid="bare" />
      </>
    )
    call('field', 'onChange', { nativeEvent: { text: 'abc' } })
    expect(onChange.mock.calls[0][0]).toMatchObject({
      target: { value: 'abc' },
      currentTarget: { value: 'abc' },
      nativeEvent: { text: 'abc' },
    })
    expect(hostProps('bare').onChange).toBeUndefined()
  })
})
