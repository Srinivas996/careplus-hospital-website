/* ══════════════════════════════════════════════════════
   CarePlus Hospitals – Front-end App (app.js)
   Booking, Doctors, CoE, Chatbot, Video, Admin link
══════════════════════════════════════════════════════ */

'use strict';

// ── Helpers ──────────────────────────────────────────────
const $ = id => document.getElementById(id);
const qs = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

// ── API helpers ──────────────────────────────────────────
async function api(method, path, data) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (data) opts.body = JSON.stringify(data);
  const r = await fetch('/api' + path, opts);
  const json = await r.json();
  if (!r.ok) throw new Error(json.error || 'Request failed');
  return json;
}
const GET  = p => api('GET', p);
const POST = (p, d) => api('POST', p, d);

// ── Theme ────────────────────────────────────────────────
(function initTheme() {
  const saved = localStorage.getItem('cp_theme');
  if (saved) document.documentElement.dataset.theme = saved;
  $('themeToggle').onclick = () => {
    const cur = document.documentElement.dataset.theme;
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('cp_theme', next);
  };
})();

// ── Mobile nav ───────────────────────────────────────────
$('ham').addEventListener('click', () => {
  const links = $('navLinks');
  const open = links.classList.toggle('open');
  $('ham').setAttribute('aria-expanded', open);
});

// ── Stats counter ─────────────────────────────────────────
qsa('[data-n]').forEach(e => {
  const target = +e.dataset.n;
  let v = 0;
  const timer = setInterval(() => {
    v += Math.ceil(target / 50);
    if (v >= target) { v = target; clearInterval(timer); }
    e.textContent = v;
  }, 30);
});

// ── Infrastructure cards ──────────────────────────────────
const infraGrid = $('infraGrid');
if (infraGrid) {
  INFRA.forEach(x => {
    const c = el('div', 'card');
    c.innerHTML = `<span class="card-icon">${x.icon}</span><h3>${x.title}</h3><p>${x.desc}</p>`;
    infraGrid.appendChild(c);
  });
}

// ── Why Choose Us ─────────────────────────────────────────
const whyGrid = $('whyGrid');
if (whyGrid) {
  WHY.forEach(x => {
    const c = el('div', 'card');
    c.innerHTML = `<h3>${x.title}</h3><p>${x.desc}</p>`;
    whyGrid.appendChild(c);
  });
}

// ── Testimonials ─────────────────────────────────────────
const testiBox = $('testimonials');
if (testiBox) {
  TESTIMONIALS.forEach(t => {
    const c = el('div', 'tcard');
    c.innerHTML = `<div class="stars">${'★'.repeat(t.stars)}</div>
      <p>"${t.text}"</p>
      <div class="author">${t.name} · ${t.dept}</div>`;
    testiBox.appendChild(c);
  });
}

// ── Departments & CoE ────────────────────────────────────
let depts = [], docs = [];

async function loadDepts() {
  depts = await GET('/departments');
  renderMegaMenu();
  renderCoeTabs();
  renderCoE(0);
  renderDocFilter();
  renderFooterDepts();
}

function renderMegaMenu() {
  const mm = $('megaMenu');
  if (!mm) return;
  mm.innerHTML = '';
  depts.forEach(d => {
    const a = el('a', 'mega-item');
    a.href = '#coe';
    a.innerHTML = `<span>${d.icon}</span> ${d.name}`;
    a.addEventListener('click', (e) => {
      const idx = depts.findIndex(x => x.name === d.name);
      renderCoE(idx);
      setCoETab(idx);
    });
    mm.appendChild(a);
  });
}

function renderCoeTabs() {
  const tabs = $('coeTabs');
  if (!tabs) return;
  tabs.innerHTML = '';
  depts.forEach((d, i) => {
    const btn = el('button', 'tab-btn' + (i === 0 ? ' active' : ''));
    btn.textContent = d.icon + ' ' + d.name;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', i === 0);
    btn.addEventListener('click', () => { renderCoE(i); setCoETab(i); });
    tabs.appendChild(btn);
  });
}

