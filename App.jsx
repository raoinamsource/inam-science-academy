import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, Video, FileText, ClipboardCheck, User, Users, Shield, Phone,
  Mail, MapPin, Globe, Clock, CheckCircle, Lock, Unlock, Search,
  Filter, Award, GraduationCap, FlaskConical, Dna, Atom, Calendar,
  Bell, CreditCard, MessageCircle, LogOut, Menu, X, ChevronRight,
  ChevronLeft, Plus, Trash2, Edit, Settings, BarChart3, Sparkles,
  ExternalLink, Download, PlayCircle, AlertCircle, Check
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot
} from 'firebase/firestore';

// ---------------------------------------------------------------------------
// Centralized Academy Contact & Branding Configuration (Easy to Edit)
// ---------------------------------------------------------------------------
const CONFIG = {
  teacherName: 'Inam Ul Hassan Shakir',
  initials: 'IUH',
  phoneDisplay: '030444490509',
  whatsappNumber: '9230444490509', // International format for wa.me links (no + or spaces)
  email: 'raoinamulhasanshakir@gmail.com',
  location: 'Lahore, Pakistan',
  // Swap this URL with your hosted portrait (e.g., Firebase Storage or public/1000328115.jpg)
  teacherPhotoUrl: '1000328115.jpg',
};

// ---------------------------------------------------------------------------
// Firebase Initialization (Strict Environment Globals)
// ---------------------------------------------------------------------------
const firebaseConfig = typeof window !== 'undefined' && typeof window.__firebase_config !== 'undefined'
  ? JSON.parse(window.__firebase_config)
  : { apiKey: "demo-key", authDomain: "demo.firebaseapp.com", projectId: "demo-project" };

const appId = typeof (window as any).__app_id !== 'undefined'
  ? (window as any).__app_id
  : 'inam-science-academy';

let app: any, auth: any, db: any;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.warn('Firebase initialization warning:', err);
}

// ---------------------------------------------------------------------------
// Types & Interfaces
// ---------------------------------------------------------------------------
type Lang = 'en' | 'ur';
type Role = 'student' | 'parent' | 'admin';
type PageId =
  | 'home' | 'about' | 'courses' | 'live' | 'lectures' | 'materials'
  | 'tests' | 'admission' | 'fees' | 'blog' | 'contact'
  | 'student-dashboard' | 'parent-dashboard' | 'admin-dashboard';

interface Course {
  id: string;
  title: string;
  level: 'Matric' | 'Intermediate / FSc' | 'O-Level' | 'A-Level';
  subject: 'Chemistry' | 'Biology';
  duration: string;
  fee: string;
  schedule: string;
  description: string;
  outcomes: string[];
  syllabus: string[];
}

interface AdmissionRecord {
  id?: string;
  studentName: string;
  parentName: string;
  classLevel: string;
  subjects: string;
  schoolName: string;
  phone: string;
  whatsapp: string;
  email: string;
  timing: string;
  tuitionType: 'Online Group' | 'Individual 1-on-1';
  status: 'Pending' | 'Approved' | 'Contacted';
  createdAt: number;
}

interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: number;
}

interface TestResult {
  id?: string;
  userId: string;
  studentName: string;
  quizTitle: string;
  score: number;
  total: number;
  percentage: number;
  createdAt: number;
  hideOnLeaderboard?: boolean;
}

interface Announcement {
  id?: string;
  title: string;
  body: string;
  date: string;
  audience: 'All' | 'Students' | 'Parents';
}

interface LiveClassItem {
  id: string;
  title: string;
  subject: string;
  level: string;
  dayTime: string;
  platform: 'Zoom' | 'Google Meet';
  status: 'Upcoming' | 'Live Now' | 'Completed';
}

interface LectureItem {
  id: string;
  title: string;
  subject: 'Chemistry' | 'Biology' | 'General Science';
  chapter: string;
  duration: string;
  locked: boolean;
  level: string;
}

interface StudyMaterialItem {
  id: string;
  title: string;
  category:
    | 'Chapter-wise notes'
    | 'Solved exercises'
    | 'Past papers'
    | 'Important questions'
    | 'MCQs'
    | 'Practical guides'
    | 'Revision material';
  subject: string;
  level: string;
  format: string;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizSet {
  id: string;
  title: string;
  subject: string;
  durationSec: number;
  questions: QuizQuestion[];
}

interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  excerpt: string;
  content: string;
}

// ---------------------------------------------------------------------------
// Translations (English Default / Urdu RTL)
// ---------------------------------------------------------------------------
const UI_TEXT = {
  en: {
    brand: 'INAM UL HASSAN ACADEMY',
    tagline: 'Learn Science. Understand Concepts. Achieve Excellence.',
    nav: {
      home: 'Home',
      about: 'About Me',
      courses: 'Courses',
      live: 'Live Classes',
      lectures: 'Lectures',
      materials: 'Study Material',
      tests: 'Online Tests',
      admission: 'Admission',
      fees: 'Fees',
      blog: 'Blog',
      contact: 'Contact',
      student: 'Student Portal',
      parent: 'Parent Portal',
      admin: 'Admin',
    },
    cta: {
      joinLive: 'Join Online Classes',
      exploreCourses: 'Explore Courses',
      contactTeacher: 'Contact Teacher',
      enrollNow: 'Enroll Now',
      whatsapp: 'WhatsApp Us',
    },
    heroBadge: 'Lahore, Pakistan • Online Science Academy',
    heroTitle: 'Master Chemistry & Biology with Concept-Based Learning',
    heroSub:
      'Taught by Inam Ul Hassan Shakir (MSc Chemistry, B.Ed in Chemistry & Biology). Structured online classes for Matric, FSc, O-Level, and A-Level students.',
    langSwitch: 'اردو',
  },
  ur: {
    brand: 'انعام الحسن اکیڈمی',
    tagline: 'سائنس سیکھیں۔ تصورات سمجھیں۔ کامیابی حاصل کریں۔',
    nav: {
      home: 'ہوم',
      about: 'تعارف',
      courses: 'کورسز',
      live: 'لائیو کلاسز',
      lectures: 'ریکارڈڈ لیکچرز',
      materials: 'سٹڈی میٹریل',
      tests: 'آن لائن ٹیسٹ',
      admission: 'داخلہ',
      fees: 'فیس',
      blog: 'بلاگ',
      contact: 'رابطہ',
      student: 'سٹوڈنٹ پورٹل',
      parent: 'والدین پورٹل',
      admin: 'ایڈمن',
    },
    cta: {
      joinLive: 'آن لائن کلاسز جوائن کریں',
      exploreCourses: 'کورسز دیکھیں',
      contactTeacher: 'استاد سے رابطہ',
      enrollNow: 'داخلہ لیں',
      whatsapp: 'واٹس ایپ رابطہ',
    },
    heroBadge: 'لاہور، پاکستان • آن لائن سائنس اکیڈمی',
    heroTitle: 'مضبوط تصورات کے ساتھ کیمسٹری اور بیالوجی میں مہارت حاصل کریں',
    heroSub:
      'انعام الحسن شاکر (ایم ایس سی کیمسٹری، بی ایڈ کیمسٹری اینڈ بیالوجی) کی زیر نگرانی میٹرک، ایف ایس سی، او لیول اور اے لیول کے لیے آن لائن کلاسز۔',
    langSwitch: 'English',
  },
};

