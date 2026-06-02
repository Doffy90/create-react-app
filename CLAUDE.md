# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This is the **Create React App** monorepo — a toolchain for scaffolding and managing React applications with zero build configuration. It uses npm workspaces (managed by Lerna with yarn) across packages in the `packages/` directory.

## Commands

**Setup** (requires npm@7 and yarn@1):
```sh
npm install        # Install all dependencies and build react-error-overlay
```

**Development** (serves from `packages/cra-template/template/src`):
```sh
npm start          # Start dev server
npm run build      # Production build
npm test           # Run tests (watch mode locally, single run on CI)
```

**Linting and formatting:**
```sh
npm run eslint               # Run ESLint (0 warnings allowed in CI)
npm run prettier             # Check formatting
npm run format               # Auto-format all files with Prettier
npm run alex                 # Check for insensitive language
```

**Testing:**
```sh
npm run test:integration     # Integration tests (test/integration/)
npm run e2e:docker           # Full E2E tests via Docker + verdaccio (local registry)
```

**Run a single integration test file:**
```sh
npx jest test/integration/create-react-app/index.test.js
```

**Run a single unit test in react-scripts:**
```sh
cd packages/react-scripts && node bin/react-scripts.js test --watchAll=false --testPathPattern=<pattern>
```

## Architecture

### Package Roles

| Package | Role |
|---|---|
| `create-react-app` | Global CLI entry point — intentionally minimal, must run on Node 0.10+. **Do not modify** unless absolutely necessary; old versions are globally installed by users. |
| `react-scripts` | The heart of the project. Houses all webpack config, Jest config, and the `start`/`build`/`test`/`eject` scripts. |
| `react-dev-utils` | Shared dev utilities (webpack plugins, formatters, error handlers) meant to be hidden from users after ejecting. |
| `react-error-overlay` | Standalone compiled package for the in-browser error overlay. Has its own build pipeline (webpack); built during `postinstall`. |
| `babel-preset-react-app` | Babel preset for CRA apps, targeting IE11+. |
| `eslint-config-react-app` | Conservative ESLint config (warnings preferred over errors). |
| `cra-template` / `cra-template-typescript` | Default app templates used when scaffolding new projects. |
| `confusing-browser-globals` | List of globals disallowed by the ESLint config. |
| `react-app-polyfill` | Polyfills (e.g., `jsdom` for tests, `ie11` for legacy browsers). |

### `react-scripts` Internals

**`config/paths.js`** — exports three different path configurations depending on context:
1. Pre-publish (running from `packages/react-scripts/`) — points at `cra-template/template`
2. Pre-eject (installed in user's `node_modules/`) — points at user's project
3. Post-eject (copied into user's project) — points at ejected config/scripts

**`config/webpack.config.js`** — a single factory function `(webpackEnv)` that returns the webpack config for `'development'` or `'production'`. Tailwind support is auto-detected by checking for `tailwind.config.js`.

**`config/env.js`** — loads `.env` file cascade (`.env.{NODE_ENV}.local`, `.env.local`, `.env.{NODE_ENV}`, `.env`). Only `REACT_APP_*` prefixed variables are injected into the app bundle.

**`config/modules.js`** — reads `tsconfig.json` or `jsconfig.json` to derive absolute import paths and aliases for webpack and Jest.

**`scripts/test.js`** — wraps Jest. Defaults to `--watch` locally (when source control is detected) and `--watchAll=false` when `CI=true`.

### Eject System

Files tagged with `// @remove-on-eject-begin` / `// @remove-on-eject-end` are stripped when users run `react-scripts eject`. Files tagged `// @remove-file-on-eject` are deleted entirely. After ejecting, config and scripts are copied directly into the user's project.

### Test Infrastructure

- **Unit/fixture tests**: `test/fixtures/` contains small React apps testing specific webpack/babel behaviors. Run via integration test suite.
- **Integration tests**: `test/integration/create-react-app/index.test.js` tests the CLI scaffolding itself (spawns `create-react-app` and checks file output).
- **Kitchensink**: `packages/react-scripts/fixtures/kitchensink/` is a comprehensive test app exercising all CRA features; used by E2E shell scripts.
- **E2E**: Shell scripts in `tasks/` use [verdaccio](https://github.com/verdaccio/verdaccio) as a local npm registry to publish packages and run full end-to-end tests.

## Code Conventions

**Formatting**: Prettier with `singleQuote: true`, `semi: true`, `arrowParens: "avoid"`. Runs automatically on commit via lint-staged.

**Eject fidelity**: Any functionality added to `react-scripts` must be preserved (and made configurable) after ejecting. This is a non-negotiable constraint.

**Configuration philosophy**: Prefer convention and heuristics over adding new flags or config options. The tool deliberately avoids exposing configuration — if adding a new env variable override, model it after existing ones like `GENERATE_SOURCEMAP`, `DISABLE_ESLINT_PLUGIN`, etc.

**Jest overrides**: Only a fixed allowlist of Jest config keys can be overridden via `package.json`'s `jest` field (see `createJestConfig.js`). Other keys require ejecting.

**`create-react-app` package**: This global CLI must remain backward-compatible indefinitely. It runs on very old Node. Do not add language features or dependencies without careful consideration.
