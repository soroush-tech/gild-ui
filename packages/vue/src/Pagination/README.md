# Pagination

Page-number navigation, as in `@gild-ui/react`: a `nav` landmark with the pages, the ellipses, and the first, previous, next and last controls, drawn by `PaginationItem`s. Pages are **1-based**; right to left, the glyphs of the controls turn around.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Pagination } from '@gild-ui/vue/Pagination'

const page = ref(1)
</script>

<template>
  <Pagination v-model="page" :count="10" should-show-first-button should-show-last-button />
</template>
```

Same props, slots (`Pagination`: `root`, `list`; `PaginationItem`: `root`, `ellipsis`) and owner state as the [web's](../../../react/src/Pagination/README.md); the markup is the web's for the same props.

## Vue

- `v-model` is the current page (`modelValue`, `update:modelValue`); `page` still works, and with neither the component pages on its own from `defaultPage`. A press emits `change` with the target page, as the web's `onChange` is called.
- `disabled` and the `shouldShow...` / `shouldHide...` flags are booleans: `<Pagination disabled>` is `true`.
- `getItemAriaLabel` is a prop, a function of `(type, page, isSelected)`, as on the web; `aria-label` names the landmark (`'pagination navigation'` by default).
- `PaginationItem` takes the page it shows as its `page` slot (a `ReactNode` prop of the web), `as` a tag name or a Vue component, and its listeners (`@click`) on the button. An ellipsis is a `span` that takes no click.
- `usePagination` is the headless model as a composable: `usePagination(options)` takes a value, a ref or a getter of the options (`count`, `page`, `defaultPage`, ..., `onChange`) and returns `{ items }`, a computed ref of the items (`type`, `page`, `isSelected`, `isDisabled`, `onClick`). Call it in `setup`.
- The template ref is the component; `$el` is its `nav`.