// ---------------------------------------------------------------------------
// Pre-Seeded Academic Catalog (No Invented Achievements / Awards)
// ---------------------------------------------------------------------------
const INITIAL_COURSES: Course[] = [
  {
    id: 'c-9-chem',
    title: '9th Chemistry',
    level: 'Matric',
    subject: 'Chemistry',
    duration: 'Academic Session (9 Months)',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon, Wed, Fri • [Time Placeholder]',
    description: 'Comprehensive conceptual coverage of Matric Part-I Chemistry with numericals, board paper patterns, and regular chapter tests.',
    outcomes: ['Master atomic structure & periodic trends', 'Solve stoichiometry & solution numericals confidently', 'Prepare structured board-exam answers'],
    syllabus: ['Fundamentals of Chemistry', 'Structure of Atoms', 'Periodic Table & Periodicity', 'Structure of Molecules', 'Physical States of Matter', 'Solutions', 'Electrochemistry', 'Chemical Reactivity'],
  },
  {
    id: 'c-10-chem',
    title: '10th Chemistry',
    level: 'Matric',
    subject: 'Chemistry',
    duration: 'Academic Session (9 Months)',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Tue, Thu, Sat • [Time Placeholder]',
    description: 'Thorough preparation for Matric Part-II Chemistry including chemical equilibrium, organic chemistry basics, and environmental chemistry.',
    outcomes: ['Understand acids, bases, salts & pH calculations', 'Learn organic nomenclature and functional groups', 'Practice past paper MCQs and short questions'],
    syllabus: ['Chemical Equilibrium', 'Acids, Bases and Salts', 'Organic Chemistry', 'Hydrocarbons', 'Biochemistry', 'Environmental Chemistry I & II', 'Chemical Industries'],
  },
  {
    id: 'c-11-chem',
    title: '1st Year Chemistry',
    level: 'Intermediate / FSc',
    subject: 'Chemistry',
    duration: 'Academic Session (10 Months)',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon–Thu • [Time Placeholder]',
    description: 'In-depth FSc Part-I Chemistry focusing on core concepts, thermodynamics, bonding theories, and problem-solving techniques.',
    outcomes: ['Build strong foundations for 2nd Year & entry tests', 'Master chemical bonding, gases & thermochemistry', 'Develop analytical problem-solving speed'],
    syllabus: ['Basic Concepts', 'Experimental Techniques', 'Gases', 'Liquids & Solids', 'Atomic Structure', 'Chemical Bonding', 'Thermochemistry', 'Chemical Equilibrium', 'Solutions', 'Electrochemistry', 'Reaction Kinetics'],
  },
  {
    id: 'c-12-chem',
    title: '2nd Year Chemistry',
    level: 'Intermediate / FSc',
    subject: 'Chemistry',
    duration: 'Academic Session (10 Months)',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon–Thu • [Time Placeholder]',
    description: 'Complete FSc Part-II Chemistry covering inorganic periods/groups and detailed organic reaction mechanisms with conversions.',
    outcomes: ['Master organic reaction mechanisms & conversions', 'Understand periodic trends of s, p, d-block elements', 'Practice structured long questions and MCQs'],
    syllabus: ['Periodic Classification', 's-Block & p-Block Elements', 'Transition Elements', 'Fundamental Principles of Organic Chemistry', 'Aliphatic & Aromatic Hydrocarbons', 'Alkyl Halides', 'Alcohols, Phenols & Ethers', 'Aldehydes & Ketones', 'Carboxylic Acids', 'Macromolecules'],
  },
  {
    id: 'c-9-bio',
    title: '9th Biology',
    level: 'Matric',
    subject: 'Biology',
    duration: 'Academic Session (9 Months)',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Tue, Thu, Sat • [Time Placeholder]',
    description: 'Clear, diagram-supported teaching of Matric Part-I Biology designed to help students retain key definitions and biological processes.',
    outcomes: ['Draw and label key cell & tissue diagrams', 'Understand enzymes, bioenergetics & nutrition', 'Write high-scoring short & long responses'],
    syllabus: ['Introduction to Biology', 'Solving a Biological Problem', 'Biodiversity', 'Cells and Tissues', 'Cell Cycle', 'Enzymes', 'Bioenergetics', 'Nutrition', 'Transport'],
  },
  {
    id: 'c-10-bio',
    title: '10th Biology',
    level: 'Matric',
    subject: 'Biology',
    duration: 'Academic Session (9 Months)',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon, Wed, Fri • [Time Placeholder]',
    description: 'Structured Matric Part-II Biology course covering human physiology, genetics, biotechnology, and ecology with revision tests.',
    outcomes: ['Explain coordination, homeostasis & inheritance', 'Understand DNA replication & Mendelian genetics', 'Score confidently on objective & subjective sections'],
    syllabus: ['Gaseous Exchange', 'Homeostasis', 'Coordination & Control', 'Support & Movement', 'Reproduction', 'Inheritance', 'Man & His Environment', 'Biotechnology', 'Pharmacology'],
  },
  {
    id: 'c-fsc-bio',
    title: 'FSc Biology',
    level: 'Intermediate / FSc',
    subject: 'Biology',
    duration: 'Part-I & Part-II Tracks',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon–Thu • [Time Placeholder]',
    description: 'Concept-driven Intermediate Biology classes emphasizing biological mechanisms, physiological pathways, and exam-oriented revision.',
    outcomes: ['Connect cellular biology to human systems', 'Analyze genetics & evolution questions clearly', 'Build strong MCQ accuracy through chapter quizzes'],
    syllabus: ['Biological Molecules', 'Enzymes & Cell', 'Bioenergetics', 'Homeostasis & Coordination', 'Reproduction', 'Chromosomes & DNA', 'Evolution & Ecosystem'],
  },
  {
    id: 'c-olevel-chem',
    title: 'O-Level Chemistry',
    level: 'O-Level',
    subject: 'Chemistry',
    duration: 'Syllabus-Based Track',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Conceptual O-Level Chemistry tuition focused on exam-style structured questions, moles, energetics, and organic chemistry.',
    outcomes: ['Master stoichiometric mole calculations', 'Interpret electrolysis, energetics & rate graphs', 'Practice past paper marking scheme keywords'],
    syllabus: ['States of Matter', 'Atoms, Elements & Compounds', 'Stoichiometry', 'Electrochemistry', 'Chemical Energetics', 'Chemical Reactions', 'Acids, Bases & Salts', 'Periodic Table', 'Metals', 'Organic Chemistry'],
  },
  {
    id: 'c-olevel-bio',
    title: 'O-Level Biology',
    level: 'O-Level',
    subject: 'Biology',
    duration: 'Syllabus-Based Track',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Interactive O-Level Biology lessons focusing on core biological concepts, data analysis questions, and ATP (Alternative to Practical) prep.',
    outcomes: ['Interpret experimental & data-based questions', 'Use precise scientific terminology in answers', 'Prepare effectively for Paper 1, 2 & ATP'],
    syllabus: ['Cell Structure & Organisation', 'Movement of Substances', 'Biological Molecules', 'Enzymes', 'Plant & Human Nutrition', 'Transport', 'Respiration & Gas Exchange', 'Coordination & Response', 'Inheritance', 'Ecosystems'],
  },
  {
    id: 'c-alevel-chem',
    title: 'A-Level Chemistry',
    level: 'A-Level',
    subject: 'Chemistry',
    duration: 'AS & A2 Tracks',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Analytical A-Level Chemistry covering physical, inorganic, and organic chemistry with mechanistic clarity and past paper practice.',
    outcomes: ['Master reaction mechanisms & synthesis routes', 'Solve equilibria, kinetics & enthalpy problems', 'Analyze spectroscopy & analytical data'],
    syllabus: ['Atomic Structure', 'Chemical Bonding', 'Enthalpy & Entropy', 'Reaction Kinetics', 'Equilibria', 'Group 2 & 17 Elements', 'Organic Synthesis & Mechanisms', 'Electrochemistry & Transition Elements'],
  },
  {
    id: 'c-alevel-bio',
    title: 'A-Level Biology',
    level: 'A-Level',
    subject: 'Biology',
    duration: 'AS & A2 Tracks',
    fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Detailed A-Level Biology tuition focused on molecular biology, physiological regulation, genetics, and structured exam responses.',
    outcomes: ['Understand biochemical pathways in depth', 'Evaluate experimental designs and data tables', 'Develop concise, mark-scheme-aligned explanations'],
    syllabus: ['Cell Structure & Microscopy', 'Biological Molecules', 'Enzymes', 'Cell Membranes & Transport', 'Mitotic Cell Cycle', 'Nucleic Acids & Protein Synthesis', 'Gas Exchange & Transport', 'Energy & Respiration', 'Photosynthesis', 'Inherited Change'],
  },
];

const INITIAL_LIVE_CLASSES: LiveClassItem[] = [
  { id: 'l1', title: '9th Chemistry – Periodic Trends & Shielding Effect', subject: 'Chemistry', level: 'Matric (9th)', dayTime: 'Today • 4:00 PM PKT (Placeholder)', platform: 'Zoom', status: 'Upcoming' },
  { id: 'l2', title: '1st Year Chemistry – Hybridization (sp, sp2, sp3)', subject: 'Chemistry', level: 'FSc Part-I', dayTime: 'Today • 5:30 PM PKT (Placeholder)', platform: 'Google Meet', status: 'Live Now' },
  { id: 'l3', title: 'O-Level Biology – Osmosis & Active Transport Past Papers', subject: 'Biology', level: 'O-Level', dayTime: 'Tomorrow • 4:30 PM PKT (Placeholder)', platform: 'Zoom', status: 'Upcoming' },
  { id: 'l4', title: '2nd Year Chemistry – Aldehydes & Ketones Reactions', subject: 'Chemistry', level: 'FSc Part-II', dayTime: 'Tomorrow • 6:30 PM PKT (Placeholder)', platform: 'Google Meet', status: 'Upcoming' },
];

const INITIAL_LECTURES: LectureItem[] = [
  { id: 'v1', title: 'Introduction to Mole Concept & Avogadro Number', subject: 'Chemistry', chapter: 'Chapter 1: Fundamentals', duration: '28:15', locked: false, level: '9th / FSc' },
  { id: 'v2', title: 'Bohr Atomic Model vs Quantum Numbers', subject: 'Chemistry', chapter: 'Chapter 2: Atomic Structure', duration: '35:40', locked: true, level: '1st Year' },
  { id: 'v3', title: 'Enzyme Action: Lock & Key vs Induced Fit Model', subject: 'Biology', chapter: 'Chapter 3: Enzymes', duration: '24:10', locked: false, level: '9th / FSc' },
  { id: 'v4', title: 'SN1 vs SN2 Nucleophilic Substitution Mechanisms', subject: 'Chemistry', chapter: 'Chapter 10: Alkyl Halides', duration: '42:05', locked: true, level: '2nd Year / A-Level' },
  { id: 'v5', title: 'Structure of Nephron & Osmoregulation', subject: 'Biology', chapter: 'Chapter 11: Homeostasis', duration: '31:20', locked: true, level: '10th / FSc' },
  { id: 'v6', title: 'How to Balance Chemical Equations Easily', subject: 'General Science', chapter: 'Foundation Series', duration: '19:45', locked: false, level: 'All Levels' },
];

const INITIAL_MATERIALS: StudyMaterialItem[] = [
  { id: 'm1', title: '9th Chemistry Ch. 1 – Fundamentals Notes', category: 'Chapter-wise notes', subject: 'Chemistry', level: '9th', format: 'PDF' },
  { id: 'm2', title: '1st Year Chemistry – Numericals Solved Exercises', category: 'Solved exercises', subject: 'Chemistry', level: '11th', format: 'PDF' },
  { id: 'm3', title: 'Lahore Board Past Papers Compilation (Sample Index)', category: 'Past papers', subject: 'Chemistry & Biology', level: 'Matric / FSc', format: 'PDF' },
  { id: 'm4', title: 'Organic Chemistry Conversions – Important Questions', category: 'Important questions', subject: 'Chemistry', level: '12th', format: 'PDF' },
  { id: 'm5', title: 'O-Level Biology – Cell Structure MCQ Bank', category: 'MCQs', subject: 'Biology', level: 'O-Level', format: 'PDF' },
  { id: 'm6', title: 'Titration & Salt Analysis Practical Guide', category: 'Practical guides', subject: 'Chemistry', level: 'FSc / O-Level', format: 'PDF' },
  { id: 'm7', title: 'Periodic Table & Formulas One-Page Revision Sheet', category: 'Revision material', subject: 'Chemistry', level: 'All Levels', format: 'PDF' },
];

