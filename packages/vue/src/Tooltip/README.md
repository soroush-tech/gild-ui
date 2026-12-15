# Tooltip

A short description of one child, as in `@gild-ui/react`: shown on hover, keyboard focus and a long touch, in a `role="tooltip"` surface teleported above the page, placed beside its child (`placement`, `auto` taking the side with the most room) and flipped for want of room. The child is named by a title that is text (`aria-label`), or described by it with `shouldDescribeChild` (`aria-describedby`, while open; the whole time with `isDescriptionPersistent`). It opens and closes after its delays, stays open while the pointer is on it, closes on Escape, and never takes or traps the focus. `TooltipGroup` lets the tooltips inside it open at once one after another.

```vue
<script setup lang="ts">
import { Tooltip, TooltipGroup } from '@gild-ui/vue/Tooltip'
import { Button } from '@gild-ui/vue/Button'
</script>

<template>
  <TooltipGroup>
    <Tooltip title="Save the file" placement="bottom" has-arrow>
      <Button>Save</Button>
    </Tooltip>
    <Tooltip should-describe-child>
      <template #title><strong>Ctrl+P</strong> prints</template>
      <Button>Print</Button>
    </Tooltip>
  </TooltipGroup>
</template>
```

Same props, slots (`root`, `arrow`) and owner state as the [web's](../../../react/src/Tooltip/README.md); the markup is the web's for the same props. The placement, the arrow, the delays, the group and the name of the child are `@gild-ui/shared`'s, one code for every platform.

## Vue

- The child is the default slot: its first element or component, which must render one element. Every attribute the tooltip is given but `class` and `data-testid` goes on to it, with its listeners - merged with its own, its own first - as the web's `TooltipForwardedProps` do. `class` and `data-testid` go to the surface, with `style`.
- `title` is a prop of text, which also names the child, and a slot of the same name for anything else (a title of the slot names nothing).
- `onOpen` and `onClose` are the `open` and `close` events, each with the event. `isOpen` is controlled, and `v-model:isOpen` (`update:isOpen`) follows it; `defaultOpen` starts it open when uncontrolled.
- `slots` (the web's `ElementType`s) takes a tag name or a Vue component for `root` and `arrow`.
- The web's forwarded `ref` is the template ref: the component exposes `element`, the element it is about (the child, or the wrapper of a disabled one).
- The arrow's offset is a live value (`useStyleValue`): an arrow that moves with the tooltip writes no new class.
- On a server it renders the child alone: the body the surface teleports to is not known.
