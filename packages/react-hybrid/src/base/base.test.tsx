import { createRef, type ComponentType } from 'react'
import { render, screen, within } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { hostsOf, painted } from '#react-native-stand-in'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { styled } from '../style/styled'
import {
  BaseImage,
  BasePortal,
  BasePressable,
  BaseScrollView,
  BaseText,
  BaseTextInput,
  BaseView,
  PortalHost,
} from '.'

// Each base element as a component styles it: Gild UI's `styled` maps what a phone reads differently.
// A box takes any attribute of the web here, as the tag given as `as` does.
const Box = styled(BaseView, { label: 'Box' })() as unknown as ComponentType<
  Record<string, unknown>
>
const Label = styled(BaseText)()
const Button = styled(BasePressable)()
const Picture = styled(BaseImage)()
const Field = styled(BaseTextInput)()
const Scroller = styled(BaseScrollView)()

describe('the base elements', () => {
  describe('a tag given as `as`', () => {
    it.each([
      ['section', 'section', 'View'],
      ['p', 'p', 'Text'],
      ['button', 'button', 'Pressable'],
      ['input', 'input', 'TextInput'],
    ])('<%s> is a %s on the web and a %s on a phone', (tag, web, native) => {
      renderThemed(<Box data-testid="box" as={tag} />)
      expect(platform.hostName('box')).toBe(platform.select({ web, native }))
    })

    it('says a heading is one on a phone, unless a role of its own is given', () => {
      renderThemed(
        <>
          <Box data-testid="heading" as="h3">
            Title
          </Box>
          <Box data-testid="tab" as="h3" role="tab">
            Tab
          </Box>
        </>
      )
      expect(platform.hostProps('heading').role).toBe(
        platform.select({ web: undefined, native: 'heading' })
      )
      expect(platform.hostProps('tab').role).toBe('tab')
    })

    it('is an image with its source and its description', () => {
      renderThemed(
        <>
          <Box data-testid="photo" as="img" src="/a.png" alt="A photo" />
          <Box data-testid="decoration" as="img" src="/b.png" alt="" />
        </>
      )
      expect(platform.hostName('photo')).toBe(platform.select({ web: 'img', native: 'Image' }))
      expect(platform.hostProps('photo')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { src: '/a.png', alt: 'A photo' },
          native: { source: { uri: '/a.png' }, alt: 'A photo' },
        })
      )
      expect(platform.hostProps('decoration').accessible).toBe(
        platform.select({ web: undefined, native: false })
      )
    })

    it('is a field of many lines for a textarea', () => {
      renderThemed(<Box data-testid="notes" as="textarea" rows={3} />)
      expect(platform.hostName('notes')).toBe(
        platform.select({ web: 'textarea', native: 'TextInput' })
      )
      expect(platform.hostProps('notes')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { rows: '3' },
          native: { multiline: true, numberOfLines: 3, editable: true },
        })
      )
    })
  })

  it('renders a component given as `as`, with the props a platform names', () => {
    const seen: Record<string, unknown>[] = []
    const Recorder = (props: Record<string, unknown>) => {
      seen.push(props)
      return null
    }
    renderThemed(<Box data-testid="custom" as={Recorder} onClick={() => {}} />)
    expect(seen.at(-1)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'data-testid': 'custom' },
        native: { testID: 'custom', onPress: expect.any(Function) },
      })
    )
  })

  it('gives `data-*` as attributes on the web and as one `dataSet` on a phone', () => {
    renderThemed(
      <>
        <Box data-testid="box" data-source-line="12" />
        <Label data-testid="label" data-source-line="3">
          Hi
        </Label>
      </>
    )
    expect(platform.hostProps('box')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'data-source-line': '12' },
        native: { testID: 'box', dataSet: { sourceLine: '12' } },
      })
    )
    expect(platform.hostProps('label')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { 'data-source-line': '3' },
        native: { dataSet: { sourceLine: '3' } },
      })
    )
  })

  it('leaves out a prop given as `undefined`', () => {
    renderThemed(<Box data-testid="box" role={undefined} />)
    expect(Object.keys(platform.hostProps('box'))).not.toContain('role')
  })

  describe('text', () => {
    it('draws one line with an ellipsis, or a clamp of several', () => {
      renderThemed(
        <>
          <Label data-testid="one" lines={1}>
            One
          </Label>
          <Label data-testid="three" lines={3}>
            Three
          </Label>
        </>
      )
      expect(
        platform.select({ web: platform.painted('one'), native: platform.hostProps('one') })
      ).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' },
          native: { numberOfLines: 1, ellipsizeMode: 'tail' },
        })
      )
      expect(
        platform.select({ web: platform.painted('three'), native: platform.hostProps('three') })
      ).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { overflow: 'hidden' },
          native: { numberOfLines: 3 },
        })
      )
    })

    it("takes the theme's text colour, which a text inside another follows", () => {
      renderThemed(
        <Label data-testid="outer">
          Outer <Label data-testid="inner">inner</Label>
        </Label>
      )
      const outer = platform.painted('outer').color
      expect(outer).toBe(
        platform.select({ web: outer, native: darkTheme.text.initial.toLowerCase() })
      )
      expect(platform.painted('inner').color).toBe(
        platform.select({ web: outer, native: undefined })
      )
    })

    it('wraps each run of strings and numbers in a text on a phone', () => {
      renderThemed(
        <>
          <Box data-testid="number">{3}</Box>
          <Box data-testid="mixed">
            Before <Label data-testid="middle">middle</Label> after {1}
          </Box>
          <Box data-testid="elements">
            <Label data-testid="only">only</Label>
          </Box>
          <Box data-testid="after">
            <Label data-testid="first">first</Label> then
          </Box>
        </>
      )
      expect(platform.textOf('number')).toBe('3')
      expect(platform.textOf('mixed')).toBe('Before middle after 1')
      expect(platform.textOf('elements')).toBe('only')
      expect(platform.textOf('after')).toBe('first then')
    })
  })

  it('is pressed', () => {
    const onClick = vi.fn()
    renderThemed(
      <Button data-testid="button" onClick={onClick}>
        Press
      </Button>
    )
    platform.press('button')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(platform.hostName('button')).toBe(
      platform.select({ web: 'button', native: 'Pressable' })
    )
    expect(platform.textOf('button')).toBe('Press')
  })

  it.each([
    ['cover', 'cover'],
    ['contain', 'contain'],
    ['fill', 'stretch'],
    ['none', 'center'],
  ] as const)('fills the box of an image as `fit="%s"` says', (fit, resizeMode) => {
    renderThemed(<Picture data-testid="picture" src="/a.png" alt="" fit={fit} />)
    expect(
      platform.select({
        web: platform.painted('picture').objectFit,
        native: platform.hostProps('picture').resizeMode,
      })
    ).toBe(platform.select({ web: fit, native: resizeMode }))
  })

  it('draws an image at its own size with no `fit`, and with no source until it has one', () => {
    renderThemed(<Picture data-testid="picture" alt="" />)
    expect(Object.keys(platform.hostProps('picture'))).not.toContain('resizeMode')
    expect(Object.keys(platform.hostProps('picture'))).not.toContain('source')
  })

  describe('a field of text', () => {
    it('gives `onChange` the value typed, as `event.target.value`', () => {
      const onChange = vi.fn()
      renderThemed(<Field data-testid="field" type="email" onChange={onChange} />)
      platform.type('field', 'a@b.c')
      expect(onChange.mock.lastCall?.[0].target.value).toBe('a@b.c')
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { type: 'email' },
          native: { keyboardType: 'email-address', editable: true },
        })
      )
    })

    it('is read-only with no `onChange`', () => {
      renderThemed(<Field data-testid="field" readOnly value="fixed" />)
      expect(platform.hostProps('field')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { readonly: '' },
          native: { editable: false, value: 'fixed' },
        })
      )
    })
  })

  it('scrolls down, or sideways when `horizontal`', () => {
    renderThemed(
      <>
        <Scroller data-testid="down" />
        <Scroller data-testid="sideways" horizontal />
      </>
    )
    expect(
      platform.select({ web: platform.painted('down'), native: platform.hostProps('down') })
    ).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { overflowX: 'hidden', overflowY: 'auto' },
        native: {},
      })
    )
    expect(
      platform.select({
        web: platform.painted('sideways'),
        native: platform.hostProps('sideways'),
      })
    ).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { overflowX: 'auto', overflowY: 'hidden' },
        native: { horizontal: true },
      })
    )
  })

  describe('a component that is not a base element', () => {
    const seen: Record<string, unknown>[] = []
    const Recorder = (props: Record<string, unknown>) => {
      seen.push(props)
      return null
    }

    it('is given its `as`, which a phone would otherwise take to replace it', () => {
      const Styled = styled(Recorder as ComponentType<{ as?: string }>)()
      const Again = styled(Recorder as ComponentType<{ as?: string }>)()
      render(
        <>
          <Styled as="h3" />
          <Again />
        </>
      )
      expect(seen.at(-2)?.as).toBe('h3')
      expect(seen.at(-1)).not.toHaveProperty('as')
    })
  })

  it('refuses a tag on a phone, which has none', () => {
    const make = () => styled('div' as unknown as ComponentType<{ 'data-testid': string }>)()
    platform.select({
      web: () => {
        const Div = make()
        render(<Div data-testid="div" />)
        expect(platform.hostName('div')).toBe('div')
      },
      native: () => expect(make).toThrow(),
    })()
  })
})

