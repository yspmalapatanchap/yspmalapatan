function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1');
  var data = JSON.parse(e.postData.contents);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];

  var emailCol = headers.indexOf('Email');
  var contactCol = headers.indexOf('Contact Number');

  // --- Duplicate check: same Email OR same Contact Number already on file ---
  if (emailCol !== -1 || contactCol !== -1) {
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var existing = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      var newEmail = (data['Email'] || '').toString().trim().toLowerCase();
      var newContact = (data['Contact Number'] || '').toString().trim();

      for (var i = 0; i < existing.length; i++) {
        var rowEmail = emailCol !== -1 ? (existing[i][emailCol] || '').toString().trim().toLowerCase() : '';
        var rowContact = contactCol !== -1 ? (existing[i][contactCol] || '').toString().trim() : '';

        if ((newEmail && rowEmail === newEmail) || (newContact && rowContact === newContact)) {
          return ContentService
            .createTextOutput(JSON.stringify({ result: 'duplicate' }))
            .setMimeType(ContentService.MimeType.JSON);
        }
      }
    }
  }

  // --- No duplicate found: append the new row ---
  var row = headers.map(function (h) {
    return data[h] !== undefined ? data[h] : '';
  });
  sheet.appendRow(row);

  return ContentService
    .createTextOutput(JSON.stringify({ result: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Returns every registered member as a JSON array of objects, e.g.
 * { result: 'success', members: [ { "Full Name": "...", "Email": "...", ... }, ... ] }
 *
 * Used by members.html to render the public members list.
 */
function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1');
  var values = sheet.getDataRange().getValues();

  if (values.length < 2) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success', members: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var headers = values[0];
  var rows = values.slice(1);

  var members = rows
    .filter(function (row) {
      return row.some(function (cell) { return cell !== '' && cell !== null; });
    })
    .map(function (row) {
      var obj = {};
      headers.forEach(function (header, i) {
        var value = row[i];
        obj[header] = value instanceof Date ? value.toISOString() : value;
      });
      return obj;
    });

  return ContentService
    .createTextOutput(JSON.stringify({ result: 'success', members: members }))
    .setMimeType(ContentService.MimeType.JSON);
}
