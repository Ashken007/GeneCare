/**
 * GeneCare Demo Seed Script — Safe & Idempotent
 *
 * USAGE (from project root):
 *   node server/scripts/seed.js
 *
 * DEMO CREDENTIALS (development only — never use in production):
 *
 *  ADMIN
 *    admin@genecare.com          / Admin@123
 *
 *  COUNSELORS (password for all: Counselor@123)
 *    sarah.jenkins@genecare.com
 *    michael.vance@genecare.com
 *    priya.sharma@genecare.com
 *    james.okafor@genecare.com
 *    elena.novak@genecare.com
 *    lisa.tran@genecare.com
 *    raj.patel@genecare.com
 *
 *  PATIENTS (password for all: Patient@123)
 *    patient1@genecare.com  … patient15@genecare.com
 *
 * NOTE: All records are fictional demo data only.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
require('dotenv').config({
  path: path.resolve(__dirname, '../../.env')
});

const User = require('../models/User');
const Patient = require('../models/Patient');
const Counselor = require('../models/Counselor');
const Appointment = require('../models/Appointment');
const FamilyMember = require('../models/FamilyMember');
const Notification = require('../models/Notification');

// ── Counters for summary report ────────────────────────────────────────────────
let created = { users: 0, counselors: 0, patients: 0, familyMembers: 0, appointments: 0 };
let skipped = { users: 0, counselors: 0, patients: 0, familyMembers: 0 };

// ── Helpers ────────────────────────────────────────────────────────────────────

// Demo emails to detect & repair if they were seeded with double-hashed passwords
const DEMO_EMAILS = [
  'admin@genecare.com',
  'sarah.jenkins@genecare.com', 'michael.vance@genecare.com',
  'priya.sharma@genecare.com', 'james.okafor@genecare.com',
  'elena.novak@genecare.com', 'lisa.tran@genecare.com', 'raj.patel@genecare.com',
  'patient1@genecare.com', 'patient2@genecare.com', 'patient3@genecare.com',
  'patient4@genecare.com', 'patient5@genecare.com', 'patient6@genecare.com',
  'patient7@genecare.com', 'patient8@genecare.com', 'patient9@genecare.com',
  'patient10@genecare.com', 'patient11@genecare.com', 'patient12@genecare.com',
  'patient13@genecare.com', 'patient14@genecare.com', 'patient15@genecare.com',
];

/**
 * Repair step: reset the stored password for every demo account.
 * The User model pre-save hook will hash the plain text correctly.
 * This fixes any previously double-hashed passwords.
 */
async function repairDemoPasswords() {
  const demoPasswordMap = {
    'admin@genecare.com': 'Admin@123',
  };
  // Counselors
  ['sarah.jenkins', 'michael.vance', 'priya.sharma', 'james.okafor',
    'elena.novak', 'lisa.tran', 'raj.patel'].forEach(n => {
      demoPasswordMap[`${n}@genecare.com`] = 'Counselor@123';
    });
  // Patients
  for (let i = 1; i <= 15; i++) {
    demoPasswordMap[`patient${i}@genecare.com`] = 'Patient@123';
  }

  let repaired = 0;
  for (const [email, plainPwd] of Object.entries(demoPasswordMap)) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) continue;
    // Force re-hash by modifying the password field directly so pre-save fires
    user.password = plainPwd;   // plain text — pre-save hook will hash it
    await user.save();
    repaired++;
  }
  console.log(`[Seed] Repaired/reset passwords for ${repaired} demo accounts.\n`);
}

/**
 * Upsert a User record.
 * IMPORTANT: pass plain-text password — the User model pre-save hook does the hashing.
 * Returns { user, isNew }
 */
async function upsertUser({ name, email, password, role, phone }) {
  const existing = await User.findOne({ email });
  if (existing) {
    skipped.users++;
    return { user: existing, isNew: false };
  }
  // Pass plain text — pre-save hook bcrypt-hashes it automatically
  const user = await User.create({ name, email, password, role, phone });
  created.users++;
  return { user, isNew: true };
}


/**
 * Find or create a Counselor profile linked to a User.
 */
async function upsertCounselor(userId, profile) {
  const existing = await Counselor.findOne({ user: userId });
  if (existing) {
    skipped.counselors++;
    return existing;
  }
  const c = await Counselor.create({ user: userId, ...profile });
  created.counselors++;
  return c;
}

/**
 * Find or create a Patient profile linked to a User.
 */
async function upsertPatient(userId, profile) {
  const existing = await Patient.findOne({ user: userId });
  if (existing) {
    skipped.patients++;
    return existing;
  }
  const p = await Patient.create({ user: userId, ...profile });
  created.patients++;
  return p;
}

/**
 * Create family members only if the patient has none yet.
 */
async function seedFamilyMembers(patientId, members) {
  const count = await FamilyMember.countDocuments({ patient: patientId });
  if (count > 0) {
    skipped.familyMembers += members.length;
    return;
  }
  for (const m of members) {
    await FamilyMember.create({ patient: patientId, ...m });
    created.familyMembers++;
  }
}