function setCoETab(idx) {
  qsa('#coeTabs .tab-btn').forEach((b, i) => {
    b.classList.toggle('active', i === idx);
    b.setAttribute('aria-selected', i === idx);
  });
}

function renderCoE(idx) {
  const d = depts[idx];
  if (!d) return;
  const treats = d.treatments || [];
  const docList = docs.filter(x => x.department === d.name);
  const faqs = COE_FAQS[d.name] || [];
  const panel = $('coePanel');
  if (!panel) return;

  panel.innerHTML = `
    <div>
      <div style="font-size:40px;margin-bottom:10px">${d.icon}</div>
      <h3 class="coe-title">${d.name}</h3>
      <p class="coe-desc">${d.description}</p>
      <h4 style="margin-bottom:10px">Treatments</h4>
      <ul class="treat-list">
        ${treats.map(t => `<li>${t}</li>`).join('')}
      </ul>
      <div style="margin-top:16px">
        <span class="chip">NABH</span>
        <span class="chip">24/7 On-call</span>
        <span class="chip">JCI Standards</span>
      </div>
      <button class="btn btn-primary" style="margin-top:16px" onclick="startBooking('${d.name}')">
        📅 Book ${d.name} Appointment
      </button>
      <div class="coe-faqs" style="margin-top:20px">
        <h4 style="margin-bottom:10px">Frequently Asked Questions</h4>
        ${faqs.map((f, fi) => `
          <div class="faq-item">
            <button class="faq-q" onclick="toggleFaq(this)" aria-expanded="false">
              ${f.q} <span>▾</span>
            </button>
            <div class="faq-a">${f.a}</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div>
      <h4 style="margin-bottom:14px">Our Specialists</h4>
      ${docList.map(d => `
        <div class="doc-mini">
          <div class="av" style="background:${d.color}">${initials(d.name)}</div>
          <div>
            <strong>${d.name}</strong>
            <div style="font-size:13px;color:var(--muted)">${d.qualifications || ''}</div>
            <div style="font-size:13px;color:var(--muted)">${d.experience} yrs exp · ₹${d.fee}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

window.toggleFaq = function(btn) {
  const ans = btn.nextElementSibling;
  const open = ans.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
  btn.querySelector('span').textContent = open ? '▴' : '▾';
};

function renderFooterDepts() {
  const fd = $('footerDepts');
  if (!fd) return;
  depts.forEach(d => {
    const a = el('a');
    a.href = '#coe';
    a.textContent = d.icon + ' ' + d.name;
    a.addEventListener('click', () => { const i = depts.indexOf(d); renderCoE(i); setCoETab(i); });
    fd.appendChild(a);
  });
}

// ── Doctors ──────────────────────────────────────────────
let currentDeptFilter = 'All';
let searchTimer = null;

function renderDocFilter() {
  const df = $('docFilter');
  if (!df) return;
  df.innerHTML = '';
  ['All', ...depts.map(d => d.name)].forEach(name => {
    const btn = el('button', 'tab-btn' + (name === 'All' ? ' active' : ''));
    btn.textContent = name;
    btn.addEventListener('click', () => {
      currentDeptFilter = name;
      qsa('#docFilter .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      loadDoctors();
    });
    df.appendChild(btn);
  });
}

async function loadDoctors() {
  const q = $('docSearch')?.value.trim();
  let url = '/doctors?';
  if (currentDeptFilter !== 'All') url += `department=${encodeURIComponent(currentDeptFilter)}&`;
  if (q) url += `q=${encodeURIComponent(q)}`;
  docs = await GET(url.replace(/\?$/, ''));
  renderDoctors();
}

function renderDoctors() {
  const grid = $('docGrid');
  if (!grid) return;
  grid.innerHTML = '';
  if (!docs.length) {
    grid.innerHTML = '<p style="color:var(--muted)">No doctors found.</p>';
    return;
  }
  docs.forEach(d => {
    const c = el('div', 'doc-card');
    c.innerHTML = `
      <div class="doc-top">
        <div class="av" style="background:${d.color};width:54px;height:54px;font-size:17px">${initials(d.name)}</div>
        <div class="doc-info">
          <strong>${d.name}</strong>
          <small>${d.department}</small>
        </div>
      </div>
      <div class="doc-qual">${d.qualifications || ''}</div>
      <p style="font-size:14px;color:var(--muted);margin-bottom:12px">${d.bio || ''}</p>
      <div class="doc-fee">Consultation: ₹${d.fee} &nbsp;·&nbsp; ${d.experience} yrs exp</div>
    `;
    const bookBtn = el('button', 'btn btn-primary btn-sm', '📅 Book Now');
    bookBtn.addEventListener('click', () => {
      startBooking(d.department, d.id);
      location.hash = 'book';
    });
    c.appendChild(bookBtn);
    grid.appendChild(c);
  });
}

$('docSearch')?.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadDoctors, 300);
});

function initials(name) {
  return name.replace('Dr. ', '').split(' ').map(w => w[0]).join('').slice(0, 2);
}

// ── Booking ──────────────────────────────────────────────
let bk = { step: 0 }; // booking state

function startBooking(dept, docId) {
  bk = { step: dept ? 1 : 0, dept };
  if (docId) {
    const doc = docs.find(d => d.id === docId);
    if (doc) { bk.step = 2; bk.doc = doc; bk.dept = doc.department; }
  }
  renderBooking();
  location.hash = 'book';
  document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
}

window.startBooking = startBooking;

function updateStepsBar() {
  qsa('.step-item').forEach((item, i) => {
    item.classList.toggle('active', i === bk.step);
    item.classList.toggle('done', i < bk.step);
  });
}

async function renderBooking() {
  updateStepsBar();
  const bc = $('bookingContent');
  bc.innerHTML = '';

  if (bk.step === 0) {
    // Department selection
    bc.innerHTML = `<h3 style="margin-bottom:14px">1. Choose Department</h3><div class="opt-grid" id="deptOpts"></div>`;
    depts.forEach(d => {
      const btn = el('button', 'opt-btn');
      btn.innerHTML = `<span style="font-size:28px">${d.icon}</span><br>${d.name}`;
      btn.addEventListener('click', () => {
        bk = { step: 1, dept: d.name };
        renderBooking();
      });
      $('deptOpts').appendChild(btn);
    });
  }

  else if (bk.step === 1) {
    // Doctor selection
    const deptDocs = await GET(`/doctors?department=${encodeURIComponent(bk.dept)}`);
    bc.innerHTML = `<h3 style="margin-bottom:14px">2. Choose Doctor — ${bk.dept}</h3><div class="opt-grid" id="docOpts"></div>`;
    deptDocs.forEach(d => {
      const btn = el('button', 'opt-btn opt-doc');
      btn.innerHTML = `<div class="av" style="background:${d.color};width:40px;height:40px;font-size:14px;flex-shrink:0">${initials(d.name)}</div>
        <span><strong>${d.name}</strong><br><small>${d.experience} yrs · ₹${d.fee}</small></span>`;
      btn.addEventListener('click', () => {
        bk.doc = d;
        bk.step = 2;
        renderBooking();
      });
      $('docOpts').appendChild(btn);
    });
    bc.appendChild(backBtn(0));
  }

  else if (bk.step === 2) {
    // Date & slot
    bc.innerHTML = `<h3 style="margin-bottom:14px">3. Date & Time — ${bk.doc.name}</h3>
      <div class="opt-grid" id="dateOpts"></div>
      <div class="opt-grid" id="slotOpts" style="margin-top:14px"></div>
      <div id="continueBtn"></div>`;
    renderDateOpts();
    bc.appendChild(backBtn(1));
  }

  else if (bk.step === 3) {
    // Patient details
    bc.innerHTML = `
      <h3 style="margin-bottom:14px">4. Your Details</h3>
      <div id="bookErr" class="error-msg"></div>
      <div class="form-field">
        <label for="pName">Patient Name *</label>
        <input id="pName" type="text" required placeholder="Full name as on ID" autocomplete="name">
      </div>
      <div class="form-field">
        <label for="pPhone">Phone Number *</label>
        <input id="pPhone" type="tel" required placeholder="+91 98765 43210" autocomplete="tel" pattern="[0-9+ ]{10,14}">
        <div class="field-hint">Used to look up or cancel your appointment</div>
      </div>
      <div class="form-field">
        <label for="pMode">Visit Type *</label>
        <select id="pMode">
          <option value="In-person">In-person visit</option>
          <option value="Video consultation">Video consultation (Free · Jitsi Meet)</option>
        </select>
      </div>
      <div class="form-field">
        <label for="pReason">Reason for visit</label>
        <textarea id="pReason" rows="2" placeholder="Brief description of your concern (optional)"></textarea>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-primary" id="confirmBtn">Confirm Appointment ✓</button>
      </div>
    `;
    $('confirmBtn').addEventListener('click', submitBooking);
    bc.appendChild(backBtn(2));
  }
}

function renderDateOpts() {
  const container = $('dateOpts');
  if (!container) return;
  container.innerHTML = '';
  const days = getNextDays(6);
  days.forEach(d => {
    const btn = el('button', 'opt-btn' + (bk.date === d.key ? ' active' : ''));
    btn.textContent = d.label;
    btn.addEventListener('click', async () => {
      bk.date = d.key;
      bk.slot = null;
      qsa('#dateOpts .opt-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      await renderSlots();
      $('continueBtn').innerHTML = '';
    });
    container.appendChild(btn);
  });
  if (bk.date) renderSlots();
}

async function renderSlots() {
  const container = $('slotOpts');
  if (!container || !bk.date || !bk.doc) return;
  container.innerHTML = '<span style="color:var(--muted);font-size:13px">Loading slots…</span>';
  try {
    const slots = await GET(`/slots?doctor_id=${bk.doc.id}&date=${bk.date}`);
    container.innerHTML = '';
    slots.forEach(s => {
      const btn = el('button', 'opt-btn' + (s.time === bk.slot ? ' active' : ''));
      btn.innerHTML = s.available ? s.time : `${s.time}<br><span class="slot-unavail">Unavailable</span>`;
      btn.disabled = !s.available;
      btn.addEventListener('click', () => {
        bk.slot = s.time;
        qsa('#slotOpts .opt-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        $('continueBtn').innerHTML = '';
        const cb = el('button', 'btn btn-primary', 'Continue →');
        cb.style.marginTop = '14px';
        cb.addEventListener('click', () => { bk.step = 3; renderBooking(); });
        $('continueBtn').appendChild(cb);
      });
      container.appendChild(btn);
    });
  } catch(e) {
    container.innerHTML = `<span style="color:var(--accent)">Could not load slots.</span>`;
  }
}

function backBtn(step) {
  const b = el('button', 'btn btn-outline btn-sm', '← Back');
  b.style.marginTop = '14px';
  b.addEventListener('click', () => { bk.step = step; renderBooking(); });
  return b;
}

function getNextDays(n) {
  const days = [];
  for (let i = 0; i < n; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    });
  }
  return days;
}

async function submitBooking() {
  const errBox = $('bookErr');
  errBox.classList.remove('show');

  const name = $('pName')?.value.trim();
  const phone = $('pPhone')?.value.trim();
  const mode = $('pMode')?.value;
  const reason = $('pReason')?.value.trim();

  if (!name) return showError('Please enter the patient name.');
  if (!phone || !/^[0-9+\s]{10,14}$/.test(phone)) return showError('Please enter a valid 10-digit phone number.');
  if (!bk.doc || !bk.date || !bk.slot) return showError('Please complete all booking steps.');

  const btn = $('confirmBtn');
  btn.textContent = 'Confirming…';
  btn.disabled = true;

  try {
    const result = await POST('/appointments', {
      patient_name: name,
      patient_phone: phone,
      doctor_id: bk.doc.id,
      date: bk.date,
      slot: bk.slot,
      mode,
      reason
    });
    showTicket(result.appointment);
    bk = { step: 0 };
    updateStepsBar();
  } catch(e) {
    showError(e.message);
    btn.textContent = 'Confirm Appointment ✓';
    btn.disabled = false;
  }

  function showError(msg) {
    errBox.textContent = msg;
    errBox.classList.add('show');
  }
}

function saveVideoApptCache(a) {
  if (!a || !a.jitsi_room) return;
  try {
    const cached = JSON.parse(localStorage.getItem('cp_video_appts') || '[]');
    if (!cached.some(x => x.id === a.id)) {
      cached.unshift({ id: a.id, doctor_name: a.doctor_name, date: a.date, jitsi_room: a.jitsi_room });
      localStorage.setItem('cp_video_appts', JSON.stringify(cached.slice(0, 20)));
    }
  } catch (e) {}
  updateVideoDropdown();
}

function showTicket(a) {
  saveVideoApptCache(a);
  const bc = $('bookingContent');
  const jitsiNote = a.jitsi_room
    ? `<div class="ticket-row"><span>Patient link</span><a href="https://meet.jit.si/${a.jitsi_room}" target="_blank" rel="noopener">meet.jit.si/${a.jitsi_room} ↗</a></div>
       <div class="ticket-row"><span>Doctor link</span><a href="https://meet.jit.si/${a.jitsi_room}#doctor" target="_blank" rel="noopener">Same room (share with doctor) ↗</a></div>`
    : '';

  bc.innerHTML = `
    <div class="ticket">
      <h3>✅ Appointment Confirmed!</h3>
      <div class="ticket-row"><span>Booking ID</span><span class="ticket-id">${a.id}</span></div>
      <div class="ticket-row"><span>Patient</span><span>${a.patient_name}</span></div>
      <div class="ticket-row"><span>Doctor</span><span>${a.doctor_name}</span></div>
      <div class="ticket-row"><span>Department</span><span>${a.department}</span></div>
      <div class="ticket-row"><span>Date</span><span>${a.date}</span></div>
      <div class="ticket-row"><span>Time</span><span>${a.slot}</span></div>
      <div class="ticket-row"><span>Mode</span><span>${a.mode}</span></div>
      ${jitsiNote}
      <div class="ticket-row"><span>Status</span><span style="color:var(--ok);font-weight:700">✓ Confirmed</span></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
      <button class="btn btn-primary btn-sm" onclick="startBooking()">Book Another</button>
      <button class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Print Ticket</button>
    </div>
  `;
}

// ── Lookup / cancel ──────────────────────────────────────
window.lookupAppointment = async function() {
  const id = $('lookupId').value.trim();
  const phone = $('lookupPhone').value.trim();
  const res = $('lookupResult');
  res.innerHTML = '';

  if (!id || !phone) { res.innerHTML = '<p style="color:var(--accent)">Please enter both Booking ID and phone.</p>'; return; }

  try {
    const a = await GET(`/appointments/lookup?id=${encodeURIComponent(id)}&phone=${encodeURIComponent(phone)}`);
    const statusColor = a.status === 'confirmed' ? 'var(--ok)' : a.status === 'cancelled' ? 'var(--accent)' : 'var(--warning)';
    res.innerHTML = `
      <div class="lookup-result-card">
        <div class="ticket-row"><span>Booking ID</span><span style="font-weight:700">${a.id}</span></div>
        <div class="ticket-row"><span>Patient</span><span>${a.patient_name}</span></div>
        <div class="ticket-row"><span>Doctor</span><span>${a.doctor_name}</span></div>
        <div class="ticket-row"><span>Date & Slot</span><span>${a.date} at ${a.slot}</span></div>
        <div class="ticket-row"><span>Mode</span><span>${a.mode}</span></div>
        <div class="ticket-row"><span>Status</span><span style="color:${statusColor};font-weight:700">${a.status}</span></div>
        ${a.jitsi_room ? `<div class="ticket-row"><span>Video link</span><a href="https://meet.jit.si/${a.jitsi_room}" target="_blank" rel="noopener">Join ↗</a></div>` : ''}
        ${a.status === 'confirmed' ? `<button class="btn btn-danger btn-sm" style="margin-top:12px" onclick="cancelAppointment('${a.id}', '${a.patient_phone}')">Cancel this appointment</button>` : ''}
      </div>`;
  } catch(e) {
    res.innerHTML = `<p style="color:var(--accent)">${e.message}</p>`;
  }
};

window.cancelAppointment = async function(id, phone) {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;
  try {
    await POST(`/appointments/${id}/cancel`, { phone });
    $('lookupResult').innerHTML = '<p style="color:var(--ok)">✓ Appointment cancelled.</p>';
  } catch(e) {
    alert(e.message);
  }
};

// ── Video Consultation ───────────────────────────────────
let mediaStream = null;

$('startCamBtn')?.addEventListener('click', async () => {
  const btn = $('startCamBtn');
  const status = $('checkStatus');
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    $('previewVideo').srcObject = mediaStream;
    btn.textContent = '✔ Camera & Mic ready';
    btn.disabled = true;
    status.textContent = '✅ Your camera and microphone are working. You can now join the video room.';
    status.style.color = 'var(--ok)';
    $('joinVideoBtn').disabled = false;
  } catch(e) {
    status.textContent = '❌ Camera/mic access denied. Please allow access in your browser settings and try again.';
    status.style.color = 'var(--accent)';
  }
});

$('joinVideoBtn')?.addEventListener('click', () => {
  const sel = $('videoApptSelect');
  let roomName = 'CarePlus-GeneralConsult-' + Math.random().toString(36).slice(2, 8);

  if (sel && sel.value) {
    roomName = sel.value; // jitsi_room from appointment
  }

  // Show Jitsi embed
  $('videoCheckPanel').style.display = 'none';
  $('jitsiContainer').style.display = 'block';
  $('jitsiFrame').src = `https://meet.jit.si/${roomName}`;

  // Show links
  $('videoLinksInfo').style.display = 'block';
  $('patientLink').href = `https://meet.jit.si/${roomName}`;
  $('patientLink').textContent = `meet.jit.si/${roomName}`;
  $('doctorLink').href = `https://meet.jit.si/${roomName}`;
  $('doctorLink').textContent = `meet.jit.si/${roomName} (doctor enters same room)`;

  if (mediaStream) {
    mediaStream.getTracks().forEach(t => t.stop()); // let Jitsi manage devices
  }
});

window.leaveVideoRoom = function() {
  $('jitsiFrame').src = '';
  $('jitsiContainer').style.display = 'none';
  $('videoCheckPanel').style.display = 'block';
  $('joinVideoBtn').disabled = false;
  $('startCamBtn').disabled = false;
  $('startCamBtn').textContent = '▶ Start Camera & Mic';
  $('checkStatus').textContent = 'Click below to test your camera and microphone before joining.';
  $('checkStatus').style.color = '';
};

function updateVideoDropdown() {
  // After booking, reload dropdown (runs at page load too)
  // We store recent appointments in localStorage as a cache
  const sel = $('videoApptSelect');
  if (!sel) return;
  const cached = JSON.parse(localStorage.getItem('cp_video_appts') || '[]');
  sel.innerHTML = '<option value="">— New video consult —</option>';
  cached.forEach(a => {
    const opt = document.createElement('option');
    opt.value = a.jitsi_room;
    opt.textContent = `${a.id} · ${a.doctor_name} · ${a.date}`;
    sel.appendChild(opt);
  });
}

$('videoApptSelect')?.addEventListener('change', function() {
  const info = $('videoApptInfo');
  if (!this.value) { info.style.display = 'none'; return; }
  info.style.display = 'block';
  info.textContent = 'Room: ' + this.value + ' · Click "Join Video Room" to enter.';
});

// Cache video appointments after booking (called from showTicket is not needed;
// we intercept POST response instead)
const _origPost = POST;
// We'll save video appts via a wrapper on submitBooking (already done in showTicket above)

// ── Chatbot ──────────────────────────────────────────────
let chatOpen = false;
let chatHistory = [];
let chatSourceDetected = '';
let chatBookState = null;

window.openChat = function() { if (!chatOpen) toggleChat(); };
window.toggleChat = function() {
  chatOpen = !chatOpen;
  const win = $('chatWindow');
  win.classList.toggle('open', chatOpen);
  win.setAttribute('aria-hidden', !chatOpen);
  if (chatOpen && $('chatLog').children.length === 0) {
    addBotMessage('Hello! 👋 I\'m CarePlus AI. I can help you book appointments, suggest departments based on symptoms, and answer questions.\n\n*I\'m not a doctor – for medical advice please consult our specialists.*',
      ['Book appointment', 'Find a doctor', 'OPD timings', 'Emergency contact']);
  }
  if (chatOpen) $('chatInput').focus();
};

$('chatForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const msg = $('chatInput').value.trim();
  if (!msg) return;
  $('chatInput').value = '';
  sendChatMessage(msg);
});

