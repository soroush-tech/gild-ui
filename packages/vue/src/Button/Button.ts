import { defineComponent, h, inject, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { styled } from '../styled'
import { declare, flag, rootProps, type Slot } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Spinner } from './Spinner'
import { ButtonGroupContext } from '../ButtonGroup/ButtonGroupContext'
import { getAnchorRel } from '@gild-ui/core/utils'
import { themeDefault } from '@gild-ui/core/theme'
import {
  buttonIconStyles,
  buttonLabelStyles,
  buttonLoaderStyles,
  buttonShouldForwardProp,
  buttonStyles,
  buttonSystemProps,
} from '@gild-ui/shared/styles/Button'
import type { ButtonProps, ButtonSlots } from './Button.types'

// --- Internal sub-components -------------------------------------------------

const ButtonLabel = styled('span', {
  name: 'Button',
  slot: 'label',
  label: 'ButtonLabel',
  shouldForwardProp: (prop) => prop !== 'invisible',
})(buttonLabelStyles)

const LoadingCenter = styled('span', { name: 'Button', slot: 'loader', label: 'ButtonLoader' })(
  buttonLoaderStyles
)

const ButtonIcon = styled('span', { name: 'Button', slot: 'icon', label: 'ButtonIcon' })(
  buttonIconStyles
)

// --- Styled root -------------------------------------------------------------

const ButtonRoot = styled('button', {
  name: 'Button',
  label: 'Button',
  shouldForwardProp: buttonShouldForwardProp,
  // Styled-system parsers run after theme styleOverrides/variants, so
  // per-instance props (m, width, fontWeight, ...) always beat the theme.
  systemProps: buttonSystemProps,
})(...buttonStyles)

// --- Public component --------------------------------------------------------

export const Button = defineComponent<
  ButtonProps,
  Record<never, never>,
  string,
  SlotsType<ButtonSlots>
>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('Button')
    const groupContext = inject(ButtonGroupContext, undefined)
    return () => {
      const {
        slotProps,
        style,
        href,
        target,
        rel,
        variant,
        color,
        size,
        shape,
        gap,
        fontWeight,
        letterSpacing,
        fullWidth,
        disabled,
        loading = false,
        loadingPosition = 'center',
      } = props
      // Resolution: explicit prop, then the enclosing ButtonGroup, then
      // theme.components.Button.defaultProps, then theme.defaults.*, then the literal fallback.
      const dp = defaults.value
      const group = groupContext?.value ?? {}
      const { value } = theme
      const indicator = slots.loadingIndicator?.() ?? h(Spinner)
      const isCenter = loading && loadingPosition === 'center'
      const start = loading && loadingPosition === 'start' ? () => indicator : slots.startIcon
      const end = loading && loadingPosition === 'end' ? () => indicator : slots.endIcon
      const icon = (content: Slot | undefined) =>
        content && h(ButtonIcon, mergeOverrides(slotProps?.icon), content)

      return h(
        ButtonRoot,
        {
          as: href == null ? undefined : 'a',
          href,
          target,
          rel: getAnchorRel(target, rel),
          variant:
            variant ??
            group.variant ??
            dp.variant ??
            themeDefault(value, 'buttonVariant', 'contained'),
          color: color ?? group.color ?? dp.color ?? themeDefault(value, 'color', 'primary'),
          size: size ?? group.size ?? dp.size ?? themeDefault(value, 'size', 'md'),
          shape: shape ?? dp.shape ?? 'square',
          gap: gap ?? 1,
          fontWeight: fontWeight ?? 'bold',
          letterSpacing: letterSpacing ?? 'tight',
          fullWidth: fullWidth ?? group.fullWidth ?? false,
          disabled: (disabled ?? group.disabled ?? false) || loading,
          'aria-busy': loading || undefined,
          ...rootProps({ slotProps, style }, attrs),
        },
        () =>
          [
            icon(start),
            h(ButtonLabel, { invisible: isCenter, ...mergeOverrides(slotProps?.label) }, () =>
              slots.default?.()
            ),
            isCenter && h(LoadingCenter, mergeOverrides(slotProps?.loader), () => indicator),
            icon(end),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'Button',
    inheritAttrs: false,
    props: {
      ...declare(
        'variant',
        'color',
        'size',
        'shape',
        'gap',
        'fontWeight',
        'letterSpacing',
        'loadingPosition',
        'href',
        'target',
        'rel',
        'slotProps',
        'style'
      ),
      fullWidth: flag,
      disabled: flag,
      loading: flag,
    },
    slots: {},
  }
)
