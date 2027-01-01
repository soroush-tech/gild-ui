// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  createHeadHtmlEndSource,
  createWrapperSource,
  planVikeRenderer,
  type VikeApp,
} from './vikeWiring'

const VIKE_REACT_CONFIG = `import type { Config } from "vike/types";
import vikeReact from "vike-react/config";

export default {
  extends: [vikeReact],
} satisfies Config;
`

const ON_RENDER_HTML = `import { renderToString } from 'react-dom/server'
import { escapeInject } from 'vike/server'

export const onRenderHtml = (pageContext) => escapeInject\`\${renderToString(<pageContext.Page />)}\`
`

function createApp(files: Record<string, string>, overrides: Partial<VikeApp> = {}): VikeApp {
  return {
    files: Object.keys(files),
    readFile: (path) => files[path],
    isTypeScript: true,
    hasVikeReact: true,
    scheme: 'light',
    ...overrides,
  }
}

describe('planVikeRenderer with vike-react', () => {
  it('writes +Wrapper and +headHtmlEnd next to the +config that extends vike-react', () => {
    const app = createApp({
      'pages/+config.ts': VIKE_REACT_CONFIG,
      'pages/+Layout.tsx': '',
      'pages/index/+config.ts': VIKE_REACT_CONFIG,
      'renderer/+config.ts': VIKE_REACT_CONFIG,
    })
    const renderer = planVikeRenderer(app, 'theme/Providers.ts')
    expect(renderer.creates).toEqual([
      { path: 'pages/+Wrapper.tsx', content: createWrapperSource('../theme/Providers', true) },
      { path: 'pages/+headHtmlEnd.tsx', content: createHeadHtmlEndSource('light', true) },
    ])
    expect(renderer.manual).toEqual([])
    expect(renderer.creates[0].content).toContain(
      'export default function Wrapper({ children }: { readonly children: ReactNode }) {'
    )
    expect(renderer.creates[1].content).toContain(
      "<ThemeScript names={['light', 'dark']} defaultTheme=\"light\" />"
    )
  })

  it('writes JavaScript in an app with no TypeScript, in the root folder when the +config is there', () => {
    const app = createApp(
      { '+config.js': VIKE_REACT_CONFIG },
      { isTypeScript: false, scheme: 'dark' }
    )
    const renderer = planVikeRenderer(app, 'theme/Providers.js')
    expect(renderer.creates.map((file) => file.path)).toEqual(['+Wrapper.jsx', '+headHtmlEnd.jsx'])
    const [wrapper, head] = renderer.creates.map((file) => file.content)
    expect(wrapper).toContain("import { Providers } from './theme/Providers'")
    expect(wrapper).toContain('export default function Wrapper({ children }) {')
    expect(wrapper).not.toContain('ReactNode')
    expect(head).toContain('export default function headHtmlEnd(pageContext) {')
    expect(head).toContain('defaultTheme="dark"')
    expect(head).not.toContain('vike/types')
  })

  it('leaves a wrapper and a head of the app as they are, and prints their lines', () => {
    const app = createApp({
      'pages/+config.ts': VIKE_REACT_CONFIG,
      'pages/+Wrapper.tsx': 'export default function Wrapper({ children }) { return children }\n',
      'pages/+headHtmlEnd.ts': 'export default () => \'<link rel="me" />\'\n',
    })
    const renderer = planVikeRenderer(app, 'theme/Providers.ts')
    expect(renderer.creates).toEqual([])
    expect(renderer.manual).toHaveLength(2)
    expect(renderer.manual[0]).toMatch(
      /^pages\/\+Wrapper\.tsx is the app's own, so init leaves it as it is\./
    )
    expect(renderer.manual[0]).toContain("import { Providers } from '../theme/Providers'")
    expect(renderer.manual[1]).toMatch(
      /^pages\/\+headHtmlEnd\.ts is the app's own, so init leaves it as it is\./
    )
    expect(renderer.manual[1]).toContain('extractCriticalToChunks(pageContext.pageHtmlString')
  })

  it('changes nothing when the wrapper and the head are set up already', () => {
    const app = createApp({
      'pages/+config.ts': VIKE_REACT_CONFIG,
      'pages/+Wrapper.tsx': createWrapperSource('../theme/Providers', true),
      'pages/+headHtmlEnd.tsx': createHeadHtmlEndSource('light', true),
    })
    expect(planVikeRenderer(app, 'theme/Providers.ts')).toEqual({ creates: [], manual: [] })
  })

  it('reads the extension style of the +config for the import of the providers', () => {
    const config = `import vikeReact from 'vike-react/config'\nimport { title } from './title.js'\n\nexport default { extends: [vikeReact], title }\n`
    const app = createApp({ 'src/pages/+config.ts': config })
    const renderer = planVikeRenderer(app, 'src/theme/Providers.ts')
    expect(renderer.creates[0].content).toContain(
      "import { Providers } from '../theme/Providers.js'"
    )
  })

  it('says that a streamed page is drawn unstyled until it hydrates', () => {
    const streamed = createApp({
      'pages/+config.ts': VIKE_REACT_CONFIG.replace('extends', 'stream: true,\n  extends'),
    })
    expect(planVikeRenderer(streamed, 'theme/Providers.ts').manual).toEqual([
      expect.stringMatching(/^This app streams its pages/),
    ])
    const streamFile = createApp({
      'pages/+config.ts': VIKE_REACT_CONFIG,
      'pages/+stream.ts': 'export default true\n',
    })
    expect(planVikeRenderer(streamFile, 'theme/Providers.ts').manual).toEqual([
      expect.stringMatching(/^This app streams its pages/),
    ])
  })

  it('writes nothing with no +config that extends vike-react, and prints both files', () => {
    const app = createApp({ 'pages/+config.ts': 'export default {}\n' })
    const renderer = planVikeRenderer(app, 'theme/Providers.ts')
    expect(renderer.creates).toEqual([])
    expect(renderer.manual).toEqual([
      expect.stringMatching(
        /^init found no \+config that extends vike-react\/config, so it writes no renderer\. Next to it, add \+Wrapper\.tsx:/
      ),
    ])
    expect(renderer.manual[0]).toContain("import { Providers } from '../theme/Providers'")
    expect(renderer.manual[0]).toContain('and +headHtmlEnd.tsx:')
  })
})

