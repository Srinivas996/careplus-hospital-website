// CarePlus Hospitals – shared front-end data
// This mirrors the seed data in db/database.js

const INFRA = [
  { icon: '🏥', title: '800-Bed Facility', desc: 'Single, twin and deluxe rooms with 24/7 nursing care and digital call systems.' },
  { icon: '🔬', title: '25 Modular OTs', desc: 'HEPA-filtered laminar-flow theatres with da Vinci robotic surgery systems.' },
  { icon: '🚑', title: 'Emergency & Trauma', desc: 'Helipad, 20-bed trauma bay, ICU ambulances and 24/7 accident & emergency.' },
  { icon: '🩻', title: 'Advanced Imaging', desc: '3T MRI, 128-slice CT scanner, PET-CT, digital X-ray and fluoroscopy.' },
  { icon: '🛏️', title: '150 ICU Beds', desc: 'Dedicated cardiac, neuro, surgical, burns and paediatric intensive care units.' },
  { icon: '🧪', title: 'NABL Laboratory', desc: 'Fully automated 24/7 laboratory offering 3,000+ tests with 4-hour turnaround.' },
  { icon: '💊', title: '24×7 Pharmacy', desc: 'Round-the-clock pharmacy with home delivery and e-prescription support.' },
  { icon: '🅿️', title: 'Patient Amenities', desc: 'Valet parking, food court, prayer room, wheelchair services and international desk.' }
];

const WHY = [
  { title: 'Expert Specialists', desc: '450+ doctors trained at top global institutions, including AIIMS, CMC Vellore and international centres.' },
  { title: 'Proven Outcomes', desc: '98% cardiac surgery success rate, 97% joint replacement satisfaction — benchmarked against national standards.' },
  { title: 'Latest Technology', desc: 'Robotic surgery, AI-assisted diagnostics, minimally invasive techniques and real-time remote monitoring.' },
  { title: 'Accredited Quality', desc: 'NABH (hospital) and NABL (lab) accredited with strict infection-control protocols and outcome audits.' },
  { title: 'Digital Convenience', desc: 'Online appointment booking, AI chatbot, free Jitsi video consultations and digital lab reports.' },
  { title: 'Transparent & Affordable', desc: 'Cashless insurance for 50+ insurers, clear package pricing, no hidden charges, EMI options.' }
];

const TESTIMONIALS = [
  { name: 'Ramesh K., Secundarabad', dept: 'Cardiology', stars: 5, text: 'Dr. Anil Rao performed my bypass surgery flawlessly. The care team was compassionate and professional. I am forever grateful to CarePlus.' },
  { name: 'Sujata M., Warangal', dept: 'Mother & Child', stars: 5, text: 'Dr. Anita Singh and her team handled my high-risk pregnancy with incredible skill. My baby and I are both healthy — thanks to CarePlus.' },
  { name: 'Venkat R., Vijayawada', dept: 'Orthopaedics', stars: 5, text: 'Robotic knee replacement by Dr. Arjun Menon. I was walking pain-free in 3 days. The physiotherapy team was excellent too.' },
  { name: 'Farida B., Hyderabad', dept: 'Oncology', stars: 5, text: 'During a very tough time, Dr. Imran Khan and the oncology team gave us hope and the best treatment. CarePlus is truly world-class.' }
];

const COE_FAQS = {
  'Cardiology': [
    { q: 'Is angioplasty done as a day procedure?', a: 'Most angioplasties are completed same-day, with discharge the following morning if no complications arise.' },
    { q: 'Do you have a 24/7 heart attack (STEMI) team?', a: 'Yes. Our cath lab is operational 24×7 with a door-to-balloon time of under 60 minutes.' },
    { q: 'Is robotic bypass surgery available?', a: 'Yes, we perform robot-assisted minimally invasive bypass surgery with faster recovery times.' }
  ],
  'Neurosciences': [
    { q: 'What is the golden hour in stroke treatment?', a: 'Clot-busting (thrombolysis) must begin within 4.5 hours of stroke onset. Our stroke code team responds in under 20 minutes.' },
    { q: 'Is epilepsy surgery safe?', a: 'For selected patients, surgery can reduce seizures by over 70%. Our team performs comprehensive pre-surgical evaluation.' },
    { q: 'Do you treat children with brain tumours?', a: 'Yes. Dr. Meera Iyer specialises in paediatric brain and spine tumour surgery.' }
  ],
  'Oncology': [
    { q: 'What cancers do you treat?', a: 'All major cancers — breast, lung, colorectal, blood, head & neck, gynaecological and more.' },
    { q: 'Is chemotherapy only for advanced cancer?', a: 'No. Chemotherapy is used at all stages — as a primary treatment, before surgery (neoadjuvant) or after (adjuvant).' },
    { q: 'Do you have a cancer support group?', a: 'Yes. We run monthly support group meetings and palliative care counselling for patients and families.' }
  ],
  'Orthopaedics': [
    { q: 'What is robotic knee replacement?', a: 'A robotic arm guides the surgeon for sub-millimetre precision, resulting in a better fit, less pain and faster recovery.' },
    { q: 'How long is recovery after hip replacement?', a: 'Most patients walk on day 1 and go home by day 3. Full recovery is 6–8 weeks.' },
    { q: 'Do you treat sports injuries without surgery?', a: 'Yes. Physiotherapy, PRP injections and bracing are tried before considering surgical options.' }
  ],
  'Nephrology': [
    { q: 'How often do dialysis patients come?', a: 'Typically 3 times a week, 4 hours each session. Home dialysis options are also available.' },
    { q: 'What is the waiting time for a kidney transplant?', a: 'Deceased donor waits vary. Living donor transplants can be planned within 2–4 weeks after evaluation.' },
    { q: 'Is laser kidney stone surgery painful?', a: 'No. RIRS (retrograde intrarenal surgery) is done under anaesthesia. Most patients go home the same day.' }
  ],
  'Mother & Child': [
    { q: 'What is a Level-III NICU?', a: 'The highest level of neonatal intensive care — managing premature babies from 24 weeks gestation with ventilators, incubators and round-the-clock neonatologist cover.' },
    { q: 'Do you offer water birth?', a: 'Yes, in selected low-risk pregnancies under the supervision of our experienced obstetricians.' },
    { q: 'What is the success rate of IVF at CarePlus?', a: 'Our IVF success rate is around 55–60% per cycle for women under 35, which is above the national average.' }
  ]
};