function addUserMessage(text) {
  const m = el('div', 'msg user', escapeHtml(text));
  $('chatLog').appendChild(m);
  $('chatLog').scrollTop = 1e9;
}

function addBotMessage(text, quickReplies, emergency) {
  const m = el('div', 'msg bot' + (emergency ? ' emergency' : ''));
  m.innerHTML = markdownLite(text);
  $('chatLog').appendChild(m);
  if (quickReplies && quickReplies.length) {
    const qr = el('div', 'quick-replies');
    quickReplies.forEach(label => {
      const btn = el('button', 'qr-btn', escapeHtml(label));
      btn.addEventListener('click', () => sendChatMessage(label));
      qr.appendChild(btn);
    });
    $('chatLog').appendChild(qr);
  }
  $('chatLog').scrollTop = 1e9;
}

async function handleChatBookingStep(text) {
  const q = text.toLowerCase();
  if (/^(cancel|stop|exit|quit)$/.test(q)) {
    chatBookState = null;
    addBotMessage('Booking cancelled. How else can I help?', ['Book appointment', 'OPD timings', 'Find a doctor']);
    return true;
  }

  const s = chatBookState;
  if (s.step === 'dept') {
    const match = depts.find(d => q.includes(d.name.toLowerCase().split(' ')[0]));
    if (!match) {
      addBotMessage('Please choose a department:', depts.map(d => d.name));
      return true;
    }
    s.dept = match.name;
    s.step = 'doc';
    const deptDocs = await GET(`/doctors?department=${encodeURIComponent(match.name)}`);
    s.deptDocs = deptDocs;
    addBotMessage(`Great! Choose a **${match.name}** doctor:`, deptDocs.map(d => d.name));
    return true;
  }

  if (s.step === 'doc') {
    const doc = (s.deptDocs || docs).find(d => d.name.toLowerCase() === q || q.includes(d.name.toLowerCase().replace('dr. ', '')));
    if (!doc) {
      addBotMessage('Please select one of these doctors:', (s.deptDocs || []).map(d => d.name));
      return true;
    }
    s.doc = doc;
    s.step = 'date';
    s.days = getNextDays(5);
    addBotMessage(`Pick a date for **${doc.name}** (Fee: ₹${doc.fee}):`, s.days.map(d => d.label));
    return true;
  }

  if (s.step === 'date') {
    const day = (s.days || []).find(d => d.label.toLowerCase() === q || d.key === text.trim());
    if (!day) {
      addBotMessage('Please pick one of the available dates:', (s.days || []).map(d => d.label));
      return true;
    }
    s.date = day.key;
    s.dateLabel = day.label;
    const slots = await GET(`/slots?doctor_id=${s.doc.id}&date=${s.date}`);
    const avail = slots.filter(x => x.available).map(x => x.time);
    if (!avail.length) {
      addBotMessage('No slots available on that date. Please pick another date:', s.days.map(d => d.label));
      return true;
    }
    s.availSlots = avail;
    s.step = 'slot';
    addBotMessage(`Available slots on **${day.label}**:`, avail.slice(0, 6));
    return true;
  }

  if (s.step === 'slot') {
    const chosen = text.trim();
    if (!s.availSlots.includes(chosen)) {
      addBotMessage('Please select an available time slot:', s.availSlots.slice(0, 6));
      return true;
    }
    s.slot = chosen;
    s.step = 'name';
    addBotMessage('What is the **patient\'s full name**?');
    return true;
  }

  if (s.step === 'name') {
    if (text.trim().length < 2) {
      addBotMessage('Please enter a valid patient name.');
      return true;
    }
    s.patient_name = text.trim();
    s.step = 'phone';
    addBotMessage('What is the **10-digit phone number**? (Used to look up or cancel your booking)');
    return true;
  }

  if (s.step === 'phone') {
    const phone = text.trim();
    if (!/^[0-9+\s]{10,14}$/.test(phone)) {
      addBotMessage('Please enter a valid 10-digit phone number (e.g. 9876543210).');
      return true;
    }
    s.patient_phone = phone;
    s.step = 'mode';
    addBotMessage('Choose your **visit type**:', ['In-person', 'Video consultation']);
    return true;
  }

  if (s.step === 'mode') {
    const mode = /video/i.test(q) ? 'Video consultation' : 'In-person';
    try {
      const res = await POST('/appointments', {
        patient_name: s.patient_name,
        patient_phone: s.patient_phone,
        doctor_id: s.doc.id,
        date: s.date,
        slot: s.slot,
        mode,
        reason: 'Booked via CarePlus AI Chat'
      });
      const a = res.appointment;
      saveVideoApptCache(a);
      chatBookState = null;
      let msg = `✅ **Appointment Confirmed!**\n• **Booking ID:** ${a.id}\n• **Patient:** ${a.patient_name}\n• **Doctor:** ${a.doctor_name} (${a.department})\n• **Date & Time:** ${a.date} at ${a.slot}\n• **Mode:** ${a.mode}`;
      if (a.jitsi_room) {
        msg += `\n• **Video Link (Free):** https://meet.jit.si/${a.jitsi_room}`;
      }
      addBotMessage(msg, ['Book another', 'OPD timings']);
    } catch (e) {
      chatBookState = null;
      addBotMessage(`❌ Could not complete booking: ${e.message}`, ['Book appointment']);
    }
    return true;
  }
  return false;
}

