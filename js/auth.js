/* auth.js — demo login and signup. This is a demo: we never store real
   passwords. We keep only the word "demo-hash" in the user row. */
const SESSION_KEY = "sehatdesk_session";
function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}
function setSession(s) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
}

/* Login page */
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("lEmail").value.trim();
    const password = document.getElementById("lPass").value;
    const role = document.getElementById("lRole").value;
    const status = document.getElementById("loginStatus");
    const errors = {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Please enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    if (Object.keys(errors).length) {
      document.querySelector('[data-err="email"]').textContent = errors.email || "";
      document.querySelector('[data-err="password"]').textContent = errors.password || "";
      return;
    }
    /* Demo only: no real password is checked. Never do this in production. */
    setSession({ name: email.split("@")[0], email, role });
    status.textContent = "Logged in as demo " + role + ". Opening the app…";
    setTimeout(() => location.href = "app.html", 600);
  });
}

/* Signup page */
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("sName").value.trim();
    const email = document.getElementById("sEmail").value.trim();
    const role = document.getElementById("sRole").value;
    const password = document.getElementById("sPass").value;
    const status = document.getElementById("signupStatus");
    const errs = {};
    if (!name) errs.name = "Name is required.";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Please enter a valid email address.";
    if (!password || password.length < 6) errs.password = "Password must be at least 6 characters.";
    if (Object.keys(errs).length) {
      for (const k in errs) {
        const el = document.querySelector('[data-err="' + k + '"]');
        if (el) el.textContent = errs[k];
      }
      return;
    }
    bootData();
    if (!DB.data.users.some(u => u.email === email)) {
      DB.data.users.push({ id: DB.data.meta.idCounter++, name, email, role, status: "Active" });
      DB.data.auditLog.push({ id: DB.data.meta.idCounter++, action: "create", module: "users", label: name, user: "signup", at: new Date().toISOString() });
      dbSave();
    }
    setSession({ name, email, role });
    status.textContent = "Account created in the demo data. Opening the app…";
    setTimeout(() => location.href = "app.html", 600);
  });
}