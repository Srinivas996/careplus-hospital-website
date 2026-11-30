const express = require('express');

function genId() {
  return 'CP' + Math.floor(10000 + Math.random() * 89999);
}
function genJitsiRoom(id) {
  return 'CarePlus-' + id + '-' + Math.random().toString(36).slice(2, 7);
}
const ALL_SLOTS = ['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00'];

module.exports = function(db) {
  const router = express.Router();

  // ── Departments ─────────────────────────────────────────
  router.get('/departments', (req, res) => {
    const rows = db.query('SELECT * FROM departments ORDER BY id');
    rows.forEach(r => {
      try { r.treatments = JSON.parse(r.treatments); } catch { r.treatments = []; }
    });
    res.json(rows);
  });

  // ── Doctors ─────────────────────────────────────────────
  router.get('/doctors', (req, res) => {
    const { department, q } = req.query;
    let sql = 'SELECT * FROM doctors WHERE 1=1';
    const params = [];
    if (department && department !== 'All') {
      sql += ' AND department = ?'; params.push(department);
    }
    if (q) {
      sql += ' AND (name LIKE ? OR department LIKE ?)';
      params.push('%' + q + '%', '%' + q + '%');
    }
    sql += ' ORDER BY id';
    res.json(db.query(sql, params));
  });

  router.get('/doctors/:id', (req, res) => {
    const doc = db.queryOne('SELECT * FROM doctors WHERE id = ?', [req.params.id]);
    if (!doc) return res.status(404).json({ error: 'Doctor not found' });
    res.json(doc);
  });

  // ── Slots ────────────────────────────────────────────────
  router.get('/slots', (req, res) => {
    const { doctor_id, date } = req.query;
    if (!doctor_id || !date) return res.status(400).json({ error: 'doctor_id and date required' });

    const booked = db.query(
      "SELECT slot FROM appointments WHERE doctor_id = ? AND date = ? AND status != 'cancelled'",
      [doctor_id, date]
    ).map(r => r.slot);

    // Deterministically block ~2 slots per doctor/day (simulates pre-existing bookings)
    const h = (doctor_id + date).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 97, 0);

    const slots = ALL_SLOTS.map((t, i) => ({
      time: t,
      available: !booked.includes(t) && (h + i * 7) % 5 !== 0
    }));
    res.json(slots);
  });

  // ── Create appointment ────────────────────────────────────
  router.post('/appointments', (req, res) => {
    const { patient_name, patient_phone, doctor_id, date, slot, mode, reason } = req.body;

    if (!patient_name || !patient_phone || !doctor_id || !date || !slot || !mode) {
      return res.status(400).json({ error: 'All required fields must be filled.' });
    }
    if (!/^[0-9+\s]{10,14}$/.test(patient_phone.trim())) {
      return res.status(400).json({ error: 'Invalid phone number format.' });
    }

    // Double-booking check
    const conflict = db.queryOne(
      "SELECT id FROM appointments WHERE doctor_id = ? AND date = ? AND slot = ? AND status != 'cancelled'",
      [doctor_id, date, slot]
    );
    if (conflict) return res.status(409).json({ error: 'This slot is already booked. Please choose another time.' });

    const doctor = db.queryOne('SELECT * FROM doctors WHERE id = ?', [doctor_id]);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

    let id = genId();
    while (db.queryOne('SELECT id FROM appointments WHERE id = ?', [id])) id = genId();

    const jitsiRoom = (mode || '').toLowerCase().includes('video') ? genJitsiRoom(id) : null;

    db.run(
      `INSERT INTO appointments (id, patient_name, patient_phone, doctor_id, doctor_name, department, date, slot, mode, reason, status, jitsi_room)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [id, patient_name.trim(), patient_phone.trim(), doctor_id, doctor.name, doctor.department, date, slot, mode, reason || '', 'confirmed', jitsiRoom]
    );

    const appt = db.queryOne('SELECT * FROM appointments WHERE id = ?', [id]);
    res.status(201).json({ success: true, appointment: appt });
  });

  // ── Lookup ────────────────────────────────────────────────
  router.get('/appointments/lookup', (req, res) => {
    const { id, phone } = req.query;
    if (!id || !phone) return res.status(400).json({ error: 'ID and phone required.' });
    const a = db.queryOne('SELECT * FROM appointments WHERE id = ? AND patient_phone = ?', [id, phone.trim()]);
    if (!a) return res.status(404).json({ error: 'No appointment found with that ID and phone number.' });
    res.json(a);
  });

  // ── Cancel ────────────────────────────────────────────────
  router.post('/appointments/:id/cancel', (req, res) => {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone required.' });
    const a = db.queryOne('SELECT * FROM appointments WHERE id = ?', [req.params.id]);
    if (!a) return res.status(404).json({ error: 'Appointment not found.' });
    if (a.patient_phone !== phone.trim()) return res.status(403).json({ error: 'Phone number does not match.' });
    if (a.status === 'cancelled') return res.status(400).json({ error: 'Already cancelled.' });
    db.run("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  });

  return router;
};
