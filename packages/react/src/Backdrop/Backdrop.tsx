import { styled } from '@gild-ui/react-core/style/styled'
import { View } from '@gild-ui/react-core/View'
import { backdropStyles } from '@gild-ui/shared/styles/Backdrop'
import type { BackdropProps } from '@gild-ui/react-core/Backdrop/Backdrop.types'

// Full-viewport scrim, behind the modal content and purely visual (see the shared styles).
const BackdropRoot = styled(View, { name: 'Backdrop', label: 'Backdrop' })(backdropStyles)

/**
 * @description Dimmed overlay rendered behind a modal's content. Defaults to the
 * theme `backdrop` background; forwards click and other props to the surface.
 */
export function Backdrop({ style, className, ...rest }: Readonly<BackdropProps>) {
  return <BackdropRoot bg="backdrop" style={style} className={className} {...rest} />
}
