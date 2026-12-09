import { createElement } from 'react'
import { getTooltipDescribedBy } from '@gild-ui/shared/dom/tooltip'
import type { SharedStyleObject } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { BaseInline } from './Inline'
import type { DescribeChild, NativeRole } from './describeChild.types'

// There for the screen reader, not to be seen.
const hidden: SharedStyleObject = {
  web: {
    position: 'absolute',
    width: 1,
    height: 1,
    marginTop: -1,
    marginRight: -1,
    marginBottom: -1,
    marginLeft: -1,
    paddingTop: 0,
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    borderWidth: 0,
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
  },
}
const Description = styled(BaseInline, { label: 'Description' })(hidden)

/** The web describes the child by `aria-describedby`: the shown element's id, or a hidden copy's that is always there. */
export const describeChild: DescribeChild = ({
  id,
  descriptionId,
  own,
  text,
  isShown,
  isPersistent,
}) => ({
  childProps: {
    'aria-describedby': getTooltipDescribedBy({ own, id, descriptionId, isShown, isPersistent }),
  },
  element: isPersistent ? createElement(Description, { id: descriptionId }, text) : null,
})

/** The web knows every role. */
export const nativeRole: NativeRole = (role) => role