describe('onLayout', () => {
  it('is called when the element is laid out, and when its size changes', () => {
    const onLayout = vi.fn()
    renderThemed(<Box data-testid="box" onLayout={onLayout} />)
    platform.layout('box', { width: 10, height: 20 })
    platform.layout('box', { width: 30, height: 20 })
    // The web reports the first layout itself; a phone's platform view calls it.
    expect(onLayout).toHaveBeenCalledTimes(platform.select({ web: 3, native: 2 }))
    expect(onLayout).toHaveBeenLastCalledWith({
      nativeEvent: { layout: { x: 0, y: 0, width: 30, height: 20 } },
    })
  })

  it('tells where the element sits in its parent', () => {
    const onLayout = vi.fn()
    renderThemed(<Box data-testid="box" onLayout={onLayout} />)
    platform.layout('box', { x: 12, y: 4, width: 10, height: 20 })
    expect(onLayout).toHaveBeenLastCalledWith({
      nativeEvent: { layout: { x: 12, y: 4, width: 10, height: 20 } },
    })
  })

  it("tells its place from the parent's outer edge, its border included, as a phone's", () => {
    const onLayout = vi.fn()
    renderThemed(<Box data-testid="box" onLayout={onLayout} />)
    // The web's offset starts inside the offset parent's border; a phone tells it from the outer edge.
    platform.select({
      web: () => {
        const parent = document.createElement('div')
        Object.defineProperty(parent, 'clientLeft', { configurable: true, value: 1 })
        Object.defineProperty(parent, 'clientTop', { configurable: true, value: 2 })
        const box = screen.getByTestId('box')
        Object.defineProperty(box, 'offsetParent', { configurable: true, value: parent })
      },
      native: () => {},
    })()
    platform.layout('box', {
      x: platform.select({ web: 12, native: 13 }),
      y: platform.select({ web: 4, native: 6 }),
      width: 10,
      height: 20,
    })
    expect(onLayout).toHaveBeenLastCalledWith({
      nativeEvent: { layout: { x: 13, y: 6, width: 10, height: 20 } },
    })
  })

  it('is told again after a render that moved the element, which no resize of its own tells', () => {
    const onLayout = vi.fn()
    const { rerender } = render(<Box data-testid="box" onLayout={onLayout} />)
    const calls = onLayout.mock.calls.length
    // A render that moved nothing tells nothing.
    rerender(<Box data-testid="box" onLayout={onLayout} />)
    expect(onLayout).toHaveBeenCalledTimes(calls)
    // A sibling before it grew: the web reads its place again after a render; a phone's platform view
    // tells a move itself.
    platform.select({
      web: () => {
        const box = document.querySelector<HTMLElement>('[data-testid="box"]')!
        Object.defineProperty(box, 'offsetLeft', { configurable: true, value: 30 })
      },
      native: () => {},
    })()
    rerender(<Box data-testid="box" onLayout={onLayout} />)
    expect(onLayout).toHaveBeenCalledTimes(calls + platform.select({ web: 1, native: 0 }))
    platform.select({
      web: () =>
        expect(onLayout).toHaveBeenLastCalledWith({
          nativeEvent: { layout: { x: 30, y: 0, width: 0, height: 0 } },
        }),
      native: () => {},
    })()
  })

  it('stops when the element goes, and when the handler does', () => {
    const onLayout = vi.fn()
    const { rerender, unmount } = renderThemed(<Box data-testid="box" onLayout={onLayout} />)
    rerender(<Box data-testid="box" />)
    expect(platform.hostProps('box')).not.toHaveProperty('onLayout')
    unmount()
  })

  it('gives the element to a ref of either kind', () => {
    const object = createRef<HTMLElement>()
    const elements: unknown[] = []
    const Refd = Box as unknown as ComponentType<{
      'data-testid': string
      ref: unknown
      onLayout: () => void
    }>
    renderThemed(
      <>
        <Refd data-testid="object" ref={object} onLayout={() => {}} />
        <Refd
          data-testid="callback"
          ref={(element: unknown) => elements.push(element)}
          onLayout={() => {}}
        />
      </>
    )
    expect(object.current?.tagName).toBe(platform.select({ web: 'DIV', native: undefined }))
    expect(elements.some(Boolean)).toBe(platform.select({ web: true, native: false }))
  })
})

