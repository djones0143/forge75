# 75 Hard: Faith Edition Tracker

A phone-friendly tracker for a faith-based 75 Hard challenge. It shows seven daily disciplines, the day's Bible reading, a daily report, a 75-day grid and a crew board. It's hosted on GitHub Pages, and a Google Sheet stores the shared progress.

## 1. Set up the Google Sheet backend (about 5 minutes)

1. Create a Google Sheet and put its ID (the long code in its URL) in `SHEET_ID` at the top of `apps-script/Code.gs`.
2. Go to **script.google.com → New project** (works from a phone browser in desktop view), or use **Extensions → Apps Script** in the sheet on a computer. Delete the starter code, paste in everything from `apps-script/Code.gs`, and save.
3. Click **Deploy → New deployment**. Choose the gear icon, then **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, approve the permissions, and copy the **Web app URL**. It ends in `/exec`.
5. In this repo, open `config.js` and paste the URL:
   ```js
   window.API_URL = "https://script.google.com/macros/s/XXXX/exec";
   ```
6. Commit the change.

If `config.js` is left empty, the app runs in solo mode and saves progress only on that phone.

## 2. Turn on GitHub Pages

In the repo, go to **Settings → Pages**. Under Source, choose **Deploy from a branch**, then pick **main** and **/(root)**, and save. After a minute or two the site is live at:

`https://djones0143.github.io/forge75/`

## 3. Invite the crew

Send the link. Each man signs in with his first name and a 4 to 8 digit PIN of his own choosing. He can use the same name and PIN on any device.

## Notes

- Each person's progress is one row on the sheet's `crew` tab. As the sheet owner, you can fix or delete rows there.
- PINs are stored as hashes. They only stop someone from editing another person's row by accident, so they aren't real security. Don't reuse a bank PIN.
- Every visitor can see the crew board.
- If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
