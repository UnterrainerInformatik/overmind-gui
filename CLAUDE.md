# Overmind GUI – agent rules

Product context for design work is in `PRODUCT.md`.

## UI checks (required for every UI change)

The skill `impeccable` is part of the repo (`.agents/skills/impeccable`, linked from `.claude/skills/impeccable`). Its engine downloads itself on first use into `~/.impeccable/bin/` (needs network and `curl`); it uses the local headless Chrome.

For every change that touches the UI (views, components, styles, mocks in `ai/mocks/`), in addition to the Puppeteer tests:

1. Take screenshots at tablet, phone and PC size and look at them yourself:
   `.agents/skills/impeccable/scripts/impeccable shot '<page or url>' --viewport 1024x600,390x844,1920x1080 --out <scratch dir>`
2. Run the design detector on the changed files and judge its findings (they are hints, not hard failures; fix the real ones, say which you ignore and why):
   `.agents/skills/impeccable/scripts/impeccable detect --json --changed`

`impeccable shot` cannot click, block writes or mock requests. `npm run serve` talks to the live backend, and loading a kiosk page already sends POST requests (SSE transport registration). So interaction tests, anything that might write, and many page loads in a row stay in headless Puppeteer with non-GET requests aborted and backend requests mocked.
