/**
 * Apps Script backend for: "Volunteer Inquiries — Master Copy"
 *
 * SETUP:
 * 1. Open the "Volunteer Inquiries — Master Copy" Google Sheet.
 * 2. Extensions > Apps Script.
 * 3. Delete any starter code, paste this whole file in.
 * 4. Click Deploy > New deployment.
 *    - Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize when prompted, then copy the Web App URL.
 * 6. Paste that URL into index.html, replacing
 *    PASTE_VOLUNTEER_APPS_SCRIPT_URL_HERE in the volunteer-form action.
 *
 * Every submission adds a row: Timestamp | Name | Email | Message
 */

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  // Add header row automatically the first time the sheet is used.
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Name', 'Email', 'Message']);
  }

  const params = e.parameter || {};

  sheet.appendRow([
    new Date(),
    params.Name || '',
    params.Email || '',
    params.Message || ''
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ result: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Lets you sanity-check the deployment URL by visiting it in a browser.
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'Volunteer Inquiries endpoint is live' }))
    .setMimeType(ContentService.MimeType.JSON);
}
