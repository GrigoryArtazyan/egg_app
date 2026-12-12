# Abbotsford Farm Fresh Eggs

Pre-order trays/dozens, optional wild sockeye salmon, pickup date & location. Same Magic Patterns design.

## Local

```bash
cp .env.example .env.local
# Set ADMIN_PASSWORD
# Optional Sheets: GOOGLE_SHEETS_SPREADSHEET_ID + GOOGLE_SERVICE_ACCOUNT_FILE

npm install
npm run dev
```

- Shop: http://localhost:3000  
- Admin: http://localhost:3000/admin  

Without Sheets, orders save under `data/` locally. On Vercel, set Sheets env vars.

## Vercel

1. Project → **Settings → General → Root Directory** = empty / `.` (not `web`)
2. **Settings → Environment Variables** (Production):
   - `ADMIN_PASSWORD`
   - `GOOGLE_SHEETS_SPREADSHEET_ID`
   - `GOOGLE_SERVICE_ACCOUNT_JSON` (full JSON, one line)
3. Share the spreadsheet with the service-account email as **Editor**
4. Deploy from **`main`**

Tabs auto-created if missing: `customers`, `orders`, `app_config`.

## Notes

- Previous Sheets-heavy Next app: `archive/sheets-next/`
- Streamlit: `legacy/streamlit/`
