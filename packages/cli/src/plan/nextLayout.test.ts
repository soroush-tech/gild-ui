// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { NEXT_LAYOUT } from '../testApp'
import { createThemeScript, editNextLayout } from './nextLayout'

const OPTIONS = { providers: '../theme/Providers', scheme: 'light' } as const

/** A root layout in the repository's style, whose `<html>` holds `inside`. */
const layout = (inside: string) => `import type { ReactNode } from 'react'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
${inside}
  )
}
`

describe('editNextLayout', () => {
  it("sets up create-next-app's layout, in its quotes and semicolons", () => {
    expect(editNextLayout(NEXT_LAYOUT, OPTIONS)).toBe(
      NEXT_LAYOUT.replace(
        'import "./globals.css";\n',
        `import "./globals.css";
import { StyleRegistry } from "@gild-ui/next";
import { ThemeScript } from "@gild-ui/react/ThemeScript";
import { Providers } from "../theme/Providers";
`
      ).replace(
        '`}>\n      <body>{children}</body>',
        `\`} suppressHydrationWarning>
      <head>
        <ThemeScript names={["light", "dark"]} defaultTheme="light" />
      </head>
      <body>
        <StyleRegistry>
          <Providers>{children}</Providers>
        </StyleRegistry>
      </body>`
      )
    )
  })

  it('puts the attribute on its own line when the attributes of <html> are, and keeps the body tag', () => {
    const source = layout(`    <html
      lang="en"
      className={cn('page', isWide > 1 && "wide")}
    >
      <body className="min-h-full">{children}</body>
    </html>`)
    expect(editNextLayout(source, OPTIONS)).toContain(`    <html
      lang="en"
      className={cn('page', isWide > 1 && "wide")}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript names={['light', 'dark']} defaultTheme="light" />
      </head>
      <body className="min-h-full">
        <StyleRegistry>
          <Providers>{children}</Providers>
        </StyleRegistry>
      </body>`)
  })

  it('puts the script first in a head it has, and moves what the body holds two steps deeper', () => {
    const source = layout(`    <html lang="en">
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body data-note="a > b">
        <Header />

        {children}
      </body>
    </html>`)
    expect(editNextLayout(source, OPTIONS)).toContain(`    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript names={['light', 'dark']} defaultTheme="light" />
        <meta name="color-scheme" content="light dark" />
      </head>
      <body data-note="a > b">
        <StyleRegistry>
          <Providers>
            <Header />

            {children}
          </Providers>
        </StyleRegistry>
      </body>`)
  })

  it('indents with tabs in a file that does, and lays out a body whose content starts on its line', () => {
    const source = '<html>\n\t<body>{children}\n\t\t<Footer />\n\t</body>\n</html>\n'
    expect(editNextLayout(source, { ...OPTIONS, scheme: 'dark' })).toBe(
      `import { StyleRegistry } from '@gild-ui/next'
import { ThemeScript } from '@gild-ui/react/ThemeScript'
import { Providers } from '../theme/Providers'
<html suppressHydrationWarning>
\t<head>
\t\t${createThemeScript('dark')}
\t</head>
\t<body>
\t\t<StyleRegistry>
\t\t\t<Providers>
\t\t\t\t{children}
\t\t\t\t<Footer />
\t\t\t</Providers>
\t\t</StyleRegistry>
\t</body>
</html>
`
    )
  })

  it('writes the head inline before a body that does not start its line', () => {
    const source = layout('    <html lang="en"><body>{children}</body></html>')
    expect(editNextLayout(source, OPTIONS)).toContain(
      `<html lang="en" suppressHydrationWarning><head>${createThemeScript('light')}</head><body>`
    )
  })

  it('adds only what is missing, and nothing to a layout that has it all', () => {
    const done = editNextLayout(NEXT_LAYOUT, OPTIONS)!
    expect(editNextLayout(done, OPTIONS)).toBe(done)

    const withRegistry = layout(`    <html lang="en" suppressHydrationWarning>
      <body>
        <StyleRegistry>{children}</StyleRegistry>
      </body>
    </html>`).replace("'react'\n", "'react'\nimport { StyleRegistry } from '@gild-ui/next'\n")
    const edited = editNextLayout(withRegistry, OPTIONS)!
    expect(edited).toContain(
      '      <body>\n        <Providers><StyleRegistry>{children}</StyleRegistry></Providers>'
    )
    expect(edited.match(/StyleRegistry } from/g)).toHaveLength(1)
    expect(edited.match(/suppressHydrationWarning/g)).toHaveLength(1)

    // A script imported and not rendered yet is rendered, and imported once.
    const imported = withRegistry.replace(
      "'react'\n",
      "'react'\nimport { ThemeScript } from '@gild-ui/react/ThemeScript'\n"
    )
    expect(editNextLayout(imported, OPTIONS)!.match(/ThemeScript } from/g)).toHaveLength(1)

    const withProviders = layout(`    <html lang="en">
      <head>
        <ThemeScript names={['light', 'dark']} defaultTheme="light" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>`).replace("'react'\n", "'react'\nimport { Providers } from '../theme/Providers'\n")
    const registered = editNextLayout(withProviders, OPTIONS)!
    expect(registered).toContain('<StyleRegistry><Providers>{children}</Providers></StyleRegistry>')
    expect(registered).not.toContain('@gild-ui/react/ThemeScript')
  })

  it.each([
    ['no <html>', '<body>{children}</body>'],
    ['two bodies', '<html><body>{children}</body><body /></html>'],
    ['a body that holds nothing', '<html><body>  </body></html>'],
    ['a body that closes itself', '<html><body /></html>'],
    ['an <html> that closes itself', '<html /><body>{children}</body>'],
    ['a head that closes itself', '<html><head /><body>{children}</body></html>'],
    ['two heads', '<html><head></head><head></head><body>{children}</body></html>'],
    ['a head after the body', '<html><body>{children}</body><head></head></html>'],
    ['a tag that never closes', '<html><body className={x'],
    ['a body that never closes', '<html><body>{children}</html>'],
    ['two closing tags of the body', '<html><body>{children}</body></body></html>'],
  ])('leaves a layout with %s as it is', (_, inside) => {
    expect(editNextLayout(inside, OPTIONS)).toBeUndefined()
  })
})

describe('editNextLayout with no registry', () => {
  it('wraps what <body> holds in the providers alone, for the root route of React Router', () => {
    const after = editNextLayout(NEXT_LAYOUT, { ...OPTIONS, withRegistry: false })
    expect(after).toContain('<Providers>{children}</Providers>')
    expect(after).toContain('<ThemeScript names={["light", "dark"]} defaultTheme="light" />')
    expect(after).not.toContain('StyleRegistry')
    expect(editNextLayout(after!, { ...OPTIONS, withRegistry: false })).toBe(after)
  })
})
