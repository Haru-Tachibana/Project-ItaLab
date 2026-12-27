# Italab

A browser-based ita bag designer. Choose a bag, customise it, arrange merchandise and export the
result. No account or server is required.

Designs are stored in the browser only, and browsers may clear that storage. To keep a design safe or
move it to another device, save a backup (`.italab`) on the export page and open it under 我的设计.

## Development

Requires Node.js 22.12 or later.

```
npm install
npm run dev
```

Run `npm run typecheck`, `npm run lint` and `npm test` before committing. End-to-end tests use
Playwright: run `npx playwright install chromium webkit` once, then `npm run test:e2e`.

## Languages

The interface is available in Simplified Chinese, British English and Japanese. All texts live in
`src/i18n`, one folder per language. To add a language:

1. Copy `src/i18n/en-GB` and translate its files. The type checker reports missing texts.
2. Add an entry to `src/i18n/languages.ts`, with fonts if the shared ones lack the characters.

Fans have their own words for most of these things. `docs/glossary.md` lists the ones used here and
where they come from. Please look terms up rather than translating them literally.

## Contributing and deployment

Every change is made on its own branch (`feat/...`, `fix/...`) and joins `main` through a pull
request. GitHub runs all checks on the pull request, and it can be merged only when they pass.

Cloudflare Workers serves the built files (`wrangler.jsonc`, `public/_headers`) and publishes `main`
after every merge. Designs are stored per web address, so a new address starts without the designs
that people made at the old one.

## Licence

The code is released under the [MIT licence](LICENSE). The interface fonts come from npm packages
and keep their own licence, the SIL Open Font License 1.1: ZCOOL KuaiLe (`@fontsource/zcool-kuaile`),
寒蝉全圆体 (`@chinese-fonts/hcqyt`), for English Sour Gummy
(`@fontsource/sour-gummy`), and for Japanese Zen Maru Gothic
(`@fontsource/zen-maru-gothic`) and Mochiy Pop One (`@fontsource/mochiy-pop-one`). Pictures that people add to their designs stay their own.
