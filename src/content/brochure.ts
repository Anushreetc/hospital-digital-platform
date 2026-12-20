/**
 * Facts from the hospital's printed brochure (Dec 2026), in one place so every page says the same thing.
 * Wording is lightly edited for the web; the facts are the brochure's.
 */

export const PHONES = {
  emergency: { label: '88677 55541', tel: '+918867755541' },
  emergency2: { label: '74114 43282', tel: '+917411443282' },
  appointments: { label: '74110 19161', tel: '+917411019161' },
  appointmentsMain: { label: '88677 55541', tel: '+918867755541' },
};

/** WhatsApp line used on the site. The brochure only prints a QR code; confirm the number with the hospital. */
export const WHATSAPP = { label: '88677 55541', link: 'https://wa.me/918867755541' };

export const WHATSAPP_HELP = [
  'Book an appointment',
  'Home care services',
  'Pharmacy',
  'Our specialities',
  'Request a callback',
  'International patient queries',
];

export const LEADERSHIP = [
  { name: 'Mr. Vishnuvadhan V', role: 'Managing Director', phone: '97423 39339', tel: '+919742339339', initials: 'VV' },
  { name: 'Dr. Syamily K', role: 'Executive Director', phone: '77957 11699', tel: '+917795711699', initials: 'SK' },
];

export const ABOUT =
  'We Care brings modern specialist treatment to Doddaballapur, so families here no longer have to travel far for good care. ' +
  'Our doctors and specialists offer high-quality, compassionate treatment close to home, and work to improve the lives of the people and families we serve.';

export const MISSION = [
  'The best health care in a safe, compassionate environment.',
  'Better health and well-being for every community we serve.',
  'Care that puts the patient at the centre.',
];

export const VISION = [
  'Save and enrich lives, and give hope through clinical excellence.',
  'Lower the cost of care while improving results.',
  'Lasting good health for the people who live and work around us.',
];

export const IMPACT = [
  { value: '50,000', label: 'patients treated' },
  { value: '30,000+', label: 'admissions' },
  { value: '3,000', label: 'surgeries' },
  { value: '65+', label: 'staff' },
  { value: '35+', label: 'doctors' },
];

export const CENTRES = [
  'General Medicine', 'Diabetes', 'Gastro Sciences', 'Nephrology & Urology',
  'Mother & Child', 'Critical Care', 'Neuro Sciences', 'Ortho Sciences',
];

export const PHARMACY = {
  name: 'Vedh Pharma',
  points: [
    'Open 24×7, inside the hospital',
    'Free doorstep delivery within 5 km of the hospital',
    'Up to 10% off on medicines above ₹750',
  ],
};

export const AMBULANCE_NOTE = 'Free ambulance within 5 km';

export const HOME_CARE = {
  nursing: ['Dressing', 'Injection', 'Nebulization', 'Stoma care', 'Catheterization', 'Tracheostomy care', 'Patient care at home'],
  lab: ['Blood sample collection', 'Sputum sample collection', 'Urine and stool collection', 'Covid test collection'],
  physio: [
    'Physiotherapy at home by our qualified physiotherapists',
    'A full assessment and a treatment plan made for you',
    'Regular monitoring by the clinical team',
    'Portable equipment brought to your home',
  ],
  buy: ['Nebulizer', 'BP apparatus', 'Pulse oximeter', 'Steam inhaler'],
  rent: ['Patient cot', 'Oxygen concentrator', 'Walker frame', 'Nebulizer machine', 'Wheelchair'],
};

