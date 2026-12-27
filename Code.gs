/**
 * Moeez Mobile Software — Google Sheets backend
 *
 * Setup:
 * 1. Create/open the Google Sheet that will store contact messages.
 * 2. Extensions → Apps Script; paste this file into Code.gs.
 * 3. Run setup() once while signed in as the sheet owner and authorize it.
 * 4. Deploy → New deployment → Web app.
 *    Execute as: Me
 *    Who has access: Anyone
 * 5. Copy the Web app URL ending in /exec into GOOGLE_APPS_SCRIPT_URL in js/script.js.
 */

const SHEET_NAME = 'Messages';
const HEADERS = ['id', 'name', 'email', 'purpose', 'message', 'created_at'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Open Apps Script from the target Google Sheet (Extensions → Apps Script), then run setup().');
  }
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss.getId());
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return 'Ready: ' + ss.getUrl();
}

function getMessagesSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Run setup() once before deploying/using the web app.');
  const ss = SpreadsheetApp.openById(id);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.action !== 'save') return json_({ ok: false, error: 'Unknown action' });

    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const purpose = String(data.purpose || '').trim();
    const message = String(data.message || '').trim();

    if (![name, email, purpose, message].some(Boolean)) {
      return json_({ ok: false, error: 'Nothing to save' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getMessagesSheet_();
      const id = Utilities.getUuid();
      const createdAt = new Date().toISOString();
      sheet.appendRow([id, name, email, purpose, message, createdAt]);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Equivalent data endpoint to the former Flask GET /api/messages route.
// Anyone who can access the deployed web app can read these messages.
function doGet() {
  try {
    const sheet = getMessagesSheet_();
    const values = sheet.getDataRange().getValues();
    if (values.length < 2) return json_([]);
    const headers = values.shift().map(String);
    const rows = values.reverse().map(row => {
      const item = {};
      headers.forEach((header, i) => item[header] = row[i] instanceof Date ? row[i].toISOString() : row[i]);
      return item;
    });
    return json_(rows);
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}
