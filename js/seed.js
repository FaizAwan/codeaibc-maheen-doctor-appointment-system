/* seed.js — realistic sample data. Loaded once on first open, then kept in
   localStorage. Every number below is demo data, not a real business figure. */
const SEED = {
  meta: { version: 1, idCounter: 1000 },
  specialities: [
    { id: 1, name: "General Medicine", description: "Everyday illness and checkups" },
    { id: 2, name: "Cardiology", description: "Heart and blood pressure" },
    { id: 3, name: "Dermatology", description: "Skin, hair and nails" },
    { id: 4, name: "Pediatrics", description: "Children's health" }
  ],
  branches: [
    { id: 5, name: "Gulberg Branch", city: "Lahore", address: "12 Main Boulevard", phone: "042-111222333" },
    { id: 6, name: "DHA Branch", city: "Lahore", address: "5 Sector C", phone: "042-444555666" }
  ],
  clinics: [
    { id: 7, name: "Evening OPD", branchId: 5, room: "Room 2", phone: "042-111222333" },
    { id: 8, name: "Morning OPD", branchId: 6, room: "Room 1", phone: "042-444555666" }
  ],
  doctors: [
    { id: 10, name: "Dr. Ayesha Khan", specialityId: 2, clinicId: 7, fee: 1500, phone: "0301-1112223", email: "ayesha.khan@example.com", status: "Active" },
    { id: 11, name: "Dr. Bilal Ahmed", specialityId: 1, clinicId: 8, fee: 1000, phone: "0302-3334445", email: "bilal.ahmed@example.com", status: "Active" },
    { id: 12, name: "Dr. Sana Malik", specialityId: 3, clinicId: 7, fee: 1800, phone: "0303-5556667", email: "sana.malik@example.com", status: "Active" },
    { id: 13, name: "Dr. Hamza Tariq", specialityId: 4, clinicId: 8, fee: 1200, phone: "0304-7778889", email: "hamza.tariq@example.com", status: "On leave" }
  ],
  timings: [
    { id: 20, doctorId: 10, clinicId: 7, day: "Monday", startTime: "17:00", endTime: "21:00", slotMinutes: 15 },
    { id: 21, doctorId: 10, clinicId: 7, day: "Wednesday", startTime: "17:00", endTime: "21:00", slotMinutes: 15 },
    { id: 22, doctorId: 11, clinicId: 8, day: "Monday", startTime: "09:00", endTime: "13:00", slotMinutes: 20 },
    { id: 23, doctorId: 12, clinicId: 7, day: "Tuesday", startTime: "18:00", endTime: "20:00", slotMinutes: 15 }
  ],
  leaves: [
    { id: 30, doctorId: 13, date: "2026-01-20", reason: "Family event" },
    { id: 31, doctorId: 12, date: "2026-02-02", reason: "Conference" }
  ],
  slots: [
    { id: 40, doctorId: 10, date: "2026-01-15", time: "17:00", capacity: 1 },
    { id: 41, doctorId: 10, date: "2026-01-15", time: "17:30", capacity: 1 },
    { id: 42, doctorId: 11, date: "2026-01-16", time: "09:00", capacity: 1 },
    { id: 43, doctorId: 12, date: "2026-01-16", time: "18:00", capacity: 1 }
  ],
  patients: [
    { id: 50, name: "Fatima Noor", phone: "0321-1112223", email: "fatima@example.com", gender: "Female", age: 29, address: "Lahore, Gulberg" },
    { id: 51, name: "Usman Ali", phone: "0321-4445556", email: "usman@example.com", gender: "Male", age: 41, address: "Lahore, DHA" },
    { id: 52, name: "Hina Raza", phone: "0321-7778889", email: "hina@example.com", gender: "Female", age: 34, address: "Lahore, Model Town" },
    { id: 53, name: "Zain Shah", phone: "0321-9990001", email: "zain@example.com", gender: "Male", age: 7, address: "Lahore, Cantt" },
    { id: 54, name: "Mariam Iqbal", phone: "0321-2223334", email: "mariam@example.com", gender: "Female", age: 55, address: "Lahore, Johar Town" }
  ],
  appointments: [
    { id: 60, patientName: "Fatima Noor", doctorId: 10, clinicId: 7, date: "2026-01-15", time: "17:00", type: "in-person", status: "Confirmed" },
    { id: 61, patientName: "Usman Ali", doctorId: 11, clinicId: 8, date: "2026-01-16", time: "09:00", type: "in-person", status: "Confirmed" },
    { id: 62, patientName: "Hina Raza", doctorId: 12, clinicId: 7, date: "2026-01-15", time: "18:00", type: "video", status: "Pending" },
    { id: 63, patientName: "Mariam Iqbal", doctorId: 10, clinicId: 7, date: "2026-01-15", time: "17:30", type: "in-person", status: "Completed" }
  ],
  tokens: [
    { id: 70, tokenNo: 1, appointmentId: 60, doctorId: 10, patientName: "Fatima Noor", date: "2026-01-15", status: "Active" },
    { id: 71, tokenNo: 2, appointmentId: 63, doctorId: 10, patientName: "Mariam Iqbal", date: "2026-01-15", status: "Active" },
    { id: 72, tokenNo: 1, appointmentId: 61, doctorId: 11, patientName: "Usman Ali", date: "2026-01-16", status: "Active" }
  ],
  videoConsults: [
    { id: 80, appointmentId: 62, doctorId: 12, patientName: "Hina Raza", date: "2026-01-15", link: "https://meet.example.com/demo-hina", status: "Scheduled" }
  ],
  prescriptions: [
    { id: 90, appointmentId: 63, doctorId: 10, patientName: "Mariam Iqbal", medicines: "Amlodipine 5mg, once daily", notes: "Follow up in 2 weeks", date: "2026-01-15" }
  ],
  medicalFiles: [
    { id: 95, patientName: "Mariam Iqbal", title: "Blood pressure report", fileType: "Lab report", date: "2026-01-10", notes: "Slightly high BP" }
  ],
  reminders: [
    { id: 100, appointmentId: 60, channel: "SMS", sendAt: "2026-01-15T09:00", message: "Your appointment is today at 5:00 PM.", status: "Sent" }
  ],
  reviews: [
    { id: 105, doctorId: 10, patientName: "Fatima Noor", rating: 5, comment: "Very patient and explained everything clearly." },
    { id: 106, doctorId: 11, patientName: "Usman Ali", rating: 4, comment: "Short wait, good advice." }
  ],
  fees: [
    { id: 110, doctorId: 10, name: "OPD consultation", amount: 1500 },
    { id: 111, doctorId: 11, name: "OPD consultation", amount: 1000 },
    { id: 112, doctorId: 12, name: "Video consultation", amount: 1800 }
  ],
  payments: [
    { id: 120, invoiceNo: "INV-0001", patientName: "Fatima Noor", amount: 1500, method: "Cash", date: "2026-01-15", status: "Active" },
    { id: 121, invoiceNo: "INV-0002", patientName: "Usman Ali", amount: 1000, method: "Card", date: "2026-01-16", status: "Active" }
  ],
  refunds: [
    { id: 125, paymentId: 120, patientName: "Fatima Noor", amount: 1500, reason: "Duplicate charge", status: "Reversed" }
  ],
  payouts: [
    { id: 130, doctorId: 10, amount: 3000, period: "2026-01", date: "2026-01-17", status: "Active" }
  ],
  users: [
    { id: 140, name: "Aisha (Reception)", email: "reception@example.com", role: "receptionist", status: "Active" },
    { id: 141, name: "Dr. Ayesha Khan", email: "ayesha.khan@example.com", role: "doctor", status: "Active" },
    { id: 142, name: "Super Admin", email: "admin@example.com", role: "superadmin", status: "Active" }
  ],
  settings: [
    { id: 150, key: "clinicName", value: "SehatDesk Demo Clinic" },
    { id: 151, key: "tokenPrefix", value: "T" },
    { id: 152, key: "pageSize", value: "8" }
  ],
  notifications: [
    { id: 160, title: "Low-slot warning", message: "Dr. Bilal Ahmed has one open slot left on 2026-01-16.", channel: "In-app", read: false }
  ],
  contactMessages: [
    { id: 170, name: "Web visitor", email: "visitor@example.com", subject: "Demo enquiry", message: "How do I change clinic timings?", status: "New" }
  ],
  tenants: [
    { id: 180, name: "SehatDesk Demo Clinic", plan: "Clinic plan", status: "Active", domain: "demo.sehatdesk" }
  ],
  plans: [
    { id: 185, name: "Clinic plan", price: 6000, features: "All modules, unlimited doctors, monthly billing" }
  ],
  subscriptions: [
    { id: 190, tenantName: "SehatDesk Demo Clinic", plan: "Clinic plan", startDate: "2026-01-01", status: "Active" }
  ],
  subscriptionPayments: [
    { id: 195, tenantName: "SehatDesk Demo Clinic", amount: 6000, date: "2026-01-01", method: "Bank transfer", status: "Active" }
  ],
  auditLog: [
    { id: 200, action: "seed", module: "system", label: "Sample data loaded", user: "system", at: new Date().toISOString() }
  ]
};