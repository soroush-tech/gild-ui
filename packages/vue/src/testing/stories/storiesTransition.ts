import { defineComponent, h, ref, type PropType, type VNodeChild } from 'vue'
import { Button } from '../../Button'
import { Flex } from '../../Flex'

/** A button that shows and hides what `content` draws, so a transition can be tried by hand. */
export const TransitionToggle = defineComponent({
  name: 'TransitionToggle',
  props: {
    content: { type: Function as PropType<(isShown: boolean) => VNodeChild>, required: true },
  },
  setup(props) {
    const isShown = ref(false)
    return () =>
      h(Flex, { gap: 2, alignItems: 'flex-start' }, () => [
        h(
          Button,
          { size: 'sm', variant: 'outlined', onClick: () => (isShown.value = !isShown.value) },
          () => (isShown.value ? 'Hide' : 'Show')
        ),
        props.content(isShown.value),
      ])
  },
})

/** The argTypes every transition around one child shares. */
export const transitionArgTypes = {
  isShown: {
    control: 'boolean',
    description: 'Whether the child is shown.',
    table: { category: 'State', defaultValue: { summary: 'false' } },
  },
  shouldAppear: {
    control: 'boolean',
    description: 'Moves on the first render too, when shown.',
    table: { category: 'Behavior', defaultValue: { summary: 'true' } },
  },
  shouldMountOnEnter: {
    control: 'boolean',
    description: 'Keeps the child out of the tree until it is first shown.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  shouldUnmountOnExit: {
    control: 'boolean',
    description: 'Takes the child out of the tree once it is out.',
    table: { category: 'Behavior', defaultValue: { summary: 'false' } },
  },
  timeout: {
    control: 'number',
    description: 'How long it takes, in milliseconds. Empty takes the theme standard.',
    table: {
      category: 'Behavior',
      defaultValue: { summary: 'theme.transitions.duration.standard' },
    },
  },
} as const

export const transitionControls = [
  'isShown',
  'shouldAppear',
  'shouldMountOnEnter',
  'shouldUnmountOnExit',
  'timeout',
  'easing',
] as const
