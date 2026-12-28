# The run time of the compiler

`@gild-ui/react/compiled` is the half of the [compiler](./vite.md) that runs in the app: the plugin of `configure` that takes the classes of the build's CSS files as written, and a function for a server that leaves their static styles out of the HTML. An app takes them from here, never from the engine's packages.

```ts
import { compiled, leaveOut } from '@gild-ui/react/compiled'
```

> **Alpha.** See the [limits of the compiler](./vite.md#limits): an app that installs Gild UI from npm cannot use this entry with UmberStyle 0.25.0-alpha.0 and alpha.1.

## `compiled()`

The plugin of `configure`, in the setup module, with `gild()` of [`@gild-ui/react/vite`](./vite.md) in `vite.config.ts`:

```ts
configure({ serverTheme: themes.light, plugins: [compiled()] })
```

In a production build in a browser the rules that the run time writes go into a constructed style sheet that stands after every CSS file, also one of a chunk that loads late, and so does a copy of the rules a server sent; the classes that the CSS files hold are not worked out or written again. In development, and on a server that does not call `leaveOut`, it changes nothing.

With it, `configure` gives the engine no cache: the engine makes the cache, with the key and the options of the library's own, because it tells the plugin of a cache only when it makes it. `configure` then makes `styleCache` of [`@gild-ui/react/engine`](./engine.md#cacheprovider-and-stylecache) that cache, so `<CacheProvider value={styleCache}>` and `styleServer` work as without the compiler. An app without `compiled()` is not changed.

## `leaveOut(styles, files)`

For a server, or a script that prerenders pages: the static styles of the CSS files `files` are left out of the HTML that it renders from then on. `styles` is the content of `.vite/umber.json`, which `vite build` writes beside the CSS files of the browser build; `files` are their names in the manifest of Vite (`build: { manifest: true }`). Call it once, when the server starts, in the code the build of the server bundles:

```ts
import { readFileSync } from 'node:fs'
import { leaveOut } from '@gild-ui/react/compiled'

if (import.meta.env.PROD) {
  const read = (file: string) => JSON.parse(readFileSync(`dist/client/.vite/${file}`, 'utf8'))
  leaveOut(read('umber.json'), read('manifest.json')['index.html'].css)
}
```

Name only the files that every page links: a page that does not link one would have no static style for its components until its script has run. Without the call a page looks the same and its HTML is larger.

## What it exports

| Export                    | What it is                                                                        |
| ------------------------- | --------------------------------------------------------------------------------- |
| `compiled()`              | The plugin of `configure({ plugins })` for an app built with `gild()`             |
| `leaveOut(styles, files)` | For a server: leaves the static styles of the CSS files `files` out of the HTML   |
| `CompiledStyles` (type)   | The type of `styles`: what each CSS file holds, the content of `.vite/umber.json` |
