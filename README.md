# 🥚 Farm Fresh Egg App

A simple Streamlit pre-order app for farm-fresh eggs. Customers enter their
name, phone, and quantity; pickup details are confirmed in-app. Pickup is the
**last Saturday of each month, 7:00 PM @ Science World**.

## Products


| Option | Eggs | Price |
| ------ | ---- | ----- |
| Tray   | 30   | $22   |
| Dozen  | 12   | $10   |


## Setup

1. **Install dependencies**
  ```bash
   pip install -r requirements.txt
  ```
2. **Set the admin password.** Copy the example and edit it:
  ```bash
   cp .streamlit/secrets.toml.example .streamlit/secrets.toml
  ```
   `secrets.toml` is gitignored — never commit it.
3. **Run**
  ```bash
   streamlit run app.py
  ```

## Data

### Option A — Google Sheets (recommended for shared customer data)

1. Enable **Google Sheets API** in a Google Cloud project.
2. Create a **service account**, download its JSON key, and store it under
   `.secrets/` (gitignored).
3. Create a spreadsheet with tabs named `customers` and `orders` (headers must
   match the CSV columns below). Share the sheet with the service account email
   as **Editor**.
4. In `.streamlit/secrets.toml`:

```toml
[google_sheets]
spreadsheet_id = "YOUR_SPREADSHEET_ID"
credentials_file = ".secrets/egg-app-google-service-account.json"
```

Use the spreadsheet **ID only** (the long string in the Sheet URL), not the full URL.

### Option B — local CSV (default fallback)

If `[google_sheets]` is missing or incomplete, orders and customers are stored
as CSV files in a local `data/` folder (created on first order):

- `data/customers.csv` — `phone, name, first_seen`
- `data/orders.csv` — `order_id, phone, name, trays, dozens, total_eggs, total_price, pickup_date, created_at, status`

`data/` and `.secrets/` are gitignored so customer info and keys aren't committed.

## Admin

The admin page is hidden from the customer navigation. Reach it directly by
adding `/admin` to the app URL (e.g. `http://localhost:8501/admin`), then enter
your `admin_password`. From there you can view, **edit, and delete** orders in
a table, filter by pickup date, download CSV, and see per-pickup rollups
(trays, dozens, total eggs, revenue).

## Project structure

```text
egg_app/
├── app.py                  # customer order flow
├── pages/admin.py          # password-gated admin view (served at /admin)
├── egg_app/
│   ├── __init__.py         # constants + pricing helpers
│   ├── storage.py          # local CSV data layer
│   ├── dates.py            # last-Saturday-of-month logic
│   └── styles.py           # poster-inspired theme/CSS
├── .streamlit/
│   ├── config.toml         # base theme
│   └── secrets.toml        # admin password (gitignored)
└── requirements.txt
```

> Referral tracking is intentionally deferred; the schema leaves room to add a
> `referred_by` column and a referral network graph later.

