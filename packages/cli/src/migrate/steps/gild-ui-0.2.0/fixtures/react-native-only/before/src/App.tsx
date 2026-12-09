import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '@gild-ui/react-native'
import { Button } from '@gild-ui/react-native/Button'
import { Typography } from '@gild-ui/react-native/Typography'

export default function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <Typography>Hello</Typography>
      <Button onPress={() => {}}>Save</Button>
    </ThemeProvider>
  )
}
