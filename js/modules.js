/* modules.js — the schema for every module: one place that says what fields
   each screen has, what columns its list shows, and how it filters. */
const MODULES = [
  { key: "doctors", group: "Clinic", title: "Doctors", filterKey: "specialityId", ref: "specialities",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "specialityId", label: "Speciality", type: "ref", ref: "specialities", required: true },
      { name: "clinicId", label: "Clinic", type: "ref", ref: "clinics", required: true },
      { name: "fee", label: "Fee (PKR)", type: "number", required: true },
      { name: "phone", label: "Phone", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "status", label: "Status", type: "select", options: ["Active", "On leave", "Inactive"] }
    ],
    cols: ["name", "specialityId", "clinicId", "fee", "status"] },

  { key: "specialities", group: "Clinic", title: "Specialities",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "description", label: "Description", type: "textarea" }
    ],
    cols: ["name", "description"] },

  { key: "clinics", group: "Clinic", title: "Clinics", filterKey: "branchId", ref: "branches",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "branchId", label: "Branch", type: "ref", ref: "branches", required: true },
      { name: "room", label: "Room" },
      { name: "phone", label: "Phone" }
    ],
    cols: ["name", "branchId", "room", "phone"] },

  { key: "timings", group: "Clinic", title: "Timings", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "clinicId", label: "Clinic", type: "ref", ref: "clinics", required: true },
      { name: "day", label: "Day", type: "select", options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], required: true },
      { name: "startTime", label: "Start time", type: "time", required: true },
      { name: "endTime", label: "End time", type: "time", required: true },
      { name: "slotMinutes", label: "Slot minutes", type: "number", required: true }
    ],
    cols: ["doctorId", "clinicId", "day", "startTime", "endTime", "slotMinutes"] },

  { key: "leaves", group: "Clinic", title: "Leave days", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "reason", label: "Reason", required: true }
    ],
    cols: ["doctorId", "date", "reason"] },

  { key: "slots", group: "Clinic", title: "Slots", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "time", label: "Time", type: "time", required: true },
      { name: "capacity", label: "Capacity", type: "number", required: true }
    ],
    cols: ["doctorId", "date", "time", "capacity"] },

  { key: "fees", group: "Clinic", title: "Fees", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "name", label: "Fee name", required: true },
      { name: "amount", label: "Amount (PKR)", type: "number", required: true }
    ],
    cols: ["doctorId", "name", "amount"] },

  { key: "branches", group: "Clinic", title: "Branches",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "city", label: "City", required: true },
      { name: "address", label: "Address", required: true },
      { name: "phone", label: "Phone" }
    ],
    cols: ["name", "city", "address", "phone"] },

  { key: "patients", group: "Patients", title: "Patients", filterKey: "gender",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "phone", label: "Phone", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "gender", label: "Gender", type: "select", options: ["Female", "Male", "Other"] },
      { name: "age", label: "Age", type: "number", required: true },
      { name: "address", label: "Address" }
    ],
    cols: ["name", "phone", "gender", "age", "address"] },

  { key: "appointments", group: "Patients", title: "Appointments", filterKey: "status",
    fields: [
      { name: "patientName", label: "Patient name", required: true },
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "clinicId", label: "Clinic", type: "ref", ref: "clinics", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "time", label: "Time", type: "time", required: true },
      { name: "type", label: "Type", type: "select", options: ["in-person", "video"], required: true },
      { name: "status", label: "Status", type: "select", options: ["Pending", "Confirmed", "Completed", "Cancelled"] }
    ],
    cols: ["token", "patientName", "doctorId", "date", "time", "type", "status"] },

  { key: "tokens", group: "Patients", title: "Tokens", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "patientName", label: "Patient name", required: true },
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Active", "Used"] }
    ],
    cols: ["tokenNo", "patientName", "doctorId", "date", "status"] },

  { key: "videoConsults", group: "Patients", title: "Video consultations", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "patientName", label: "Patient name", required: true },
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "link", label: "Meeting link", required: true },
      { name: "status", label: "Status", type: "select", options: ["Scheduled", "Done", "Cancelled"] }
    ],
    cols: ["patientName", "doctorId", "date", "link", "status"] },

  { key: "prescriptions", group: "Patients", title: "Prescriptions", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "patientName", label: "Patient name", required: true },
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "medicines", label: "Medicines", type: "textarea", required: true },
      { name: "notes", label: "Notes", type: "textarea" }
    ],
    cols: ["patientName", "doctorId", "date", "medicines"] },

  { key: "medicalFiles", group: "Patients", title: "Medical files", filterKey: "fileType",
    fields: [
      { name: "patientName", label: "Patient name", required: true },
      { name: "title", label: "Title", required: true },
      { name: "fileType", label: "Type", type: "select", options: ["Lab report", "X-ray", "Prescription", "Other"] },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "notes", label: "Notes", type: "textarea" }
    ],
    cols: ["patientName", "title", "fileType", "date"] },

  { key: "reminders", group: "Patients", title: "Reminders", filterKey: "channel",
    fields: [
      { name: "appointmentId", label: "Appointment ID", type: "number", required: true },
      { name: "channel", label: "Channel", type: "select", options: ["SMS", "Email", "In-app"] },
      { name: "sendAt", label: "Send at", type: "datetime", required: true },
      { name: "message", label: "Message", type: "textarea", required: true },
      { name: "status", label: "Status", type: "select", options: ["Queued", "Sent", "Failed"] }
    ],
    cols: ["appointmentId", "channel", "sendAt", "status"] },

  { key: "reviews", group: "Patients", title: "Reviews", filterKey: "doctorId", ref: "doctors",
    fields: [
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "patientName", label: "Patient name", required: true },
      { name: "rating", label: "Rating (1-5)", type: "number", required: true },
      { name: "comment", label: "Comment", type: "textarea" }
    ],
    cols: ["doctorId", "patientName", "rating", "comment"] },

  { key: "payments", group: "Billing", title: "Payments", soft: true,
    fields: [
      { name: "invoiceNo", label: "Invoice no", required: true },
      { name: "patientName", label: "Patient name", required: true },
      { name: "amount", label: "Amount (PKR)", type: "number", required: true },
      { name: "method", label: "Method", type: "select", options: ["Cash", "Card", "Bank transfer"] },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Active", "Cancelled"] }
    ],
    cols: ["invoiceNo", "patientName", "amount", "method", "date", "status"] },

  { key: "refunds", group: "Billing", title: "Refunds", soft: true,
    fields: [
      { name: "patientName", label: "Patient name", required: true },
      { name: "amount", label: "Amount (PKR)", type: "number", required: true },
      { name: "reason", label: "Reason", type: "textarea", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Active", "Reversed"] }
    ],
    cols: ["patientName", "amount", "reason", "date", "status"] },

  { key: "payouts", group: "Billing", title: "Doctor payouts", soft: true,
    fields: [
      { name: "doctorId", label: "Doctor", type: "ref", ref: "doctors", required: true },
      { name: "amount", label: "Amount (PKR)", type: "number", required: true },
      { name: "period", label: "Period", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Active", "Reversed"] }
    ],
    cols: ["doctorId", "amount", "period", "date", "status"] },

  { key: "users", group: "Admin", title: "Users and roles", filterKey: "role",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "email", label: "Email", type: "email", required: true, unique: true },
      { name: "role", label: "Role", type: "select", options: ["patient", "receptionist", "doctor", "superadmin"], required: true },
      { name: "status", label: "Status", type: "select", options: ["Active", "Disabled"] }
    ],
    cols: ["name", "email", "role", "status"] },

  { key: "settings", group: "Admin", title: "Settings",
    fields: [
      { name: "key", label: "Key", required: true },
      { name: "value", label: "Value", required: true }
    ],
    cols: ["key", "value"] },

  { key: "notifications", group: "Admin", title: "Notifications", filterKey: "channel",
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "message", label: "Message", type: "textarea", required: true },
      { name: "channel", label: "Channel", type: "select", options: ["In-app", "SMS", "Email"] },
      { name: "read", label: "Read", type: "checkbox" }
    ],
    cols: ["title", "message", "channel", "read"] },

  { key: "contactMessages", group: "Admin", title: "Contact messages", filterKey: "status",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "subject", label: "Subject", required: true },
      { name: "message", label: "Message", type: "textarea", required: true },
      { name: "status", label: "Status", type: "select", options: ["New", "Read", "Replied"] }
    ],
    cols: ["name", "email", "subject", "status"] },

  { key: "tenants", group: "SaaS", title: "Tenants", filterKey: "status",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "plan", label: "Plan", type: "ref", ref: "plans", required: true },
      { name: "domain", label: "Domain" },
      { name: "status", label: "Status", type: "select", options: ["Active", "Suspended"] }
    ],
    cols: ["name", "plan", "domain", "status"] },

  { key: "plans", group: "SaaS", title: "Plans",
    fields: [
      { name: "name", label: "Plan name", required: true },
      { name: "price", label: "Price (PKR / month)", type: "number", required: true },
      { name: "features", label: "Features", type: "textarea" }
    ],
    cols: ["name", "price", "features"] },

  { key: "subscriptions", group: "SaaS", title: "Subscriptions", soft: true,
    fields: [
      { name: "tenantName", label: "Tenant name", required: true },
      { name: "plan", label: "Plan", type: "ref", ref: "plans", required: true },
      { name: "startDate", label: "Start date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Active", "Cancelled"] }
    ],
    cols: ["tenantName", "plan", "startDate", "status"] },

  { key: "subscriptionPayments", group: "SaaS", title: "Subscription payments", soft: true,
    fields: [
      { name: "tenantName", label: "Tenant name", required: true },
      { name: "amount", label: "Amount (PKR)", type: "number", required: true },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "method", label: "Method", type: "select", options: ["Bank transfer", "Card", "Cash"] },
      { name: "status", label: "Status", type: "select", options: ["Active", "Cancelled"] }
    ],
    cols: ["tenantName", "amount", "date", "method", "status"] },

  { key: "auditLog", group: "Admin", title: "Audit log", readOnly: true,
    fields: [],
    cols: ["at", "user", "action", "module", "label"] }
];

/* Turn a raw value into readable text for the list table. */
function rowValue(row, key, mod) {
  const v = row[key];
  if (key === "token") return tokenFor(row.id);
  const schema = MODULES.find(m => m.key === mod);
  const f = schema.fields.find(x => x.name === key);
  if (f && f.type === "ref") return refLabel(f.ref, v);
  if (v === undefined || v === null) return "—";
  if (v === true) return "Yes";
  if (v === false) return "No";
  return String(v);
}
function tokenFor(appointmentId) {
  const t = (DB.data.tokens || []).find(t => t.appointmentId === appointmentId);
  return t ? ("T-" + t.tokenNo) : "—";
}