# Italab

A browser-based ita bag designer. Choose a bag, customise it, arrange merchandise and export the
result. No account or server is required.

## Development

Requires Node.js 22.12 or later.

```
npm install
npm run dev
```

Run `npm run typecheck`, `npm run lint` and `npm test` before committing. End-to-end tests use
Playwright: run `npx playwright install chromium webkit` once, then `npm run test:e2e`.

See `CLAUDE.md` for the architecture and engineering rules.

## Licence

The code is released under the [MIT licence](LICENSE). The interface fonts come from npm packages
and keep their own licence, the SIL Open Font License 1.1: ZCOOL KuaiLe (`@fontsource/zcool-kuaile`)
and 寒蝉全圆体 (`@chinese-fonts/hcqyt`). Pictures that people add to their designs stay their own.
