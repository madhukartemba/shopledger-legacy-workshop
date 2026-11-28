# Repository guide

## Stack

- Node.js with CommonJS modules.
- Express 4 serves the static browser app from `public/` and mounts JSON API routers under `/api`.
- The browser UI is plain HTML, CSS, and JavaScript; it calls the API with `XMLHttpRequest`.
- Persistent application data is stored in `data/db.json`, read and written by `lib/store.js`.
- Runtime dependencies are `express` and `body-parser` (see `package.json`). No build or test framework is configured.

## Module map

- `server.js`: creates the Express app, serves `public/`, mounts route modules, and renders the HTML invoice route.
- `routes/products.js`: product catalog and active coupons.
- `routes/orders.js`: order listing, lookup, creation, and cancellation.
- `routes/customers.js`: customer and settlement endpoints.
- `routes/reports.js`: dashboard, GST reconciliation, and pricing preview endpoints.
- `lib/pricing.js`, `lib/coupons.js`, `lib/tax.js`: totals, coupon rules, and GST calculations.
- `lib/inventory.js`: stock checks and inventory updates.
- `lib/orders.js`: order creation, lookup, listing, and cancellation behavior.
- `lib/ledger.js`: customer credit balances and settlements.
- `lib/invoice.js`: printable invoice generation and invoice calculations.
- `lib/reports.js`: dashboard summaries and invoice-to-ledger GST reconciliation.
- `lib/dates.js`: date formatting and fiscal-year helpers.
- `lib/store.js`: synchronous JSON file persistence and audit log updates.
- `config.js`: server port, shop details, tax slabs, coupons, and inventory defaults.
- `public/`: browser UI assets. `data/db.json` is the local application data file.

## Commands

- `npm start` runs `node server.js` and listens on the configured port (default 3000).
- `npm test` is a placeholder that exits with “Error: no test specified”; no automated test suite is configured.

## Working rules

- Before changing behavior, add characterization tests for the existing behavior, then make the requested change.
- Keep a change scoped to the module or modules required by the ticket.
- Tests must never read from or write to `data/db.json`; use isolated temporary fixtures or copies instead.
- Do not add dependencies unless the task explicitly requires them.
