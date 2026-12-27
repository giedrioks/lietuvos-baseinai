/**
 * Storage for the "Pools of Lithuania" tracker.
 * Paste this into Extensions > Apps Script of an empty Google Sheet.
 * Set your own PIN below, then deploy as a web app (see README.md).
 */
const PIN = 'change-me';

const TABS = {
  visits: ['on'],
  prices: ['eur'],
  people: ['name'],
  confirmed: ['ok'],
  custom: ['name', 'city', 'addr', 'lat', 'lng', 'lanes', 'len', 'web']
};
const NUMBERS = ['eur', 'lat', 'lng', 'lanes', 'len'];

function doGet() {
  return reply_({ ok: false, error: 'The storage is running. Open the tracker page to use it.' });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return reply_({ ok: false, error: 'bad_request' }); }
  if (PIN === 'change-me') return reply_({ ok: false, error: 'pin_not_set' });
  if (String(body.pin) !== PIN) return reply_({ ok: false, error: 'wrong_pin' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return reply_({ ok: false, error: 'busy' });
  try {
    const ops = Array.isArray(body.ops) ? body.ops.slice(0, 200) : [];
    ops.forEach(write_);
    if (ops.length) SpreadsheetApp.flush();
    const state = {};
    Object.keys(TABS).forEach(function (c) { state[c] = read_(c); });
    return reply_({ ok: true, state: state });
  } catch (err) {
    return reply_({ ok: false, error: 'server', detail: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Each tab has the columns: id, label (for people reading the sheet), then the values. */
function tab_(c) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(c);
  if (!s) {
    s = book.insertSheet(c);
    const head = ['id', 'label'].concat(TABS[c]);
    s.getRange(1, 1, s.getMaxRows(), head.length).setNumberFormat('@');
    s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}

function rows_(s, width) {
  const n = s.getLastRow() - 1;
  return n > 0 ? s.getRange(2, 1, n, width).getValues() : [];
}

function read_(c) {
  const f = TABS[c], out = {};
  rows_(tab_(c), f.length + 2).forEach(function (r) {
    const id = String(r[0]).trim();
    if (!id) return;
    const d = {};
    f.forEach(function (k, i) {
      let v = r[i + 2];
      if (v === '' || v === null) return;
      if (v instanceof Date) v = Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      if (NUMBERS.indexOf(k) >= 0) { v = Number(String(v).replace(',', '.')); if (!isFinite(v)) return; }
      else if (k === 'ok') v = String(v).toLowerCase() === 'true';
      else v = String(v).replace(/^'/, '');
      d[k] = v;
    });
    out[id] = d;
  });
  return out;
}

function write_(op) {
  const f = Object.prototype.hasOwnProperty.call(TABS, op.c) ? TABS[op.c] : null;
  const id = String(op.id || '');
  if (!f || !/^[\w:.-]{1,80}$/.test(id)) return;
  const s = tab_(op.c), ids = rows_(s, 1).map(function (r) { return String(r[0]); }), at = ids.indexOf(id);
  if (!op.data) { if (at >= 0) s.deleteRow(at + 2); return; }
  const row = [id, clean_(op.label)].concat(f.map(function (k) { return clean_(op.data[k]); }));
  s.getRange(at >= 0 ? at + 2 : s.getLastRow() + 1, 1, 1, row.length).setNumberFormat('@').setValues([row]);
}

/** Text only: a value that looks like a formula must never run in the sheet. */
function clean_(v) {
  if (v === undefined || v === null) return '';
  const t = String(v).slice(0, 300);
  return /^[=+@-]/.test(t) ? "'" + t : t;
}

function reply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