describe('planVikeRenderer with hooks of the app', () => {
  it('prints the lines of the hooks and edits none', () => {
    const app = createApp(
      {
        'renderer/+onRenderHtml.tsx': ON_RENDER_HTML,
        'renderer/+onRenderClient.tsx': 'export const onRenderClient = () => {}\n',
      },
      { hasVikeReact: false }
    )
    const renderer = planVikeRenderer(app, 'theme/Providers.ts')
    expect(renderer.creates).toEqual([])
    expect(renderer.manual).toEqual([
      expect.stringMatching(
        /^renderer\/\+onRenderHtml\.tsx, renderer\/\+onRenderClient\.tsx render the page with the app's own code/
      ),
    ])
    expect(renderer.manual[0]).toContain("import { Providers } from '../theme/Providers'")
    expect(renderer.manual[0]).toContain('// +onRenderClient: hydrateRoot(container, page)')
  })

  it('changes nothing when every +onRenderHtml collects the styles already', () => {
    const app = createApp(
      { 'renderer/+onRenderHtml.tsx': `${ON_RENDER_HTML}// styleServer\n` },
      { hasVikeReact: false }
    )
    expect(planVikeRenderer(app, 'theme/Providers.ts')).toEqual({ creates: [], manual: [] })
  })

  it('points to vike-react and the guide when the app has no renderer', () => {
    const app = createApp({ 'pages/+config.ts': 'export default {}\n' }, { hasVikeReact: false })
    expect(planVikeRenderer(app, 'theme/Providers.ts').manual).toEqual([
      expect.stringMatching(/^init found no renderer: no vike-react and no \+onRenderHtml\./),
    ])
  })
})
