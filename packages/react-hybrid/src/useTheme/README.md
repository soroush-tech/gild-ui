# useTheme

The theme of the nearest `ThemeProvider` (or the one given to `configure`), with its real values. Client
hook.

```tsx
import { useTheme } from '@gild-ui/react-hybrid/useTheme'

const theme = useTheme()
```

## On a phone

The lengths of the theme are numbers (`theme.space[2]` is `16`, not `'16px'`); a letter spacing in `em`
is its text (`'0.05em'`), which a styled component reads against its font size. The type is the theme
as the app wrote it.