const QUIZ_SETS: QuizSet[] = [
  {
    id: 'q-chem-basics',
    title: 'Chemistry Fundamentals Quiz (Ch. 1)',
    subject: 'Chemistry',
    durationSec: 180,
    questions: [
      {
        id: 1,
        question: 'What is the value of Avogadro’s number?',
        options: ['6.022 × 10²³', '3.0 × 10⁸', '1.602 × 10⁻¹⁹', '6.626 × 10⁻³⁴'],
        correctIndex: 0,
        explanation: 'One mole of any substance contains approximately 6.022 × 10²³ particles.',
      },
      {
        id: 2,
        question: 'Which subatomic particle carries a negative charge?',
        options: ['Proton', 'Neutron', 'Electron', 'Nucleon'],
        correctIndex: 2,
        explanation: 'Electrons orbit the nucleus and carry a single negative charge (-1).',
      },
      {
        id: 3,
        question: 'The molecular mass of H₂O (H=1, O=16) is:',
        options: ['17 amu', '18 amu', '20 amu', '16 amu'],
        correctIndex: 1,
        explanation: '2(1) + 16 = 18 amu.',
      },
      {
        id: 4,
        question: 'Which branch of chemistry deals with carbon compounds?',
        options: ['Inorganic Chemistry', 'Physical Chemistry', 'Organic Chemistry', 'Analytical Chemistry'],
        correctIndex: 2,
        explanation: 'Organic chemistry focuses on hydrocarbons and their derivatives.',
      },
      {
        id: 5,
        question: 'As you move from left to right across a period, atomic radius generally:',
        options: ['Increases', 'Decreases', 'Remains constant', 'Doubles'],
        correctIndex: 1,
        explanation: 'Nuclear charge increases while electrons enter the same shell, pulling electrons closer.',
      },
    ],
  },
  {
    id: 'q-bio-cells',
    title: 'Cell Biology & Enzymes Quiz',
    subject: 'Biology',
    durationSec: 180,
    questions: [
      {
        id: 1,
        question: 'Which organelle is known as the powerhouse of the cell?',
        options: ['Ribosome', 'Golgi apparatus', 'Mitochondrion', 'Lysosome'],
        correctIndex: 2,
        explanation: 'Mitochondria generate ATP through cellular respiration.',
      },
      {
        id: 2,
        question: 'Enzymes are chemically composed primarily of:',
        options: ['Lipids', 'Proteins', 'Carbohydrates', 'Minerals'],
        correctIndex: 1,
        explanation: 'Most enzymes are globular proteins that act as biological catalysts.',
      },
      {
        id: 3,
        question: 'The process of water movement across a semi-permeable membrane is called:',
        options: ['Active transport', 'Osmosis', 'Endocytosis', 'Transpiration'],
        correctIndex: 1,
        explanation: 'Osmosis is the net diffusion of water from higher to lower water potential.',
      },
      {
        id: 4,
        question: 'Which organelle is responsible for protein synthesis?',
        options: ['Ribosome', 'Vacuole', 'Centriole', 'Plastid'],
        correctIndex: 0,
        explanation: 'Ribosomes translate mRNA into polypeptide chains.',
      },
    ],
  },
];

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'b1',
    title: 'How to Master Organic Chemistry Reaction Mechanisms Without Memorizing',
    category: 'Chemistry Concepts',
    readTime: '5 min read',
    date: 'Sample Article',
    excerpt: 'Learn how understanding electronegativity, nucleophiles, and electrophiles turns organic reactions into logical steps.',
    content: 'Organic chemistry becomes manageable when students stop rote-memorizing equations and start tracking electron flow. Always identify the electron-rich site (nucleophile) and the electron-deficient site (electrophile). Practice drawing curved arrows step by step for SN1, SN2, and elimination reactions.',
  },
  {
    id: 'b2',
    title: 'Effective Study Techniques for Matric & FSc Board Examinations',
    category: 'Exam Preparation',
    readTime: '4 min read',
    date: 'Sample Article',
    excerpt: 'A practical weekly revision schedule combining active recall, past paper practice, and timed MCQ drills.',
    content: 'Consistent weekly revision beats last-minute cramming. Divide your week into three blocks: concept learning, written short-question practice, and timed objective quizzes. Maintain a mistake notebook for numericals and definitions you miss during tests.',
  },
  {
    id: 'b3',
    title: 'Understanding Osmosis, Diffusion & Active Transport in Biology',
    category: 'Biology Explanations',
    readTime: '4 min read',
    date: 'Sample Article',
    excerpt: 'A clear comparison table and real-life examples to help O-Level and Matric students answer data-based questions.',
    content: 'Diffusion moves particles down a concentration gradient without energy. Osmosis is specific to water across a partially permeable membrane. Active transport requires ATP energy to move ions or molecules against a concentration gradient.',
  },
  {
    id: 'b4',
    title: 'Science Career Pathways After FSc Pre-Medical & Pre-Engineering',
    category: 'Career Guidance',
    readTime: '6 min read',
    date: 'Sample Article',
    excerpt: 'Explore degree options in chemistry, biotechnology, pharmacy, medicine, materials science, and education.',
    content: 'Strong fundamentals in Chemistry and Biology open doors beyond traditional tracks. Students can exploreBS Chemistry, Biochemistry, Biotechnology, Pharmacy (Pharm-D), Environmental Science, Food Science, and Science Education.',
  },
];

