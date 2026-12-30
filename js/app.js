/* app.js — the app shell: sidebar, hash router, and one generic CRUD engine
   that renders every module screen from its schema in modules.js. */
const state = {};
bootData();

/* ---------- Auth gate (demo) ---------- */
(function checkSession() {
  const s = JSON.parse(localStorage.getItem("sehatdesk_session") || "null");
  if (!s) {
    location.href = "login.html";
    return;
  }
  const who = document.getElementById("whoami");
  if (who) who.textContent = s.name + " (" + s.role + ")";
})();
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("sehatdesk_session");
  location.href = "login.html";
});

/* ---------- Sidebar ---------- */
function buildSidebar() {
  const nav = document.getElementById("sideNav");
  const groups = [];
  const groupsOrder = ["Clinic", "Patients", "Billing", "Admin", "SaaS"];
  const extra = [
    { key: "dashboard", group: "Overview", title: "Dashboard" },
    { key: "admin", group: "Overview", title: "Super admin panel" }
  ];
  const all = extra.concat(MODULES.map(m => ({ key: m.key, group: m.group, title: m.title })));
  groupsOrder.forEach(g => {
    const items = all.filter(i => i.group === g);
    if (!items.length) return;
    const html = '<div class="side-group"><h3>' + esc(g) + '</h3>' +
      items.map(i => '<a href="#/' + i.key + '" data-key="' + i.key + '">' + esc(i.title) + '</a>').join("") + '</div>';
    groups.push(html);
  });
  nav.innerHTML = groups.join("");
}

/* ---------- Router ---------- */
function renderRoute() {
  const hash = location.hash || "#/dashboard";
  const route = hash.replace("#/", "");
  document.querySelectorAll(".side-group a").forEach(a => {
    a.classList.toggle("active", a.dataset.key === route);
  });
  document.getElementById("sidebar").classList.remove("open");
  const main = document.getElementById("main");
  if (route === "dashboard") { renderDashboard(main); return; }
  if (route === "admin") { renderAdmin(main); return; }
  const mod = MODULES.find(m => m.key === route);
  if (mod) { renderModule(mod, main); return; }
  renderDashboard(main);
}
window.addEventListener("hashchange", renderRoute);

/* ---------- Module screens ---------- */
function renderModule(mod, main) {
  state[mod.key] = state[mod.key] || { page: 1, search: "", filterKey: "", filterValue: "", sortKey: "", sortDir: "asc" };
  main.innerHTML =
    '<h1>' + esc(mod.title) + '</h1>' +
    (mod.readOnly ? '<p class="form-note">The audit log is written automatically by the system and is read-only.</p>' : "") +
    '<div class="toolbar">' +
      '<div class="field"><label for="tSearch">Search</label><input id="tSearch" type="search" value="' + esc(state[mod.key].search) + '"></div>' +
      (mod.filterKey ? '<div class="field"><label for="tFilter">Filter</label><select id="tFilter"><option value="">All</option></select></div>' : "") +
      '<div class="field"><label for="tSort">Sort by</label><select id="tSort">' +
        mod.cols.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("") + '</select></div>' +
      '<div class="field"><label for="tDir">Direction</label><select id="tDir"><option value="asc">Ascending</option><option value="desc">Descending</option></select></div>' +
      '<div class="spacer"></div>' +
      (mod.readOnly ? "" : '<button class="btn btn-primary" id="newBtn">New ' + esc(mod.title.replace(/s$/, "")) + '</button>') +
    '</div>' +
    '<div class="table-wrap"><table id="listTable"><thead></thead><tbody></tbody></table></div>' +
    '<div class="pager" id="pager"></div>';
  const s = state[mod.key];
  document.getElementById("tSearch").addEventListener("input", e => { s.search = e.target.value; s.page = 1; renderRows(mod); });
  const sortSel = document.getElementById("tSort");
  if (sortSel) sortSel.addEventListener("change", e => { s.sortKey = e.target.value; renderRows(mod); });
  const dirSel = document.getElementById("tDir");
  if (dirSel) dirSel.addEventListener("change", e => { s.sortDir = e.target.value; renderRows(mod); });
  if (mod.filterKey) buildFilter(mod);
  const newBtn = document.getElementById("newBtn");
  if (newBtn) newBtn.addEventListener("click", () => openForm(mod, null));
  renderRows(mod);
}

function buildFilter(mod) {
  const sel = document.getElementById("tFilter");
  const f = mod.fields.find(x => x.name === mod.filterKey);
  let values = [];
  if (f && f.type === "ref") {
    values = DB.data[f.ref].map(r => r.id);
  } else {
    values = [...new Set(DB.data[mod.key].map(r => r[mod.filterKey]))].filter(v => v !== undefined && v !== null);
  }
  sel.innerHTML = '<option value="">All</option>' + values.map(v => {
    const label = f && f.type === "ref" ? refLabel(f.ref, v) : String(v);
    return '<option value="' + esc(v) + '">' + esc(label) + '</option>';
  }).join("");
  sel.addEventListener("change", e => { state[mod.key].filterValue = e.target.value; state[mod.key].page = 1; renderRows(mod); });
}

