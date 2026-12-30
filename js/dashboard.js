/* dashboard.js — KPIs computed from the real data, the DYNAMIC banner,
   export/import and the printable report. */
function renderDashboard(main) {
  const today = new Date().toISOString().slice(0, 10);
  const appts = DB.data.appointments;
  const todayAppts = appts.filter(a => a.date === today);
  const todayTokens = DB.data.tokens.filter(t => t.date === today);
  const revenue = DB.data.payments.filter(p => p.status === "Active").reduce((a, p) => a + Number(p.amount), 0);
  const kpis = [
    { label: "Appointments today", value: todayAppts.length },
    { label: "Tokens today", value: todayTokens.length },
    { label: "Patients", value: DB.data.patients.length },
    { label: "Doctors", value: DB.data.doctors.length },
    { label: "Active revenue (PKR)", value: revenue }
  ];
  const recent = DB.data.auditLog.slice(-6).reverse();
  main.innerHTML =
    '<h1>Dashboard</h1>' +
    '<div class="banner">Do you want to make this DYNAMIC? ' +
      '<a href="dynamic.html">See the upgrade plan to Python and PostgreSQL</a></div>' +
    '<div class="export-bar">' +
      '<button class="btn" id="printBtn">Print report</button>' +
      '<button class="btn" id="exportBtn">Export JSON</button>' +
      '<label class="btn" for="importFile">Import JSON<input id="importFile" type="file" accept="application/json" hidden></label>' +
    '</div>' +
    '<div class="kpis">' + kpis.map(k =>
      '<div class="kpi"><div class="kpi-label">' + esc(k.label) + '</div><div class="kpi-value">' + esc(k.value) + '</div></div>').join("") + '</div>' +
    '<div class="card" id="reportCard">' +
      '<h2>Daily report</h2>' +
      '<p class="form-note">All numbers are computed from the data in this browser. Use Print report to print or save as PDF.</p>' +
      '<table><thead><tr><th>Measure</th><th>Value</th></tr></thead><tbody>' +
      '<tr><td>Date</td><td>' + esc(today) + '</td></tr>' +
      '<tr><td>Appointments today</td><td>' + todayAppts.length + '</td></tr>' +
      '<tr><td>Tokens issued today</td><td>' + todayTokens.length + '</td></tr>' +
      '<tr><td>Total patients</td><td>' + DB.data.patients.length + '</td></tr>' +
      '<tr><td>Active payments total (PKR)</td><td>' + revenue + '</td></tr>' +
      '<tr><td>Refunds reversed</td><td>' + DB.data.refunds.filter(r => r.status === "Reversed").length + '</td></tr>' +
      '</tbody></table></div>' +
    '<div class="card banner-plain"><h2>Recent activity (audit log)</h2>' +
      (recent.length ? '<ul>' + recent.map(a =>
        '<li>' + esc(a.at.slice(0, 16).replace("T", " ")) + ' — ' + esc(a.user) + ' ' + esc(a.action) + ' ' + esc(a.module) + ': ' + esc(a.label) + '</li>').join("") + '</ul>'
        : '<p class="empty">No activity yet.</p>') + '</div>' +
    '<div class="card banner-plain"><h2>Do you want to make this DYNAMIC?</h2>' +
      '<p>Right now all data lives only in this browser. The next step is Python and PostgreSQL with real logins, many users and a live server.</p>' +
      '<a class="btn btn-primary" href="dynamic.html">See the upgrade plan</a></div>';
  document.getElementById("printBtn").onclick = () => window.print();
  document.getElementById("exportBtn").onclick = () => { exportData(); toast("Exported as JSON.", "ok"); };
  document.getElementById("importFile").addEventListener("change", (e) => {
    if (e.target.files[0]) importData(e.target.files[0]);
  });
}