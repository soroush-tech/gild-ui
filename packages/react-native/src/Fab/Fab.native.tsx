import { forwardRef, type ForwardedRef } from 'react'
import { at, state } from '@umber-style/react-native'
import { get, space } from '@soroush.tech/styled-system'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { nativeShadow } from '../Paper/elevation'
import { IconToneContext } from '../Icon/IconTone'
import { fabLabelShouldForwardProp, fabShouldForwardProp } from '@gild-ui/shared/styles/Fab'
import type { FabVariant } from '@gild-ui/shared/props/Fab'
import type { ButtonColor, ButtonSize } from '@gild-ui/shared/props/Button'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { FabProps } from '@gild-ui/react-core/Fab/Fab.types'

// The phone's Fab, over the same props as the web's: a platform `Pressable` with the look of a
// contained button - the web's fab is a `Button` - as tall as an avatar of its size, raised on the
// shadow of elevation 6, a circle or a pill, and darker while a finger holds it. A finger needs no
// larger target than the platform's pressable gives, the hover has no phone form, and the collapse of
// an extended fab is not animated: collapsed, its label is left out and, when it is text, names the
// fab (`aria-label`), so the fab keeps its name as on the web.

/** A length of the theme in points: the avatar sizes are lengths in `px`. */
const points = (length: unknown) => Number.parseFloat(String(length))

interface FabStyleProps {
  theme: StyleTheme
  color: ButtonColor
  size: ButtonSize
  fabVariant: FabVariant
  isCollapsed: boolean
}

const FabRoot = styled('button', {
  name: 'Fab',
  label: 'Fab',
  shouldForwardProp: (prop) => fabShouldForwardProp(prop) && prop !== 'color' && prop !== 'size',
  // After its own styles, so a margin or padding of the instance wins over the fab's.
  systemProps: [space],
})<Omit<FabStyleProps, 'theme'>>(({
  theme,
  color,
  size,
  fabVariant,
  isCollapsed,
}: FabStyleProps) => {
  const side = points(get(theme, `avatar.${size}`))
  const { main, dark } = theme.palette[color]
  // Each side of the padding is set: on a phone a side wins over the shorthand, whatever the order.
  const inline =
    fabVariant === 'circular' || isCollapsed
      ? { paddingLeft: 0, paddingRight: 0 }
      : { paddingLeft: theme.space[2], paddingRight: theme.space[3] }
  return {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // The room between the icon and the label goes with the label.
    gap: fabVariant === 'extended' && !isCollapsed ? theme.space[1.5] : 0,
    height: side,
    minWidth: side,
    paddingTop: 0,
    paddingBottom: 0,
    ...inline,
    backgroundColor: main,
    // A circle as wide as it is tall, or a pill; a radius no fab reaches rounds both.
    borderRadius: 9999,
    ...(fabVariant === 'circular' ? { width: side } : { maxWidth: '100%' }),
    ...nativeShadow(theme, 6),
    // The root names the states it reads, so the platform's Pressable reports them.
    ...at(state('pressed'), { backgroundColor: dark }),
    ...at(state('disabled'), { opacity: 0.5 }),
  }
})

const FabIcon = styled('div', { label: 'FabIcon' })({ alignItems: 'center', flexShrink: 0 })

// The text of the fab, as a contained button's: a text's color and size come from its own element on
// a phone.
const textStyles = ({
  theme,
  color,
  size,
}: {
  theme: StyleTheme
  color: ButtonColor
  size: ButtonSize
}) => ({
  color: theme.palette[color].contrastText,
  fontSize: theme.fontSizes[theme.sizes[size].fontSize],
  fontWeight: theme.fontWeights.bold,
  letterSpacing: theme.letterSpacings.tight,
  textTransform: 'uppercase',
})
const isTextProp = (prop: string) =>
  fabLabelShouldForwardProp(prop) && prop !== 'color' && prop !== 'size'

// An extended fab's label.
const FabLabel = styled('span', {
  name: 'Fab',
  slot: 'label',
  label: 'FabLabel',
  shouldForwardProp: isTextProp,
})<{ color: ButtonColor; size: ButtonSize }>(textStyles)

// A circular fab's content: its icon, or a character, in the color of the label.
const FabContent = styled('span', { label: 'FabContent', shouldForwardProp: isTextProp })<{
  color: ButtonColor
  size: ButtonSize
}>(textStyles)

const FabLabelText = styled('span', { name: 'Fab', slot: 'labelText', label: 'FabLabelText' })()

// A circular fab's icon, in a view: inside a `Text`, iOS sets a view on the text's baseline, below the
// middle of the fab.
const FabIconContent = styled('div', { label: 'FabIconContent' })({
  alignItems: 'center',
  justifyContent: 'center',
})

const isText = (node: unknown) => typeof node === 'string' || typeof node === 'number'

/**
 * A floating action button: the one main action of a screen, circular - its icon - or extended, a
 * pill with a label. Where it floats is the screen's: no position is built in. A fab with no text -
 * a circular one - must be named: `aria-label` or `aria-labelledby`.
 */
export const Fab = forwardRef<HTMLButtonElement, FabProps>(function Fab(
  {
    variant: variantProp,
    color: colorProp,
    size: sizeProp,
    startIcon,
    isCollapsed = false,
    disabled = false,
    children,
    style,
    className,
    slotProps,
    ...rest
  }: Readonly<FabProps>,
  ref: ForwardedRef<HTMLButtonElement>
) {
  const theme = useTheme()
  const dp = useDefaultProps('Fab')
  const variant = variantProp ?? dp.variant ?? 'circular'
  const color = colorProp ?? dp.color ?? 'primary'
  const size = sizeProp ?? dp.size ?? 'md'
  const isExtended = variant === 'extended'
  const isFolded = isExtended && isCollapsed
  const isNamed = rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined
  const name = isFolded && !isNamed && isText(children) ? String(children) : undefined
  const label = (
    <FabLabel color={color} size={size} {...mergeOverrides(slotProps?.label)}>
      <FabLabelText {...mergeOverrides(slotProps?.labelText)}>{children}</FabLabelText>
    </FabLabel>
  )
  // A circular fab's content: text in the label's Text, anything else (its icon) in a centred view.
  const circularContent = isText(children) ? (
    <FabContent color={color} size={size}>
      {children}
    </FabContent>
  ) : (
    <FabIconContent>{children}</FabIconContent>
  )
  // An icon given `color="inherit"` takes the color of the fab's text, its contrast color.
  return (
    <IconToneContext.Provider value={theme.palette[color].contrastText}>
      <FabRoot
        ref={ref}
        role="button"
        fabVariant={variant}
        isCollapsed={isFolded}
        color={color}
        size={size}
        disabled={disabled}
        aria-label={name}
        {...rest}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        {isExtended && startIcon != null && <FabIcon>{startIcon}</FabIcon>}
        {isExtended ? !isFolded && label : circularContent}
      </FabRoot>
    </IconToneContext.Provider>
  )
})
