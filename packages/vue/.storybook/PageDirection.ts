import { defineComponent, watchEffect, type PropType } from 'vue'

/** Sets the page's writing direction from the toolbar, as an app sets it on `<html>`. */
export const PageDirection = defineComponent({
  name: 'PageDirection',
  props: { dir: { type: String as PropType<'ltr' | 'rtl'>, required: true } },
  setup(props, { slots }) {
    watchEffect(() => {
      document.documentElement.dir = props.dir
    })
    return () => slots.default?.()
  },
})
