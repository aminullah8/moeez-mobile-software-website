# Moeez Mobile Software — Google Sheets backend

The Flask/Python backend has been removed. The existing website files, design, images,
styles, and interactions are otherwise retained. Contact form copies now post to
Google Apps Script, which writes rows into a Google Sheet. WhatsApp behavior remains.

## Configure the Google Sheet

1. Create a Google Sheet.
2. Open **Extensions → Apps Script**.
3. Replace the contents of `Code.gs` with the supplied `Code.gs` from this project.
4. Save, select `setup` in the function selector, and click **Run**.
5. Approve the requested Google permissions. This creates a `Messages` tab with columns:
   `id`, `name`, `email`, `purpose`, `message`, `created_at`.

## Deploy the Apps Script web app

1. In Apps Script click **Deploy → New deployment**.
2. Select **Web app**.
3. Set **Execute as** to **Me**.
4. Set **Who has access** to **Anyone** (needed for a public GitHub Pages contact form).
5. Deploy and copy the URL ending in `/exec`.
6. Open `js/script.js` and replace `PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE`
   in `GOOGLE_APPS_SCRIPT_URL` with that URL.
7. Commit/publish the updated website to GitHub Pages.

If you change the Apps Script code later, use **Deploy → Manage deployments → Edit**
and deploy a new version.

## Data and privacy notes

- Each contact submission is appended to the `Messages` sheet.
- The old Flask `GET /api/messages` behavior is represented by Apps Script `doGet()`.
  The deployed web app's GET endpoint returns all rows. Like the old Flask endpoint,
  this is public to anyone who has the web app URL. Do not store sensitive information
  in this sheet. Restrict or remove `doGet()` if public message listing is not wanted.
- Browser cross-origin restrictions mean the website sends the POST in `no-cors` mode.
  The browser cannot read Apps Script's response, so the page can report that the request
  was sent but cannot prove the row was saved. Check the `Messages` sheet to verify.
- The original Flask `/admin` HTML page is not part of the static GitHub Pages site.
  Contact messages can be reviewed directly in the private Google Sheet by its owner.
  Do not share the spreadsheet with the public.
