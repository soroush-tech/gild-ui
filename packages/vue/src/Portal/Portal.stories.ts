import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h, shallowRef, type ComponentPublicInstance } from 'vue'
import { StyleSheet } from '..'
import { storyComponent } from '../testing/stories/renderExample'
import { View } from '../View'
import { Paper } from '../Paper'
import { Flex } from '../Flex'
import { Typography } from '../Typography'
import { Portal } from './Portal'

// `target` is a story-only arg (Portal's real `container` prop is a node/getter, not a
// control). It drives where the demo mounts the portaled content.
type PortalStoryArgs = { target: 'body' | 'container' }

const styles = StyleSheet.create({
  fixed: { position: 'fixed', top: 16, left: 16, right: 16, zIndex: 1 },
})

const meta: Meta<PortalStoryArgs> = {
  title: 'Theme/Portal',
  component: storyComponent(Portal),
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: { include: ['target'] },
  },
  argTypes: {
    target: {
      control: { type: 'inline-radio' },
      options: ['body', 'container'],
      description: 'Where the Portal mounts its content - the document body or a custom element.',
      table: { category: 'Behavior', defaultValue: { summary: 'body' } },
    },
  },
}

export default meta
type Story = StoryObj<PortalStoryArgs>

export const Default: Story = {
  args: { target: 'container' },
  render: (args) => ({
    setup() {
      const container = shallowRef<HTMLElement | null>(null)
      // The template ref of `View` is the component; its `$el` is the element.
      const setContainer = (instance: unknown) => {
        container.value = (instance as ComponentPublicInstance | null)?.$el ?? null
      }
      return () =>
        h(Flex, { flexDirection: 'column', gap: 3, width: '360px' }, () => [
          h(
            Typography,
            { variant: 'body2', color: 'secondary', m: 0 },
            () =>
              'Switch the target control to move the portaled banner between the document body and the bordered box below.'
          ),
          h(
            View,
            {
              ref: setContainer,
              p: 3,
              minHeight: '64px',
              borderWidth: 'thin',
              borderStyle: 'solid',
              borderColor: 'primary',
              borderRadius: 'md',
            },
            () =>
              h(
                Typography,
                { variant: 'caption', color: 'secondary', m: 0 },
                () => 'Custom container'
              )
          ),
          // For the container target, wait for the ref to attach before portaling.
          args.target === 'body' || container.value
            ? h(
                Portal,
                { container: args.target === 'container' ? container.value : undefined },
                () =>
                  h(
                    Paper,
                    { p: 3, mt: 2, style: args.target === 'body' ? styles.fixed : undefined },
                    () =>
                      h(
                        Typography,
                        { color: 'info', variant: 'body2', m: 0 },
                        () =>
                          `Portaled to ${args.target === 'body' ? 'document.body' : 'the custom container'}`
                      )
                  )
              )
            : null,
        ])
    },
  }),
}
