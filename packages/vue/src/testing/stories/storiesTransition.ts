import { defineComponent, h, ref, type Component, type PropType, type VNodeChild } from 'vue'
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

/** The args without the example's `children`: the story's own content is the default slot. */
export const transitionProps = (args: Record<string, unknown>) => {
  const { children: _children, ...props } = args
  return props
}

/** A story's render: `transition` with the args, around `content`. */
export const renderTransition =
  (transition: Component, content: () => VNodeChild) => (args: Record<string, unknown>) => ({
    render: () => h(transition, transitionProps(args), content),
  })

/**
 * A story's render: `transition` around `content`, moved by a `TransitionToggle`, with the args and
 * then `props`.
 */
export const renderToggledTransition =
  (transition: Component, content: () => VNodeChild, props: Record<string, unknown> = {}) =>
  (args: Record<string, unknown>) => ({
    render: () =>
      h(TransitionToggle, {
        content: (isShown: boolean) =>
          h(transition, { ...transitionProps(args), isShown, ...props }, content),
      }),
  })

export { transitionArgTypes, transitionControls } from '@gild-ui/shared/stories/storiesTransition'
