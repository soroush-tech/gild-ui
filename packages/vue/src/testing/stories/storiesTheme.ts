import { computed, defineComponent, h, type PropType } from 'vue'
import { useTheme } from '#src/useTheme'
import { ThemeProvider } from '#src/ThemeProvider'
import type { ThemeComponents } from '#src/themeComponents'

/**
 * The theme of the page with `components` of a story's own: a customization shown in the theme the
 * toolbar picked, on the background it is drawn on - never one theme's text on the other's page.
 */
export const WithComponents = defineComponent<{ components: ThemeComponents }>(
  (props, { slots }) => {
    const theme = useTheme()
    const customized = computed(() => ({ ...theme.value, components: props.components }))
    return () => h(ThemeProvider, { theme: customized.value }, slots)
  },
  {
    name: 'WithComponents',
    props: { components: { type: Object as PropType<ThemeComponents>, required: true } },
  }
)