// ── Main seed function ─────────────────────────────────────────────────────────

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/genecare_db';
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected database:', mongoose.connection.name);
    console.log('[Seed] Connected host:', mongoose.connection.host);
    console.log('[Seed] Connected to MongoDB...\n');

    // ── Step 0: Fix any previously double-hashed demo passwords ──────────────
    console.log('[Seed] Repairing demo account passwords (fixes double-hash bug)...');
    await repairDemoPasswords();

    // ────────────────────────────────────────────────────────────
    // 1. ADMIN (exactly one — never create extras)
    // ────────────────────────────────────────────────────────────
    const adminCount = await User.countDocuments({ role: 'admin' });
    console.log(`[Seed] Admin accounts currently in DB: ${adminCount}`);

    const { user: adminUser } = await upsertUser({
      name: 'System Admin',
      email: 'admin@genecare.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '+1 800-555-0199',
    });
    console.log(`[Seed] Admin: ${adminUser.email} ${adminUser._id === null ? 'created' : '(existing)'}`);

    // ────────────────────────────────────────────────────────────
    // 2. COUNSELORS  (2 original + 5 new = 7 total)
    // ────────────────────────────────────────────────────────────
    const counselorDefs = [
      {
        email: 'sarah.jenkins@genecare.com', name: 'Sarah Jenkins', phone: '+1 555-0144',
        profile: {
          specialization: 'Oncology & Cancer Hereditary Risk',
          qualifications: 'Ph.D., Certified Genetic Counselor (CGC)',
          experienceYears: 8,
          bio: 'Specializing in BRCA1/2 mutations, Lynch syndrome, and hereditary breast/ovarian cancer.',
          availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
        },
      },
      {
        email: 'michael.vance@genecare.com', name: 'Michael Vance', phone: '+1 555-0188',
        profile: {
          specialization: 'Prenatal & Pediatric Genetics',
          qualifications: 'M.Sc. Human Genetics, MSGC',
          experienceYears: 6,
          bio: 'Expert in carrier screening, chromosomal abnormalities, and pediatric neurodevelopmental disorders.',
          availableDays: ['Monday', 'Wednesday', 'Friday'],
          availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM'],
        },
      },
      // 5 NEW COUNSELORS
      {
        email: 'priya.sharma@genecare.com', name: 'Priya Sharma', phone: '+1 555-0301',
        profile: {
          specialization: 'Cardiovascular Genetics',
          qualifications: 'M.D., Clinical Geneticist, FACMG',
          experienceYears: 10,
          bio: 'Focused on inherited cardiomyopathies, channelopathies (Long QT, Brugada), and familial hypercholesterolemia.',
          availableDays: ['Tuesday', 'Thursday', 'Friday'],
          availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'],
        },
      },
      {
        email: 'james.okafor@genecare.com', name: 'James Okafor', phone: '+1 555-0302',
        profile: {
          specialization: 'Neurogenetics & Rare Diseases',
          qualifications: 'Ph.D. Neuroscience, Certified Genetic Counselor',
          experienceYears: 7,
          bio: 'Specializes in Huntington disease, spinocerebellar ataxias, familial ALS, and undiagnosed rare disease cases.',
          availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          availableTimeSlots: ['09:00 AM', '10:00 AM', '01:00 PM', '02:00 PM', '03:00 PM'],
        },
      },
      {
        email: 'elena.novak@genecare.com', name: 'Elena Novak', phone: '+1 555-0303',
        profile: {
          specialization: 'Reproductive & Preconception Genetics',
          qualifications: 'M.Sc. Genetic Counseling, CCGC',
          experienceYears: 5,
          bio: 'Guides couples through preconception carrier screening, IVF genetic testing options, and recurrent miscarriage evaluation.',
          availableDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
          availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '03:00 PM', '04:00 PM'],
        },
      },
      {
        email: 'lisa.tran@genecare.com', name: 'Lisa Tran', phone: '+1 555-0304',
        profile: {
          specialization: 'Metabolic & Biochemical Genetics',
          qualifications: 'M.Sc. Biochemistry, Board-Certified Genetic Counselor',
          experienceYears: 9,
          bio: 'Expert in inborn errors of metabolism, lysosomal storage disorders, and PKU management.',
          availableDays: ['Tuesday', 'Thursday'],
          availableTimeSlots: ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'],
        },
      },
      {
        email: 'raj.patel@genecare.com', name: 'Raj Patel', phone: '+1 555-0305',
        profile: {
          specialization: 'Haematology & Haemoglobinopathy Genetics',
          qualifications: 'M.B.B.S., M.Sc. Medical Genetics',
          experienceYears: 11,
          bio: 'Specializes in sickle cell disease, thalassaemia, haemophilia, and hereditary thrombophilia counseling.',
          availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          availableTimeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
        },
      },
    ];

    const counselorMap = {}; // email → { user, counselor }
    for (const def of counselorDefs) {
      const { user, isNew } = await upsertUser({
        name: def.name, email: def.email,
        password: 'Counselor@123', role: 'counselor', phone: def.phone,
      });
      const counselor = await upsertCounselor(user._id, def.profile);
      counselorMap[def.email] = { user, counselor };
    }

    const c1 = counselorMap['sarah.jenkins@genecare.com'].counselor;
    const c2 = counselorMap['michael.vance@genecare.com'].counselor;
    const c3 = counselorMap['priya.sharma@genecare.com'].counselor;
    const c4 = counselorMap['james.okafor@genecare.com'].counselor;
    const c5 = counselorMap['elena.novak@genecare.com'].counselor;
    const c6 = counselorMap['lisa.tran@genecare.com'].counselor;
    const c7 = counselorMap['raj.patel@genecare.com'].counselor;

    // ────────────────────────────────────────────────────────────
    // 3. PATIENTS (5 original + 10 new = 15 total)
    // ────────────────────────────────────────────────────────────
    const patientDefs = [
      // ── Original 5 ──
      {
        email: 'patient1@genecare.com', name: 'Emily Clark', phone: '+1 555-0201',
        profile: { gender: 'Female', bloodGroup: 'A+', dateOfBirth: new Date('1992-05-14'), address: '12 Maple Drive, Springfield, IL 62701', emergencyContactName: 'Arthur Clark', emergencyContactPhone: '+1 555-9988', assignedCounselor: c1._id },
      },
      {
        email: 'patient2@genecare.com', name: 'Robert Miller', phone: '+1 555-0202',
        profile: { gender: 'Male', bloodGroup: 'O+', dateOfBirth: new Date('1985-11-22'), address: '45 Oak Street, Austin, TX 78701', emergencyContactName: 'Carol Miller', emergencyContactPhone: '+1 555-9877', assignedCounselor: c2._id },
      },
      {
        email: 'patient3@genecare.com', name: 'Sophia Martinez', phone: '+1 555-0203',
        profile: { gender: 'Female', bloodGroup: 'B+', dateOfBirth: new Date('1990-07-30'), address: '89 Elm Ave, Miami, FL 33101', emergencyContactName: 'Luis Martinez', emergencyContactPhone: '+1 555-9761', assignedCounselor: c1._id },
      },
      {
        email: 'patient4@genecare.com', name: 'David Wilson', phone: '+1 555-0204',
        profile: { gender: 'Male', bloodGroup: 'AB+', dateOfBirth: new Date('1978-03-10'), address: '3 Pine Blvd, Denver, CO 80201', emergencyContactName: 'Susan Wilson', emergencyContactPhone: '+1 555-9654', assignedCounselor: c2._id },
      },
      {
        email: 'patient5@genecare.com', name: 'Jessica Taylor', phone: '+1 555-0205',
        profile: { gender: 'Female', bloodGroup: 'O-', dateOfBirth: new Date('1995-09-18'), address: '17 Cedar Lane, Portland, OR 97201', emergencyContactName: 'Mark Taylor', emergencyContactPhone: '+1 555-9543', assignedCounselor: c1._id },
      },
      // ── 10 NEW PATIENTS ──
      {
        email: 'patient6@genecare.com', name: 'Aiden Walsh', phone: '+1 555-0206',
        profile: { gender: 'Male', bloodGroup: 'A-', dateOfBirth: new Date('1988-01-25'), address: '22 Birch Ct, Nashville, TN 37201', emergencyContactName: 'Lena Walsh', emergencyContactPhone: '+1 555-0406', assignedCounselor: c3._id },
      },
      {
        email: 'patient7@genecare.com', name: 'Fatima Hassan', phone: '+1 555-0207',
        profile: { gender: 'Female', bloodGroup: 'B-', dateOfBirth: new Date('1993-06-12'), address: '5 Willow Way, Minneapolis, MN 55401', emergencyContactName: 'Yusuf Hassan', emergencyContactPhone: '+1 555-0407', assignedCounselor: c4._id },
      },
      {
        email: 'patient8@genecare.com', name: 'Lucas Ferreira', phone: '+1 555-0208',
        profile: { gender: 'Male', bloodGroup: 'O+', dateOfBirth: new Date('1982-08-04'), address: '101 River Rd, Houston, TX 77001', emergencyContactName: 'Ana Ferreira', emergencyContactPhone: '+1 555-0408', assignedCounselor: c5._id },
      },
      {
        email: 'patient9@genecare.com', name: 'Mei Lin', phone: '+1 555-0209',
        profile: { gender: 'Female', bloodGroup: 'AB-', dateOfBirth: new Date('1997-02-19'), address: '78 Harbor View, San Francisco, CA 94101', emergencyContactName: 'Wei Lin', emergencyContactPhone: '+1 555-0409', assignedCounselor: c6._id },
      },
      {
        email: 'patient10@genecare.com', name: 'Omar Al-Rashid', phone: '+1 555-0210',
        profile: { gender: 'Male', bloodGroup: 'A+', dateOfBirth: new Date('1975-12-01'), address: '34 Grand Ave, Chicago, IL 60601', emergencyContactName: 'Nadia Al-Rashid', emergencyContactPhone: '+1 555-0410', assignedCounselor: c7._id },
      },
      {
        email: 'patient11@genecare.com', name: 'Hannah Müller', phone: '+1 555-0211',
        profile: { gender: 'Female', bloodGroup: 'O+', dateOfBirth: new Date('1986-04-27'), address: '56 Lakewood Dr, Milwaukee, WI 53201', emergencyContactName: 'Klaus Müller', emergencyContactPhone: '+1 555-0411', assignedCounselor: c3._id },
      },
      {
        email: 'patient12@genecare.com', name: 'Kwame Asante', phone: '+1 555-0212',
        profile: { gender: 'Male', bloodGroup: 'B+', dateOfBirth: new Date('1991-10-15'), address: '9 Sunrise Blvd, Atlanta, GA 30301', emergencyContactName: 'Abena Asante', emergencyContactPhone: '+1 555-0412', assignedCounselor: c7._id },
      },
      {
        email: 'patient13@genecare.com', name: 'Isabella Conti', phone: '+1 555-0213',
        profile: { gender: 'Female', bloodGroup: 'A+', dateOfBirth: new Date('1994-03-08'), address: '27 Vineyard St, Boston, MA 02101', emergencyContactName: 'Marco Conti', emergencyContactPhone: '+1 555-0413', assignedCounselor: c5._id },
      },
      {
        email: 'patient14@genecare.com', name: 'Yuto Nakamura', phone: '+1 555-0214',
        profile: { gender: 'Male', bloodGroup: 'O-', dateOfBirth: new Date('1980-07-22'), address: '61 Pacific Ave, Seattle, WA 98101', emergencyContactName: 'Hana Nakamura', emergencyContactPhone: '+1 555-0414', assignedCounselor: c4._id },
      },
      {
        email: 'patient15@genecare.com', name: 'Zoe Mbeki', phone: '+1 555-0215',
        profile: { gender: 'Female', bloodGroup: 'B-', dateOfBirth: new Date('1999-11-30'), address: '14 Kalahari St, Phoenix, AZ 85001', emergencyContactName: 'Sipho Mbeki', emergencyContactPhone: '+1 555-0415', assignedCounselor: c6._id },
      },
    ];

    const patientMap = {}; // email → patient document
    for (const def of patientDefs) {
      const { user } = await upsertUser({
        name: def.name, email: def.email,
        password: 'Patient@123', role: 'patient', phone: def.profile.phone || def.phone,
      });
      const patient = await upsertPatient(user._id, def.profile);
      patientMap[def.email] = patient;
    }

    // ────────────────────────────────────────────────────────────
    // 4. UNIQUE FAMILY HISTORIES (10 new patients only — p6–p15)
    // ────────────────────────────────────────────────────────────

    const familyData = {
      // Patient 6 — Aiden Walsh (Cardiovascular Genetics)
      'patient6@genecare.com': [
        { name: 'Patrick Walsh', relationship: 'Father', gender: 'Male', age: 66, livingStatus: 'Deceased', healthConditions: ['Hypertrophic Cardiomyopathy', 'Sudden Cardiac Death (age 59)'], geneticConditions: ['MYBPC3 pathogenic variant (suspected)'], notes: 'Died unexpectedly at age 59 during exercise.' },
        { name: 'Brigid Walsh', relationship: 'Mother', gender: 'Female', age: 64, livingStatus: 'Living', healthConditions: ['Hypertension', 'Mild Left Ventricular Hypertrophy'], geneticConditions: [], notes: 'Currently on antihypertensives, monitored annually.' },
        { name: 'Conal Walsh', relationship: 'Brother', gender: 'Male', age: 38, livingStatus: 'Living', healthConditions: ['Palpitations', 'Wolff-Parkinson-White Syndrome'], geneticConditions: [], notes: 'Ablation therapy in 2021.' },
        { name: 'Nollaig Walsh (Paternal)', relationship: 'Grandfather', gender: 'Male', age: 90, livingStatus: 'Deceased', healthConditions: ['Coronary Artery Disease', 'MI at 70'], geneticConditions: [], notes: 'Died of second MI.' },
      ],
      // Patient 7 — Fatima Hassan (Neurogenetics)
      'patient7@genecare.com': [
        { name: 'Khalid Hassan', relationship: 'Father', gender: 'Male', age: 58, livingStatus: 'Living', healthConditions: ['Parkinson Disease (early onset, age 50)'], geneticConditions: ['LRRK2 G2019S variant being evaluated'], notes: 'Tremor and bradykinesia started at 50; currently on levodopa.' },
        { name: 'Amina Hassan', relationship: 'Mother', gender: 'Female', age: 56, livingStatus: 'Living', healthConditions: ['Type 2 Diabetes', 'Migraine'], geneticConditions: [], notes: 'No neurological symptoms.' },
        { name: 'Tariq Hassan', relationship: 'Brother', gender: 'Male', age: 30, livingStatus: 'Living', healthConditions: [], geneticConditions: [], notes: 'Asymptomatic; concerned about family history.' },
        { name: 'Aziz Hassan (Paternal)', relationship: 'Grandfather', gender: 'Male', age: 80, livingStatus: 'Deceased', healthConditions: ['Dementia (late onset)', 'Tremor disorder'], geneticConditions: [], notes: 'Diagnosis was unclear; possible Lewy body dementia.' },
        { name: 'Marina Hassan (Maternal)', relationship: 'Grandmother', gender: 'Female', age: 77, livingStatus: 'Living', healthConditions: ['Osteoarthritis'], geneticConditions: [], notes: 'No neurological conditions reported.' },
      ],
      // Patient 8 — Lucas Ferreira (Reproductive Genetics)
      'patient8@genecare.com': [
        { name: 'Carlos Ferreira', relationship: 'Father', gender: 'Male', age: 62, livingStatus: 'Living', healthConditions: ['Cystic Fibrosis (mild phenotype, delta-F508 carrier)', 'Chronic Sinusitis'], geneticConditions: ['CFTR delta-F508 carrier'], notes: 'Single CFTR mutation — mild sino-pulmonary symptoms.' },
        { name: 'Maria Ferreira', relationship: 'Mother', gender: 'Female', age: 59, livingStatus: 'Living', healthConditions: ['Hypothyroidism'], geneticConditions: [], notes: 'Thyroid managed with medication, no CF symptoms.' },
        { name: 'Elena Ferreira', relationship: 'Sister', gender: 'Female', age: 28, livingStatus: 'Living', healthConditions: ['Cystic Fibrosis (compound heterozygous)'], geneticConditions: ['CFTR delta-F508 / G542X'], notes: 'Classic CF; on CFTR modulator therapy.' },
        { name: 'Bruno Ferreira', relationship: 'Brother', gender: 'Male', age: 24, livingStatus: 'Living', healthConditions: [], geneticConditions: ['CFTR delta-F508 carrier (tested)'], notes: 'Carrier only; asymptomatic.' },
      ],
      // Patient 9 — Mei Lin (Metabolic Genetics)
      'patient9@genecare.com': [
        { name: 'Wei Lin', relationship: 'Father', gender: 'Male', age: 55, livingStatus: 'Living', healthConditions: ['Type 1 Gaucher Disease (mild)'], geneticConditions: ['GBA N370S homozygous'], notes: 'Splenomegaly detected at age 40; on enzyme replacement therapy.' },
        { name: 'Ling Lin', relationship: 'Mother', gender: 'Female', age: 53, livingStatus: 'Living', healthConditions: ['Hyperlipidaemia'], geneticConditions: ['GBA N370S carrier'], notes: 'Carrier only; no symptoms.' },
        { name: 'Jun Lin', relationship: 'Brother', gender: 'Male', age: 20, livingStatus: 'Living', healthConditions: [], geneticConditions: ['GBA N370S carrier (tested)'], notes: 'Asymptomatic carrier.' },
        { name: 'Tao Lin (Paternal)', relationship: 'Grandfather', gender: 'Male', age: 78, livingStatus: 'Deceased', healthConditions: ['Bone pain', 'Anaemia'], geneticConditions: ['Undiagnosed — probable Gaucher disease'], notes: 'Died before genetic diagnosis was available.' },
      ],
      // Patient 10 — Omar Al-Rashid (Haematology)
      'patient10@genecare.com': [
        { name: 'Tariq Al-Rashid', relationship: 'Father', gender: 'Male', age: 70, livingStatus: 'Living', healthConditions: ['Sickle Cell Trait (HbAS)'], geneticConditions: ['HBB c.20A>T sickle variant — carrier'], notes: 'No sickling events; asymptomatic.' },
        { name: 'Nadia Al-Rashid', relationship: 'Mother', gender: 'Female', age: 65, livingStatus: 'Living', healthConditions: ['Beta-Thalassaemia Trait'], geneticConditions: ['HBB beta-thalassaemia minor — carrier'], notes: 'Mild microcytic anaemia; no transfusion history.' },
        { name: 'Yasir Al-Rashid', relationship: 'Brother', gender: 'Male', age: 42, livingStatus: 'Living', healthConditions: ['Sickle Cell Anaemia (HbSS)'], geneticConditions: ['HBB c.20A>T homozygous'], notes: 'Regular hydroxyurea therapy and monitoring.' },
        { name: 'Rania Al-Rashid', relationship: 'Sister', gender: 'Female', age: 38, livingStatus: 'Living', healthConditions: ['Sickle Beta-Thalassaemia (HbS/beta-thal)'], geneticConditions: ['Compound heterozygous HbS + beta-thal'], notes: 'Moderate disease; on regular transfusion program.' },
        { name: 'Mona Al-Rashid (Paternal)', relationship: 'Grandmother', gender: 'Female', age: 85, livingStatus: 'Deceased', healthConditions: ['Anaemia (cause unclear)'], geneticConditions: [], notes: 'Pre-dating genetic testing era.' },
      ],
      // Patient 11 — Hannah Müller (Cardiovascular Genetics)
      'patient11@genecare.com': [
        { name: 'Ernst Müller', relationship: 'Father', gender: 'Male', age: 68, livingStatus: 'Living', healthConditions: ['Familial Hypercholesterolaemia', 'MI at 52'], geneticConditions: ['LDLR variant (phenotypic FH)'], notes: 'LDL >350 mg/dL prior to statins; first MI at 52.' },
        { name: 'Ingrid Müller', relationship: 'Mother', gender: 'Female', age: 65, livingStatus: 'Living', healthConditions: ['Hypertension', 'Atrial Fibrillation'], geneticConditions: [], notes: 'On rate-control medication; no FH diagnosis.' },
        { name: 'Klaus Müller', relationship: 'Brother', gender: 'Male', age: 40, livingStatus: 'Living', healthConditions: ['Familial Hypercholesterolaemia (confirmed)'], geneticConditions: ['LDLR variant — same as father'], notes: 'On high-intensity statin + ezetimibe.' },
        { name: 'Otto Müller (Paternal)', relationship: 'Grandfather', gender: 'Male', age: 85, livingStatus: 'Deceased', healthConditions: ['Coronary Artery Disease', 'Peripheral Arterial Disease'], geneticConditions: [], notes: 'Died post-coronary artery bypass surgery.' },
      ],
      // Patient 12 — Kwame Asante (Haematology)
      'patient12@genecare.com': [
        { name: 'Kofi Asante', relationship: 'Father', gender: 'Male', age: 65, livingStatus: 'Living', healthConditions: ['Sickle Cell Trait'], geneticConditions: ['HBB sickle variant carrier'], notes: 'Asymptomatic lifelong carrier.' },
        { name: 'Abena Asante', relationship: 'Mother', gender: 'Female', age: 60, livingStatus: 'Living', healthConditions: ['Beta-Thalassaemia Trait', 'Mild Anaemia'], geneticConditions: ['HBB beta-thalassaemia minor'], notes: 'No transfusions required.' },
        { name: 'Ama Asante', relationship: 'Sister', gender: 'Female', age: 31, livingStatus: 'Living', healthConditions: [], geneticConditions: ['HBB sickle variant carrier (tested)'], notes: 'Carrier screening done pre-pregnancy.' },
        { name: 'Kojo Asante', relationship: 'Brother', gender: 'Male', age: 22, livingStatus: 'Living', healthConditions: ['Sickle Cell Anaemia'], geneticConditions: ['HBB c.20A>T homozygous'], notes: 'Diagnosed at newborn screening; managed at sickle cell clinic.' },
      ],
      // Patient 13 — Isabella Conti (Reproductive Genetics)
      'patient13@genecare.com': [
        { name: 'Marco Conti', relationship: 'Father', gender: 'Male', age: 58, livingStatus: 'Living', healthConditions: ['Spinal Muscular Atrophy Type 3 (mild)'], geneticConditions: ['SMN1 homozygous deletion (2 copies lost)'], notes: 'Mild proximal weakness; ambulatory.' },
        { name: 'Giulia Conti', relationship: 'Mother', gender: 'Female', age: 55, livingStatus: 'Living', healthConditions: ['Hypothyroidism'], geneticConditions: ['SMN1 1-copy carrier'], notes: 'No SMA symptoms; confirmed carrier status.' },
        { name: 'Luca Conti', relationship: 'Brother', gender: 'Male', age: 25, livingStatus: 'Living', healthConditions: [], geneticConditions: ['SMN1 carrier (1 copy)'], notes: 'Currently asymptomatic.' },
        { name: 'Rosa Conti (Paternal)', relationship: 'Grandmother', gender: 'Female', age: 82, livingStatus: 'Deceased', healthConditions: ['Progressive muscle weakness in 60s'], geneticConditions: ['Probable SMA — undiagnosed'], notes: 'Weakness consistent with late-onset SMA; no genetic test.' },
      ],
      // Patient 14 — Yuto Nakamura (Neurogenetics)
      'patient14@genecare.com': [
        { name: 'Hiroshi Nakamura', relationship: 'Father', gender: 'Male', age: 68, livingStatus: 'Living', healthConditions: ['Huntington Disease (confirmed, onset age 55)'], geneticConditions: ['HTT CAG repeat >40 (pathogenic)'], notes: 'Currently in early motor stage; living at home with support.' },
        { name: 'Yuki Nakamura', relationship: 'Mother', gender: 'Female', age: 65, livingStatus: 'Living', healthConditions: ['Anxiety Disorder', 'Type 2 Diabetes'], geneticConditions: [], notes: 'No HD features; HTT normal range confirmed.' },
        { name: 'Nao Nakamura', relationship: 'Sister', gender: 'Female', age: 38, livingStatus: 'Living', healthConditions: [], geneticConditions: ['HD risk 50% — genetic testing pending'], notes: 'Undergoing predictive testing counselling.' },
        { name: 'Kenji Nakamura (Paternal)', relationship: 'Grandfather', gender: 'Male', age: 80, livingStatus: 'Deceased', healthConditions: ['Involuntary movements in 50s', 'Cognitive decline'], geneticConditions: ['Clinical HD diagnosis — no genetic confirmation'], notes: 'Pre-genetic era; clinical diagnosis only.' },
        { name: 'Setsuko Nakamura', relationship: 'Uncle', gender: 'Male', age: 62, livingStatus: 'Living', healthConditions: ['HD symptoms at age 58'], geneticConditions: ['HTT CAG repeat pathogenic'], notes: 'Confirmed HD; on tetrabenazine.' },
      ],
      // Patient 15 — Zoe Mbeki (Reproductive Genetics)
      'patient15@genecare.com': [
        { name: 'Sipho Mbeki', relationship: 'Father', gender: 'Male', age: 55, livingStatus: 'Living', healthConditions: ['Non-obstructive Azoospermia'], geneticConditions: ['Y chromosome microdeletion (AZFc region)'], notes: 'Infertility evaluation revealed AZFc deletion; biological children via TESE possible.' },
        { name: 'Nomsa Mbeki', relationship: 'Mother', gender: 'Female', age: 52, livingStatus: 'Living', healthConditions: ['PCOS', 'Premature Ovarian Insufficiency (POI, onset age 37)'], geneticConditions: ['FMR1 premutation carrier (CGG repeat ~80)'], notes: 'FMR1 premutation associated with POI and fragile X risk for offspring.' },
        { name: 'Lebo Mbeki', relationship: 'Brother', gender: 'Male', age: 26, livingStatus: 'Living', healthConditions: [], geneticConditions: ['Y microdeletion — pending evaluation'], notes: 'Referred for semen analysis in light of fathers history.' },
        { name: 'Zanele Mbeki (Maternal)', relationship: 'Grandmother', gender: 'Female', age: 74, livingStatus: 'Living', healthConditions: ['Fragile X Tremor Ataxia Syndrome (FXTAS)'], geneticConditions: ['FMR1 premutation'], notes: 'Progressive tremor and ataxia; confirmed FXTAS at 68.' },
      ],
    };

    // Seed family members for all patients
    for (const [email, members] of Object.entries(familyData)) {
      const patient = patientMap[email];
      if (!patient) {
        console.warn(`[Seed] WARNING: Patient not found for email ${email} — skipping family members.`);
        continue;
      }
      await seedFamilyMembers(patient._id, members);
    }

    // Also seed family members for original Patient 1 (Emily Clark) if none yet
    const p1 = patientMap['patient1@genecare.com'];
    if (p1) {
      await seedFamilyMembers(p1._id, [
        { name: 'Arthur Clark', relationship: 'Father', gender: 'Male', age: 62, livingStatus: 'Living', healthConditions: ['Hypertension'], geneticConditions: ['Colon Polyps'], notes: 'Monitored with annual colonoscopy.' },
        { name: 'Eleanor Clark', relationship: 'Mother', gender: 'Female', age: 58, livingStatus: 'Living', healthConditions: ['Breast Cancer (diagnosed age 48)'], geneticConditions: ['BRCA1 Variant Carrier'], notes: 'Completed chemotherapy and bilateral mastectomy in 2018.' },
        { name: 'Daniel Clark', relationship: 'Brother', gender: 'Male', age: 30, livingStatus: 'Living', healthConditions: [], geneticConditions: [] },
        { name: 'George Clark (Paternal)', relationship: 'Grandfather', gender: 'Male', age: 82, livingStatus: 'Deceased', healthConditions: ['Prostate Cancer'], geneticConditions: [] },
      ]);
    }

    // ────────────────────────────────────────────────────────────
    // 5. ENSURE UPLOADS DIRECTORY EXISTS
    // ────────────────────────────────────────────────────────────
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('[Seed] Created uploads directory.');
    }

    // ────────────────────────────────────────────────────────────
    // 5b. DEMO APPOINTMENTS for new patients (idempotent)
    // ────────────────────────────────────────────────────────────
    const demoAppts = [
      // new patient email, counselorObj, daysFromNow, slot, reason
      ['patient6@genecare.com', c3, +3, '10:00 AM', 'Inherited cardiomyopathy risk assessment following fathers sudden cardiac death.', 'Confirmed'],
      ['patient7@genecare.com', c4, +5, '09:00 AM', 'Early-onset Parkinson disease in father — evaluating LRRK2 G2019S variant risk.', 'Pending'],
      ['patient8@genecare.com', c5, +2, '03:00 PM', 'Partner carrier testing for cystic fibrosis (CFTR delta-F508) prior to conception.', 'Confirmed'],
      ['patient9@genecare.com', c6, +7, '11:00 AM', 'Gaucher disease type 1 in father — GBA variant cascade testing and enzyme review.', 'Pending'],
      ['patient10@genecare.com', c7, +4, '02:00 PM', 'Sickle cell disease in siblings — haemoglobinopathy carrier status and reproductive options.', 'Confirmed'],
      ['patient11@genecare.com', c3, +6, '04:00 PM', 'Familial hypercholesterolaemia — LDLR variant cascade testing from father.', 'Pending'],
      ['patient12@genecare.com', c7, +1, '09:00 AM', 'Sickle cell disease in brother — haemoglobin electrophoresis review and family planning.', 'Confirmed'],
      ['patient13@genecare.com', c5, +8, '10:00 AM', 'SMN1 deletion in father (SMA) — preconception carrier status and IVF options.', 'Pending'],
      ['patient14@genecare.com', c4, +10, '02:00 PM', 'Huntington disease in father (CAG >40) — predictive testing counselling session.', 'Confirmed'],
      ['patient15@genecare.com', c6, +5, '11:00 AM', 'FMR1 premutation in mother (FXTAS) — fragile X ovarian insufficiency and offspring risk.', 'Pending'],
    ];

    for (const [email, counselorObj, daysOffset, slot, reason, status] of demoAppts) {
      const pat = patientMap[email];
      if (!pat) continue;
      const existingAppt = await Appointment.findOne({ patient: pat._id });
      if (existingAppt) { skipped.appointments = (skipped.appointments || 0) + 1; continue; }
      const apptDate = new Date();
      apptDate.setDate(apptDate.getDate() + daysOffset);
      apptDate.setUTCHours(0, 0, 0, 0);
      await Appointment.create({
        patient: pat._id,
        counselor: counselorObj._id,
        appointmentDate: apptDate,
        timeSlot: slot,
        consultationReason: reason,
        status,
      });
      created.appointments = (created.appointments || 0) + 1;
    }

    // ────────────────────────────────────────────────────────────
    // 6. ENSURE UPLOADS DIRECTORY EXISTS
    // ────────────────────────────────────────────────────────────
    const uploadsDir2 = require('path').join(__dirname, '../uploads');
    if (!require('fs').existsSync(uploadsDir2)) {
      require('fs').mkdirSync(uploadsDir2, { recursive: true });
      console.log('[Seed] Created uploads directory.');
    }

    // ────────────────────────────────────────────────────────────
    // 7. SEED SUMMARY
    // ────────────────────────────────────────────────────────────
    const adminTotal = await User.countDocuments({ role: 'admin' });
    const counselorTotal = await Counselor.countDocuments();
    const patientTotal = await Patient.countDocuments();
    const familyTotal = await FamilyMember.countDocuments();
    const apptTotal = await Appointment.countDocuments();

    console.log('\n========================================================');
    console.log('[Seed SUCCESS] GeneCare database seeded successfully!');
    console.log('========================================================');
    console.log('\n── RECORDS CREATED THIS RUN ──');
    console.log(`  Users created     : ${created.users}`);
    console.log(`  Counselors created : ${created.counselors}`);
    console.log(`  Patients created  : ${created.patients}`);
    console.log(`  Family members    : ${created.familyMembers}`);
    console.log(`  Appointments      : ${created.appointments || 0}`);
    console.log('\n── RECORDS SKIPPED (already existed) ──');
    console.log(`  Users skipped     : ${skipped.users}`);
    console.log(`  Counselors skipped : ${skipped.counselors}`);
    console.log(`  Patients skipped  : ${skipped.patients}`);
    console.log(`  Family members    : ${skipped.familyMembers}`);
    console.log(`  Appointments      : ${skipped.appointments || 0}`);
    console.log('\n── TOTAL IN DATABASE NOW ──');
    console.log(`  Admin accounts    : ${adminTotal}  ← should be exactly 1`);
    console.log(`  Counselors        : ${counselorTotal}`);
    console.log(`  Patients          : ${patientTotal}`);
    console.log(`  Family members    : ${familyTotal}`);
    console.log(`  Appointments      : ${apptTotal}`);
    console.log('\n── DEMO LOGIN CREDENTIALS ─────────────────────────────');
    console.log('ADMIN:     admin@genecare.com          / Admin@123');
    console.log('COUNSELOR: sarah.jenkins@genecare.com  / Counselor@123');
    console.log('COUNSELOR: michael.vance@genecare.com  / Counselor@123');
    console.log('COUNSELOR: priya.sharma@genecare.com   / Counselor@123');
    console.log('COUNSELOR: james.okafor@genecare.com   / Counselor@123');
    console.log('COUNSELOR: elena.novak@genecare.com    / Counselor@123');
    console.log('COUNSELOR: lisa.tran@genecare.com      / Counselor@123');
    console.log('COUNSELOR: raj.patel@genecare.com      / Counselor@123');
    console.log('PATIENT:   patient1@genecare.com  …    / Patient@123');
    console.log('           patient15@genecare.com       / Patient@123');
    console.log('========================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]', error);
    process.exit(1);
  }
};

seedData();
