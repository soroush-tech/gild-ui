import { createRef } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { ButtonGroupContext } from '@gild-ui/react-core/ButtonGroup/ButtonGroupContext'
import { call, Linking, finger, hostProps, painted } from '#root/vitest.react-native'
import { Button } from '.'

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
describe('Button', () => {
  it('is a pressable with the look of its variant as real values', () => {
    renderThemed(<Button data-testid="button">Save</Button>)
    expect(document.querySelector('[data-host="Pressable"]')).not.toBeNull()
    expect(hostProps('button')).toMatchObject({ role: 'button', disabled: false })
    expect(painted('button')).toMatchObject({
      backgroundColor: darkTheme.palette.primary.main,
      borderWidth: 1,
      borderColor: 'transparent',
      borderRadius: 0,
      paddingTop: 8,
      paddingLeft: 16,
      gap: 8,
    })
  })

  it('draws the label with the color, size, weight and letter spacing of the button', () => {
    renderThemed(<Button slotProps={{ label: { 'data-testid': 'label' } }}>Save</Button>)
    expect(painted('label')).toMatchObject({
      color: darkTheme.palette.primary.contrastText,
      fontSize: 14,
      fontWeight: 700,
      // `tight` is -0.025em of the label's 14 points.
      letterSpacing: -0.35,
      textTransform: 'uppercase',
    })
  })

  it('follows a finger: the pressed look is the dark color, and the web has its `:active`', () => {
    renderThemed(<Button data-testid="button">Save</Button>)
    act(() => finger.down('button'))
    expect(painted('button').backgroundColor).toBe(darkTheme.palette.primary.dark)
    act(() => finger.up('button'))
    expect(painted('button').backgroundColor).toBe(darkTheme.palette.primary.main)
  })

  it.each([
    ['outlined', darkTheme.palette.primary.main],
    ['text', 'transparent'],
  ] as const)('is transparent in the %s variant, with its own border', (variant, border) => {
    renderThemed(
      <Button data-testid="button" variant={variant}>
        Save
      </Button>
    )
    expect(painted('button')).toMatchObject({ backgroundColor: 'transparent', borderColor: border })
  })

  it('takes the shape, the color and the full width', () => {
    renderThemed(
      <>
        <Button data-testid="pill" shape="pill" color="secondary" fullWidth>
          A
        </Button>
        <Button data-testid="rounded" shape="rounded">
          B
        </Button>
      </>
    )
    expect(painted('pill')).toMatchObject({
      borderRadius: 9999,
      width: '100%',
      backgroundColor: darkTheme.palette.secondary.main,
    })
    expect(painted('rounded').borderRadius).toBe(8)
  })

  it('calls `onClick` on a press', () => {
    const onClick = vi.fn()
    renderThemed(
      <Button data-testid="button" onClick={onClick}>
        Save
      </Button>
    )
    act(() => call('button', 'onPress'))
    expect(onClick).toHaveBeenCalledOnce()
    expect(Linking.openURL).not.toHaveBeenCalled()
  })

  it('is a link with an `href`: a press opens it in the system, and the target is ignored', () => {
    renderThemed(
      <Button data-testid="link" href="https://example.com" target="_blank" rel="noopener">
        Docs
      </Button>
    )
    expect(hostProps('link')).toMatchObject({ role: 'link' })
    expect(hostProps('link')).not.toHaveProperty('target')
    act(() => call('link', 'onPress'))
    expect(Linking.openURL).toHaveBeenCalledWith('https://example.com')
  })

  it('is disabled by `disabled`, and by `loading`, which says it is busy', () => {
    renderThemed(
      <>
        <Button data-testid="off" disabled>
          A
        </Button>
        <Button data-testid="busy" loading>
          B
        </Button>
      </>
    )
    expect(hostProps('off')).toMatchObject({ disabled: true })
    expect(painted('off').opacity).toBe(0.5)
    expect(hostProps('busy')).toMatchObject({ disabled: true, 'aria-busy': true })
  })

  it('shows an activity indicator in the middle while loading, and keeps the label', () => {
    const { container } = renderThemed(
      <Button data-testid="busy" loading>
        Save
      </Button>
    )
    expect(container.querySelector('[data-host="ActivityIndicator"]')).not.toBeNull()
    expect(container.textContent).toBe('Save')
  })

  it('puts the indicator at the start or the end, or takes one of its own', () => {
    const { container } = renderThemed(
      <>
        <Button loading loadingPosition="start" startIcon={<i>s</i>}>
          A
        </Button>
        <Button loading loadingPosition="end" loadingIndicator={<b>wait</b>}>
          B
        </Button>
      </>
    )
    expect(container.querySelectorAll('[data-host="ActivityIndicator"]')).toHaveLength(1)
    expect(container.querySelector('b')?.textContent).toBe('wait')
    expect(container.querySelector('i')).toBeNull()
  })

  it('shows its start and end icons', () => {
    const { container } = renderThemed(
      <Button startIcon={<i>s</i>} endIcon={<u>e</u>}>
        Go
      </Button>
    )
    expect(container.textContent).toBe('sGoe')
  })

  it('takes the variant, color and size of the group, and of its own props before them', () => {
    renderThemed(
      <ButtonGroupContext.Provider
        value={{ variant: 'outlined', color: 'error', size: 'lg', disabled: true, fullWidth: true }}
      >
        <Button data-testid="grouped">A</Button>
        <Button data-testid="own" variant="text" color="success" size="sm" disabled={false}>
          B
        </Button>
      </ButtonGroupContext.Provider>
    )
    expect(painted('grouped')).toMatchObject({
      borderColor: darkTheme.palette.error.main,
      paddingTop: 12,
      width: '100%',
    })
    expect(hostProps('grouped')).toMatchObject({ disabled: true })
    expect(painted('own')).toMatchObject({ borderColor: 'transparent', paddingTop: 4 })
    expect(hostProps('own')).toMatchObject({ disabled: false })
  })

  it('takes the defaults the theme gives it', () => {
    const theme = {
      ...darkTheme,
      components: { Button: { defaultProps: { variant: 'outlined', shape: 'pill' } } },
    } as const
    renderThemed(<Button data-testid="button">A</Button>, theme)
    expect(painted('button')).toMatchObject({
      borderColor: darkTheme.palette.primary.main,
      borderRadius: 9999,
    })
  })

  it('takes the typography props on its label, and the style props on its root', () => {
    renderThemed(
      <Button
        data-testid="button"
        m={1}
        fontSize={3}
        textAlign="center"
        slotProps={{ label: { 'data-testid': 'label' } }}
      >
        Save
      </Button>
    )
    expect(painted('button').margin).toBe(8)
    expect(painted('label')).toMatchObject({ fontSize: 20, textAlign: 'center' })
  })

  it('takes `style` and `slotProps.root` after its own styles, the `style` last', () => {
    const { slot, own } = StyleSheet.create({ slot: { opacity: 0.5 }, own: { opacity: 0.25 } })
    renderThemed(
      <Button data-testid="button" slotProps={{ root: { style: slot } }} style={own}>
        Save
      </Button>
    )
    expect(painted('button').opacity).toBe(0.25)
  })

  it('takes `aria-*`, `slotProps` and `style`, and accepts `className`', () => {
    const { wide } = StyleSheet.create({ wide: { minWidth: 100 } })
    renderThemed(
      <Button
        data-testid="button"
        aria-label="Save the file"
        className="x"
        style={wide}
        slotProps={{ root: { 'aria-live': 'polite' }, label: { 'aria-label': 'l' } }}
      >
        Save
      </Button>
    )
    expect(hostProps('button')).toMatchObject({
      'aria-label': 'Save the file',
      'aria-live': 'polite',
    })
    expect(hostProps('button')).not.toHaveProperty('className')
    expect(painted('button').minWidth).toBe(100)
  })

  it('takes the styles `theme.components.Button` gives its slots', () => {
    const theme = {
      ...darkTheme,
      components: { Button: { styleOverrides: { root: { opacity: 0.9 } } } },
    }
    renderThemed(<Button data-testid="button">A</Button>, theme)
    expect(painted('button').opacity).toBe(0.9)
  })

  it('forwards its ref to the pressable', () => {
    const ref = createRef<HTMLButtonElement>()
    renderThemed(
      <Button data-testid="button" ref={ref}>
        A
      </Button>
    )
    expect(hostProps('button').ref).toBe(ref)
  })
})

