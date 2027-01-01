import { test, expect } from '@playwright/test'

test.describe('markdown section', () => {
  test('overview renders the README', async ({ page }) => {
    await page.goto('/react/markdown/')
    await expect(page).toHaveTitle(/Markdown · Gild UI/)
    await expect(page.getByRole('heading', { level: 1, name: 'Markdown' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Markdown documentation' })).toBeVisible()
  })

  test('the releases are a page of their own, headed by the version alone', async ({ page }) => {
    await page.goto('/react/markdown/releases/')
    await expect(page.getByRole('heading', { level: 1, name: 'Releases' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'v0.1.0' })).toBeVisible()
    await expect(page.getByText('@gild-ui/react-markdown@')).toHaveCount(0)
  })

  test('a markdown component page renders its README', async ({ page }) => {
    await page.goto('/react/markdown/Preview/')
    await expect(page.getByRole('heading', { level: 1, name: 'Preview' })).toBeVisible()
  })
})

test.describe('cli section', () => {
  test('Command line has an overview and its releases', async ({ page }) => {
    await page.goto('/cli/')
    await expect(page.getByRole('heading', { level: 1, name: 'Command line' })).toBeVisible()
    await expect(page.locator('main').getByText('npx @gild-ui/cli init').first()).toBeVisible()
    const nav = page.getByRole('navigation', { name: 'Command line documentation' })
    await nav.getByRole('link', { name: 'Releases' }).click()
    await expect(page).toHaveURL(/\/cli\/releases\/$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Releases' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /^v\d+\.\d+\.\d+$/ }).first()).toBeVisible()
    // The releases published under the former name follow, each headed by that name.
    await expect(
      page.getByRole('heading', { name: 'Published as @soroush.design/cli' })
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: '@soroush.design/cli@0.3.2' })).toBeVisible()
  })
})

test.describe('mcp section', () => {
  test('MCP server has an overview, its version and its releases', async ({ page }) => {
    await page.goto('/mcp/')
    await expect(page).toHaveTitle('MCP server · Gild UI')
    await expect(page.getByRole('heading', { level: 1, name: 'MCP server' })).toBeVisible()
    await expect(
      page.locator('main').getByText('claude mcp add --transport http gild-ui').first()
    ).toBeVisible()
    // The version menu, as every section has.
    await expect(
      page.getByRole('button', { name: /^Documentation version, v\d+\.\d+\.\d+$/ })
    ).toBeVisible()
    const nav = page.getByRole('navigation', { name: 'MCP server documentation' })
    await nav.getByRole('link', { name: 'Releases' }).click()
    await expect(page).toHaveURL(/\/mcp\/releases\/$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Releases' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'v0.2.0' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'v0.1.0' })).toBeVisible()
  })
})

// Vue, React Native, their markdown packages and React Hybrid: an overview, a page per component and
// the releases, the first of which each heads.
const PLATFORMS = [
  {
    route: 'vue',
    title: 'Gild UI for Vue',
    nav: 'Vue documentation',
    npm: '@gild-ui/vue',
    react: '/react',
    components: ['View', 'Flex', 'Typography', 'Button', 'TextInput', 'Modal'],
  },
  {
    route: 'vue/markdown',
    title: 'Markdown for Vue',
    nav: 'Vue markdown documentation',
    npm: '@gild-ui/vue-markdown',
    react: '/react/markdown',
    components: ['Preview', 'CodeBlock'],
  },
  {
    route: 'react-native',
    title: 'Gild UI for React Native',
    nav: 'React Native documentation',
    npm: '@gild-ui/react-native',
    react: '/react',
    components: ['View', 'Flex', 'Typography', 'Button', 'TextInput', 'Modal'],
  },
  {
    route: 'react-native/markdown',
    title: 'Markdown for React Native',
    nav: 'React Native markdown documentation',
    npm: '@gild-ui/react-native-markdown',
    react: '/react/markdown',
    components: ['Preview', 'CodeBlock'],
  },
  {
    route: 'react-hybrid',
    title: 'Gild UI for React Hybrid',
    nav: 'React Hybrid documentation',
    npm: '@gild-ui/react-hybrid',
    react: '/react',
    components: [
      'View',
      'Flex',
      'Typography',
      'Button',
      'TextInput',
      'Modal',
      'Tabs',
      'NativeSelect',
    ],
    firstRelease: 'v0.2.0',
  },
]

for (const section of PLATFORMS) {
  test.describe(`${section.title} section`, () => {
    test('the overview renders the package README', async ({ page }) => {
      await page.goto(`/${section.route}/`)
      await expect(page).toHaveTitle(`${section.title} · Gild UI`)
      await expect(
        page.getByRole('heading', { level: 1, name: section.title, exact: true })
      ).toBeVisible()
      const nav = page.getByRole('navigation', { name: section.nav, exact: true })
      await expect(nav.getByRole('link', { name: 'Overview' })).toHaveAttribute(
        'aria-current',
        'page'
      )
    })

    test('each component has a page: its README, and a link to its React page', async ({
      page,
    }) => {
      for (const name of section.components) {
        await page.goto(`/${section.route}/${name}/`)
        await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
        await expect(
          page.locator('main').getByRole('link', { name: `the React page of ${name}` })
        ).toHaveAttribute('href', `${section.react}/${name}/`)
        await expect(
          page
            .getByRole('navigation', { name: section.nav, exact: true })
            .getByRole('link', { name, exact: true })
        ).toHaveAttribute('aria-current', 'page')
      }
    })

    test('the releases are a page of their own, headed by the version alone', async ({ page }) => {
      await page.goto(`/${section.route}/releases/`)
      await expect(page.getByRole('heading', { level: 1, name: 'Releases' })).toBeVisible()
      await expect(
        page.getByRole('heading', { name: section.firstRelease ?? 'v0.1.0' })
      ).toBeVisible()
      await expect(page.getByText(`${section.npm}@`)).toHaveCount(0)
    })
  })
}

test.describe('the page of the Nuxt module', () => {
  test('is the README of @gild-ui/nuxt, listed with the overview of Vue', async ({ page }) => {
    await page.goto('/vue/')
    await page
      .getByRole('navigation', { name: 'Vue documentation', exact: true })
      .getByRole('link', { name: 'Nuxt', exact: true })
      .click()
    await expect(page).toHaveURL('/vue/nuxt/')
    await expect(page.getByRole('heading', { level: 1, name: 'Nuxt', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Set-up', exact: true })).toBeVisible()
    await expect(page.locator('main').getByText("modules: ['@gild-ui/nuxt']").first()).toBeVisible()
    // The README's badges and title are the page's chrome, left out.
    await expect(page.locator('main img')).toHaveCount(0)
  })
})

test.describe('the links of the READMEs of Vue, React Native and React Hybrid', () => {
  test('lead to the pages of the site', async ({ page }) => {
    await page.goto('/vue/')
    const main = page.locator('main')
    await expect(main.getByRole('link', { name: '@gild-ui/react', exact: true })).toHaveAttribute(
      'href',
      '/react/'
    )
    await expect(main.getByRole('link', { name: 'the engine docs' })).toHaveAttribute(
      'href',
      '/react/engine/#right-to-left'
    )
    await page.goto('/react-native/Flex/')
    await expect(
      page.locator('main').getByRole('link', { name: 'View', exact: true })
    ).toHaveAttribute('href', '/react-native/View/')
    await page.goto('/vue/markdown/')
    await expect(
      page.locator('main').getByRole('link', { name: '@gild-ui/vue', exact: true })
    ).toHaveAttribute('href', '/vue/')
    // The README of React Hybrid links its components by their folders, and its entry points.
    await page.goto('/react-hybrid/')
    await expect(
      page.locator('main').getByRole('link', { name: 'Tabs', exact: true })
    ).toHaveAttribute('href', '/react-hybrid/Tabs/')
    await expect(
      page.locator('main').getByRole('link', { name: 'useSwitchTheme', exact: true })
    ).toHaveAttribute('href', '/react-hybrid/useSwitchTheme/')
  })

  test("lead a family's page to the pages of its members, each its README", async ({ page }) => {
    await page.goto('/vue/Accordion/')
    await page.locator('main').getByRole('link', { name: 'AccordionSummary', exact: true }).click()
    await expect(page).toHaveURL('/vue/Accordion/AccordionSummary/')
    await expect(
      page.getByRole('heading', { level: 1, name: 'AccordionSummary', exact: true })
    ).toBeVisible()
    await expect(
      page.locator('main').getByRole('link', { name: 'the React page of AccordionSummary' })
    ).toHaveAttribute('href', '/react/Accordion/AccordionSummary/')
    await page.goto('/react-hybrid/Tabs/')
    await expect(
      page.locator('main').getByRole('link', { name: 'TabList', exact: true })
    ).toHaveAttribute('href', '/react-hybrid/Tabs/TabList/')
    // A file of the React package the site has no page of is the file on GitHub.
    await page.goto('/react-hybrid/Table/')
    await expect(
      page.locator('main').getByRole('link', { name: 'hooks', exact: true })
    ).toHaveAttribute(
      'href',
      'https://github.com/soroush-tech/gild-ui/blob/main/packages/react/src/Table/hooks/README.md'
    )
  })
})

test.describe('cross-section chrome', () => {
  test('the sidebar picks the package, and opens the one that is chosen', async ({ page }) => {
    await page.goto('/react/')
    const nav = page.getByRole('navigation', { name: 'Gild UI documentation' })
    await nav.getByRole('combobox', { name: 'Package' }).click()
    for (const name of [
      'Gild UI for React',
      'Gild UI for Vue',
      'Gild UI for React Native',
      'Gild UI for React Hybrid',
    ]) {
      await expect(page.getByRole('option', { name, exact: true })).toBeVisible()
    }
    await expect(page.getByRole('option', { name: 'Command line' })).toBeVisible()
    await expect(page.getByRole('option', { name: 'MCP server' })).toBeVisible()
    await page.getByRole('option', { name: 'Markdown', exact: true }).click()
    await expect(page).toHaveURL(/\/react\/markdown\/$/)
  })

  test('the sitemap lists live pages only', async ({ page }) => {
    const response = await page.request.get('/sitemap.xml')
    expect(response.ok()).toBe(true)
    const xml = await response.text()
    expect(xml).toContain('https://gild-ui.soroush.design/react/')
    expect(xml).toContain('https://gild-ui.soroush.design/react/markdown/')
    for (const { route, components } of PLATFORMS) {
      expect(xml).toContain(`https://gild-ui.soroush.design/${route}/`)
      expect(xml).toContain(`https://gild-ui.soroush.design/${route}/releases/`)
      for (const name of components) {
        expect(xml).toContain(`https://gild-ui.soroush.design/${route}/${name}/`)
      }
    }
    for (const path of ['cli', 'mcp']) {
      expect(xml).toContain(`https://gild-ui.soroush.design/${path}/`)
      expect(xml).toContain(`https://gild-ui.soroush.design/${path}/releases/`)
    }
    // The packages documented elsewhere have no pages here.
    for (const path of ['styled-system', 'ui-spec']) {
      expect(xml).not.toContain(`https://gild-ui.soroush.design/${path}/`)
    }
  })
})