describe('the portal', () => {
  it('renders out of place: into the body on the web, into the host on a phone', () => {
    const { container, rerender, unmount } = render(
      <PortalHost>
        <BasePortal>
          <Label data-testid="content">First</Label>
        </BasePortal>
      </PortalHost>
    )
    expect(platform.textOf('content')).toBe('First')
    expect(within(container).queryByTestId('content') !== null).toBe(
      platform.select({ web: false, native: true })
    )
    rerender(
      <PortalHost>
        <BasePortal>
          <Label data-testid="content">Second</Label>
        </BasePortal>
      </PortalHost>
    )
    expect(platform.textOf('content')).toBe('Second')
    unmount()
  })

  // A Drawer opened under the AppBar: iOS stacks the views of a parent by `zIndex` (an app bar's is the
  // theme's `appBar`), and Android draws a higher elevation over its siblings, whatever their `zIndex`.
  it("lays a phone's portals over every view of the screens: on top of the stacking order, raised above any surface", () => {
    renderThemed(
      <PortalHost>
        <BasePortal>
          <Label data-testid="content">Over</Label>
        </BasePortal>
      </PortalHost>
    )
    const layer = hostsOf('View').find((view) => painted(view).pointerEvents === 'box-none')
    expect(layer && painted(layer)).toEqual(
      platform.select({
        web: undefined,
        native: expect.objectContaining({
          position: 'absolute',
          elevation: 24,
          zIndex: Math.max(...Object.values(darkTheme.zOrder)),
        }),
      })
    )
  })

  it('takes the portals of the host away when they go', () => {
    const { rerender } = render(
      <PortalHost>
        <BasePortal>
          <Label data-testid="content">Content</Label>
        </BasePortal>
      </PortalHost>
    )
    rerender(<PortalHost>{null}</PortalHost>)
    expect(document.querySelector('[data-testid="content"]')).toBeNull()
  })

  it('renders in place with `disablePortal`, and with no host on a phone', () => {
    const { container } = render(
      <>
        <BasePortal disablePortal>
          <Label data-testid="inline">Inline</Label>
        </BasePortal>
        <BasePortal>
          <Label data-testid="loose">Loose</Label>
        </BasePortal>
      </>
    )
    expect(within(container).getByTestId('inline')).not.toBeNull()
    expect(within(container).queryByTestId('loose') !== null).toBe(
      platform.select({ web: false, native: true })
    )
  })

  it('renders nothing where there is no document, as a server does, and in place on a phone', () => {
    vi.stubGlobal('document', undefined)
    try {
      expect(platform.renderToString(<BasePortal>Served</BasePortal>)).toBe(
        platform.select({ web: '', native: 'Served' })
      )
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('renders into the container it is given on the web, which a phone ignores', () => {
    const box = document.body.appendChild(document.createElement('section'))
    try {
      render(
        <>
          <BasePortal container={box}>
            <Label data-testid="given">Given</Label>
          </BasePortal>
          <BasePortal container={() => box}>
            <Label data-testid="found">Found</Label>
          </BasePortal>
        </>
      )
      expect(within(box).queryByTestId('given') !== null).toBe(
        platform.select({ web: true, native: false })
      )
      expect(within(box).queryByTestId('found') !== null).toBe(
        platform.select({ web: true, native: false })
      )
    } finally {
      box.remove()
    }
  })
})
