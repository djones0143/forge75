/**
 * 75 Hard Faith Tracker: Google Apps Script backend.
 * Works two ways:
 *  - Standalone: script.google.com > New project, paste this, Deploy as Web app.
 *  - Bound: in the sheet, Extensions > Apps Script, paste this, Deploy as Web app.
 * Deploy settings: Execute as: Me, Who has access: Anyone.
 * Each crew member's progress is one row on the "crew" tab.
 */
const TAB = 'crew';
// The Forge75 Crew sheet. Change this if you use a different sheet.
const SHEET_ID = '1opiaUK3zki_PhgVEgizbqiD8q0qe44tpxQ4epNBtgBg';

function sheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (sh.getLastRow() === 0) sh.appendRow(['name', 'pinHash', 'data', 'updated']);
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function hash_(s) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return Utilities.base64Encode(bytes);
}

// GET: everyone's progress (no PINs)
function doGet() {
  const rows = sheet_().getDataRange().getValues();
  const crew = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r[0]) continue;
    try { crew.push({ name: String(r[0]), data: JSON.parse(r[2] || '{}'), updated: r[3] }); } catch (e) {}
  }
  return out_({ ok: true, crew: crew });
}

// POST {name, pin, check?:true} -> sign in;  {name, pin, data} -> save
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = String(b.name || '').trim().slice(0, 40);
    const pin = String(b.pin || '');
    if (!name || !/^\d{4,8}$/.test(pin)) return out_({ ok: false, error: 'Enter your name and a 4 to 8 digit PIN.' });

    const h = hash_(name.toLowerCase() + ':' + pin);
    const sh = sheet_();
    const vals = sh.getDataRange().getValues();
    let row = -1;
    for (let i = 1; i < vals.length; i++) {
      if (String(vals[i][0]).trim().toLowerCase() === name.toLowerCase()) {
        if (vals[i][1] !== h) return out_({ ok: false, error: 'That name is taken, or the PIN is wrong.' });
        row = i + 1;
        break;
      }
    }

    if (b.check) {
      return out_({ ok: true, exists: row > 0, data: row > 0 ? JSON.parse(vals[row - 1][2] || '{}') : null });
    }

    const data = JSON.stringify(b.data || {});
    if (data.length > 45000) return out_({ ok: false, error: 'Data too large.' });
    const now = new Date();
    if (row > 0) sh.getRange(row, 3, 1, 2).setValues([[data, now]]);
    else sh.appendRow([name, h, data, now]);
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
