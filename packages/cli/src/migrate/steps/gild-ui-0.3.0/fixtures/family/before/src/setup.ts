import { configure } from '@gild-ui/react/engine'
import { themes } from './theme'

configure({
  serverTheme: themes.dark,
  lengthKeys: ['space', 'radii', 'letterSpacings'],
})
