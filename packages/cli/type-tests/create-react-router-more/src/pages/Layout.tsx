import { View } from '@gild-ui/react/View'
import { Outlet } from 'react-router'
import { Header } from '../components/Header'
import { SchemeSwitch } from '../components/SchemeSwitch'
import { Providers } from '../theme/Providers'

/**
 * The frame every page renders in: the router draws the page in its Outlet, inside the app's
 * providers. The switch in the header chooses the theme, which the browser keeps.
 */
export function Layout() {
  return (
    <Providers>
      <Header>
        <SchemeSwitch />
      </Header>
      <View as="main" px={3} py={4}>
        <Outlet />
      </View>
    </Providers>
  )
}
