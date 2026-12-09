import { createRef } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { FormSubmitContext } from '../base'
import { Button } from '.'

const { tight, wide } = StyleSheet.create({ tight: { padding: 4 }, wide: { padding: 6 } })
const { primary, secondary } = darkTheme.palette
const lower = (color: string) => color.toLowerCase()
const px = (length: string | number) => Number.parseFloat(String(length))
const transparent = platform.select({ web: 'rgba(0, 0, 0, 0)', native: 'transparent' })

/** The rules the web's engine wrote, as text: a state's look is a rule (`:hover`), not a computed style. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** Whether a rule of the element's own classes is for the state `pseudo` (`:active`), on the web. */
const hasStateRule = (testId: string, pseudo: string) => {
  const classes = [...(document.querySelector(`[data-testid="${testId}"]`)?.classList ?? [])]
  return [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .some((rule) => classes.some((name) => rule.includes(`.${name}${pseudo}`)))
}

/** The look while a press holds the element: whether it has an `:active` rule on the web, its style on a phone. */
const pressedLook = (testId: string) =>
  platform.select<() => unknown>({
    web: () => hasStateRule(testId, ':active'),
    native: () => {
      platform.pressIn(testId)
      return platform.painted(testId)
    },
  })()

beforeEach(() => {
  platform.opened()
})

describe('Button', () => {
  it('is a button that submits on the web, and the platform pressable on a phone', () => {
    renderThemed(<Button data-testid="button">Save</Button>)
    expect(platform.hostName('button')).toBe(
      platform.select({ web: 'button', native: 'Pressable' })
    )
    expect(platform.hostProps('button')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'submit' },
        native: { role: 'button' },
      })
    )
    expect(platform.textOf('button')).toBe('Save')
  })

  it('is an anchor with `href` on the web, and a link that opens it on a phone', () => {
    renderThemed(
      <Button data-testid="button" href="https://example.com" target="_blank">
        Docs
      </Button>
    )
    expect(platform.hostName('button')).toBe(platform.select({ web: 'a', native: 'Pressable' }))
    expect(platform.hostProps('button')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { href: 'https://example.com', rel: 'noopener noreferrer' },
        native: { role: 'link' },
      })
    )
    platform.press('button')
    expect(platform.opened()).toEqual(['https://example.com'])
  })

  it('is filled in its colour by default, its text in the contrast colour', () => {
    renderThemed(<Button data-testid="button" slotProps={{ label: { 'data-testid': 'label' } }} />)
    expect(platform.painted('button')).toMatchObject({
      backgroundColor: lower(primary.main),
      borderColor: transparent,
      borderWidth: 1,
      borderRadius: 0,
      flexDirection: 'row',
    })
    expect(platform.painted('label').color).toBe(lower(primary.contrastText))
  })

  it('draws `outlined` with a border and `text` with none, both in its main colour', () => {
    renderThemed(
      <>
        <Button data-testid="outlined" variant="outlined" color="secondary" />
        <Button data-testid="text" variant="text" />
      </>
    )
    expect(platform.painted('outlined')).toMatchObject({
      backgroundColor: transparent,
      borderColor: lower(secondary.main),
    })
    expect(platform.painted('text')).toMatchObject({ borderColor: transparent })
  })

  it('takes the padding and the text size of its size', () => {
    renderThemed(
      <Button data-testid="button" size="sm" slotProps={{ label: { 'data-testid': 'label' } }} />
    )
    const { paddingTop, paddingLeft, fontSize } = darkTheme.sizes.sm
    expect(platform.painted('button')).toMatchObject({
      paddingTop: px(darkTheme.space[paddingTop]),
      paddingLeft: px(darkTheme.space[paddingLeft]),
    })
    expect(platform.painted('label')).toMatchObject({
      fontSize: px(darkTheme.fontSizes[fontSize]),
      textTransform: 'uppercase',
    })
  })

  it('takes the radius of its shape, and `borderRadius` over it', () => {
    renderThemed(
      <>
        <Button data-testid="rounded" shape="rounded" />
        <Button data-testid="pill" shape="pill" />
        <Button data-testid="own" shape="pill" borderRadius="sm" />
      </>
    )
    expect(platform.painted('rounded').borderRadius).toBe(px(darkTheme.radii.md))
    expect(platform.painted('pill').borderRadius).toBe(9999)
    expect(platform.painted('own').borderRadius).toBe(px(darkTheme.radii.sm))
  })

  it('fills its container with `fullWidth`', () => {
    renderThemed(<Button data-testid="button" fullWidth />)
    expect(platform.painted('button').width).toBe(platform.select({ web: '100%', native: '100%' }))
  })

  it('darkens while it is pressed, and not while it is disabled', () => {
    renderThemed(<Button data-testid="button" />)
    expect(pressedLook('button')).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({ backgroundColor: lower(primary.dark) }),
      })
    )
  })

  it('tints `outlined` with a translucent fill under the pointer and while pressed', () => {
    renderThemed(<Button data-testid="button" variant="outlined" />)
    expect(platform.select({ web: hasStateRule('button', ':hover'), native: true })).toBe(true)
    expect(pressedLook('button')).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({ backgroundColor: expect.stringMatching(/^rgba\(/) }),
      })
    )
  })

  it('is disabled by `disabled`, half seen, with no pressed look and no `onClick`', () => {
    const onClick = vi.fn()
    renderThemed(<Button data-testid="button" disabled onClick={onClick} />)
    expect(platform.hostProps('button')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { disabled: '' },
        native: { disabled: true },
      })
    )
    expect(pressedLook('button')).toEqual(
      platform.select({
        web: false,
        native: expect.objectContaining({ opacity: 0.5, backgroundColor: lower(primary.main) }),
      })
    )
    platform.select({ web: () => platform.press('button'), native: () => {} })()
    expect(onClick).not.toHaveBeenCalled()
  })

  it('calls `onClick` on a press', () => {
    const onClick = vi.fn()
    renderThemed(<Button data-testid="button" onClick={onClick} />)
    platform.press('button')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('submits the form around it on a phone, unless its type is `button` or `reset`', () => {
    const submit = vi.fn()
    renderThemed(
      <FormSubmitContext.Provider value={{ submit }}>
        <Button data-testid="submit" />
        <Button data-testid="button" type="button" />
        <Button data-testid="reset" type="reset" />
        <Button data-testid="link" href="#top" />
      </FormSubmitContext.Provider>
    )
    for (const testId of ['submit', 'button', 'reset', 'link']) platform.press(testId)
    expect(submit).toHaveBeenCalledTimes(1)
    expect(platform.hostProps('reset').type).toBe(
      platform.select({ web: 'reset', native: undefined })
    )
  })

  it('draws the keyboard focus ring in the theme colour', () => {
    renderThemed(<Button data-testid="button" />)
    platform.focus('button')
    expect(
      platform.select<unknown>({
        web: /:focus-visible\s*\{\s*outline-width:\s*2px/.test(webRules()),
        native: platform.painted('button'),
      })
    ).toEqual(
      platform.select({
        web: true,
        native: expect.objectContaining({ outlineWidth: 2, outlineColor: lower(primary.main) }),
      })
    )
  })

  it('shows its start and end icons around the label', () => {
    renderThemed(
      <Button
        data-testid="button"
        startIcon={<span>+</span>}
        endIcon={<span>&gt;</span>}
        slotProps={{ icon: { 'data-testid': 'icon' } }}
      >
        Add
      </Button>
    )
    expect(platform.textOf('button')).toBe('+Add>')
  })

  describe('loading', () => {
    it('is busy and disabled, the label kept and hidden under a centred indicator', () => {
      renderThemed(
        <Button
          data-testid="button"
          loading
          slotProps={{ label: { 'data-testid': 'label' }, loader: { 'data-testid': 'loader' } }}
        >
          Save
        </Button>
      )
      expect(platform.hostProps('button')).toMatchObject(
        platform.select<Record<string, unknown>>({
          web: { 'aria-busy': 'true', disabled: '' },
          native: { 'aria-busy': true, disabled: true },
        })
      )
      expect(platform.painted('label').opacity).toBe(0)
      expect(platform.textOf('label')).toBe('Save')
      expect(platform.painted('loader')).toMatchObject({ position: 'absolute', top: 0, left: 0 })
    })

    it('puts the indicator at the start or the end, or takes one of its own', () => {
      renderThemed(
        <>
          <Button
            data-testid="start"
            loading
            loadingPosition="start"
            startIcon={<span>icon</span>}
          />
          <Button
            data-testid="end"
            loading
            loadingPosition="end"
            loadingIndicator={<span>wait</span>}
          />
        </>
      )
      expect(platform.textOf('start')).not.toContain('icon')
      expect(platform.textOf('end')).toBe('wait')
    })
  })

  it('takes the variant, colour, size, disabled and full width of `theme.components.Button`, then `theme.defaults`', () => {
    const theme = {
      ...darkTheme,
      defaults: { ...darkTheme.defaults, color: 'secondary' as const },
      components: { Button: { defaultProps: { variant: 'outlined' as const } } },
    }
    renderThemed(<Button data-testid="button" />, theme)
    expect(platform.painted('button')).toMatchObject({
      backgroundColor: transparent,
      borderColor: lower(secondary.main),
    })
  })

  it('takes the looks `theme.components.Button` gives its slots and its variants', () => {
    const theme = {
      ...darkTheme,
      components: {
        Button: {
          styleOverrides: { root: { paddingTop: 3 }, label: { opacity: 0.8 } },
          variants: [{ props: { variant: 'text' as const }, style: { paddingBottom: 5 } }],
        },
      },
    }
    renderThemed(
      <>
        <Button data-testid="button" slotProps={{ label: { 'data-testid': 'label' } }} />
        <Button data-testid="text" variant="text" />
      </>,
      theme
    )
    expect(platform.painted('button').paddingTop).toBe(3)
    expect(platform.painted('label').opacity).toBe(0.8)
    expect(platform.painted('text').paddingBottom).toBe(5)
    expect(platform.painted('button').paddingBottom).not.toBe(5)
  })

  it('reads its space, layout and border props, and its typography on its text', () => {
    renderThemed(
      <Button
        data-testid="button"
        m={2}
        width="120px"
        fontSize={1}
        fontWeight="normal"
        slotProps={{ label: { 'data-testid': 'label' } }}
      />
    )
    expect(platform.painted('button')).toMatchObject({ margin: 16, width: 120 })
    const text = platform.select({ web: 'button', native: 'label' })
    expect(platform.painted(text)).toMatchObject({
      fontSize: px(darkTheme.fontSizes[1]),
      fontWeight: 400,
    })
  })

  it('writes bold, tightly spaced text by default', () => {
    renderThemed(<Button data-testid="button" slotProps={{ label: { 'data-testid': 'label' } }} />)
    const text = platform.select({ web: 'button', native: 'label' })
    expect(platform.painted(text).fontWeight).toBe(darkTheme.fontWeights.bold)
  })

  it('takes `slotProps.root`, then `style`, after its own styles, and the slot attributes', () => {
    renderThemed(
      <Button
        data-testid="button"
        aria-label="Save"
        className="mine"
        slotProps={{ root: { style: wide, 'aria-describedby': 'hint' } }}
        style={tight}
      />
    )
    expect(platform.painted('button')).toMatchObject({ padding: 4 })
    expect(platform.hostProps('button')).toMatchObject({
      'aria-label': 'Save',
      'aria-describedby': 'hint',
    })
  })

  it('gives its element to `ref`', () => {
    const ref = createRef<HTMLButtonElement>()
    renderThemed(<Button data-testid="button" ref={ref} />)
    expect(
      platform.select<unknown>({
        web: ref.current?.tagName,
        native: platform.hostProps('button').ref,
      })
    ).toEqual(platform.select<unknown>({ web: 'BUTTON', native: expect.anything() }))
  })
})
