/**
 * CarePlus Hospitals – Database layer using sql.js (pure JavaScript SQLite)
 * No native build tools required.
 * Loads the DB from file on startup; saves to file on every write.
 */
const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'careplus.db');

let _db = null;

/**
 * Synchronous-style wrapper around sql.js
 * sql.js is synchronous for queries but async for init.
 * We initialise once and export a promise that resolves to the db interface.
 */
async function init() {
  const SQL = await initSqlJs();

  // Load existing DB or create new
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    _db = new SQL.Database(fileBuffer);
  } else {
    _db = new SQL.Database();
  }

  // Helper: persist to disk after each write
  function persist() {
    const data = _db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }

  // Create tables
  _db.run(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL,
      description TEXT,
      treatments TEXT
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      experience INTEGER NOT NULL,
      fee INTEGER NOT NULL,
      color TEXT NOT NULL,
      qualifications TEXT,
      bio TEXT
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      doctor_id INTEGER NOT NULL,
      doctor_name TEXT NOT NULL,
      department TEXT NOT NULL,
      date TEXT NOT NULL,
      slot TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'In-person',
      reason TEXT,
      status TEXT NOT NULL DEFAULT 'confirmed',
      jitsi_room TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  persist();

  // ── Helper functions ────────────────────────────────────────────
  function rowsToObjects(result) {
    if (!result || result.length === 0) return [];
    const { columns, values } = result[0];
    return values.map(row => {
      const obj = {};
      columns.forEach((col, i) => { obj[col] = row[i]; });
      return obj;
    });
  }

  function query(sql, params = []) {
    const result = _db.exec(sql, params);
    return rowsToObjects(result);
  }

  function queryOne(sql, params = []) {
    return query(sql, params)[0] || null;
  }

  function run(sql, params = []) {
    _db.run(sql, params);
    persist();
    return { lastInsertRowid: _db.exec('SELECT last_insert_rowid() as id')[0]?.values[0][0] };
  }

  // ── Seed data ───────────────────────────────────────────────────
  const deptCount = queryOne('SELECT COUNT(*) as c FROM departments')?.c || 0;
  if (deptCount === 0) {
    const depts = [
      { name: 'Cardiology', icon: '❤️', desc: 'Complete heart care from prevention to transplant. Our team handles complex cardiac cases with state-of-the-art cath labs.', treats: ['Angioplasty & stenting','Bypass surgery (CABG)','TAVI valve replacement','Pacemaker & ICD implant','Heart-failure clinic','Cardiac rehabilitation'] },
      { name: 'Neurosciences', icon: '🧠', desc: 'Brain, spine and nerve care with a 24/7 stroke unit and dedicated neuro-ICU.', treats: ['Stroke thrombolysis','Epilepsy surgery','Deep brain stimulation','Spine surgery','Neuro-rehabilitation','Movement disorder clinic'] },
      { name: 'Oncology', icon: '🎗️', desc: 'Multidisciplinary cancer care with precision radiation therapy and advanced chemotherapy.', treats: ['Robotic cancer surgery','Chemotherapy & immunotherapy','Linac radiation therapy','Bone marrow transplant','Palliative care','Cancer screening'] },
      { name: 'Orthopaedics', icon: '🦴', desc: 'Joint replacement, sports medicine and spine care using robotic-assisted surgery.', treats: ['Robotic knee replacement','Hip replacement','Arthroscopy','Trauma & fracture care','Spine deformity correction','Sports injury rehab'] },
      { name: 'Nephrology', icon: '🫘', desc: 'Comprehensive kidney and urology care including dialysis and transplant services.', treats: ['Haemodialysis','Kidney transplant','Laser kidney stone surgery','Prostate care','Urological laparoscopy','CKD management'] },
      { name: 'Mother & Child', icon: '🍼', desc: 'Specialised maternity, Level-III NICU and comprehensive paediatric super-speciality care.', treats: ['High-risk pregnancy','Level-III NICU','IVF & fertility treatment','Paediatric surgery','Vaccination clinic','Neonatology'] }
    ];
    depts.forEach(d => run(
      'INSERT INTO departments (name, icon, description, treatments) VALUES (?,?,?,?)',
      [d.name, d.icon, d.desc, JSON.stringify(d.treats)]
    ));
  }

  const docCount = queryOne('SELECT COUNT(*) as c FROM doctors')?.c || 0;
  if (docCount === 0) {
    const doctors = [
      { name: 'Dr. Anil Rao', department: 'Cardiology', experience: 22, fee: 800, color: '#0b7a9e', qualifications: 'MD, DM (Cardiology), FACC', bio: 'Leading interventional cardiologist with expertise in complex coronary interventions.' },
      { name: 'Dr. Sunita Reddy', department: 'Cardiology', experience: 18, fee: 700, color: '#0b7a9e', qualifications: 'MD, DNB (Cardiology)', bio: 'Specialist in preventive cardiology and heart failure management.' },
      { name: 'Dr. Rahul Sharma', department: 'Neurosciences', experience: 20, fee: 900, color: '#7b5cd6', qualifications: 'MD, DM (Neurology)', bio: 'Expert in stroke care, epilepsy surgery and deep brain stimulation.' },
      { name: 'Dr. Meera Iyer', department: 'Neurosciences', experience: 15, fee: 750, color: '#7b5cd6', qualifications: 'MCh (Neurosurgery)', bio: 'Paediatric neurosurgeon specialising in spine and brain tumour surgery.' },
      { name: 'Dr. Imran Khan', department: 'Oncology', experience: 19, fee: 850, color: '#e5384a', qualifications: 'MD, DM (Medical Oncology)', bio: 'Oncologist with focus on haematological malignancies and immunotherapy.' },
      { name: 'Dr. Lakshmi Naidu', department: 'Oncology', experience: 16, fee: 800, color: '#e5384a', qualifications: 'MCh (Surgical Oncology)', bio: 'Robotic and laparoscopic surgical oncologist with 1200+ cancer surgeries.' },
      { name: 'Dr. Arjun Menon', department: 'Orthopaedics', experience: 21, fee: 700, color: '#14a36b', qualifications: 'MS (Ortho), Fellowship in Joint Replacement', bio: 'Robotic joint replacement specialist; performed over 2000 knee and hip replacements.' },
      { name: 'Dr. Priya Gupta', department: 'Orthopaedics', experience: 14, fee: 650, color: '#14a36b', qualifications: 'MS (Ortho), Sports Medicine', bio: 'Sports injury and arthroscopy specialist; team doctor for national athletes.' },
      { name: 'Dr. Kiran Patel', department: 'Nephrology', experience: 17, fee: 750, color: '#e08a00', qualifications: 'MD, DM (Nephrology)', bio: 'Expert in kidney transplant, dialysis and CKD management.' },
      { name: 'Dr. Neha Varma', department: 'Nephrology', experience: 12, fee: 700, color: '#e08a00', qualifications: 'MS (Urology)', bio: 'Uro-oncologist and laser kidney stone surgery specialist.' },
      { name: 'Dr. Suresh Das', department: 'Mother & Child', experience: 24, fee: 800, color: '#2d6cdf', qualifications: 'MD, DNB (Paediatrics), Neonatology', bio: 'Neonatologist managing complex NICU cases with 98% survival outcomes.' },
      { name: 'Dr. Anita Singh', department: 'Mother & Child', experience: 20, fee: 750, color: '#2d6cdf', qualifications: 'MD, DGO, Fellowship (Reproductive Medicine)', bio: 'High-risk obstetrician and IVF specialist with over 500 successful deliveries.' }
    ];
    doctors.forEach(d => run(
      'INSERT INTO doctors (name, department, experience, fee, color, qualifications, bio) VALUES (?,?,?,?,?,?,?)',
      [d.name, d.department, d.experience, d.fee, d.color, d.qualifications, d.bio]
    ));
  }

  persist();
  console.log('✅ Database ready. Departments:', query('SELECT name FROM departments').map(d => d.name).join(', '));

  // Return db interface
  return { query, queryOne, run };
}

module.exports = { init };
