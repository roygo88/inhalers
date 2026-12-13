/**
 * Inhaler Goals – Google Sheet backend.
 *
 * Paste this into Extensions → Apps Script of your Google Sheet, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Copy the Web App URL (ends in /exec) into the game's chart page.
 *
 * The script keeps a tab called "Log" with columns: id | date | inhaler | logged_at
 */
const SHEET_NAME = 'Log';

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange('A:D').setNumberFormat('@'); // keep dates as plain text
    sh.appendRow(['id', 'date', 'inhaler', 'logged_at']);
    sh.setFrozenRows(1);
    sh.getRange('A1:D1').setFontWeight('bold');
  }
  return sh;
}

function readRows_(sh) {
  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  const values = sh.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < values.length; i++) {
    const r = values[i];
    if (!r[0]) continue;
    const color = String(r[2]).trim().toLowerCase();
    if (color !== 'orange' && color !== 'blue') continue;
    out.push({
      id: String(r[0]),
      date: r[1] instanceof Date ? Utilities.formatDate(r[1], tz, 'yyyy-MM-dd') : String(r[1]).trim(),
      color: color,
      at: r[3] instanceof Date ? r[3].toISOString() : String(r[3] || ''),
    });
  }
  return out;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ ok: true, rows: readRows_(getSheet_()) });
}

// Body: {"ops":[{"op":"add","entry":{id,date,color,at}}, {"op":"del","id":"..."}]}
// Always answers with the full list of rows.
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const ops = Array.isArray(body.ops) ? body.ops : [];
    const sh = getSheet_();
    if (ops.length) {
      const dels = new Set(ops.filter(o => o && o.op === 'del').map(o => String(o.id)));
      // deletions first (bottom-up so row numbers stay valid)
      if (dels.size) {
        const ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => String(r[0]));
        for (let i = ids.length - 1; i >= 1; i--) if (dels.has(ids[i])) sh.deleteRow(i + 1);
      }
      const existing = new Set(sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => String(r[0])));
      const adds = [];
      ops.forEach(o => {
        if (!o || o.op !== 'add' || !o.entry) return;
        const en = o.entry, id = String(en.id || '');
        if (!id || existing.has(id) || dels.has(id)) return;
        if (!/^\d{4}-\d\d-\d\d$/.test(String(en.date))) return;
        if (en.color !== 'orange' && en.color !== 'blue') return;
        existing.add(id);
        adds.push([id, String(en.date), en.color, String(en.at || new Date().toISOString())]);
      });
      if (adds.length) {
        sh.getRange(sh.getLastRow() + 1, 1, adds.length, 4).setNumberFormat('@').setValues(adds);
      }
    }
    return json_({ ok: true, rows: readRows_(sh) });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