/** Full treatment lists from the brochure, matched to the hospital's departments by keyword. */
export const TREATMENTS: Array<[RegExp, string]> = [
  [/neuro/i, 'Neurology, neurosurgery, neuro-interventional radiology and neuro rehabilitation.'],
  [/ortho/i, 'Trauma, joint replacement, arthroscopic (keyhole) surgery, sports medicine, orthopaedic oncology, spine surgery and children\'s orthopaedics.'],
  [/gyn|obst/i, 'Normal and high-risk pregnancy, family welfare services, general gynaecology, uro-gynaecology, gynaec-oncology and infertility.'],
  [/paed|pediat/i, 'General paediatric care and immunisation (vaccines) for children.'],
  [/medicine/i, 'Infectious diseases, diabetes, high blood pressure and hormone (endocrine) disorders.'],
  [/\bENT\b|ear, nose/i, 'Nasal and endoscopic sinus surgery (FESS), tonsils and adenoids, surgery of the ear and larynx, snoring surgery and cochlear implants.'],
  [/uro/i, 'Open, laparoscopic and endoscopic surgery of the kidney, ureter, bladder and urethra, kidney stones, urine infections, andrology and male infertility.'],
  [/nephro/i, 'Kidney disease, dialysis guidance and long-term kidney care.'],
  [/pulmo/i, 'Interventional pulmonology, bronchoscopy and thoracoscopy, sleep study, lung cancer care, asthma and COPD.'],
  [/dent|maxill/i, 'Facial fracture repair, bone grafting, maxillofacial trauma and salivary gland conditions.'],
  [/critical|icu/i, 'Adult intensive care, post-operative care, ventilation, non-invasive ventilation and trauma care.'],
  [/surg/i, 'Gastrointestinal surgery, minimal access surgery and laparoscopic and endoscopic surgery.'],
];
export const treatmentsFor = (name: string) => {
  const n = name.replace(/^Department of /, '');
  return TREATMENTS.find(([re]) => re.test(n))?.[1] ?? '';
};

/** Services in the brochure that are not departments with listed doctors. */
export const MORE_SERVICES = [
  { name: 'Accident & Emergency, 24×7', text: 'Medical and surgical emergencies for adults and children, cardiac emergencies and trauma.' },
  { name: 'Adult intensive care (ICU)', text: 'Post-operative care, ventilation, non-invasive ventilation and trauma care.' },
  { name: 'Radiology, 24×7', text: 'X-ray, ultrasound, fetal medicine, CT scan, mammography and interventional radiology.' },
  { name: 'Laboratory', text: 'In-house laboratory, with sample collection from home.' },
  { name: 'Physiotherapy & rehab', text: 'At the hospital and at home, with a plan made for each patient.' },
  { name: 'Plastic surgery', text: 'Skin grafting, diabetic foot care, mammoplasty, rhinoplasty, blepharoplasty, abdominoplasty, liposuction and breast augmentation.' },
  { name: 'Gastroenterology', text: 'Upper and lower GI endoscopy, ERCP, laparoscopic and endoscopic surgery, obesity surgery, liver, gall bladder and pancreas.' },
  { name: 'Oncology', text: 'Medical, haemato- and surgical oncology, musculoskeletal oncology and palliative care.' },
  { name: 'Rheumatology', text: 'Rheumatic and autoimmune diseases, arthritis, joint pain and vasculitis.' },
  { name: 'Diabetology', text: 'Diagnosis and long-term care of diabetes.' },
];

/** Kannada names of the departments, matched by keyword. */
export const KN_NAMES: Array<[RegExp, string]> = [
  [/neuro/i, 'ನರರೋಗ ಚಿಕಿತ್ಸೆ'], [/ortho/i, 'ಮೂಳೆ ಚಿಕಿತ್ಸೆ'], [/gyn|obst/i, 'ಪ್ರಸೂತಿ ಮತ್ತು ಸ್ತ್ರೀರೋಗ'], [/paed|pediat/i, 'ಮಕ್ಕಳ ಚಿಕಿತ್ಸೆ'],
  [/medicine/i, 'ಸಾಮಾನ್ಯ ವೈದ್ಯಕೀಯ'], [/\bENT\b|ear, nose/i, 'ಕಿವಿ, ಮೂಗು, ಗಂಟಲು'], [/uro/i, 'ಮೂತ್ರಶಾಸ್ತ್ರ'],
  [/nephro/i, 'ಮೂತ್ರಪಿಂಡ ಚಿಕಿತ್ಸೆ'], [/pulmo/i, 'ಶ್ವಾಸಕೋಶ ಚಿಕಿತ್ಸೆ'], [/derma/i, 'ಚರ್ಮ ಚಿಕಿತ್ಸೆ'],
  [/gastro/i, 'ಜೀರ್ಣಾಂಗ ಚಿಕಿತ್ಸೆ'], [/dent|maxill/i, 'ದಂತ ಚಿಕಿತ್ಸೆ'], [/surg/i, 'ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ'],
];
export const cleanDept = (name: string) => name.replace(/^Department of /, '');
export const knFor = (name: string) => KN_NAMES.find(([re]) => re.test(cleanDept(name)))?.[1] ?? '';
