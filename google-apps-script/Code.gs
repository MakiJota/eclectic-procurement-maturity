/**
 * ECLECTIC – LCA–Procurement Maturity Self-Assessment
 * Google Sheet receiver for shared results.
 *
 * Install: open the results Google Sheet → Extensions → Apps Script → paste this file.
 * Then:    Project Settings → Script properties → add READ_KEY = <a long secret of your choice>.
 * Deploy:  Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone.
 *          Copy the /exec URL into `submitUrl` in assets/js/config.js.
 *
 * - POST (from the results page): adds a row, or updates the row with the same id
 *   (an organisation that shares again updates its result instead of duplicating it).
 * - GET ?key=READ_KEY (from the dashboard): returns all rows as JSON. Without the key: refused.
 *
 * Data is written to a tab named "Responses" (created automatically); other tabs are not touched.
 */

const SHEET_NAME = "Responses";
const PROFILE = ["name", "type", "country", "region", "population", "procurement_spend",
  "procurement_staff", "procurement_model", "eprocurement", "gpp_strategy", "role"];
const QS = Array.from({ length: 17 }, (_, i) => "Q" + i);
const col_ = k => (k === "name" ? "org_name" : k === "type" ? "org_type" : k);
const HEADERS = ["id", "received_at", "date", "anonymous"].concat(PROFILE.map(col_)).concat(QS);

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Trim, cap length and neutralise spreadsheet formulas (=, +, -, @) in free text.
function clean_(v) {
  const s = String(v == null ? "" : v).trim().slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (!e || !e.postData || e.postData.contents.length > 20000) return json_({ ok: false, error: "empty or too large" });
    const r = JSON.parse(e.postData.contents);
    if (r.schema !== "eclectic-maturity/1") return json_({ ok: false, error: "unknown format" });
    if (!/^[A-Za-z0-9-]{8,64}$/.test(r.id || "")) return json_({ ok: false, error: "invalid id" });
    if (r.consent !== true) return json_({ ok: false, error: "consent missing" });

    const p = r.profile || {}, a = r.answers || {};
    const answers = QS.map(q => {
      const v = a[q];
      if (v === "DK") return "DK";
      const n = Number(v);
      return v !== null && v !== "" && Number.isInteger(n) && n >= 0 && n <= 4 ? n : "";
    });
    const profile = PROFILE.map(k => (k === "name" && r.anonymous ? "" : clean_(p[k])));
    const row = [r.id, new Date().toISOString(), clean_(r.date), r.anonymous ? "yes" : "no"].concat(profile).concat(answers);

    const sh = sheet_();
    const last = sh.getLastRow();
    const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(x => String(x[0])) : [];
    const i = ids.indexOf(r.id);
    if (i >= 0) {
      sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
      return json_({ ok: true, updated: true });
    }
    sh.appendRow(row);
    return json_({ ok: true, updated: false });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const key = PropertiesService.getScriptProperties().getProperty("READ_KEY");
  if (!key || !e || !e.parameter || e.parameter.key !== key) return json_({ ok: false, error: "invalid access key" });
  const values = sheet_().getDataRange().getValues();
  const head = values.shift().map(String);
  const records = values.filter(row => row[0]).map(row => {
    const o = {};
    head.forEach((h, i) => (o[h] = row[i] instanceof Date ? row[i].toISOString() : row[i]));
    const profile = {};
    PROFILE.forEach(k => (profile[k] = String(o[col_(k)] == null ? "" : o[col_(k)]).replace(/^'/, "")));
    const answers = {};
    QS.forEach(q => (answers[q] = o[q] === "" || o[q] == null ? null : o[q]));
    return { id: String(o.id), date: o.date || o.received_at, profile: profile, answers: answers };
  });
  return json_({ ok: true, records: records });
}
