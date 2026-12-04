import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { light } from '../src/theme/themes'
import { setup } from '../src/theme/setup'

setup()

export const decorators = [ThemeProvider, light]
