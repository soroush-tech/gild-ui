import '../src/theme/setup'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { light } from '../src/theme/themes'

export const decorators = [ThemeProvider, light]
