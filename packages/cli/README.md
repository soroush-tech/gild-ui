# @soroush.design/cli

The command line of [Gild UI](https://gild-ui.soroush.design).

- **`create`** starts a new app: a working boilerplate on Gild UI, with its theme, its
  providers and a few pages in place, ready to build on.
- **`init`** sets Gild UI up in a React app you already have, or `@gild-ui/react-hybrid` in an app of
  React Native that runs on the web too.
- **`migrate`** moves an app to the latest Gild UI, one step at a time.

```sh
npx @soroush.design/cli create my-app
npx @soroush.design/cli init
npx @soroush.design/cli migrate
```

Each shows every change first, and writes nothing until you say yes. `--help` after a command
lists its options.

**Documentation:** [gild-ui.soroush.design/cli](https://gild-ui.soroush.design/cli/) - every question and
option, the app `create` makes, and what `init` changes.

## License

MIT
