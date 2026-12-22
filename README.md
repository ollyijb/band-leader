# Band Leader · private prototype

Open Band-Leader.html in a desktop browser. This version never calls a server. Keep browser storage enabled and use sample data. Reset demo replaces your changes. All messages are draft history only, including superseded requests. No automated scheduling, account connections, AI or delivery is enabled.

## A five-minute walkthrough

1. Choose The Old Brewery on Overview. Try Next dep, then mark the replacement available.
2. Choose Landwades Hall. Record the remaining key member as available. Draft an agency reply. Return to Line-up to confirm the booking or release the hold. The two key members carry over without a second invitation.
3. Open Lains Barn. Save a set format under Itinerary. In Setlist enter one song per line with a duration such as Valerie 3:45. Save and draft the itinerary.
4. Under Payments enter fees, actual travel and individual extras in pounds. The demo starts with £249 each and £225 for management and PA on guitar. Change these for each gig. Divide the travel surplus or shortfall equally across all five performers. Spare pennies go to earlier slots. Verify extras after any substitution.
5. New gig accepts simple British dates and common venue headings. Check extracted values manually. Existing same-day holds are checked by exact musician name, ignoring case. Review the actual shared calendar separately. Reminders are manual and replacements are sequential.

## Local Cloudflare development

Use Node 24 and run from the extracted directory.

```sh
npm ci
npx wrangler d1 execute band-leader-pilot --local --file schema.sql
# Set PILOT_LOGIN in .dev.vars to a local-only username:password
npm test
npm run dev
```

Use the localhost URL printed by Wrangler. Run npm run build after frontend edits. This regenerates both public/index.html and Band-Leader.html.

The hosted Worker requires HTTP Basic authentication for the interface and API. It fails closed without PILOT_LOGIN. One owner shares a single D1 record across devices. Use one tab at a time. A stale revision prevents overwrites. Reload after finishing edits on another device. Use sample data only. Browser credentials can persist until you exit the browser. Use a private window on shared devices.

## First private deployment

Use a Cloudflare account with workers.dev enabled. Check for name conflicts with existing Workers and databases before deploying. Create a fresh D1 database with `npx wrangler d1 create band-leader-pilot`. Copy the database UUID into wrangler.jsonc in place of the placeholder. Apply schema.sql with `npx wrangler d1 execute band-leader-pilot --remote --file schema.sql`. Store a unique ASCII username and strong random password separated by a colon in the PILOT_LOGIN secret. For initial deployment use an ignored .secrets.json file containing only that key and run `npx wrangler deploy --secrets-file .secrets.json`. Verify 401 when signed out on both / and /api/demo. Confirm a test edit survives reload. Subsequent deploys retain the secret.

The generated offline HTML uses browser storage only. Hosted data is separate. No live integrations or multi-user accounts are enabled. Do not store personal or financial records in this prototype.

The second band, musician names, dates and examples are illustrative. This pilot assumes five players and a guitarist who runs PA. Planned integrations include personal Outlook via delegated Microsoft Graph, shared Google calendars and Sheets, Dropbox and a verified forScore export path.
