import { h, type FunctionalComponent } from 'vue'
import { styled } from '@gild-ui/vue'
import { useTheme } from '@gild-ui/vue/useTheme'
import { system, layout, space } from '@soroush.tech/styled-system'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import type { ThemeIconSizes } from '@gild-ui/core/theme'

// The two icons of the copy control, drawn as `Icon` of `@gild-ui/react` draws them: a square svg of the
// theme's icon size, filled with its text colour, from the Material Symbols paths.
const colorSystem = system({ color: { property: 'color', scale: 'text' } })

const StyledIcon = styled('svg', {
  name: 'Icon',
  label: 'icon',
  shouldForwardProp: createShouldForwardProp([...props]),
  systemProps: [layout, space, colorSystem],
})({ fill: 'currentColor' })

interface IconProps {
  color: 'primary' | 'success'
  /** A name of the theme's icon sizes, or any CSS length. */
  size: keyof ThemeIconSizes | (string & {})
}

const icon = (path: string): FunctionalComponent<IconProps> => {
  const Icon: FunctionalComponent<IconProps> = ({ color, size }) => {
    const theme = useTheme()
    // A name of the theme's icon sizes is that size; anything else is a length as it stands.
    const resolved = Object.entries(theme.value.icon).find(([name]) => name === size)?.[1] ?? size
    return h(
      StyledIcon,
      {
        viewBox: '0 -960 960 960',
        fill: 'currentColor',
        xmlns: 'http://www.w3.org/2000/svg',
        color,
        width: resolved,
        height: resolved,
        'aria-hidden': 'true',
      },
      () => h('path', { d: path })
    )
  }
  return Icon
}

export const CopyIcon = icon(
  'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z'
)
export const CheckIcon = icon('M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z')
