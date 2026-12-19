import { configure as setUp } from '@gild-ui/react-hybrid/engine'
import { themes } from './themes'

setUp({ serverTheme: themes.light, timeKeys: ['motion.duration'], lengthKeys: ['space'] })
setUp({ lengthKeys: ['space'] })
