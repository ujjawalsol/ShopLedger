# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express point-of-sale application. `server.js` wires the app and serves the browser assets in `public/` (`index.html`, `js/`, and `css/`). API handlers live in `routes/`; business logic is organized by concern in `lib/` (pricing, tax, coupons, inventory, orders, ledger, invoices, reports, dates, and JSON storage). `config.js` contains shop and business settings. `data/db.json` is the file-backed application database. `docs/architecture.svg` diagrams the main request flow. There is no dedicated test directory in the repository.

## Build, Test, and Development Commands

- `npm start` runs `node server.js`; by default the app listens on port 3000. Set `PORT` to change it.
- `npm test` currently exits with “no test specified”; it is not a working test suite.
- No build, lint, or formatting scripts are configured.

Avoid using live business data for experiments: requests can write directly to `data/db.json`.

## Coding Style & Naming Conventions

Follow the existing CommonJS and Express style: `var`, `require()`, `module.exports`/`exports`, and callback-based route handlers. Use two-space indentation, semicolons, and single quotes to match surrounding files. Name files in lowercase (`pricing.js`), use camelCase for functions and variables (`computeTotals`), and keep route-specific HTTP handling in `routes/` while putting reusable calculations or mutations in `lib/`. There is no configured linter or formatter; keep changes consistent with the neighboring module.

## Testing Guidelines

No test framework or test files are present. For changes, manually review the affected route and library call paths, and describe any checks performed in the pull request. Add automated tests when introducing a test framework, covering pricing/tax boundaries, inventory checks, and Khata updates where relevant. Do not claim `npm test` validates behavior until its placeholder is replaced.

## Commit & Pull Request Guidelines

Recent commit subjects are short, descriptive, and lowercase (for example, `support hsn gst slabs and coupon maxDiscount caps`); follow that pattern and summarize one change per commit. Pull requests should explain the behavior change, list validation performed, link related work when available, and include screenshots for visible UI changes. Call out any changes to `data/db.json`, configuration, or billing calculations explicitly.

## Security & Configuration

Keep secrets and environment-specific values out of commits. Review `config.js` before deployment, especially access keys and shop details. Treat `data/db.json` as sensitive customer and transaction data; do not add real customer records to examples or commits.
