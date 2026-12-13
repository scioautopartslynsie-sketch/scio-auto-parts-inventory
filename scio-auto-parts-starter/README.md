# Scio Auto Parts Inventory & POS — Starter

This is an early, fictional-data prototype foundation.

## Included
- Browser-based inventory dashboard
- Local browser storage (IndexedDB) for demo parts and sales
- Installable/offline-capable PWA shell
- Basic cash-sale workflow
- Barcode input support (most USB scanners behave like keyboards)
- Cloudflare Worker static-asset deployment configuration

## Important limitations
- This is a prototype, not a production inventory or POS system.
- Data is stored separately in each browser/device. Multi-computer synchronization is NOT implemented yet.
- Offline card acceptance is NOT implemented. It requires a payment processor and hardware that explicitly support offline/store-and-forward transactions, with processor limits and risk.
- Distributor connections are mock-ups only. No credentials or live ordering are included.
- Do not enter real customer, payment, distributor, or store inventory data.

## Deploy
Cloudflare Workers Builds settings:
- Root directory: `/` (repository root)
- Build command: `npm install`
- Deploy command: `npx wrangler deploy`
- Preview deploy command: `npx wrangler deploy` (only if Cloudflare requires a command)
- Build output directory: leave blank

The repository must contain `package.json`, `wrangler.jsonc`, `src/`, and `public/` at its root.

For local development:
1. Install Node.js LTS.
2. Run `npm install`
3. Run `npm run dev`

## Next milestones
1. Test the demo with fictional records.
2. Design a local store server and secure multi-device synchronization.
3. Evaluate a supported offline card processor before selecting payment hardware.
4. Add authentication, role permissions, backups, audit logs, and conflict handling.
5. Only then plan a controlled inventory import.
