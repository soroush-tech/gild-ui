# @gild-ui/cli

The command line of [Gild UI](https://gild-ui.soroush.design), released with it at its version:
`@gild-ui/cli` 0.4.0 installs and moves apps to Gild UI 0.4.0.

- **`create`** starts a new app: a working boilerplate on Gild UI, with its theme, its
  providers and a few pages in place, ready to build on - on Vike, Astro, React Router or Next.js.
- **`init`** sets Gild UI up in a React app you already have - in a Next.js app of the App Router,
  with `@gild-ui/next` in its root layout - or `@gild-ui/react-hybrid` in an app of React Native that
  runs on the web too.
- **`migrate`** moves an app to the latest Gild UI, one step at a time, or to the version
  `--to` names.

```sh
npx @gild-ui/cli create my-app
npx @gild-ui/cli init
npx @gild-ui/cli migrate
```

Each shows every change first, and writes nothing until you say yes. `--help` after a command
lists its options. Up to 0.3.2 the command line was published as `@soroush.design/cli`; its bin,
`soroush-design`, is the same.

**Documentation:** [gild-ui.soroush.design/cli](https://gild-ui.soroush.design/cli/) - every question and
option, the app `create` makes, what `init` changes, and what each step of `migrate` does.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/cli/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/cli/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/cli/release-notes/`.

## License

MIT
