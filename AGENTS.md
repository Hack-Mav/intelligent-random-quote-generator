# Agent Instructions — Intelligent Random Quote Generator

## Project Overview
- React 19 SPA built with Vite (`rolldown-vite`)
- Tailwind CSS v4 + Framer Motion for UI/animation
- ESM project (`"type": "module"` in `package.json`)
- Static production build, deployed to Netlify

## Common Commands
Run these to verify any non-trivial change:
- `npm run lint`
- `npm run build:prod`
- `npm run test:ci`

Other useful commands:
- `npm run dev` — local dev server
- `npm run test` — Jest watch mode
- `npm run test:coverage` — coverage report
- `npm run format` — Prettier formatting

## Architecture Conventions
- `src/services/` is the canonical service layer. Use it instead of any legacy `src/utils` modules for:
  - Quote fetching: `QuoteService.js`
  - Favorites persistence: `StorageService.js`
  - Quote interpretation: `InterpretationEngine.js`
  - Usage suggestions: `UsageEngine.js`
- Keep business logic in services, not duplicated in components or utils.
- Prefer lazy-loading for heavy component/library dependencies.
- Components in `src/components/` are React functional components.

## Environment & Secrets
- `.env.example` is tracked. `.env` and `.env.production` are ignored.
- Client-side env vars must be prefixed with `VITE_`.
- To expose a `VITE_` variable via `process.env.*`, add a `define` entry in `vite.config.js`.
- Never commit real secrets, API keys, or local environment files.

## Security Rules
- Sanitize all API text with DOMPurify (`ALLOWED_TAGS: []`) before rendering.
- Never render quote text with `dangerouslySetInnerHTML`.
- Gate error reporting with `VITE_ENABLE_ERROR_REPORTING`. Do not log PII such as `userAgent` or `url`.
- CSP is configured in `netlify.toml`.
- Run `npm audit` after adding dependencies and resolve high-severity findings.

## Testing & CI
- Jest + Testing Library. Coverage thresholds are in `jest.config.js`.
- Global thresholds are intentionally low; service-level thresholds remain strict.
- GitHub Actions are in `.github/workflows/`; keep action versions current.

## Git Conventions
- Do not commit unless explicitly asked.
- Avoid destructive git operations (force push, history rewrite, branch deletion).
- Keep changes focused and atomic.
