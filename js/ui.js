/* ui.js — small shared helpers: escaping, toasts, modals and confirm dialogs. */
function esc(s) {
  const d = document.createElement("div");
  d.textContent = String(s == null ? "" : s);
  return d.innerHTML;
}
function toast(msg, type) {
  const root = document.getElementById("toastRoot");
  if (!root) return;
  const t = document.createElement("div");
  t.className = "toast " + (type || "ok");
  t.textContent = msg;
  root.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}
function openModal(html) {
  const root = document.getElementById("modalRoot");
  root.innerHTML = '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  root.querySelector(".modal-backdrop").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  const first = root.querySelector("input, select, textarea, button");
  if (first) first.focus();
}
function closeModal() {
  document.getElementById("modalRoot").innerHTML = "";
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
/* Confirm dialog. Returns a Promise resolving to true/false. */
function confirmDialog(title, message, confirmLabel) {
  return new Promise((resolve) => {
    openModal(
      "<h2>" + esc(title) + "</h2><p>" + esc(message) + "</p>" +
      '<div class="modal-actions"><button class="btn btn-ghost" id="cfNo">Keep it</button>' +
      '<button class="btn btn-danger" id="cfYes">' + esc(confirmLabel || "Delete") + '</button></div>'
    );
    document.getElementById("cfNo").onclick = () => { closeModal(); resolve(false); };
    document.getElementById("cfYes").onclick = () => { closeModal(); resolve(true); };
  });
}
/* Show field errors inside a form. */
function showErrors(form, errors) {
  form.querySelectorAll(".err").forEach(e => e.textContent = "");
  for (const key in errors) {
    const el = form.querySelector('[data-err="' + key + '"]') || form.querySelector('[data-err="_form"]');
    if (el) el.textContent = errors[key];
    else if (key === "_form") toast(errors[key], "err");
  }
}
/* Badge class by status word. */
function badgeClass(v) {
  const s = String(v).toLowerCase();
  if (["active", "confirmed", "completed", "sent", "done", "new"].includes(s)) return "ok";
  if (["pending", "scheduled", "queued", "read", "used"].includes(s)) return "warn";
  if (["cancelled", "reversed", "failed", "suspended", "disabled"].includes(s)) return "err";
  return "";
}