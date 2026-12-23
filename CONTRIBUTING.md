# Contributing

Thanks for your interest. Small, focused changes are welcome.

## Setup

```bash
npm install
npm run dev
```

`npm install` runs `prepare` (`npm run build:cli`), so you can also try the terminal command with `npm run cli -- uuid 2`.

## Before you open a pull request

Run the full check locally:

```bash
npm run verify      # typecheck, lint, unit tests, production build (web + CLI)
npm run test:e2e    # browser tests (needs: npx playwright install chromium)
```

## Guidelines

- Keep all processing local. The web app runs in the browser and the CLI runs in Node. Do not add a backend, trackers or network calls. The only exception is the optional cookieless GoatCounter loader in `src/lib/analytics.ts`; it stays off unless `VITE_GOATCOUNTER_CODE` is set at build time.
- Put pure transformation logic in `src/tools/<tool>.ts` and UI in `src/tools/<Tool>Tool.tsx` (or a config in `src/tools/transformConfigs.tsx`).
- CLI code belongs in `src/cli/` and must not import React or browser-only APIs. Keep the CLI bundle free of runtime dependencies.
- Add unit tests for new logic in `tests/unit/` and update browser tests in `tests/e2e/` when UI behavior changes.
- Use strict TypeScript and avoid new dependencies unless they are clearly needed.
- Match the existing code style. Run `npm run lint` and `npm run typecheck` before you push.
- Update `README.md` when you add a tool or change CLI usage.
- Do not commit secrets or user data.

## Adding a tool

1. Add the pure logic module in `src/tools/`.
2. Add unit tests in `tests/unit/`.
3. Add the UI component in `src/tools/`, using the shared components in `src/components/` or the config-driven `TransformTool` when it fits.
4. Register the tool in `src/tools/registry.ts` (id, name, category, keywords, component).
5. Add the tool to the CLI: an entry in `src/cli/catalog.ts` and a handler in `src/cli/run.ts`. Keep the catalog order and names identical to the web registry; `tests/unit/cli.test.ts` checks this.
6. Add a CLI test in `tests/unit/cli.test.ts` and, if useful, a browser test in `tests/e2e/`.
