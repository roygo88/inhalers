# Inhaler Goals ⚽

A tiny soccer game that turns inhaler use into goals.

- Pick the date (defaults to today).
- Pick the **orange** player (daily inhaler) or the **blue** player (reliever, when needed).
- Score in a random scenario — penalty (tap to aim), free kick (pull back and release) or power shot (hold and release). Every shot scores.
- Each goal logs that inhaler for the chosen date. Do both on days both were used.
- **Grown-ups: see the chart** shows a day-by-day grid, totals, the orange streak, and an editable log with CSV export and backup/restore.

Each browser keeps its own copy (so it works offline). Connect a Google Sheet to share one log across phones and browsers.

## Google Sheet sync

One-time setup (about 5 minutes):

1. Create a new Google Sheet (e.g. go to https://sheets.new) and name it something like **Inhaler log**.
2. In the sheet: **Extensions → Apps Script**. Delete what's there and paste the contents of [`google-apps-script.gs`](google-apps-script.gs). Click 💾 Save.
3. Click **Deploy → New deployment**. Click the ⚙️ next to "Select type" → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **Authorize access** and allow it (on the "Google hasn't verified this app" screen: *Advanced → Go to … (unsafe)* — it's your own script).
4. Copy the **Web app URL** (ends in `/exec`).
5. Open the game → **📊 Grown-ups: see the chart** → **☁️ Google Sheet sync**, paste the URL and press **Connect**. Anything already logged in that browser is uploaded.
6. Press **🔗 Copy link for another device** and open that link once on each other phone/browser. Done — they all share the sheet.

The sheet gets a **Log** tab with `id | date | inhaler | logged_at`. You can read it, chart it, or delete rows there directly.

Notes:
- The Web App URL is the only "key": anyone who has it can read and add entries, so share the connect link only with family. It is never stored in this repo.
- If you edit the script later, use **Deploy → Manage deployments → ✏️ → Version: New version** so the URL stays the same.
- Offline? Goals are saved on the device and uploaded next time the app opens with a connection.
