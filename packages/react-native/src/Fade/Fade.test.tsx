import { describeTransition } from '../transition/describeTransition'
import { Fade } from '.'

describeTransition('Fade', Fade, { out: { opacity: 0 }, shown: { opacity: 1 } })