async function sendChatMessage(text) {
  addUserMessage(text);
  chatHistory.push({ role: 'user', text });

  // Emergency always overrides any active flow
  const q = text.toLowerCase();
  if (/emergency|ambulance|accident|bleeding|unconscious|can'?t breathe|heart attack|stroke|dying|collapse/.test(q)) {
    chatBookState = null;
    addBotMessage('🚨 **Medical emergency detected!** Please call **108** immediately or come directly to our ER. Direct line: **040-4000-0000**. Please do not delay!', null, true);
    return;
  }

  // Continue guided booking flow if active
  if (chatBookState) {
    $('chatTyping').style.display = 'block';
    await handleChatBookingStep(text);
    $('chatTyping').style.display = 'none';
    return;
  }

  // Trigger guided booking flow
  if (/^(book|book appointment|book another|schedule|book a visit)$/i.test(text.trim()) || /\bbook\b.*\bappointment\b/i.test(q)) {
    chatBookState = { step: 'dept' };
    addBotMessage('I can book an appointment right here! Which **department** would you like? *(Type "cancel" anytime to stop)*', depts.map(d => d.name));
    return;
  }

  $('chatTyping').style.display = 'block';
  $('chatLog').scrollTop = 1e9;

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history: chatHistory.slice(-8) })
    });
    const data = await res.json();
    $('chatTyping').style.display = 'none';

    if (data.source && data.source !== chatSourceDetected) {
      chatSourceDetected = data.source;
      const badge = $('chatSourceBadge');
      if (badge) badge.textContent = data.source === 'gemini' ? 'Gemini AI' : 'Rule-based';
    }

    addBotMessage(data.text || 'Sorry, I could not process that.', data.quickReplies, data.isEmergency);
    chatHistory.push({ role: 'model', text: data.text || '' });
  } catch(e) {
    $('chatTyping').style.display = 'none';
    addBotMessage('I\'m having trouble connecting right now. For emergencies call **108**. Please try again later.');
  }
}

function markdownLite(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Init ─────────────────────────────────────────────────
(async function init() {
  try {
    await loadDepts();
    await loadDoctors();
    updateVideoDropdown();
    renderBooking();
  } catch(e) {
    console.error('Init error:', e);
  }
})();
