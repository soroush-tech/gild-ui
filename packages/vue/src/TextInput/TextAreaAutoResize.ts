import { defineComponent, h, nextTick, onMounted, ref, watch } from 'vue'

const adjust = (el: HTMLTextAreaElement, minRows?: number | string, maxRows?: number | string) => {
  const style = getComputedStyle(el)
  const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2
  const paddingY = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom)

  el.style.height = 'auto'
  const scrollHeight = el.scrollHeight

  const min = minRows == null ? 0 : Number(minRows) * lineHeight + paddingY
  const max = maxRows == null ? Infinity : Number(maxRows) * lineHeight + paddingY

  el.style.height = `${Math.min(max, Math.max(min, scrollHeight))}px`
  el.style.overflow = scrollHeight > max ? 'auto' : 'hidden'
}

/**
 * A textarea that grows with its content: its height is set again whenever its value or its row limits
 * change, and as the user types. It takes the attributes of a textarea, `minRows` and `maxRows`.
 */
export const TextAreaAutoResize = defineComponent(
  (
    props: {
      value?: string | number | readonly string[]
      minRows?: number | string
      maxRows?: number | string
    },
    { attrs }
  ) => {
    const element = ref<HTMLTextAreaElement | null>(null)
    const resize = () => element.value && adjust(element.value, props.minRows, props.maxRows)
    onMounted(resize)
    watch(
      () => [props.value, props.minRows, props.maxRows],
      () => nextTick(resize)
    )
    return () =>
      h('textarea', {
        ...attrs,
        ref: element,
        value: props.value,
        onInput: (event: Event) => {
          resize()
          const listener = attrs.onInput
          if (typeof listener === 'function') listener(event)
        },
      })
  },
  {
    name: 'TextAreaAutoResize',
    inheritAttrs: false,
    props: { value: [String, Number, Array], minRows: [Number, String], maxRows: [Number, String] },
  }
)
