const express = require('express');

let geminiModel = null;
function getGeminiModel() {
  if (geminiModel) return geminiModel;
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') return null;
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    geminiModel = genAI.getGenerativeModel({ model: 'gemini-3.8-flash' });
    return geminiModel;
  } catch (e) {
    console.error('Gemini init:', e.message);
    return null;
  }
}

function buildContext(db) {
  const depts = db.query('SELECT * FROM departments');
  const doctors = db.query('SELECT * FROM doctors');
  const deptText = depts.map(d => {
    let treats = [];
    try { treats = JSON.parse(d.treatments); } catch {}
    return `  - ${d.name} (${d.icon}): ${d.description} Treatments: ${treats.join(', ')}`;
  }).join('\n');
  const docText = doctors.map(d =>
    `  - ${d.name} | ${d.department} | ${d.experience} yrs exp | ₹${d.fee} fee`
  ).join('\n');
  return `You are CarePlus AI, the official AI assistant for CarePlus Hospitals, Hyderabad, India.

HOSPITAL:
- Name: CarePlus Hospitals
- Location: Road No. 12, Banjara Hills, Hyderabad – 500 034
- Emergency: 108 (national) | 040-4000-0000 (direct)
- OPD: 9 AM – 8 PM daily | Emergency & ICU: 24×7 | Pharmacy: 24×7
- Beds: 800 total, 150 ICU | Accreditations: NABH, NABL
- Facilities: da Vinci robot, 3T MRI, 128-slice CT, PET-CT, Level-III NICU, 25 OTs

DEPARTMENTS:
${deptText}

DOCTORS:
${docText}

RULES (non-negotiable):
1. You are NOT a doctor. Always remind users to consult a real specialist.
2. For ANY emergency (chest pain, stroke, accident, bleeding, unconscious, can't breathe): say to call 108 immediately. Do not proceed to booking.
3. Keep responses friendly, concise and empathetic.
4. Never diagnose. Never prescribe. Never name medications.
5. When suggesting a department from symptoms, say clearly it is just a suggestion.`;
}

function ruleBased(db, msg) {
  const q = msg.toLowerCase();
  if (/emergency|ambulance|accident|bleeding|unconscious|can'?t breathe|heart attack|stroke|dying|collapse/.test(q)) {
    return { text: '🚨 **This sounds like a medical emergency!** Please call **108** right now or go directly to our Emergency Room. Direct line: **040-4000-0000**. Do NOT wait!', isEmergency: true };
  }
  const symptoms = [
    [/chest pain|heart|palpit|cardiac|angina/, 'Cardiology'],
    [/head|migraine|stroke|seizure|numb|brain|nerve|spine/, 'Neurosciences'],
    [/cancer|tumou?r|lump|chemo|oncol/, 'Oncology'],
    [/knee|joint|bone|fracture|back pain|hip|sport|arthritis/, 'Orthopaedics'],
    [/kidney|urine|stone|dialysis|prostate|bladder|urolog/, 'Nephrology'],
    [/baby|child|pregnan|kid|infant|nicu|ivf|fertility|delivery/, 'Mother & Child']
  ];
  for (const [pat, dept] of symptoms) {
    if (pat.test(q)) {
      return { text: `Based on your symptoms, I'd suggest our **${dept}** department. I'm an AI assistant, not a doctor – please get examined by a specialist. Would you like to book?`, quickReplies: ['Book appointment', 'Tell me more about ' + dept] };
    }
  }
  if (/book|appointment|schedule|consult/.test(q)) {
    const depts = db.query('SELECT name FROM departments').map(d => d.name);
    return { text: 'I can help with booking! Which department or doctor are you looking for?', quickReplies: depts };
  }
  if (/video|online|tele|virtual/.test(q)) {
    return { text: 'We offer **free** video consultations via Jitsi Meet — no app needed. Book with "Video consultation" mode and a private room link is generated for you.' };
  }
  if (/hour|time|open|opd|timing/.test(q)) {
    return { text: '🕘 **OPD:** 9 AM – 8 PM daily\n🚑 **Emergency & ICU:** 24×7\n💊 **Pharmacy:** 24×7' };
  }
  if (/insur|cashless|cost|price|fee|payment/.test(q)) {
    return { text: 'We accept all major health insurers (cashless). Consultation fees: ₹600–₹900. No hidden charges. For billing: 040-4000-0001.' };
  }
  if (/depart|special|centre|center/.test(q)) {
    const depts = db.query('SELECT name, icon FROM departments').map(d => d.icon + ' ' + d.name);
    return { text: 'Our Centres of Excellence:', quickReplies: depts };
  }
  if (/doctor|specialist|physician/.test(q)) {
    const depts = db.query('SELECT name FROM departments').map(d => d.name);
    return { text: 'We have 450+ specialists. Which department?', quickReplies: depts };
  }
  if (/location|address|where|map|directions/.test(q)) {
    return { text: '📍 **CarePlus Hospitals**\nRoad No. 12, Banjara Hills, Hyderabad – 500 034\nNear Banjara Hills Metro Station.' };
  }
  if (/hi|hello|hey|good morning|good afternoon|good evening|help/.test(q)) {
    return { text: "Hello! 👋 I'm CarePlus AI. I can help you book appointments, suggest departments, and answer questions. **I'm not a doctor** – for medical advice please see our specialists.", quickReplies: ['Book appointment', 'Find a doctor', 'OPD timings', 'Emergency contact'] };
  }
  if (/thank/.test(q)) return { text: "You're welcome! 💙 Stay healthy." };
  return { text: "I'm not sure about that. I can help with appointments, finding doctors, OPD timings and more.", quickReplies: ['Book appointment', 'Find a doctor', 'OPD timings'] };
}

module.exports = function(db) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const { message, history } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });

    // Emergency always first
    const q = message.toLowerCase();
    if (/emergency|ambulance|accident|bleeding|unconscious|can'?t breathe|heart attack|stroke|dying|collapse/.test(q)) {
      return res.json({ text: '🚨 **Medical emergency detected!** Please call **108** immediately or come directly to our ER. Direct line: **040-4000-0000**. Please do not delay!', isEmergency: true, source: 'rule' });
    }

    // Try Gemini
    const model = getGeminiModel();
    if (model) {
      try {
        const ctx = buildContext(db);
        const histArr = (history || []).slice(-6).map(h => ({ role: h.role, parts: [{ text: h.text }] }));
        const chat = model.startChat({
          history: [
            { role: 'user', parts: [{ text: ctx }] },
            { role: 'model', parts: [{ text: 'Understood. I am CarePlus AI, ready to assist.' }] },
            ...histArr
          ],
          generationConfig: { maxOutputTokens: 400, temperature: 0.7 }
        });
        const result = await chat.sendMessage(message);
        return res.json({ text: result.response.text(), source: 'gemini' });
      } catch (err) {
        console.error('Gemini error (falling back):', err.message);
      }
    }

    // Rule-based fallback
    const response = ruleBased(db, message);
    res.json({ ...response, source: 'rule' });
  });

  return router;
};
