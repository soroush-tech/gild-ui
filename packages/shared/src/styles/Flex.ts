import { createShouldForwardProp, props } from './shouldForwardProp'
import { flexbox, space } from '@soroush.tech/styled-system'

export const flexShouldForwardProp = createShouldForwardProp([...props, 'layout'])

/** The style props Flex adds to View's. */
export const flexSystemProps = [flexbox, space]

/** A flex container, a column unless `flexDirection` says otherwise. */
export const flexStyles = { display: 'flex', flexDirection: 'column' } as const
