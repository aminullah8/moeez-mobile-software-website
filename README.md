# Moeez Mobile Software

A one-page product showcase site. Products, top-ups and services link out to WhatsApp.
The contact form opens WhatsApp and sends a copy of the message to Google Sheets through
Google Apps Script. The website frontend is intended for static hosting such as GitHub Pages.

## Connect Google Sheets (one-time setup)

1. Create a Google Sheet.
2. Open **Extensions → Apps Script** and paste the project's `Code.gs` into the editor.
3. Save, select `setup`, and click **Run**. Approve the requested permissions.
4. This creates a `Messages` tab with columns: `id`, `name`, `email`, `purpose`,
   `message`, and `created_at`.
5. Click **Deploy → New deployment → Web app**.
6. Set **Execute as: Me** and **Who has access: Anyone**, then deploy.
7. Copy the deployed URL ending in `/exec`.
8. In `js/script.js`, replace `PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` in
   `GOOGLE_APPS_SCRIPT_URL` with the copied URL.
9. Publish the project to GitHub Pages.

When Apps Script changes later, update the deployment through **Deploy → Manage deployments**.

## View contact messages

Open the private Google Sheet as its owner. The Apps Script `doGet()` endpoint also
implements the old JSON list endpoint, but it returns every message to anyone who has
the deployed web app URL. Remove/restrict that endpoint if public read access is not wanted.
Do not share the spreadsheet publicly.

The browser uses a simple cross-origin POST to Apps Script; browser security prevents the
page from reading the final Apps Script response. The page can indicate that the request
was sent, but verify successful saving by checking the `Messages` sheet.

## Hosting

No Python installation, Flask server, SQLite database, or Python backend hosting is needed.
Upload the static website files and `Code.gs` to their respective hosting locations.
