# @gild-ui/cli

[![npm version](https://img.shields.io/npm/v/@gild-ui/cli.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/cli)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=cli)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=cli)
[![license](https://img.shields.io/npm/l/@gild-ui/cli.svg?cacheSeconds=86400)](./LICENSE)

The command line of [Gild UI](https://gild-ui.soroush.design), released with it at its version:
`@gild-ui/cli` 0.5.0 installs and moves apps to Gild UI 0.5.0.

- **`create`** starts a new app: a working boilerplate on Gild UI, with its theme, its
  providers and a few pages in place, ready to build on - on Vike, Astro, React Router or Next.js,
  or in Vue (`--ui vue`) on Vike + Vue, Vue Router, Astro + Vue or Nuxt.
- **`init`** sets Gild UI up in a React app you already have - in a Next.js app of the App Router,
  with `@gild-ui/next` in its root layout, in a Vike app or a React Router app in framework mode,
  with the styles in the server HTML - or `@gild-ui/react-hybrid` in an app of React Native that
  runs on the web too; and `@gild-ui/vue` in a Vue app: one of vike-vue, one rendered in the
  browser, an Astro app of Vue parts, or a Nuxt app, with `@gild-ui/nuxt` in its config.
- **`add`** adds a library to an app already on Gild UI - TanStack Query, SWR, msw, zustand, Jotai,
  Redux Toolkit or React Hook Form + Zod; in Vue, TanStack Query, msw, Pinia or VeeValidate - wired
  the way `create` wires it, its provider inside your `Providers` (in Vue, its plugin in
  `theme/plugins`).
- **`migrate`** moves an app to the latest Gild UI, one step at a time, or to the version
  `--to` names.

```sh
npx @gild-ui/cli create my-app
npx @gild-ui/cli init
npx @gild-ui/cli add tanstack-query
npx @gild-ui/cli migrate
```

Each shows every change first, and writes nothing until you say yes. `--help` after a command
lists its options. Up to 0.3.2 the command line was published as `@soroush.design/cli`; its bin,
`soroush-design`, is the same.

**Documentation:** [gild-ui.soroush.design/cli](https://gild-ui.soroush.design/cli/) - every question and
option, the app `create` makes, what `init` and `add` change, and what each step of `migrate` does.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/cli/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/cli/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/cli/release-notes/`.

## License

MIT
