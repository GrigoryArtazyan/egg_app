# Abbotsford Farm Fresh Eggs

Pre-order fresh eggs (and optional wild sockeye salmon). This is the **Magic Patterns** customer + farm admin UI.

## Local

```bash
npm install
npm run dev
```

- Shop: http://localhost:3000  
- Admin: http://localhost:3000/admin  

Product photos live in `public/images/` (downloaded by `npm run fetch-images` if missing).

## Deploy on Vercel (same GitHub repo)

1. Open [vercel.com](https://vercel.com) → your **egg_app** project.
2. **Settings → General → Root Directory**
3. Clear it / set to **`.`** (repo root). Do **not** leave it as `web` — `web/` was promoted to the root.
4. **Settings → Git** → Production Branch = **`main`**
5. **Deployments → Redeploy** the latest `main` commit (or push any commit).

After deploy you should see trays/dozens, then salmon on checkout, and your handoff wording.

## Note

- Orders/admin dates in this UI are still **prototype/mock** (not the old Sheets backend).
- The previous Sheets-backed Next app is preserved under `archive/sheets-next/` if you need it later.
- Streamlit remains in `legacy/streamlit/`.
