import { defineComponent, h, ref, watch, type SlotsType } from 'vue'
import { useTheme } from '@umber-style/vue'
import { themeDefault } from '@gild-ui/core/theme'
import {
  avatarImage,
  avatarImgStyles,
  avatarShouldForwardProp,
  avatarStepAfterError,
  avatarStyles,
  type AvatarStep,
} from '@gild-ui/shared/styles/Avatar'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { mergeOverrides } from '../overrides'
import { FlexRoot } from '../Flex/FlexRoot'
import type { AvatarProps, AvatarSlots } from './Avatar.types'

const AvatarRoot = styled(FlexRoot, {
  name: 'Avatar',
  label: 'avatar',
  shouldForwardProp: avatarShouldForwardProp,
})(...avatarStyles)

// Plain img fills the container - no styled-system props needed.
const AvatarImg = styled('img', { name: 'Avatar', slot: 'img', label: 'AvatarImg' })(
  avatarImgStyles
)

/**
 * @description A person's picture: its image, a fallback image when it fails, and the default slot
 * (initials, an icon) when every image fails or none is given.
 */
export const Avatar = defineComponent<
  AvatarProps,
  Record<never, never>,
  string,
  SlotsType<AvatarSlots>
>(
  (props, { attrs, slots }) => {
    const theme = useTheme()
    const step = ref<AvatarStep>('primary')
    // New sources start over from the primary one.
    watch(
      () => [props.src, props.srcSet, props.fallback],
      () => {
        step.value = 'primary'
      }
    )
    return () => {
      const { slotProps, style, alt, ring } = props
      const { value } = theme
      const image = avatarImage(props, step.value)
      return h(
        AvatarRoot,
        {
          variant: props.variant ?? themeDefault(value, 'avatarVariant', 'circular'),
          size: props.size ?? themeDefault(value, 'avatarSize', 'md'),
          ring,
          ringColor: ring
            ? (props.ringColor ?? themeDefault(value, 'borderColor', 'primary'))
            : undefined,
          ringWidth: ring
            ? (props.ringWidth ?? themeDefault(value, 'borderWidth', 'thin'))
            : undefined,
          ...rootProps({ slotProps, style }, attrs),
        },
        () =>
          image
            ? h(AvatarImg, {
                ...mergeOverrides(slotProps?.img),
                src: image.src,
                srcset: image.srcSet,
                alt,
                onError: () => {
                  step.value = avatarStepAfterError(props, step.value)
                },
              })
            : slots.default?.()
      )
    }
  },
  {
    name: 'Avatar',
    inheritAttrs: false,
    props: {
      ...declare(
        'src',
        'srcSet',
        'alt',
        'fallback',
        'variant',
        'size',
        'ringColor',
        'ringWidth',
        'slotProps',
        'style'
      ),
      ring: flag,
    },
    slots: {},
  }
)
