// The Next.js starter: an app of the App Router on Gild UI, its pages server components prerendered
// at build time. Its files are the templates in templates/next/ (see templates/templates.md); this
// module adds what is computed: package.json, and the themes, Providers and setup `init` writes too -
// Providers as a client component, as init writes it in an app of Next.js.
import { APP_PACKAGE, CORE_PACKAGE, NEXT_PACKAGE } from '#src/designSystemPackage'
import { toDeclaredRange } from '#src/migrate/versions'
import {
  createProvidersSource,
  createSetupSource,
  createThemesSource,
} from '#src/templates/templates'
import type { Starter, StarterFacts, StarterFile } from '../starters'
import { createTemplateFiles } from '../template/starterFiles'
import { pickVersions, TEST_PACKAGES } from '../versions'

function createPackageJson({ packageName, isTypeScript, version }: StarterFacts): string {
  const packageJson = {
    name: packageName,
    private: true,
    version: '0.0.0',
    type: 'module',
    scripts: {
      dev: 'next dev',
      build: 'next build',
      // The server the build wrote, on PORT (3000 by default).
      start: 'next start',
      // The types of the routes come from Next.js, which writes them first.
      ...(isTypeScript ? { typecheck: 'next typegen && tsc --noEmit' } : {}),
      test: 'vitest run',
    },
    dependencies: {
      [APP_PACKAGE]: toDeclaredRange(version),
      [CORE_PACKAGE]: toDeclaredRange(version),
      [NEXT_PACKAGE]: toDeclaredRange(version),
      ...pickVersions(['next', 'react', 'react-dom']),
    },
    devDependencies: pickVersions([
      '@vitejs/plugin-react',
      ...TEST_PACKAGES,
      'vite',
      ...(isTypeScript
        ? (['@types/node', '@types/react', '@types/react-dom', 'typescript'] as const)
        : ([] as const)),
    ]),
  }
  return `${JSON.stringify(packageJson, null, 2)}\n`
}

/** The files of the Next.js app `facts` describe. */
function createFiles(facts: StarterFacts): StarterFile[] {
  const { isTypeScript, scheme } = facts
  const x = isTypeScript ? 'ts' : 'js'
  return [
    { path: 'package.json', content: createPackageJson(facts) },
    { path: `src/theme/themes.${x}`, content: createThemesSource({ isTypeScript }) },
    {
      path: `src/theme/setup.${x}`,
      content: createSetupSource({
        isTypeScript,
        themesImport: './themes',
        theme: `themes.${scheme}`,
      }),
    },
    {
      path: `src/theme/Providers.${x}`,
      content: createProvidersSource({
        isTypeScript,
        scheme,
        themesImport: './themes',
        isClientComponent: true,
      }),
    },
    ...createTemplateFiles('next', facts),
  ]
}

export const nextStarter: Starter = {
  title: 'Next.js',
  label: 'Next.js: the App Router, with server components',
  ui: 'react',
  renderings: ['isomorphic'],
  hasLibraries: false,
  createFiles,
}