function renderRows(mod) {
  const s = state[mod.key];
  const list = modList(mod.key, {
    search: s.search, filterKey: mod.filterKey, filterValue: s.filterValue,
    sortKey: s.sortKey, sortDir: s.sortDir, page: s.page
  });
  const thead = document.querySelector("#listTable thead");
  const tbody = document.querySelector("#listTable tbody");
  thead.innerHTML = "<tr>" + mod.cols.map(c => "<th>" + esc(c) + "</th>").join("") + "<th></th></tr>";
  if (!list.rows.length) {
    tbody.innerHTML = '<tr><td colspan="' + (mod.cols.length + 1) + '" class="empty">No records yet. Use the New button to add the first one, or change your search or filter.</td></tr>';
  } else {
    tbody.innerHTML = list.rows.map(r => {
      const cancelled = r.status === "Cancelled" || r.status === "Reversed";
      return '<tr class="row-click' + (cancelled ? " cancelled" : "") + '" data-id="' + r.id + '" tabindex="0">' +
        mod.cols.map(c => '<td>' + esc(rowValue(r, c, mod.key)) + '</td>').join("") +
        '<td><button class="btn btn-sm btn-ghost" data-act="detail" data-id="' + r.id + '">View</button></td></tr>';
    }).join("");
    tbody.querySelectorAll("tr").forEach(tr => {
      tr.addEventListener("click", (e) => {
        if (e.target.dataset.act) return;
        openDetail(mod, Number(tr.dataset.id));
      });
      tr.addEventListener("keydown", (e) => {
        if (e.key === "Enter") openDetail(mod, Number(tr.dataset.id));
      });
    });
  }
  const pager = document.getElementById("pager");
  pager.innerHTML = "Page " + list.page + " of " + list.pages + " (" + list.total + " shown, " + list.totalRows + " total) " +
    '<button class="btn btn-sm" id="pgPrev" ' + (list.page <= 1 ? "disabled" : "") + '>Previous</button>' +
    '<button class="btn btn-sm" id="pgNext" ' + (list.page >= list.pages ? "disabled" : "") + '>Next</button>';
  document.getElementById("pgPrev").onclick = () => { s.page--; renderRows(mod); };
  document.getElementById("pgNext").onclick = () => { s.page++; renderRows(mod); };
}

/* ---------- Detail view ---------- */
function openDetail(mod, id) {
  const r = modGet(mod.key, id);
  if (!r) return;
  const items = mod.fields.map(f => {
    let v = r[f.name];
    if (f.type === "ref") v = refLabel(f.ref, v);
    if (v === true) v = "Yes";
    if (v === false) v = "No";
    if (v === undefined || v === null || v === "") v = "—";
    return '<dt>' + esc(f.label) + '</dt><dd>' + esc(v) + '</dd>';
  }).join("");
  const tokenRow = (DB.data.tokens || []).find(t => t.appointmentId === r.id);
  const extra = mod.key === "appointments" && tokenRow
    ? '<dt>Token</dt><dd>T-' + tokenRow.tokenNo + '</dd>' : "";
  openModal(
    '<h2>' + esc(mod.title) + ' — detail</h2><dl class="detail-list">' + items + extra + '</dl>' +
    '<div class="modal-actions">' +
      '<button class="btn btn-ghost" id="dClose">Close</button>' +
      (mod.readOnly ? "" : '<button class="btn" id="dEdit">Edit</button>' +
      '<button class="btn btn-danger" id="dDel">Delete</button>') +
    '</div>'
  );
  document.getElementById("dClose").onclick = closeModal;
  if (!mod.readOnly) {
    document.getElementById("dEdit").onclick = () => openForm(mod, r);
    document.getElementById("dDel").onclick = () => deleteRecord(mod, r);
  }
}

