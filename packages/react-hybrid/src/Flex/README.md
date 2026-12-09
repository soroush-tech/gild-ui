# Flex

A flex container, a column unless `flexDirection` says otherwise, written once for the web and a phone.
Client component.

```tsx
import { Flex } from '@gild-ui/react-hybrid/Flex'

;<Flex flexDirection="row" gap={2} alignItems="center">
  ...
</Flex>
```

The props, slots (`root`) and owner state of the [web's Flex](../../../react/src/Flex/README.md): one element
with the style props of [View](../View/README.md) and the flexbox props.

## On the web

- An instance's style props come after Flex's own styles: `display="block"` makes a block, where
  `@gild-ui/react` keeps the flex box.

## On a phone

- As for [View](../View/README.md): real values, `as`, text among the children, `onClick`.
- A phone's view is a flex column already: `display="flex"` changes nothing there.
