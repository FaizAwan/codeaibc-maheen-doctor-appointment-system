/* data.js — the single storage layer. Every screen talks to the app only through
   these functions, so one day the localStorage body can be replaced by an API
   (fetch calls) without touching the screens. */
const DATA_KEY = "sehatdesk_data_v1";
const DB = { data: null };

const SOFT_MODULES = ["payments", "refunds", "payouts", "subscriptions", "subscriptionPayments"];
const READ_ONLY_MODULES = ["auditLog"];

function dbLoad() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* corrupted storage -> reseed */ }
  return null;
}
function dbSave() {
  localStorage.setItem(DATA_KEY, JSON.stringify(DB.data));
}

/* Boot: load existing data or seed it once. */
function bootData() {
  DB.data = dbLoad();
  if (!DB.data || !DB.data.meta || DB.data.meta.version !== 1) {
    DB.data = SEED;
    dbSave();
  }
}

function nextId() {
  DB.data.meta.idCounter = (DB.data.meta.idCounter || 1) + 1;
  return DB.data.meta.idCounter;
}

/* ---------- Audit log (written automatically, read only) ---------- */
function auditLog(action, module, label) {
  const user = (JSON.parse(localStorage.getItem("sehatdesk_session") || "null") || {}).name || "demo user";
  DB.data.auditLog.push({
    id: nextId(), action, module, label, user, at: new Date().toISOString()
  });
  dbSave();
}

/* ---------- Generic per-module functions ---------- */
function modList(mod, opts = {}) {
  const schema = MODULES.find(m => m.key === mod);
  let rows = (DB.data[mod] || []).slice();
  // search
  if (opts.search) {
    const q = opts.search.toLowerCase();
    rows = rows.filter(r => schema.cols.some(c => String(rowValue(r, c, mod)).toLowerCase().includes(q)));
  }
  // filter
  if (opts.filterKey && opts.filterValue !== undefined && opts.filterValue !== "") {
    rows = rows.filter(r => String(r[opts.filterKey]) === String(opts.filterValue));
  }
  // sort
  if (opts.sortKey) {
    const dir = opts.sortDir === "desc" ? -1 : 1;
    rows.sort((a, b) => String(a[opts.sortKey] || "").localeCompare(String(b[opts.sortKey] || ""), undefined, { numeric: true }) * dir);
  }
  const total = rows.length;
  const pageSize = opts.pageSize || 8;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page || 1), pages);
  rows = rows.slice((page - 1) * pageSize, page * pageSize);
  return { rows, total, page, pages, totalRows: (DB.data[mod] || []).length };
}

function modGet(mod, id) {
  return (DB.data[mod] || []).find(r => r.id === id) || null;
}

function refLabel(mod, id) {
  const r = modGet(mod, id);
  if (!r) return "—";
  return r.name || r.title || r.key || r.invoiceNo || ("#" + r.id);
}