/* ---------- Create / update form ---------- */
function openForm(mod, row) {
  const editing = !!row;
  const body = mod.fields.map(f => {
    const v = row ? row[f.name] : "";
    let input;
    if (f.type === "ref") {
      input = '<select id="f_' + f.name + '">' + DB.data[f.ref].map(o =>
        '<option value="' + o.id + '"' + (String(v) === String(o.id) ? " selected" : "") + '>' + esc(o.name) + '</option>').join("") + '</select>';
    } else if (f.type === "select") {
      input = '<select id="f_' + f.name + '">' + f.options.map(o =>
        '<option value="' + esc(o) + '"' + (v === o ? " selected" : "") + '>' + esc(o) + '</option>').join("") + '</select>';
    } else if (f.type === "textarea") {
      input = '<textarea id="f_' + f.name + '" rows="3">' + esc(v) + '</textarea>';
    } else if (f.type === "checkbox") {
      input = '<input type="checkbox" id="f_' + f.name + '"' + (v ? " checked" : "") + '>';
    } else {
      const type = f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "time" ? "time" : f.type === "email" ? "email" : f.type === "datetime" ? "datetime-local" : "text";
      input = '<input type="' + type + '" id="f_' + f.name + '" value="' + esc(v) + '">';
    }
    return '<div class="field"><label for="f_' + f.name + '">' + esc(f.label) + (f.required ? " *" : "") + '</label>' +
      input + '<span class="err" data-err="' + f.name + '"></span></div>';
  }).join("");
  let note = "";
  if (mod.key === "appointments" && !editing) {
    const docSel = document.getElementById("f_doctorId");
    note = '<p class="form-note" id="tokenNote">A token number is assigned automatically when you save. It never repeats on the same day.</p>';
  }
  openModal(
    '<h2>' + (editing ? "Edit" : "New") + ' ' + esc(mod.title.replace(/s$/, "")) + '</h2>' +
    '<form id="entityForm" class="form" novalidate>' + body + note +
    '<div class="modal-actions"><button type="button" class="btn btn-ghost" id="fCancel">Cancel</button>' +
    '<button type="submit" class="btn btn-primary">' + (editing ? "Save changes" : "Create") + '</button></div>' +
    '<span class="err" data-err="_form"></span></form>'
  );
  document.getElementById("fCancel").onclick = closeModal;
  const form = document.getElementById("entityForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const obj = {};
    mod.fields.forEach(f => {
      const el = document.getElementById("f_" + f.name);
      if (f.type === "checkbox") obj[f.name] = el.checked;
      else if (f.type === "number") obj[f.name] = el.value === "" ? "" : Number(el.value);
      else obj[f.name] = el.value;
    });
    const res = editing ? modUpdate(mod.key, row.id, obj) : modCreate(mod.key, obj);
    if (!res.ok) { showErrors(form, res.errors); return; }
    closeModal();
    if (res.token) toast("Created. Token T-" + res.token.tokenNo + " issued for that day.", "ok");
    else toast(editing ? "Saved." : "Created.", "ok");
    renderRows(mod);
  });
}

/* ---------- Delete with confirm + reason for financial modules ---------- */
async function deleteRecord(mod, row) {
  const soft = SOFT_MODULES.includes(mod.key);
  let reason = null;
  if (soft) {
    openModal(
      '<h2>Cancel or reverse</h2><p>Financial records are never erased. ' + esc(mod.title) + ' will be marked as Cancelled or Reversed and kept with a reason.</p>' +
      '<form id="reasonForm" class="form"><div class="field"><label for="rReason">Reason *</label>' +
      '<textarea id="rReason" rows="3" required></textarea></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" id="rCancel">Keep it</button>' +
      '<button type="submit" class="btn btn-danger">' + (mod.key === "payments" || mod.key === "subscriptionPayments" ? "Cancel" : "Reverse") + '</button></div></form>'
    );
    document.getElementById("rCancel").onclick = closeModal;
    const form = document.getElementById("reasonForm");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const reason = document.getElementById("rReason").value;
      const res = modRemove(mod.key, row.id, reason);
      if (!res.ok) { showErrors(form, res.errors); return; }
      closeModal();
      toast("Record marked " + res.row.status + " and kept for the audit trail.", "ok");
      renderRows(mod);
    });
    return;
  }
  const ok = await confirmDialog(
    "Delete this record?",
    "This will permanently remove " + esc(rowLabel(mod.key, row)) + " from " + esc(mod.title) + ".",
    "Delete"
  );
  if (!ok) return;
  const res = modRemove(mod.key, row.id);
  if (!res.ok) { toast(res.errors._form || "Could not delete.", "err"); return; }
  toast("Deleted.", "ok");
  renderRows(mod);
}

/* ---------- Super admin panel ---------- */
function renderAdmin(main) {
  const kpis = [
    { label: "Tenants", value: DB.data.tenants.length },
    { label: "Plans", value: DB.data.plans.length },
    { label: "Active subscriptions", value: DB.data.subscriptions.filter(s => s.status === "Active").length },
    { label: "Subscription revenue (PKR)", value: DB.data.subscriptionPayments.filter(p => p.status === "Active").reduce((a, p) => a + Number(p.amount), 0) }
  ];
  main.innerHTML =
    '<h1>Super admin panel</h1>' +
    '<p class="form-note">This is the demo SaaS view. Open the Tenants, Plans, Subscriptions and Subscription payments modules in the sidebar to manage them.</p>' +
    '<div class="kpis">' + kpis.map(k =>
      '<div class="kpi"><div class="kpi-label">' + esc(k.label) + '</div><div class="kpi-value">' + esc(k.value) + '</div></div>').join("") + '</div>' +
    '<div class="table-wrap"><table><thead><tr><th>Module</th><th>Records</th></tr></thead><tbody>' +
    MODULES.map(m => '<tr><td><a href="#/' + m.key + '">' + esc(m.title) + '</a></td><td>' + (DB.data[m.key] || []).length + '</td></tr>').join("") +
    '</tbody></table></div>';
}

/* ---------- Boot ---------- */
buildSidebar();
renderRoute();