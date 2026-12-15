import { defineComponent, h, ref, watch, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import {
  imageShouldForwardProp,
  imageSources,
  imageSystemProps,
  nextImagePhase,
  type ImagePhase,
} from '@gild-ui/shared/styles/Image'
import type { ImageEmits, ImageProps, ImageSlots } from './Image.types'

const ImageRoot = styled('img', {
  name: 'Image',
  label: 'image',
  shouldForwardProp: imageShouldForwardProp,
  systemProps: imageSystemProps,
})()

export const Image = defineComponent<ImageProps, ImageEmits, string, SlotsType<ImageSlots>>(
  (props, { attrs, emit }) => {
    // Which source is shown: a new source starts again from the first.
    const phase = ref<ImagePhase>('initial')
    watch(
      () => [props.src, props.srcSet, props.fallback],
      () => {
        phase.value = 'initial'
      }
    )
    const handleError = () => {
      // Every source failed already: nothing is left to try.
      if (phase.value === 'failed') return
      phase.value = nextImagePhase(phase.value, props)
      if (phase.value === 'failed') emit('error')
    }
    return () => {
      const sources = imageSources(phase.value, props)
      return h(ImageRoot, {
        src: sources.src,
        // Vue's name of the attribute (the web's prop is `srcSet`).
        srcset: sources.srcSet,
        onError: handleError,
        ...rootProps({ style: props.style }, attrs),
      })
    }
  },
  {
    name: 'Image',
    inheritAttrs: false,
    props: declare('src', 'srcSet', 'fallback', 'style'),
    emits: { error: () => true },
    slots: {},
  }
)