/* Validation. Returns {ok, errors} where errors is keyed by field name. */
function modValidate(mod, obj, editingId) {
  const schema = MODULES.find(m => m.key === mod);
  const errors = {};
  for (const f of schema.fields) {
    const v = obj[f.name];
    if (f.required && (v === undefined || v === null || String(v).trim() === "")) {
      errors[f.name] = f.label + " is required.";
      continue;
    }
    if (v && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      errors[f.name] = "Please enter a valid email address.";
    }
    if (v && f.type === "number" && isNaN(Number(v))) {
      errors[f.name] = f.label + " must be a number.";
    }
    if (v && f.type === "date" && isNaN(Date.parse(v))) {
      errors[f.name] = "Please enter a valid date.";
    }
    if (v && f.type === "time" && !/^\d{2}:\d{2}$/.test(v)) {
      errors[f.name] = f.label + " must be in HH:MM format.";
    }
    if (v && f.unique && (DB.data[mod] || []).some(r => r[f.name] === v && r.id !== editingId)) {
      errors[f.name] = f.label + " already exists.";
    }
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

/* Create. For appointments, a token number is generated automatically:
   it is the highest token for that doctor on that date, plus 1, so the
   same number is never repeated on the same day. */
function modCreate(mod, obj) {
  if (READ_ONLY_MODULES.includes(mod)) return { ok: false, errors: { _form: "This module is read-only." } };
  const check = modValidate(mod, obj);
  if (!check.ok) return { ok: false, errors: check.errors };
  const row = Object.assign({ id: nextId(), createdAt: new Date().toISOString() }, obj);
  if (SOFT_MODULES.includes(mod)) row.status = row.status || "Active";
  DB.data[mod].push(row);
  let token = null;
  if (mod === "appointments") {
    token = issueToken(row);
  }
  auditLog("create", mod, rowLabel(mod, row));
  dbSave();
  return { ok: true, row, token };
}

/* The token rule: one day, one doctor, no repeated token. */
function issueToken(appointment) {
  const sameDay = DB.data.tokens.filter(t => t.doctorId === appointment.doctorId && t.date === appointment.date);
  const maxNo = sameDay.reduce((m, t) => Math.max(m, t.tokenNo), 0);
  const tokenNo = maxNo + 1;
  const token = {
    id: nextId(),
    tokenNo,
    appointmentId: appointment.id,
    doctorId: appointment.doctorId,
    patientName: appointment.patientName,
    date: appointment.date,
    status: "Active",
    createdAt: new Date().toISOString()
  };
  DB.data.tokens.push(token);
  auditLog("create", "tokens", "Token " + tokenNo + " for " + appointment.patientName);
  return token;
}

/* Token preview used by the appointment form: what number will the next
   patient get today for this doctor? */
function nextTokenPreview(doctorId, date) {
  const sameDay = DB.data.tokens.filter(t => t.doctorId === doctorId && t.date === date);
  return sameDay.reduce((m, t) => Math.max(m, t.tokenNo), 0) + 1;
}

function modUpdate(mod, id, patch) {
  if (READ_ONLY_MODULES.includes(mod)) return { ok: false, errors: { _form: "This module is read-only." } };
  const row = modGet(mod, id);
  if (!row) return { ok: false, errors: { _form: "Record not found." } };
  const merged = Object.assign({}, row, patch);
  const check = modValidate(mod, merged, id);
  if (!check.ok) return { ok: false, errors: check.errors };
  Object.assign(row, patch);
  auditLog("update", mod, rowLabel(mod, row));
  dbSave();
  return { ok: true, row };
}

/* Delete. Financial records (payments, refunds, payouts, subscriptions,
   subscription payments) are never erased: they are cancelled or reversed
   with a reason. The audit log is read-only. */
function modRemove(mod, id, reason) {
  if (READ_ONLY_MODULES.includes(mod)) return { ok: false, errors: { _form: "The audit log is read-only." } };
  const row = modGet(mod, id);
  if (!row) return { ok: false, errors: { _form: "Record not found." } };
  if (SOFT_MODULES.includes(mod)) {
    if (!reason || !reason.trim()) return { ok: false, errors: { _form: "A reason is required to cancel or reverse." } };
    row.status = (mod === "payments" || mod === "subscriptionPayments") ? "Cancelled" : "Reversed";
    row.reason = reason.trim();
    row.reversedAt = new Date().toISOString();
    auditLog("reverse", mod, rowLabel(mod, row) + " — " + reason.trim());
    dbSave();
    return { ok: true, row, soft: true };
  }
  DB.data[mod] = DB.data[mod].filter(r => r.id !== id);
  auditLog("delete", mod, rowLabel(mod, row));
  dbSave();
  return { ok: true };
}

function rowLabel(mod, row) {
  const r = row;
  return r.name || r.patientName || r.title || r.key || r.invoiceNo || r.subject || ("#" + r.id);
}

/* ---------- Export / import ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify(DB.data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sehatdesk-data.json";
  a.click();
  URL.revokeObjectURL(a.href);
}
function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed.meta || !parsed.doctors || !parsed.appointments) throw new Error("bad shape");
      DB.data = parsed;
      dbSave();
      toast("Data imported successfully.", "ok");
      renderRoute();
    } catch (e) {
      toast("That file is not a valid SehatDesk export.", "err");
    }
  };
  reader.readAsText(file);
}