// ---------------------------------------------------------------------------
// Main Application Component
// ---------------------------------------------------------------------------
export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [page, setPage] = useState<PageId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth & Role State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState<Role>('student');
  const [studentNameProfile, setStudentNameProfile] = useState('Student Account');
  const [photoError, setPhotoError] = useState(false);

  // Toast Notifications (No alert/confirm!)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);
  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Data States (Firestore + fallback)
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [admissions, setAdmissions] = useState<AdmissionRecord[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: 'a1',
      title: 'Welcome to the New Online Session',
      body: 'Admissions are open for Matric, FSc, O-Level, and A-Level Chemistry & Biology classes. Submit the Online Admission form for class timings.',
      date: '2026',
      audience: 'All',
    },
  ]);

  // Filters & Search
  const [courseFilterLevel, setCourseFilterLevel] = useState<string>('All');
  const [courseFilterSubject, setCourseFilterSubject] = useState<string>('All');
  const [lectureSearch, setLectureSearch] = useState('');
  const [lectureSubject, setLectureSubject] = useState<string>('All');
  const [materialCategory, setMaterialCategory] = useState<string>('All');
  const [reminders, setReminders] = useState<Record<string, boolean>>({});
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);

  // Quiz State
  const [activeQuiz, setActiveQuiz] = useState<QuizSet | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizTimeLeft, setQuizTimeLeft] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [hideOnBoard, setHideOnBoard] = useState(false);

  // Forms State
  const [admissionForm, setAdmissionForm] = useState<Omit<AdmissionRecord, 'status' | 'createdAt'>>({
    studentName: '',
    parentName: '',
    classLevel: '9th Class (Matric)',
    subjects: 'Chemistry',
    schoolName: '',
    phone: '',
    whatsapp: '',
    email: '',
    timing: 'Evening (4:00 PM - 7:00 PM)',
    tuitionType: 'Online Group',
  });
  const [admissionSubmitted, setAdmissionSubmitted] = useState(false);

  const [contactForm, setContactForm] = useState<Omit<ContactMessage, 'createdAt'>>({
    name: '', email: '', phone: '', subject: '', message: '',
  });

  // Admin Tab & New Announcement/Course
  const [adminTab, setAdminTab] = useState<'overview' | 'admissions' | 'courses' | 'announcements' | 'messages' | 'integrations'>('overview');
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', body: '', audience: 'All' as 'All' | 'Students' | 'Parents' });

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ur';

  // -------------------------------------------------------------------------
  // 1. Firebase Authentication Initialization
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const initAuth = async () => {
      try {
       const token = window.__initial_auth_token;
        if (typeof token !== 'undefined' && token) {
          await signInWithCustomToken(auth, token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth initialization fallback:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // -------------------------------------------------------------------------
  // 2. Firestore Listeners (Public & Private strict paths)
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!user || !db) return;

    const admRef = collection(db, 'artifacts', appId, 'public', 'data', 'admissions');
    const unsubAdm = onSnapshot(
      admRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as AdmissionRecord) }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAdmissions(list);
      },
      (err) => console.warn('Admissions read error:', err)
    );

    const annRef = collection(db, 'artifacts', appId, 'public', 'data', 'announcements');
    const unsubAnn = onSnapshot(
      annRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Announcement) }));
        if (list.length > 0) setAnnouncements(list);
      },
      (err) => console.warn('Announcements read error:', err)
    );

    const msgRef = collection(db, 'artifacts', appId, 'public', 'data', 'contacts');
    const unsubMsg = onSnapshot(
      msgRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as ContactMessage) }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setContactMessages(list);
      },
      (err) => console.warn('Contacts read error:', err)
    );

    const testRef = collection(db, 'artifacts', appId, 'public', 'data', 'test_results');
    const unsubTests = onSnapshot(
      testRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as TestResult) }));
        list.sort((a, b) => (b.percentage || 0) - (a.percentage || 0));
        setTestResults(list);
      },
      (err) => console.warn('Test results read error:', err)
    );

    return () => {
      unsubAdm();
      unsubAnn();
      unsubMsg();
      unsubTests();
    };
  }, [user]);

  // -------------------------------------------------------------------------
  // 3. Quiz Timer Logic
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!activeQuiz || quizFinished) return;
    if (quizTimeLeft <= 0) {
      finishQuiz();
      return;
    }
    const timer = setInterval(() => setQuizTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, quizFinished, quizTimeLeft]);

  const startQuiz = (quiz: QuizSet) => {
    setActiveQuiz(quiz);
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizTimeLeft(quiz.durationSec);
    setQuizFinished(false);
  };

  const finishQuiz = async () => {
    if (!activeQuiz) return;
    setQuizFinished(true);
    let score = 0;
    activeQuiz.questions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const total = activeQuiz.questions.length;
    const percentage = Math.round((score / total) * 100);
    const result: TestResult = {
      userId: user?.uid || 'local-user',
      studentName: studentNameProfile || 'Student',
      quizTitle: activeQuiz.title,
      score,
      total,
      percentage,
      createdAt: Date.now(),
      hideOnLeaderboard: hideOnBoard,
    };
    setTestResults((prev) => [result, ...prev]);
    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'test_results'), result);
        showToast('Quiz submitted and saved to your progress report!');
      } catch (err) {
        console.warn('Quiz save warning:', err);
      }
    } else {
      showToast('Quiz completed! Instant results shown below.');
    }
  };

  // -------------------------------------------------------------------------
  // Form Submit Handlers
  // -------------------------------------------------------------------------
  const handleAdmissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admissionForm.studentName || !admissionForm.phone) {
      showToast('Please enter student name and contact number.', 'error');
      return;
    }
    const record: AdmissionRecord = {
      ...admissionForm,
      status: 'Pending',
      createdAt: Date.now(),
    };
    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'admissions'), record);
      } catch (err) {
        console.warn('Admission save warning:', err);
      }
    }
    setAdmissions((prev) => [{ ...record, id: `local-${Date.now()}` }, ...prev]);
    setAdmissionSubmitted(true);
    showToast('Admission application submitted successfully!');
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.message) {
      showToast('Please fill in your name and message.', 'error');
      return;
    }
    const msg: ContactMessage = { ...contactForm, createdAt: Date.now() };
    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'contacts'), msg);
      } catch (err) {
        console.warn('Contact save warning:', err);
      }
    }
    setContactMessages((prev) => [{ ...msg, id: `local-${Date.now()}` }, ...prev]);
    setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
    showToast('Message sent! We will respond shortly.');
  };

  const updateAdmissionStatus = async (id: string, status: AdmissionRecord['status']) => {
    setAdmissions((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (user && db && !id.startsWith('local-')) {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'admissions', id), { status });
      } catch (err) {
        console.warn('Status update warning:', err);
      }
    }
    showToast(`Application marked as ${status}`);
  };

  const addAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.title || !newAnnouncement.body) return;
    const item: Announcement = {
      title: newAnnouncement.title,
      body: newAnnouncement.body,
      audience: newAnnouncement.audience,
      date: new Date().toLocaleDateString(),
    };
    if (user && db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'announcements'), item);
      } catch (err) {
        console.warn('Announcement error:', err);
      }
    }
    setAnnouncements((prev) => [{ ...item, id: `local-${Date.now()}` }, ...prev]);
    setNewAnnouncement({ title: '', body: '', audience: 'All' });
    showToast('Announcement published!');
  };

  // Filtered Lists
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const okLevel = courseFilterLevel === 'All' || c.level === courseFilterLevel;
      const okSub = courseFilterSubject === 'All' || c.subject === courseFilterSubject;
      return okLevel && okSub;
    });
  }, [courses, courseFilterLevel, courseFilterSubject]);

  const filteredLectures = useMemo(() => {
    return INITIAL_LECTURES.filter((l) => {
      const okSub = lectureSubject === 'All' || l.subject === lectureSubject;
      const okSearch =
        l.title.toLowerCase().includes(lectureSearch.toLowerCase()) ||
        l.chapter.toLowerCase().includes(lectureSearch.toLowerCase());
      return okSub && okSearch;
    });
  }, [lectureSubject, lectureSearch]);

  const filteredMaterials = useMemo(() => {
    return INITIAL_MATERIALS.filter(
      (m) => materialCategory === 'All' || m.category === materialCategory
    );
  }, [materialCategory]);

  const navigateTo = (target: PageId) => {
    setPage(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // -------------------------------------------------------------------------
  // Render Navigation Bar
  // -------------------------------------------------------------------------
  const primaryNav: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'courses', label: t.nav.courses },
    { id: 'live', label: t.nav.live },
    { id: 'lectures', label: t.nav.lectures },
    { id: 'materials', label: t.nav.materials },
    { id: 'tests', label: t.nav.tests },
    { id: 'admission', label: t.nav.admission },
    { id: 'fees', label: t.nav.fees },
    { id: 'blog', label: t.nav.blog },
    { id: 'contact', label: t.nav.contact },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans"
    >
      {/* Top Announcement / Identity Bar */}
      <div className="bg-[#0B1F3A] text-white text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
              <MapPin className="w-3.5 h-3.5" /> Lahore, Pakistan
            </span>
            <span className="hidden sm:inline text-white/70">•</span>
            <span className="hidden sm:inline text-emerald-300">
              {t.tagline}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigateTo('student-dashboard')}
              className="hover:text-emerald-300 transition flex items-center gap-1"
            >
              <User className="w-3.5 h-3.5" /> {t.nav.student}
            </button>
            <button
              onClick={() => navigateTo('parent-dashboard')}
              className="hover:text-emerald-300 transition flex items-center gap-1"
            >
              <Users className="w-3.5 h-3.5" /> {t.nav.parent}
            </button>
            <button
              onClick={() => navigateTo('admin-dashboard')}
              className="hover:text-amber-300 transition flex items-center gap-1 text-amber-300 font-medium"
            >
              <Shield className="w-3.5 h-3.5" /> {t.nav.admin}
            </button>
            <button
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1 transition"
            >
              <Globe className="w-3 h-3" /> {t.langSwitch}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#059669] flex items-center justify-center text-white shadow-md">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base text-[#0B1F3A] leading-tight tracking-tight">
                {t.brand}
              </div>
              <div className="text-[10px] sm:text-[11px] text-emerald-700 font-medium">
                Inam Ul Hassan Shakir • MSc Chemistry, B.Ed
              </div>
            </div>
          </button>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {primaryNav.slice(0, 7).map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  page === item.id
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => navigateTo('admission')}
              className="ml-2 bg-[#059669] hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold shadow-sm transition"
            >
              {t.nav.admission}
            </button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-[#0B1F3A] hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Secondary subtle desktop sub-nav for Fees, Blog, Contact */}
        <div className="hidden lg:block bg-slate-50 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-end gap-5 text-xs font-medium text-slate-600">
            <button onClick={() => navigateTo('fees')} className={`hover:text-[#059669] ${page === 'fees' ? 'text-[#059669] font-bold' : ''}`}>
              {t.nav.fees}
            </button>
            <button onClick={() => navigateTo('blog')} className={`hover:text-[#059669] ${page === 'blog' ? 'text-[#059669] font-bold' : ''}`}>
              {t.nav.blog}
            </button>
            <button onClick={() => navigateTo('contact')} className={`hover:text-[#059669] ${page === 'contact' ? 'text-[#059669] font-bold' : ''}`}>
              {t.nav.contact}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 grid grid-cols-2 gap-2 shadow-lg">
            {primaryNav.map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                  page === item.id
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-50 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 right-4 z-50 max-w-sm animate-bounce">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl text-white text-sm font-medium flex items-center gap-2 ${
              toast.type === 'error'
                ? 'bg-red-600'
                : toast.type === 'info'
                ? 'bg-[#0B1F3A]'
                : 'bg-[#059669]'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {/* =============================================================== */}
        {/* 1. HOME PAGE                                                    */}
        {/* =============================================================== */}
        {page === 'home' && (
          <div>
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-[#0B1F3A] via-[#102d54] to-[#083c34] text-white overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-12 gap-10 items-center">
                <div className="md:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 text-amber-300 px-3.5 py-1.5 rounded-full text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" /> {t.heroBadge}
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight font-serif tracking-tight">
                    {t.heroTitle}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
                    {t.heroSub}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => navigateTo('admission')}
                      className="bg-[#059669] hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition flex items-center gap-2"
                    >
                      {t.cta.joinLive} <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigateTo('courses')}
                      className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-6 py-3 rounded-xl font-semibold transition"
                    >
                      {t.cta.exploreCourses}
                    </button>
                    <button
                      onClick={() => navigateTo('contact')}
                      className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 px-6 py-3 rounded-xl font-semibold transition"
                    >
                      {t.cta.contactTeacher}
                    </button>
                  </div>
                </div>
                {/* Teacher Profile Card */}
                <div className="md:col-span-5">
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl">
                    <div className="w-36 h-36 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-emerald-500/40 to-amber-400/30 border-4 border-amber-400/80 ring-4 ring-emerald-500/30 flex items-center justify-center mb-4 shadow-xl">
                      {!photoError && CONFIG.teacherPhotoUrl ? (
                        <img
                          src={CONFIG.teacherPhotoUrl}
                          alt={CONFIG.teacherName}
                          onError={() => setPhotoError(true)}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="text-3xl font-extrabold text-white tracking-wider">
                          {CONFIG.initials}
                        </span>
                      )}
                    </div>
                    <div className="text-center space-y-1">
                      <h2 className="text-xl font-bold text-white">{CONFIG.teacherName}</h2>
                      <p className="text-emerald-300 text-sm font-medium">
                        MSc Chemistry • B.Ed (Chemistry & Biology)
                      </p>
                      <p className="text-slate-300 text-xs">
                        Experienced Science & Chemistry Educator • {CONFIG.location}
                      </p>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="bg-white/10 rounded-xl p-3 text-center">
                        <div className="font-bold text-amber-300">Matric & FSc</div>
                        <div className="text-slate-200 mt-0.5">9th, 10th, 1st & 2nd Year</div>
                      </div>
                      <div className="bg-white/10 rounded-xl p-3 text-center">
                        <div className="font-bold text-amber-300">O & A-Level</div>
                        <div className="text-slate-200 mt-0.5">Chemistry & Biology</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Main Subjects */}
            <section className="max-w-7xl mx-auto px-4 py-14">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-emerald-700 font-semibold text-xs uppercase tracking-wider">Core Disciplines</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 font-serif">
                  Main Subjects Taught
                </h2>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Chemistry',
                    icon: FlaskConical,
                    color: 'from-[#0B1F3A] to-blue-900',
                    desc: 'Organic, Inorganic, and Physical Chemistry with numericals, mechanisms, and board/O/A-Level past paper focus.',
                  },
                  {
                    title: 'Biology',
                    icon: Dna,
                    color: 'from-[#059669] to-teal-700',
                    desc: 'Cell biology, human physiology, genetics, and ecology taught with clear diagrams and structured answer techniques.',
                  },
                  {
                    title: 'General Science',
                    icon: Atom,
                    color: 'from-amber-600 to-amber-500',
                    desc: 'Strong conceptual foundations for school-level science learners preparing for Matric and O-Level tracks.',
                  },
                ].map((sub) => (
                  <div
                    key={sub.title}
                    className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition"
                  >
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${sub.color} text-white flex items-center justify-center mb-4`}>
                      <sub.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0B1F3A] mb-2">{sub.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{sub.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Why Learn With Me */}
            <section className="bg-white border-y border-slate-200 py-14">
              <div className="max-w-7xl mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-emerald-700 font-semibold text-xs uppercase tracking-wider">Teaching Approach</span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 font-serif">
                    Why Learn With Inam Ul Hassan Shakir?
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[
                    { title: 'Concept Clarity First', desc: 'Focus on understanding the "why" behind every chemical reaction and biological process.' },
                    { title: 'Structured Syllabus Pacing', desc: 'Planned chapter-by-chapter timelines aligned with Matric, FSc, O-Level, and A-Level exams.' },
                    { title: 'Regular Testing & Feedback', desc: 'Interactive online MCQ tests and written assessments to track steady academic progress.' },
                    { title: 'Parent & Student Visibility', desc: 'Dedicated dashboards for attendance, announcements, and test result monitoring.' },
                  ].map((item) => (
                    <div key={item.title} className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                      <CheckCircle className="w-6 h-6 text-[#059669] mb-3" />
                      <h3 className="font-bold text-[#0B1F3A] text-sm mb-1.5">{item.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Featured Courses */}
            <section className="max-w-7xl mx-auto px-4 py-14">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-emerald-700 font-semibold text-xs uppercase tracking-wider">Academic Programs</span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 font-serif">
                    Featured Courses
                  </h2>
                </div>
                <button
                  onClick={() => navigateTo('courses')}
                  className="text-sm font-semibold text-[#059669] hover:underline flex items-center gap-1"
                >
                  View all 11 courses <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {courses.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-block bg-emerald-50 text-[#059669] text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-2">
                        {c.level}
                      </span>
                      <h3 className="font-bold text-[#0B1F3A] text-lg">{c.title}</h3>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-3">{c.description}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedCourse(c);
                        navigateTo('courses');
                      }}
                      className="mt-4 w-full py-2 rounded-lg bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-semibold transition"
                    >
                      View Syllabus & Enroll
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Sample Testimonials (Clearly Labeled Placeholder) */}
            <section className="bg-[#0B1F3A] text-white py-14">
              <div className="max-w-7xl mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-8">
                  <span className="inline-block bg-amber-400/20 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full mb-2">
                    Sample Content — Placeholder Until Real Testimonials Are Added
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold font-serif">
                    Student & Parent Feedback
                  </h2>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  {[
                    { label: 'Sample Testimonial #1', quote: 'Placeholder for future verified student feedback on concept clarity and online Chemistry lessons.' },
                    { label: 'Sample Testimonial #2', quote: 'Placeholder for future verified parent feedback on regular testing and attendance updates.' },
                    { label: 'Sample Testimonial #3', quote: 'Placeholder for future verified O/A-Level or FSc student review.' },
                  ].map((item) => (
                    <div key={item.label} className="bg-white/10 border border-white/15 rounded-2xl p-6">
                      <p className="text-sm text-slate-200 italic leading-relaxed">“{item.quote}”</p>
                      <div className="mt-4 text-xs font-semibold text-amber-300">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =============================================================== */}
        {/* 2. ABOUT ME                                                     */}
        {/* =============================================================== */}
        {page === 'about' && (
          <section className="max-w-5xl mx-auto px-4 py-12 space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="w-40 h-40 rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B1F3A] to-[#059669] border-4 border-amber-400/80 ring-4 ring-emerald-500/20 flex items-center justify-center text-white shrink-0 shadow-lg">
                  {!photoError && CONFIG.teacherPhotoUrl ? (
                    <img
                      src={CONFIG.teacherPhotoUrl}
                      alt={CONFIG.teacherName}
                      onError={() => setPhotoError(true)}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="text-4xl font-extrabold tracking-wider">
                      {CONFIG.initials}
                    </span>
                  )}
                </div>
                <div className="space-y-3">
                  <span className="text-emerald-700 text-xs font-bold uppercase tracking-wider">Educator Profile</span>
                  <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">{CONFIG.teacherName}</h1>
                  <p className="text-sm font-semibold text-slate-700">
                    MSc Chemistry • B.Ed (Chemistry & Biology) • {CONFIG.location}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Inam Ul Hassan Shakir is an experienced Science and Chemistry educator based in Lahore, Pakistan,
                    with teaching experience in school education and intermediate-level Chemistry. Through this online
                    science academy, he offers structured, concept-based classes in Chemistry, Biology, and General Science
                    for Matric, FSc, O-Level, and A-Level students.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#0B1F3A] mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#059669]" /> Verified Qualifications
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#059669] mt-0.5 shrink-0" /> <span><strong>MSc Chemistry</strong></span></li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#059669] mt-0.5 shrink-0" /> <span><strong>B.Ed</strong> (Chemistry and Biology)</span></li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#059669] mt-0.5 shrink-0" /> <span>Teaching experience in school education and intermediate-level Chemistry</span></li>
                </ul>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#0B1F3A] mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-600" /> Teaching Philosophy & Methodology
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Every student learns best when complex scientific ideas are broken into simple, visual, and logical steps.
                  Lessons combine clear whiteboard explanations, real-world examples, solved numericals, structured notes,
                  and frequent MCQ & subjective testing so learners build lasting confidence before examinations.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 3. COURSES (ALL 11 COURSES + DETAIL MODAL)                      */}
        {/* =============================================================== */}
        {page === 'courses' && (
          <section className="max-w-7xl mx-auto px-4 py-12 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Course Catalog</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Explore all 11 Chemistry & Biology programs for Matric, FSc, O-Level, and A-Level.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={courseFilterLevel}
                  onChange={(e) => setCourseFilterLevel(e.target.value)}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="All">All Levels</option>
                  <option value="Matric">Matric (9th & 10th)</option>
                  <option value="Intermediate / FSc">Intermediate / FSc</option>
                  <option value="O-Level">O-Level</option>
                  <option value="A-Level">A-Level</option>
                </select>
                <select
                  value={courseFilterSubject}
                  onChange={(e) => setCourseFilterSubject(e.target.value)}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="All">All Subjects</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="bg-emerald-50 text-[#059669] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        {c.level}
                      </span>
                      <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                        {c.subject}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#0B1F3A]">{c.title}</h2>
                    <p className="text-sm text-slate-600 mt-2">{c.description}</p>
                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-[#059669]" /> {c.duration}</div>
                      <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-[#059669]" /> {c.schedule}</div>
                      <div className="flex items-center gap-2"><CreditCard className="w-3.5 h-3.5 text-amber-600" /> {c.fee}</div>
                    </div>
                  </div>
                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => setSelectedCourse(c)}
                      className="flex-1 py-2 rounded-lg border border-[#0B1F3A] text-[#0B1F3A] hover:bg-slate-50 text-xs font-semibold transition"
                    >
                      Details & Syllabus
                    </button>
                    <button
                      onClick={() => {
                        setAdmissionForm((prev) => ({ ...prev, classLevel: c.title, subjects: c.subject }));
                        navigateTo('admission');
                      }}
                      className="flex-1 py-2 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-xs font-semibold transition"
                    >
                      {t.cta.enrollNow}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Course Detail Modal */}
            {selectedCourse && (
              <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold text-[#059669] uppercase">{selectedCourse.level} • {selectedCourse.subject}</span>
                      <h2 className="text-2xl font-bold text-[#0B1F3A]">{selectedCourse.title}</h2>
                    </div>
                    <button onClick={() => setSelectedCourse(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-600">{selectedCourse.description}</p>
                  <div>
                    <h3 className="font-bold text-sm text-[#0B1F3A] mb-2">Learning Outcomes</h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {selectedCourse.outcomes.map((o) => (
                        <li key={o} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-[#059669] mt-0.5 shrink-0" /> {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#0B1F3A] mb-2">Course Syllabus Outline</h3>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {selectedCourse.syllabus.map((s) => (
                        <div key={s} className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700">
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => setSelectedCourse(null)}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        setAdmissionForm((prev) => ({
                          ...prev,
                          classLevel: selectedCourse.title,
                          subjects: selectedCourse.subject,
                        }));
                        setSelectedCourse(null);
                        navigateTo('admission');
                      }}
                      className="px-5 py-2 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700"
                    >
                      Enroll in {selectedCourse.title}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* =============================================================== */}
        {/* 4. LIVE ONLINE CLASSES                                          */}
        {/* =============================================================== */}
        {page === 'live' && (
          <section className="max-w-6xl mx-auto px-4 py-12 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Live Online Classes</h1>
              <p className="text-sm text-slate-600 mt-1">
                Scheduled Zoom / Google Meet sessions. Private meeting links are never displayed publicly and are accessible only to enrolled students.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {INITIAL_LIVE_CLASSES.map((cls) => (
                <div key={cls.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {cls.level} • {cls.platform}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      cls.status === 'Live Now' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {cls.status}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0B1F3A]">{cls.title}</h2>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> {cls.dayTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() =>
                        showToast('Private Zoom/Meet link placeholder — enroll or sign in as a student to access.', 'info')
                      }
                      className="flex-1 bg-[#0B1F3A] hover:bg-slate-800 text-white py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Video className="w-4 h-4" /> Join Class (Protected Link)
                    </button>
                    <button
                      onClick={() => {
                        setReminders((prev) => ({ ...prev, [cls.id]: !prev[cls.id] }));
                        showToast(reminders[cls.id] ? 'Reminder turned off' : 'Reminder set for this class!');
                      }}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1 ${
                        reminders[cls.id]
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                          : 'border-slate-300 text-slate-600'
                      }`}
                    >
                      <Bell className="w-3.5 h-3.5" /> {reminders[cls.id] ? 'Reminded' : 'Remind'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 5. RECORDED LECTURES                                            */}
        {/* =============================================================== */}
        {page === 'lectures' && (
          <section className="max-w-6xl mx-auto px-4 py-12 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Recorded Lectures</h1>
                <p className="text-sm text-slate-600 mt-1">Topic-wise video library with chapter navigation and student-only locks.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    value={lectureSearch}
                    onChange={(e) => setLectureSearch(e.target.value)}
                    placeholder="Search lectures..."
                    className="pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <select
                  value={lectureSubject}
                  onChange={(e) => setLectureSubject(e.target.value)}
                  className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="All">All Subjects</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="General Science">General Science</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLectures.map((lec) => (
                <div key={lec.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="h-36 bg-gradient-to-br from-[#0B1F3A] to-[#059669] flex items-center justify-center relative">
                    {lec.locked ? (
                      <div className="text-center text-white">
                        <Lock className="w-8 h-8 mx-auto mb-1 text-amber-300" />
                        <span className="text-[11px] font-semibold">Student-Only Lesson</span>
                      </div>
                    ) : (
                      <PlayCircle className="w-12 h-12 text-white/90" />
                    )}
                    <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded">
                      {lec.duration}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="text-[11px] font-semibold text-emerald-700">{lec.subject} • {lec.level}</div>
                    <h3 className="font-bold text-[#0B1F3A] text-sm">{lec.title}</h3>
                    <div className="text-xs text-slate-500">{lec.chapter}</div>
                    <button
                      onClick={() =>
                        showToast(
                          lec.locked
                            ? 'This lecture is restricted to enrolled students. Please submit admission or open Student Portal.'
                            : 'Preview lecture placeholder ready for embedded video URL.',
                          'info'
                        )
                      }
                      className={`mt-2 w-full py-2 rounded-lg text-xs font-semibold ${
                        lec.locked
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'bg-[#059669] text-white hover:bg-emerald-700'
                      }`}
                    >
                      {lec.locked ? 'Unlock via Student Portal' : 'Watch Free Preview'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 6. STUDY MATERIAL                                               */}
        {/* =============================================================== */}
        {page === 'materials' && (
          <section className="max-w-6xl mx-auto px-4 py-12 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Study Material Library</h1>
                <p className="text-sm text-slate-600 mt-1">Chapter-wise notes, solved exercises, past papers, MCQs, and practical guides.</p>
              </div>
              <select
                value={materialCategory}
                onChange={(e) => setMaterialCategory(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="All">All Categories</option>
                <option value="Chapter-wise notes">Chapter-wise notes</option>
                <option value="Solved exercises">Solved exercises</option>
                <option value="Past papers">Past papers</option>
                <option value="Important questions">Important questions</option>
                <option value="MCQs">MCQs</option>
                <option value="Practical guides">Practical guides</option>
                <option value="Revision material">Revision material</option>
              </select>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredMaterials.map((m) => (
                <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold bg-emerald-50 text-[#059669] px-2 py-0.5 rounded-full">
                        {m.category}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">{m.format}</span>
                    </div>
                    <h3 className="font-bold text-[#0B1F3A] text-sm">{m.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{m.subject} • {m.level}</p>
                  </div>
                  <button
                    onClick={() => showToast(`Ready to link downloadable PDF for "${m.title}".`, 'info')}
                    className="mt-4 w-full py-2 rounded-lg bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF (Placeholder)
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 7. ONLINE TEST SYSTEM                                           */}
        {/* =============================================================== */}
        {page === 'tests' && (
          <section className="max-w-5xl mx-auto px-4 py-12 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Online Test System</h1>
                <p className="text-sm text-slate-600 mt-1">Timed MCQ quizzes with automatic marking, instant results, and saved history.</p>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200 px-3 py-2 rounded-lg">
                <input
                  type="checkbox"
                  checked={hideOnBoard}
                  onChange={(e) => setHideOnBoard(e.target.checked)}
                />
                Privacy: Hide my name on leaderboard
              </label>
            </div>

            {!activeQuiz ? (
              <div className="grid md:grid-cols-2 gap-6">
                {QUIZ_SETS.map((quiz) => (
                  <div key={quiz.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <span className="text-xs font-semibold bg-emerald-50 text-[#059669] px-2.5 py-0.5 rounded-full">
                      {quiz.subject}
                    </span>
                    <h2 className="text-xl font-bold text-[#0B1F3A]">{quiz.title}</h2>
                    <div className="text-xs text-slate-500 flex items-center gap-4">
                      <span>{quiz.questions.length} MCQs</span>
                      <span>Time Limit: {Math.round(quiz.durationSec / 60)} min</span>
                    </div>
                    <button
                      onClick={() => startQuiz(quiz)}
                      className="w-full py-2.5 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-sm font-semibold"
                    >
                      Start Timed Quiz
                    </button>
                  </div>
                ))}
              </div>
            ) : !quizFinished ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <div className="text-xs text-emerald-700 font-semibold">{activeQuiz.title}</div>
                    <div className="text-sm font-bold text-[#0B1F3A]">
                      Question {quizIndex + 1} of {activeQuiz.questions.length}
                    </div>
                  </div>
                  <div className="bg-amber-50 border border-amber-300 text-amber-800 px-3 py-1 rounded-lg font-mono font-bold text-sm">
                    {Math.floor(quizTimeLeft / 60)}:{String(quizTimeLeft % 60).padStart(2, '0')}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-[#0B1F3A]">
                  {activeQuiz.questions[quizIndex].question}
                </h3>

                <div className="space-y-3">
                  {activeQuiz.questions[quizIndex].options.map((opt, idx) => {
                    const selected = quizAnswers[activeQuiz.questions[quizIndex].id] === idx;
                    return (
                      <button
                        key={opt}
                        onClick={() =>
                          setQuizAnswers((prev) => ({
                            ...prev,
                            [activeQuiz.questions[quizIndex].id]: idx,
                          }))
                        }
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition ${
                          selected
                            ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    disabled={quizIndex === 0}
                    onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {quizIndex < activeQuiz.questions.length - 1 ? (
                    <button
                      onClick={() => setQuizIndex((i) => i + 1)}
                      className="px-5 py-2 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold"
                    >
                      Next Question
                    </button>
                  ) : (
                    <button
                      onClick={finishQuiz}
                      className="px-6 py-2 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700"
                    >
                      Submit Quiz
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="text-center space-y-2">
                  <Award className="w-12 h-12 text-[#059669] mx-auto" />
                  <h2 className="text-2xl font-bold text-[#0B1F3A]">Quiz Results</h2>
                  <p className="text-sm text-slate-600">{activeQuiz.title}</p>
                  <div className="text-4xl font-extrabold text-[#059669]">
                    {activeQuiz.questions.filter((q) => quizAnswers[q.id] === q.correctIndex).length} / {activeQuiz.questions.length}
                  </div>
                </div>
                <div className="space-y-3">
                  {activeQuiz.questions.map((q) => {
                    const isCorrect = quizAnswers[q.id] === q.correctIndex;
                    return (
                      <div key={q.id} className={`p-4 rounded-xl border text-sm ${isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                        <div className="font-bold text-[#0B1F3A]">{q.question}</div>
                        <div className="text-xs mt-1">
                          Correct Answer: <strong>{q.options[q.correctIndex]}</strong>
                        </div>
                        <div className="text-xs text-slate-600 mt-1">{q.explanation}</div>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={() => setActiveQuiz(null)}
                  className="w-full py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold"
                >
                  Back to Quiz List
                </button>
              </div>
            )}

            {/* Recent Test History / Leaderboard */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">Recent Results & Leaderboard</h2>
              {testResults.length === 0 ? (
                <p className="text-sm text-slate-500">Attempt a quiz above to see your score saved here.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="py-2 px-3">Student</th>
                        <th className="py-2 px-3">Quiz</th>
                        <th className="py-2 px-3">Score</th>
                        <th className="py-2 px-3">Percentage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {testResults.slice(0, 8).map((r, i) => (
                        <tr key={r.id || i}>
                          <td className="py-2 px-3 font-medium">
                            {r.hideOnLeaderboard ? 'Anonymous Student' : r.studentName}
                          </td>
                          <td className="py-2 px-3 text-slate-600">{r.quizTitle}</td>
                          <td className="py-2 px-3">{r.score}/{r.total}</td>
                          <td className="py-2 px-3 font-bold text-[#059669]">{r.percentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 8. ONLINE ADMISSION                                             */}
        {/* =============================================================== */}
        {page === 'admission' && (
          <section className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif mb-2">Online Admission Form</h1>
              <p className="text-sm text-slate-600 mb-6">
                Submit your details to enroll in online group or individual classes. Applications are saved securely for teacher review.
              </p>

              {admissionSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
                  <CheckCircle className="w-12 h-12 text-[#059669] mx-auto" />
                  <h2 className="text-xl font-bold text-[#0B1F3A]">Application Received!</h2>
                  <p className="text-sm text-slate-700">
                    Thank you, <strong>{admissionForm.studentName}</strong>. Your application has been saved and is visible in the Admin Dashboard.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <a
                      href={`https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(
                        `Assalam-o-Alaikum, I have submitted an online admission form for ${admissionForm.studentName} (${admissionForm.classLevel} - ${admissionForm.subjects}).`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-[#059669] hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition"
                    >
                      <MessageCircle className="w-4 h-4" /> WhatsApp: {CONFIG.phoneDisplay}
                    </a>
                    <a
                      href={`mailto:${CONFIG.email}?subject=${encodeURIComponent(
                        `Online Admission Inquiry - ${admissionForm.studentName}`
                      )}`}
                      className="bg-[#0B1F3A] hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition"
                    >
                      <Mail className="w-4 h-4" /> Email Teacher
                    </a>
                    <button
                      onClick={() => setAdmissionSubmitted(false)}
                      className="border border-slate-300 px-5 py-2.5 rounded-xl text-sm font-semibold"
                    >
                      Submit Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAdmissionSubmit} className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Student Full Name *</label>
                    <input
                      required
                      value={admissionForm.studentName}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, studentName: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Name</label>
                    <input
                      value={admissionForm.parentName}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, parentName: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Class / Program</label>
                    <select
                      value={admissionForm.classLevel}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, classLevel: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.title}>{c.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Selection</label>
                    <select
                      value={admissionForm.subjects}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, subjects: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Chemistry">Chemistry</option>
                      <option value="Biology">Biology</option>
                      <option value="Chemistry & Biology">Chemistry & Biology</option>
                      <option value="General Science">General Science</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">School / College Name</label>
                    <input
                      value={admissionForm.schoolName}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, schoolName: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Number *</label>
                    <input
                      required
                      placeholder="+92 3XX XXXXXXX"
                      value={admissionForm.phone}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, phone: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number</label>
                    <input
                      placeholder="+92 3XX XXXXXXX"
                      value={admissionForm.whatsapp}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, whatsapp: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={admissionForm.email}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, email: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Class Timing</label>
                    <input
                      value={admissionForm.timing}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, timing: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tuition Preference</label>
                    <select
                      value={admissionForm.tuitionType}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, tuitionType: e.target.value as any })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Online Group">Online Group Classes</option>
                      <option value="Individual 1-on-1">Individual 1-on-1 Tuition</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white font-semibold shadow-md transition"
                    >
                      Submit Admission Application
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 9. FEES & PAYMENT                                               */}
        {/* =============================================================== */}
        {page === 'fees' && (
          <section className="max-w-5xl mx-auto px-4 py-12 space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Fees & Payment Options</h1>
              <p className="text-sm text-slate-600 mt-1">
                Editable fee structure placeholders. No live payment gateway is connected yet; do not treat this page as a payment processor.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <span className="text-xs font-bold text-[#059669] uppercase">Group Plan</span>
                <h2 className="text-2xl font-bold text-[#0B1F3A]">Online Group Classes</h2>
                <div className="text-xl font-extrabold text-amber-700">PKR [Editable Amount] / month</div>
                <ul className="text-sm text-slate-600 space-y-2 pt-2">
                  <li>• Live scheduled Zoom / Google Meet sessions</li>
                  <li>• Chapter-wise PDF notes & solved exercises</li>
                  <li>• Monthly timed MCQ tests & progress reports</li>
                </ul>
              </div>
              <div className="bg-white rounded-2xl border-2 border-[#059669] p-6 shadow-sm space-y-3">
                <span className="text-xs font-bold text-[#059669] uppercase">Individual Plan</span>
                <h2 className="text-2xl font-bold text-[#0B1F3A]">1-on-1 Individual Tuition</h2>
                <div className="text-xl font-extrabold text-amber-700">PKR [Editable Amount] / month</div>
                <ul className="text-sm text-slate-600 space-y-2 pt-2">
                  <li>• Personalized pacing & flexible timing</li>
                  <li>• Dedicated past paper & numerical coaching</li>
                  <li>• Direct parent progress updates</li>
                </ul>
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-2">
              <h3 className="font-bold text-[#0B1F3A] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-600" /> Payment Methods (Future-Ready Integration)
              </h3>
              <p className="text-sm text-slate-700">
                Ready to connect Pakistani payment gateways including <strong>JazzCash</strong>, <strong>Easypaisa</strong>, and Bank Transfer.
                Until a verified merchant API is connected, fees are coordinated manually after admission confirmation.
              </p>
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 10. BLOG & RESOURCES                                            */}
        {/* =============================================================== */}
        {page === 'blog' && (
          <section className="max-w-6xl mx-auto px-4 py-12 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Blog & Study Resources</h1>
              <p className="text-sm text-slate-600 mt-1">Chemistry concepts, Biology explanations, exam preparation tips, and career guidance.</p>
            </div>
            {selectedBlog ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
                <button
                  onClick={() => setSelectedBlog(null)}
                  className="text-sm font-semibold text-[#059669] flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Back to Articles
                </button>
                <span className="inline-block bg-emerald-50 text-[#059669] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {selectedBlog.category} • {selectedBlog.readTime}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] font-serif">{selectedBlog.title}</h2>
                <p className="text-slate-700 leading-relaxed">{selectedBlog.content}</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {BLOG_POSTS.map((post) => (
                  <div key={post.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#059669]">{post.category} • {post.readTime}</span>
                      <h2 className="text-xl font-bold text-[#0B1F3A] mt-1">{post.title}</h2>
                      <p className="text-sm text-slate-600 mt-2">{post.excerpt}</p>
                    </div>
                    <button
                      onClick={() => setSelectedBlog(post)}
                      className="mt-4 text-sm font-semibold text-[#0B1F3A] hover:text-[#059669] flex items-center gap-1"
                    >
                      Read Article <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* =============================================================== */}
        {/* 11. CONTACT PAGE                                                */}
        {/* =============================================================== */}
        {page === 'contact' && (
          <section className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-5">
              <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Contact Teacher</h1>
              <p className="text-sm text-slate-600">
                Have questions about courses, schedules, or online admission? Send a message or connect via WhatsApp.
              </p>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-sm">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-[#059669] shrink-0" />
                  <span>{CONFIG.location}</span>
                </div>
                <a
                  href={`tel:${CONFIG.phoneDisplay}`}
                  className="flex items-center gap-3 hover:text-[#059669] transition"
                >
                  <Phone className="w-5 h-5 text-[#059669] shrink-0" />
                  <span>{CONFIG.phoneDisplay}</span>
                </a>
                <a
                  href={`https://wa.me/${CONFIG.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 hover:text-[#059669] transition"
                >
                  <MessageCircle className="w-5 h-5 text-[#059669] shrink-0" />
                  <span>WhatsApp: {CONFIG.phoneDisplay}</span>
                </a>
                <a
                  href={`mailto:${CONFIG.email}`}
                  className="flex items-center gap-3 hover:text-[#059669] transition break-all"
                >
                  <Mail className="w-5 h-5 text-[#059669] shrink-0" />
                  <span>{CONFIG.email}</span>
                </a>
              </div>
              <div className="bg-slate-200/70 border border-slate-300 rounded-2xl h-40 flex flex-col items-center justify-center text-slate-600 text-xs">
                <MapPin className="w-8 h-8 mb-1 text-[#0B1F3A]" />
                <span>Google Maps Integration-Ready Card (Lahore, Pakistan)</span>
              </div>
            </div>

            <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-[#0B1F3A] mb-4">Send a Message</h2>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Your Full Name *"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Phone / WhatsApp"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  placeholder="Subject"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Your Message *"
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0B1F3A] hover:bg-slate-800 text-white font-semibold"
                >
                  Send Message
                </button>
              </form>
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 12. STUDENT DASHBOARD                                           */}
        {/* =============================================================== */}
        {page === 'student-dashboard' && (
          <section className="max-w-6xl mx-auto px-4 py-12 space-y-6">
            <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs text-emerald-300 font-semibold">Student Portal</span>
                <h1 className="text-2xl font-bold">Welcome, {studentNameProfile}</h1>
                <p className="text-xs text-slate-300 mt-1">Auth Status: {authReady ? 'Connected Securely' : 'Connecting...'}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={studentNameProfile}
                  onChange={(e) => setStudentNameProfile(e.target.value)}
                  className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/60"
                  placeholder="Update display name"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500">Tests Attempted</div>
                <div className="text-2xl font-bold text-[#0B1F3A] mt-1">{testResults.length}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500">Available Notes</div>
                <div className="text-2xl font-bold text-[#059669] mt-1">{INITIAL_MATERIALS.length}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500">Upcoming Live Classes</div>
                <div className="text-2xl font-bold text-amber-600 mt-1">{INITIAL_LIVE_CLASSES.length}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500">Attendance Status</div>
                <div className="text-2xl font-bold text-[#059669] mt-1">Active</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="font-bold text-[#0B1F3A] mb-3">Latest Announcements</h2>
                <div className="space-y-3">
                  {announcements.map((a) => (
                    <div key={a.id} className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-sm">
                      <div className="font-bold text-[#0B1F3A]">{a.title}</div>
                      <p className="text-xs text-slate-600 mt-1">{a.body}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h2 className="font-bold text-[#0B1F3A]">Quick Actions</h2>
                <button onClick={() => navigateTo('live')} className="w-full py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold">Join Live Class Schedule</button>
                <button onClick={() => navigateTo('lectures')} className="w-full py-2.5 rounded-lg bg-emerald-50 text-[#059669] border border-emerald-200 text-sm font-semibold">Open Recorded Lectures</button>
                <button onClick={() => navigateTo('tests')} className="w-full py-2.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-sm font-semibold">Attempt Online Test</button>
              </div>
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 13. PARENT DASHBOARD                                            */}
        {/* =============================================================== */}
        {page === 'parent-dashboard' && (
          <section className="max-w-5xl mx-auto px-4 py-12 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <span className="text-xs font-bold text-[#059669] uppercase">Parent Access Portal</span>
              <h1 className="text-2xl font-bold text-[#0B1F3A] mt-1">Monitor Your Child’s Academic Progress</h1>
              <p className="text-sm text-slate-600 mt-1">View test history, attendance updates, announcements, and contact the teacher directly.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="font-bold text-[#0B1F3A] mb-3">Recent Test Results</h2>
                {testResults.length === 0 ? (
                  <p className="text-sm text-slate-500">No test attempts recorded yet.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {testResults.slice(0, 5).map((r, idx) => (
                      <li key={idx} className="flex justify-between bg-slate-50 px-3 py-2 rounded-lg">
                        <span>{r.quizTitle}</span>
                        <strong className="text-[#059669]">{r.score}/{r.total} ({r.percentage}%)</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="font-bold text-[#0B1F3A]">Announcements & Contact</h2>
                {announcements.slice(0, 2).map((a) => (
                  <div key={a.id} className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="font-bold text-[#0B1F3A]">{a.title}</div>
                    <div className="text-slate-600 mt-1">{a.body}</div>
                  </div>
                ))}
                <button
                  onClick={() => navigateTo('contact')}
                  className="w-full py-2.5 rounded-lg bg-[#059669] text-white text-sm font-semibold"
                >
                  Contact Teacher Directly
                </button>
              </div>
            </div>
          </section>
        )}

        {/* =============================================================== */}
        {/* 14. ADMIN DASHBOARD                                             */}
        {/* =============================================================== */}
        {page === 'admin-dashboard' && (
          <section className="max-w-7xl mx-auto px-4 py-12 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase">Teacher / Admin Panel</span>
                <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Admin Dashboard</h1>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['overview', 'admissions', 'announcements', 'messages', 'integrations'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setAdminTab(tab)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize ${
                      adminTab === tab ? 'bg-[#0B1F3A] text-white' : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {adminTab === 'overview' && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500">Total Courses</div>
                  <div className="text-3xl font-bold text-[#0B1F3A] mt-1">{courses.length}</div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500">Admission Applications</div>
                  <div className="text-3xl font-bold text-[#059669] mt-1">{admissions.length}</div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500">Contact Messages</div>
                  <div className="text-3xl font-bold text-amber-600 mt-1">{contactMessages.length}</div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500">Online Test Submissions</div>
                  <div className="text-3xl font-bold text-[#0B1F3A] mt-1">{testResults.length}</div>
                </div>
              </div>
            )}

            {adminTab === 'admissions' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
                <h2 className="font-bold text-[#0B1F3A] mb-4">Admission Applications ({admissions.length})</h2>
                {admissions.length === 0 ? (
                  <p className="text-sm text-slate-500">No applications yet. Submit one from the Online Admission page to test.</p>
                ) : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="py-2 px-3">Student</th>
                        <th className="py-2 px-3">Class / Subject</th>
                        <th className="py-2 px-3">Phone</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {admissions.map((a) => (
                        <tr key={a.id}>
                          <td className="py-2.5 px-3 font-medium">{a.studentName}</td>
                          <td className="py-2.5 px-3 text-slate-600">{a.classLevel} • {a.subjects}</td>
                          <td className="py-2.5 px-3">{a.phone}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                              {a.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 flex gap-2">
                            <button
                              onClick={() => a.id && updateAdmissionStatus(a.id, 'Approved')}
                              className="text-xs bg-emerald-600 text-white px-2.5 py-1 rounded"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => a.id && updateAdmissionStatus(a.id, 'Contacted')}
                              className="text-xs bg-[#0B1F3A] text-white px-2.5 py-1 rounded"
                            >
                              Mark Contacted
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {adminTab === 'announcements' && (
              <div className="grid md:grid-cols-2 gap-6">
                <form onSubmit={addAnnouncement} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <h2 className="font-bold text-[#0B1F3A]">Publish Announcement</h2>
                  <input
                    required
                    placeholder="Announcement Title"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Message body..."
                    value={newAnnouncement.body}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, body: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <button type="submit" className="w-full py-2.5 rounded-lg bg-[#059669] text-white text-sm font-semibold">
                    Publish to All Dashboards
                  </button>
                </form>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                  <h2 className="font-bold text-[#0B1F3A]">Active Announcements</h2>
                  {announcements.map((a) => (
                    <div key={a.id} className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-sm">
                      <div className="font-bold">{a.title}</div>
                      <p className="text-xs text-slate-600 mt-1">{a.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'messages' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h2 className="font-bold text-[#0B1F3A]">Contact Inquiries ({contactMessages.length})</h2>
                {contactMessages.length === 0 ? (
                  <p className="text-sm text-slate-500">No messages received yet.</p>
                ) : (
                  contactMessages.map((m) => (
                    <div key={m.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
                      <div className="font-bold text-[#0B1F3A]">{m.name} • {m.phone || m.email}</div>
                      <p className="text-xs text-slate-600 mt-1">{m.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {adminTab === 'integrations' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-xl font-bold text-[#0B1F3A]">Third-Party Integration Setup Guide</h2>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
                    <h3 className="font-bold text-[#0B1F3A]">1. JazzCash / Easypaisa</h3>
                    <p className="text-xs text-slate-600">Register a merchant account, store API secrets in secure backend environment variables (never frontend), and verify webhooks before marking fees as paid.</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
                    <h3 className="font-bold text-[#0B1F3A]">2. Zoom / Google Meet API</h3>
                    <p className="text-xs text-slate-600">Connect OAuth credentials on a secure server endpoint to generate private class links visible only inside the authenticated Student Dashboard.</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
                    <h3 className="font-bold text-[#0B1F3A]">3. Google Maps Embed</h3>
                    <p className="text-xs text-slate-600">Add your Google Maps Embed API key with HTTP referrer restrictions to render an interactive Lahore campus/office pin on the Contact page.</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Floating WhatsApp Contact Button */}
      <a
        href={`https://wa.me/${CONFIG.whatsappNumber}`}
        target="_blank"
        rel="noreferrer"
        title={`WhatsApp: ${CONFIG.phoneDisplay}`}
        className="fixed bottom-5 right-5 z-40 bg-[#059669] hover:bg-emerald-500 text-white p-3.5 rounded-full shadow-2xl flex items-center gap-2 transition hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="hidden sm:inline text-xs font-bold pr-1">{t.cta.whatsapp}</span>
      </a>

      {/* Footer */}
      <footer className="bg-[#0B1F3A] text-slate-300 mt-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-10 grid sm:grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div className="space-y-2">
            <div className="font-bold text-white text-base">{t.brand}</div>
            <p className="text-xs text-slate-400">{t.tagline}</p>
            <p className="text-xs text-emerald-300">Lahore, Pakistan</p>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-white">Academics</div>
            <div className="flex flex-col gap-1.5 text-xs">
              <button onClick={() => navigateTo('courses')} className="text-left hover:text-emerald-300">All 11 Courses</button>
              <button onClick={() => navigateTo('live')} className="text-left hover:text-emerald-300">Live Online Classes</button>
              <button onClick={() => navigateTo('lectures')} className="text-left hover:text-emerald-300">Recorded Lectures</button>
              <button onClick={() => navigateTo('materials')} className="text-left hover:text-emerald-300">Study Material</button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-white">Portals</div>
            <div className="flex flex-col gap-1.5 text-xs">
              <button onClick={() => navigateTo('student-dashboard')} className="text-left hover:text-emerald-300">Student Dashboard</button>
              <button onClick={() => navigateTo('parent-dashboard')} className="text-left hover:text-emerald-300">Parent Dashboard</button>
              <button onClick={() => navigateTo('admin-dashboard')} className="text-left hover:text-emerald-300">Admin Dashboard</button>
              <button onClick={() => navigateTo('admission')} className="text-left hover:text-emerald-300">Online Admission</button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-white">Contact</div>
            <a
              href={`tel:${CONFIG.phoneDisplay}`}
              className="block text-xs text-slate-300 hover:text-emerald-300 transition"
            >
              Phone / WhatsApp: {CONFIG.phoneDisplay}
            </a>
            <a
              href={`mailto:${CONFIG.email}`}
              className="block text-xs text-slate-300 hover:text-emerald-300 transition break-all"
            >
              Email: {CONFIG.email}
            </a>
            <p className="text-xs text-slate-400">Location: {CONFIG.location}</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Inam Ul Hassan Shakir – Online Science Academy. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
