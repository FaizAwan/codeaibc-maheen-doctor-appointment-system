/* public.js — mobile menu toggle and the contact form (saves into the
   Contact messages module in the app data). */
const navToggle = document.getElementById("navToggle");
if (navToggle) {
  navToggle.addEventListener("click", () => {
    const links = document.getElementById("navLinks");
    const open = links.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("cName").value.trim();
    const email = document.getElementById("cEmail").value.trim();
    const subject = document.getElementById("cSubject").value.trim();
    const message = document.getElementById("cMsg").value.trim();
    const status = document.getElementById("contactStatus");
    const errs = {};
    if (!name) errs.name = "Your name is required.";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Please enter a valid email address.";
    if (!subject) errs.subject = "Subject is required.";
    if (!message) errs.message = "Message is required.";
    for (const k in errs) {
      const el = document.querySelector('[data-err="' + k + '"]');
      if (el) el.textContent = errs[k];
    }
    if (Object.keys(errs).length) return;
    bootData();
    modCreate("contactMessages", { name, email, subject, message, status: "New" });
    contactForm.reset();
    status.textContent = "Thank you. Your message is saved in the demo data (Contact messages module). No real data is collected.";
  });
}