# impeccable-site

[![license](https://img.shields.io/badge/license-Apache--2.0-ffd43b)](./LICENSE)
[![last commit](https://img.shields.io/github/last-commit/HagiCode-org/impeccable-site)](https://github.com/HagiCode-org/impeccable-site/commits/main)
[![website](https://img.shields.io/website?url=https%3A%2F%2Fimpeccable.hagicode.com&label=website)](https://impeccable.hagicode.com)

Documentation site for the `impeccable` command surface, published at https://impeccable.hagicode.com.

The site is a browsable, localized reference for the commands of the upstream [`impeccable`](https://github.com/pbakaus/impeccable) project. Readers can scan the full command catalog, see what each command is for, and open a detail page for any command. Command content comes from the upstream project; this site presents it in its own docs shell.

## What you can do

- Browse the command catalog and find the command you need.
- Open a detail page for any command.
- Switch the site language. The site is published in many languages, and some pages fall back to English where a translation is not available.
- Subscribe to the documentation RSS feed.

## Development

Requires Node.js 24+ and pnpm (pinned in `package.json`; run `corepack enable` once). The upstream `impeccable` content is a git submodule, so initialize it after clone:

```bash
git submodule update --init --recursive   # or clone with --recurse-submodules
pnpm install
pnpm run dev       # listens on port 31266; set PORT_IMPECCABLE_SITE to change it
pnpm run validate  # i18n check, catalog check, typecheck, tests and build
```

Other useful scripts: `pnpm run build`, `pnpm run preview`, `pnpm test`, `pnpm run catalog:check`, `pnpm run content:sync:vendor` (see `package.json`).

## Layout

- `src/content/commands/<locale>/`: localized command pages for the ten supported locales (de-DE, en-US, es-ES, fr-FR, ja-JP, ko-KR, pt-BR, ru-RU, zh-CN, zh-Hant)
- `src/i18n/locales/`: UI strings, currently `en-US` and `zh-CN`; other locales fall back to English, and `zh-Hant` to Simplified Chinese
- `vendor/impeccable/`: upstream `pbakaus/impeccable` submodule
- `scripts/`: command catalog and i18n generation, build checks
- `tests/`: vitest suites

## License

Apache-2.0. See [LICENSE](./LICENSE).