describe('Button with the theme looks', () => {
  const theme = {
    ...darkTheme,
    components: {
      Button: {
        defaultProps: { shape: 'rounded', size: 'lg' },
        styleOverrides: {
          root: { borderRadius: '9999px' },
          label: ({ ownerState }: { ownerState: { variant?: string } }) => ({
            textDecorationLine: ownerState.variant === 'contained' ? 'underline' : 'none',
          }),
          icon: { opacity: 0.4 },
        },
        variants: [{ props: { variant: 'outlined', color: 'error' }, style: { borderWidth: 3 } }],
      },
    },
  } as const

  it('applies the styleOverrides of each slot, with the root over the shape', () => {
    renderThemed(
      <Button
        data-testid="button"
        startIcon={<i>s</i>}
        slotProps={{ label: { 'data-testid': 'label' }, icon: { 'data-testid': 'icon' } }}
      >
        A
      </Button>,
      theme
    )
    expect(painted('button').borderRadius).toBe(9999)
    expect(painted('label').textDecorationLine).toBe('underline')
    expect(painted('icon').opacity).toBe(0.4)
  })

  it('applies the variants whose props match, and the default props', () => {
    renderThemed(
      <>
        <Button data-testid="match" variant="outlined" color="error">
          A
        </Button>
        <Button data-testid="other" variant="outlined">
          B
        </Button>
      </>,
      theme
    )
    expect(painted('match').borderWidth).toBe(3)
    expect(painted('other').borderWidth).toBe(1)
    expect(painted('match').paddingTop).toBe(12)
  })
})
