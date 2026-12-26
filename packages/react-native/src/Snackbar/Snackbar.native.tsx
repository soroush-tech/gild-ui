import { useEffect, useRef, useState } from 'react'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getShapeRadius, getSurfaceRadius } from '@gild-ui/core/utils'
import type {
  SnackbarAnchorOrigin,
  SnackbarCloseReason,
  SnackbarShape,
} from '@gild-ui/shared/props/Snackbar'
import { snackbarAnchorDefault } from '@gild-ui/shared/styles/Snackbar'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useAutoHide } from '@gild-ui/react-core/Snackbar/hooks/useAutoHide'
import type { SnackbarProps } from '@gild-ui/react-core/Snackbar/Snackbar.types'
import { nativeShadow } from '../Paper/elevation'
import { Grow } from '../Grow'
import { Portal } from '../Portal'

// The phone's Snackbar, over the same props as the web's. It is drawn into the app's `PortalHost`, over
// the screens: a row along the top or the bottom edge of the host, `theme.space[3]` in from its edges,
// that lets a touch through where the message is not. The clock is the web's (`useAutoHide`): it stops
// while a finger is on the message and starts again, for `resumeHideDuration`, when it leaves. A phone
// has no Escape key and no click away: it asks to close when its time is up (`'timeout'`), and the app
// closes it from its action. The surface is drawn with the platform's shadow; a message that is text is
// drawn in a `Text` of the snackbar's color.

const SnackbarRoot = styled('div', {
  name: 'Snackbar',
  label: 'Snackbar',
  shouldForwardProp: createShouldForwardProp(['anchorOrigin', 'layer']),
})(
  // The root is only a place: a touch goes through it to the screen, and to the content. The touch rule
  // is in the object style: react-native-web draws `box-none` from a style it compiles, not a function's.
  { position: 'absolute', flexDirection: 'row', pointerEvents: 'box-none' },
  ({
    theme,
    anchorOrigin,
    layer,
  }: {
    theme: StyleTheme
    anchorOrigin: SnackbarAnchorOrigin
    layer: keyof Theme['zOrder']
  }) => ({
    zIndex: theme.zOrder[layer],
    [anchorOrigin.vertical]: theme.space[3],
    left: theme.space[3],
    right: theme.space[3],
    // `start` and `end` follow the direction of the row, which a right-to-left app turns round.
    justifyContent: { start: 'flex-start', center: 'center', end: 'flex-end' }[
      anchorOrigin.horizontal
    ],
  })
)

interface SurfaceProps {
  theme: StyleTheme
  shape: SnackbarShape
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  textColor?: keyof Theme['text']
}

const SnackbarContent = styled('div', {
  name: 'Snackbar',
  slot: 'content',
  label: 'SnackbarContent',
  shouldForwardProp: createShouldForwardProp(['shape', 'borderRadius', 'bg', 'textColor']),
})(({ theme, shape, borderRadius, bg }: SurfaceProps) => ({
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: theme.space[2],
  // The web's 18rem.
  minWidth: 288,
  maxWidth: '100%',
  paddingVertical: theme.space[1],
  paddingHorizontal: theme.space[2],
  // A pill's radius is a number on a phone.
  borderRadius:
    shape === 'pill' ? 9999 : getShapeRadius(shape, getSurfaceRadius(theme, borderRadius)),
  backgroundColor: get(theme, `background.${bg ?? 'modal'}`),
  ...nativeShadow(theme, 6),
}))

const SnackbarMessage = styled('div', {
  name: 'Snackbar',
  slot: 'message',
  label: 'SnackbarMessage',
})(({ theme }: { theme: StyleTheme }) => ({
  flex: 1,
  minWidth: 0,
  paddingVertical: theme.space[1],
}))

// A message that is text, in the snackbar's color and size.
const SnackbarText = styled('span', {
  label: 'SnackbarText',
  shouldForwardProp: createShouldForwardProp(['textColor']),
})(({ theme, textColor }: Pick<SurfaceProps, 'theme' | 'textColor'>) => ({
  color: get(theme, `text.${textColor ?? themeDefault(theme, 'textColor', 'initial')}`),
  fontSize: theme.fontSizes[1],
}))

const SnackbarAction = styled('div', {
  name: 'Snackbar',
  slot: 'action',
  label: 'SnackbarAction',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  flexShrink: 0,
  gap: theme.space[1],
  marginStart: 'auto',
}))

/**
 * @description A short message along an edge of the screen, over the screens, through the app's
 * `PortalHost`. It hides itself after `autoHideDuration` - the clock stops while a finger is on it -
 * and is a `role="status"`, announced politely. Several at once do not stack: the app queues them.
 */
export function Snackbar({
  isOpen: isOpenProp,
  defaultOpen = false,
  onClose,
  autoHideDuration: autoHideDurationProp,
  resumeHideDuration: resumeHideDurationProp,
  message,
  action,
  children,
  anchorOrigin: anchorOriginProp,
  transition: Transition = Grow,
  layer: layerProp,
  shape: shapeProp,
  borderRadius: borderRadiusProp,
  bg: bgProp,
  textColor: textColorProp,
  // A document's element: accepted and not used on a phone.
  container: _container,
  className,
  style,
  slotProps,
  // Only `data-*` and `aria-*` are left: they go to the `status`, the view that is announced.
  ...attributes
}: Readonly<SnackbarProps>) {
  const dp = useDefaultProps('Snackbar')
  const textColor = textColorProp ?? dp.textColor
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = isOpenProp ?? ownOpen
  // In the tree from the moment it opens until its transition has taken it out.
  const [isMounted, setIsMounted] = useState(isOpen)
  if (isOpen && !isMounted) setIsMounted(true)

  const close = (event: Event, reason: SnackbarCloseReason) => {
    onClose?.(event, reason)
    if (isOpenProp === undefined) setOwnOpen(false)
  }
  const latestClose = useRef(close)
  useEffect(() => {
    latestClose.current = close
  })

  const { pause, resume } = useAutoHide({
    isOpen,
    duration: autoHideDurationProp ?? dp.autoHideDuration,
    resumeDuration: resumeHideDurationProp ?? dp.resumeHideDuration,
    // The platform gives the clock no event: the close is the one `onClose` is told of.
    onHide: () => latestClose.current(new Event('timeout'), 'timeout'),
  })

  if (!isMounted) return null

  const text = typeof message === 'string' || typeof message === 'number'
  return (
    <Portal>
      <SnackbarRoot
        anchorOrigin={anchorOriginProp ?? dp.anchorOrigin ?? snackbarAnchorDefault}
        layer={layerProp ?? dp.layer ?? 'snackbar'}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        <Transition isShown={isOpen} onExited={() => setIsMounted(false)}>
          <SnackbarContent
            {...mergeOverrides(slotProps?.content)}
            {...attributes}
            role="status"
            aria-live="polite"
            shape={shapeProp ?? dp.shape ?? 'rounded'}
            borderRadius={borderRadiusProp ?? dp.borderRadius}
            bg={bgProp ?? dp.bg}
            onTouchStart={pause}
            onTouchEnd={resume}
            onTouchCancel={resume}
          >
            {children ?? (
              <>
                <SnackbarMessage {...mergeOverrides(slotProps?.message)}>
                  {text ? <SnackbarText textColor={textColor}>{message}</SnackbarText> : message}
                </SnackbarMessage>
                {action ? (
                  <SnackbarAction {...mergeOverrides(slotProps?.action)}>{action}</SnackbarAction>
                ) : null}
              </>
            )}
          </SnackbarContent>
        </Transition>
      </SnackbarRoot>
    </Portal>
  )
}
