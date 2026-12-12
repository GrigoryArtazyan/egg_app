# 🥚 Farm Fresh Eggs

Next.js pre-order app for Abbotsford farm-fresh eggs ([Magic Patterns design](https://www.magicpatterns.com/os/w3omwFo2xSDk7efyGqmpmX?file=dZ1edaagh6ky1VC7NvsLuu)). Customers pick trays and/or dozens, choose pickup date & location, and can return via **Your orders**. Admin lives at `/admin`.

The old Streamlit app is in `legacy/streamlit/` for reference only.

## Products

| Option | Eggs | Price |
| ------ | ---- | ----- |
| Tray   | 30   | $22   |
| Dozen  | 12   | $10   |

## Local development

```bash
cp .env.example .env.local
# Set ADMIN_PASSWORD in .env.local
# Optional Sheets: set GOOGLE_SHEETS_SPREADSHEET_ID + GOOGLE_SERVICE_ACCOUNT_FILE

npm install
npm run dev
```

<<<<<<< Updated upstream
Open [http://localhost:3000](http://localhost:3000). Locally, without Sheets or Postgres, orders go to `data/*.json`. On **Vercel**, use **Google Sheets** (same as the old Streamlit app) or Postgres — the filesystem is read-only.
=======
Open [http://localhost:3000](http://localhost:3000). Storage priority: Google Sheets → Postgres → `data/*.json` on disk.
>>>>>>> Stashed changes

## Deploy on Vercel (free hobby tier)

1. **Fork or push** this repo to **your** GitHub account (original repo owner does not matter).
2. [vercel.com/new](https://vercel.com/new) → Import the repo → Framework **Next.js** (auto-detected).
<<<<<<< Updated upstream
3. **Storage (pick one)**  
   - **Google Sheets (recommended if you used Streamlit):** see [Google Sheets setup](#google-sheets-setup) below. No Vercel Postgres required.  
   - **Postgres (Neon):** Vercel **Storage → Postgres** → connect. Sets `POSTGRES_URL`.
4. **Environment variables** (Project → Settings → Environment Variables):
   - `ADMIN_PASSWORD` — same role as the old `admin_password` secret.
   - If using Sheets: `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON`.
5. Deploy. Every `git push` updates the app; **URLs do not change**.
=======
3. **Environment variables** (Project → Settings → Environment Variables):
   - `ADMIN_PASSWORD` — admin sign-in at `/admin`.
   - **Orders storage (pick one):**
     - **Google Sheets** (recommended if you already use Sheets):  
       `GOOGLE_SHEETS_SPREADSHEET_ID` + `GOOGLE_SERVICE_ACCOUNT_JSON`  
       (paste the full service-account JSON as one env value). Share the spreadsheet with the service-account email as **Editor**. Tabs must be named `customers` and `orders` with the usual headers.
     - **Or Postgres**: Storage → Postgres (Neon). Vercel sets `POSTGRES_URL`.
4. Deploy. Every `git push` updates the app; **URLs do not change**.

Storage priority: **Sheets → Postgres → local `data/*.json`**.
>>>>>>> Stashed changes

### Stable URL (no new domain on every fix)

| URL type | Behaviour |
| -------- | --------- |
| `your-project.vercel.app` | Fixed per Vercel **project** — never changes when you redeploy |
| **Your custom domain** | Add **once** under Project → **Settings → Domains** — stays forever |

Deploy previews may get temporary `*.vercel.app` links; **production** always uses the project domain and your custom domain.

### Custom domain with Cloudflare DNS

Keep DNS at Cloudflare; point production to Vercel once:

1. Vercel → Project → **Settings → Domains** → add e.g. `eggs.example.com`.
2. Vercel shows a CNAME target (often `cname.vercel-dns.com`).
3. Cloudflare DNS → **CNAME** `eggs` → that target. For fastest setup, set proxy to **DNS only** (grey cloud) unless you follow [Vercel + Cloudflare proxy docs](https://vercel.com/docs/projects/domains/working-with-domains/add-a-domain).

You do **not** need to move the GitHub repo or change DNS on each code fix — only redeploys update the app behind the same hostname.

## Routes

| Path | Purpose |
| ---- | ------- |
| `/` | Shop |
| `/checkout` | Pickup + contact |
| `/confirmed` | Success |
| `/orders` | Order history (mobile lookup) |
| `/orders/[id]` | Order detail / cancel |
| `/admin` | Sign in (redirects to dates when authed) |
| `/admin/dates` | Pickup calendar (Magic Patterns Farm Admin) |
| `/admin/locations` | Pickup spots & hours |
| `/admin/orders` | Order table & rollups |

## Pickup dates

Edit `src/lib/dates.ts` → `PICKUP_DATES` (ISO `YYYY-MM-DD` strings).

## Project layout

```text
src/
  app/           # Next.js App Router pages + API routes
  components/    # UI
  lib/           # catalog, dates, locations, storage
public/img/      # product photos
legacy/streamlit/  # previous Python app
```

## Google Sheets setup

Same spreadsheet layout as `legacy/streamlit/egg_app/storage.py`:

| Tab | Row 1 headers |
| --- | --- |
| `customers` | `phone`, `name`, `first_seen` |
| `orders` | `order_id`, `phone`, `name`, `trays`, `dozens`, `total_eggs`, `total_price`, `pickup_date`, `pickup_location`, `created_at`, `status` |
| `app_config` | `key`, `value` (admin pickup settings; row `farm_config` + JSON in `value`) |

1. Enable **Google Sheets API**, create a **service account**, download JSON key.
2. Create a spreadsheet with the three tabs above (header row exactly as shown).
3. Share the spreadsheet with the service account email (**Editor**).
4. Set env vars (`.env.local` or Vercel):
   - `GOOGLE_SHEETS_SPREADSHEET_ID` — ID from the sheet URL.
   - `GOOGLE_SERVICE_ACCOUNT_JSON` — paste the full JSON (single line on Vercel), **or** locally `GOOGLE_SERVICE_ACCOUNT_FILE` pointing at the key file.

If both Sheets and `POSTGRES_URL` are set, **Sheets wins** (matches “use spreadsheet instead of database”).

## Legacy Streamlit (optional)

The Streamlit app under `legacy/streamlit/` stored customers/orders in **Google Sheets** or local CSV. The Next.js app uses **Postgres** (or local JSON). To copy old CSV data into Postgres once:

```bash
# export POSTGRES_URL from Vercel → Storage → your database → .env.local
node scripts/import-streamlit-csv.mjs legacy/streamlit/data
```

Google Sheets data: export the `customers` and `orders` tabs to CSV in that folder first.

The Streamlit app can still be used for reference:

1. Enable **Google Sheets API**, create a service account, and put its JSON key in repo-root `.secrets/` (gitignored).
2. Create a spreadsheet with `customers` and `orders` tabs; share it with the service account as Editor.
3. Copy `legacy/streamlit/.streamlit/secrets.toml.example` → `secrets.toml` and set `[google_sheets]`.

If Sheets isn’t configured, it falls back to CSV under `legacy/streamlit/data/`.
