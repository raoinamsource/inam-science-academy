import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, Video, FileText, ClipboardCheck, User, Users, Shield, Phone, Mail,
  MapPin, Globe, Clock, CheckCircle, Lock, Unlock, Search, Filter, Award,
  GraduationCap, FlaskConical, Dna, Atom, Calendar, Bell, CreditCard,
  MessageCircle, LogOut, Menu, X, ChevronRight, ChevronLeft, Plus, Trash2,
  Edit, Settings, BarChart3, Sparkles, ExternalLink, Download, PlayCircle,
  AlertCircle, Check
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot
} from 'firebase/firestore';

const CONFIG = {
  teacherName: 'Inam Ul Hassan Shakir',
  initials: 'IUH',
  phoneDisplay: '030444490509',
  whatsappNumber: '9230444490509',
  email: 'raoinamulhasanshakir@gmail.com',
  location: 'Lahore, Pakistan',
  teacherPhotoUrl: '1000328115.jpg',
};

const firebaseConfig =
  typeof window !== 'undefined' && typeof window.__firebase_config !== 'undefined'
    ? JSON.parse(window.__firebase_config)
    : { apiKey: 'demo-key', authDomain: 'demo.firebaseapp.com', projectId: 'demo-project' };

const appId =
  typeof window !== 'undefined' && typeof window.__app_id !== 'undefined'
    ? window.__app_id
    : 'inam-science-academy';

let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.warn('Firebase initialization warning:', err);
}

const UI_TEXT = {
  en: {
    brand: 'AL HASSAN ACADEMY',
    tagline: 'Learn Science. Understand Concepts. Achieve Excellence.',
    nav: {
      home: 'Home', about: 'About Me', courses: 'Courses', live: 'Live Classes',
      lectures: 'Lectures', materials: 'Study Material', tests: 'Online Tests',
      admission: 'Admission', fees: 'Fees', blog: 'Blog', contact: 'Contact',
      student: 'Student Portal', parent: 'Parent Portal', admin: 'Admin',
    },
    cta: {
      joinLive: 'Join Online Classes', exploreCourses: 'Explore Courses',
      contactTeacher: 'Contact Teacher', enrollNow: 'Enroll Now', whatsapp: 'WhatsApp Us',
    },
    heroBadge: 'Lahore, Pakistan • Online Science Academy',
    heroTitle: 'Master Chemistry & Biology with Concept-Based Learning',
    heroSub: 'Taught by Inam Ul Hassan Shakir (MSc Chemistry, B.Ed in Chemistry & Biology). Structured online classes for Matric, FSc, O-Level, and A-Level students.',
    langSwitch: 'اردو',
  },
  ur: {
    brand: 'انعام الحسن اکیڈمی',
    tagline: 'سائنس سیکھیں۔ تصورات سمجھیں۔ کامیابی حاصل کریں۔',
    nav: {
      home: 'ہوم', about: 'تعارف', courses: 'کورسز', live: 'لائیو کلاسز',
      lectures: 'ریکارڈڈ لیکچرز', materials: 'سٹڈی میٹریل', tests: 'آن لائن ٹیسٹ',
      admission: 'داخلہ', fees: 'فیس', blog: 'بلاگ', contact: 'رابطہ',
      student: 'سٹوڈنٹ پورٹل', parent: 'والدین پورٹل', admin: 'ایڈمن',
    },
    cta: {
      joinLive: 'آن لائن کلاسز جوائن کریں', exploreCourses: 'کورسز دیکھیں',
      contactTeacher: 'استاد سے رابطہ', enrollNow: 'داخلہ لیں', whatsapp: 'واٹس ایپ رابطہ',
    },
    heroBadge: 'لاہور، پاکستان • آن لائن سائنس اکیڈمی',
    heroTitle: 'مضبوط تصورات کے ساتھ کیمسٹری اور بیالوجی میں مہارت حاصل کریں',
    heroSub: 'انعام الحسن شاکر (ایم ایس سی کیمسٹری، بی ایڈ کیمسٹری اینڈ بیالوجی) کی زیر نگرانی میٹرک، ایف ایس سی، او لیول اور اے لیول کے لیے آن لائن کلاسز۔',
    langSwitch: 'English',
  },
};

const INITIAL_COURSES = [
  {
    id: 'c-9-chem', title: '9th Chemistry', level: 'Matric', subject: 'Chemistry',
    duration: 'Academic Session (9 Months)', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon, Wed, Fri • [Time Placeholder]',
    description: 'Comprehensive conceptual coverage of Matric Part-I Chemistry with numericals, board paper patterns, and regular chapter tests.',
    outcomes: ['Master atomic structure & periodic trends', 'Solve stoichiometry & solution numericals confidently', 'Prepare structured board-exam answers'],
    syllabus: ['Fundamentals of Chemistry', 'Structure of Atoms', 'Periodic Table & Periodicity', 'Structure of Molecules', 'Physical States of Matter', 'Solutions', 'Electrochemistry', 'Chemical Reactivity'],
  },
  {
    id: 'c-10-chem', title: '10th Chemistry', level: 'Matric', subject: 'Chemistry',
    duration: 'Academic Session (9 Months)', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Tue, Thu, Sat • [Time Placeholder]',
    description: 'Thorough preparation for Matric Part-II Chemistry including chemical equilibrium, organic chemistry basics, and environmental chemistry.',
    outcomes: ['Understand acids, bases, salts & pH calculations', 'Learn organic nomenclature and functional groups', 'Practice past paper MCQs and short questions'],
    syllabus: ['Chemical Equilibrium', 'Acids, Bases and Salts', 'Organic Chemistry', 'Hydrocarbons', 'Biochemistry', 'Environmental Chemistry I & II', 'Chemical Industries'],
  },
  {
    id: 'c-11-chem', title: '1st Year Chemistry', level: 'Intermediate / FSc', subject: 'Chemistry',
    duration: 'Academic Session (10 Months)', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon–Thu • [Time Placeholder]',
    description: 'In-depth FSc Part-I Chemistry focusing on core concepts, thermodynamics, bonding theories, and problem-solving techniques.',
    outcomes: ['Build strong foundations for 2nd Year & entry tests', 'Master chemical bonding, gases & thermochemistry', 'Develop analytical problem-solving speed'],
    syllabus: ['Basic Concepts', 'Experimental Techniques', 'Gases', 'Liquids & Solids', 'Atomic Structure', 'Chemical Bonding', 'Thermochemistry', 'Chemical Equilibrium', 'Solutions', 'Electrochemistry', 'Reaction Kinetics'],
  },
  {
    id: 'c-12-chem', title: '2nd Year Chemistry', level: 'Intermediate / FSc', subject: 'Chemistry',
    duration: 'Academic Session (10 Months)', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon–Thu • [Time Placeholder]',
    description: 'Complete FSc Part-II Chemistry covering inorganic periods/groups and detailed organic reaction mechanisms with conversions.',
    outcomes: ['Master organic reaction mechanisms & conversions', 'Understand periodic trends of s, p, d-block elements', 'Practice structured long questions and MCQs'],
    syllabus: ['Periodic Classification', 's-Block & p-Block Elements', 'Transition Elements', 'Fundamental Principles of Organic Chemistry', 'Aliphatic & Aromatic Hydrocarbons', 'Alkyl Halides', 'Alcohols, Phenols & Ethers', 'Aldehydes & Ketones', 'Carboxylic Acids', 'Macromolecules'],
  },
  {
    id: 'c-9-bio', title: '9th Biology', level: 'Matric', subject: 'Biology',
    duration: 'Academic Session (9 Months)', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Tue, Thu, Sat • [Time Placeholder]',
    description: 'Clear, diagram-supported teaching of Matric Part-I Biology designed to help students retain key definitions and biological processes.',
    outcomes: ['Draw and label key cell & tissue diagrams', 'Understand enzymes, bioenergetics & nutrition', 'Write high-scoring short & long responses'],
    syllabus: ['Introduction to Biology', 'Solving a Biological Problem', 'Biodiversity', 'Cells and Tissues', 'Cell Cycle', 'Enzymes', 'Bioenergetics', 'Nutrition', 'Transport'],
  },
  {
    id: 'c-10-bio', title: '10th Biology', level: 'Matric', subject: 'Biology',
    duration: 'Academic Session (9 Months)', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon, Wed, Fri • [Time Placeholder]',
    description: 'Structured Matric Part-II Biology course covering human physiology, genetics, biotechnology, and ecology with revision tests.',
    outcomes: ['Explain coordination, homeostasis & inheritance', 'Understand DNA replication & Mendelian genetics', 'Score confidently on objective & subjective sections'],
    syllabus: ['Gaseous Exchange', 'Homeostasis', 'Coordination & Control', 'Support & Movement', 'Reproduction', 'Inheritance', 'Man & His Environment', 'Biotechnology', 'Pharmacology'],
  },
  {
    id: 'c-fsc-bio', title: 'FSc Biology', level: 'Intermediate / FSc', subject: 'Biology',
    duration: 'Part-I & Part-II Tracks', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Mon–Thu • [Time Placeholder]',
    description: 'Concept-driven Intermediate Biology classes emphasizing biological mechanisms, physiological pathways, and exam-oriented revision.',
    outcomes: ['Connect cellular biology to human systems', 'Analyze genetics & evolution questions clearly', 'Build strong MCQ accuracy through chapter quizzes'],
    syllabus: ['Biological Molecules', 'Enzymes & Cell', 'Bioenergetics', 'Homeostasis & Coordination', 'Reproduction', 'Chromosomes & DNA', 'Evolution & Ecosystem'],
  },
  {
    id: 'c-olevel-chem', title: 'O-Level Chemistry', level: 'O-Level', subject: 'Chemistry',
    duration: 'Syllabus-Based Track', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Conceptual O-Level Chemistry tuition focused on exam-style structured questions, moles, energetics, and organic chemistry.',
    outcomes: ['Master stoichiometric mole calculations', 'Interpret electrolysis, energetics & rate graphs', 'Practice past paper marking scheme keywords'],
    syllabus: ['States of Matter', 'Atoms, Elements & Compounds', 'Stoichiometry', 'Electrochemistry', 'Chemical Energetics', 'Chemical Reactions', 'Acids, Bases & Salts', 'Periodic Table', 'Metals', 'Organic Chemistry'],
  },
  {
    id: 'c-olevel-bio', title: 'O-Level Biology', level: 'O-Level', subject: 'Biology',
    duration: 'Syllabus-Based Track', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Interactive O-Level Biology lessons focusing on core biological concepts, data analysis questions, and ATP (Alternative to Practical) prep.',
    outcomes: ['Interpret experimental & data-based questions', 'Use precise scientific terminology in answers', 'Prepare effectively for Paper 1, 2 & ATP'],
    syllabus: ['Cell Structure & Organisation', 'Movement of Substances', 'Biological Molecules', 'Enzymes', 'Plant & Human Nutrition', 'Transport', 'Respiration & Gas Exchange', 'Coordination & Response', 'Inheritance', 'Ecosystems'],
  },
  {
    id: 'c-alevel-chem', title: 'A-Level Chemistry', level: 'A-Level', subject: 'Chemistry',
    duration: 'AS & A2 Tracks', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Analytical A-Level Chemistry covering physical, inorganic, and organic chemistry with mechanistic clarity and past paper practice.',
    outcomes: ['Master reaction mechanisms & synthesis routes', 'Solve equilibria, kinetics & enthalpy problems', 'Analyze spectroscopy & analytical data'],
    syllabus: ['Atomic Structure', 'Chemical Bonding', 'Enthalpy & Entropy', 'Reaction Kinetics', 'Equilibria', 'Group 2 & 17 Elements', 'Organic Synthesis & Mechanisms', 'Electrochemistry & Transition Elements'],
  },
  {
    id: 'c-alevel-bio', title: 'A-Level Biology', level: 'A-Level', subject: 'Biology',
    duration: 'AS & A2 Tracks', fee: 'PKR [Editable Placeholder] / month',
    schedule: 'Flexible Online Slots • [Time Placeholder]',
    description: 'Detailed A-Level Biology tuition focused on molecular biology, physiological regulation, genetics, and structured exam responses.',
    outcomes: ['Understand biochemical pathways in depth', 'Evaluate experimental designs and data tables', 'Develop concise, mark-scheme-aligned explanations'],
    syllabus: ['Cell Structure & Microscopy', 'Biological Molecules', 'Enzymes', 'Cell Membranes & Transport', 'Mitotic Cell Cycle', 'Nucleic Acids & Protein Synthesis', 'Gas Exchange & Transport', 'Energy & Respiration', 'Photosynthesis', 'Inherited Change'],
  },
];

const INITIAL_LIVE_CLASSES = [
  { id: 'l1', title: '9th Chemistry – Periodic Trends & Shielding Effect', subject: 'Chemistry', level: 'Matric (9th)', dayTime: 'Today • 4:00 PM PKT (Placeholder)', platform: 'Zoom', status: 'Upcoming' },
  { id: 'l2', title: '1st Year Chemistry – Hybridization (sp, sp2, sp3)', subject: 'Chemistry', level: 'FSc Part-I', dayTime: 'Today • 5:30 PM PKT (Placeholder)', platform: 'Google Meet', status: 'Live Now' },
  { id: 'l3', title: 'O-Level Biology – Osmosis & Active Transport Past Papers', subject: 'Biology', level: 'O-Level', dayTime: 'Tomorrow • 4:30 PM PKT (Placeholder)', platform: 'Zoom', status: 'Upcoming' },
  { id: 'l4', title: '2nd Year Chemistry – Aldehydes & Ketones Reactions', subject: 'Chemistry', level: 'FSc Part-II', dayTime: 'Tomorrow • 6:30 PM PKT (Placeholder)', platform: 'Google Meet', status: 'Upcoming' },
];

const INITIAL_LECTURES = [
  { id: 'v1', title: 'Introduction to Mole Concept & Avogadro Number', subject: 'Chemistry', chapter: 'Chapter 1: Fundamentals', duration: '28:15', locked: false, level: '9th / FSc' },
  { id: 'v2', title: 'Bohr Atomic Model vs Quantum Numbers', subject: 'Chemistry', chapter: 'Chapter 2: Atomic Structure', duration: '35:40', locked: true, level: '1st Year' },
  { id: 'v3', title: 'Enzyme Action: Lock & Key vs Induced Fit Model', subject: 'Biology', chapter: 'Chapter 3: Enzymes', duration: '24:10', locked: false, level: '9th / FSc' },
  { id: 'v4', title: 'SN1 vs SN2 Nucleophilic Substitution Mechanisms', subject: 'Chemistry', chapter: 'Chapter 10: Alkyl Halides', duration: '42:05', locked: true, level: '2nd Year / A-Level' },
  { id: 'v5', title: 'Structure of Nephron & Osmoregulation', subject: 'Biology', chapter: 'Chapter 11: Homeostasis', duration: '31:20', locked: true, level: '10th / FSc' },
  { id: 'v6', title: 'How to Balance Chemical Equations Easily', subject: 'General Science', chapter: 'Foundation Series', duration: '19:45', locked: false, level: 'All Levels' },
];

const INITIAL_MATERIALS = [
  { id: 'm1', title: '9th Chemistry Ch. 1 – Fundamentals Notes', category: 'Chapter-wise notes', subject: 'Chemistry', level: '9th', format: 'PDF' },
  { id: 'm2', title: '1st Year Chemistry – Numericals Solved Exercises', category: 'Solved exercises', subject: 'Chemistry', level: '11th', format: 'PDF' },
  { id: 'm3', title: 'Lahore Board Past Papers Compilation (Sample Index)', category: 'Past papers', subject: 'Chemistry & Biology', level: 'Matric / FSc', format: 'PDF' },
  { id: 'm4', title: 'Organic Chemistry Conversions – Important Questions', category: 'Important questions', subject: 'Chemistry', level: '12th', format: 'PDF' },
  { id: 'm5', title: 'O-Level Biology – Cell Structure MCQ Bank', category: 'MCQs', subject: 'Biology', level: 'O-Level', format: 'PDF' },
  { id: 'm6', title: 'Titration & Salt Analysis Practical Guide', category: 'Practical guides', subject: 'Chemistry', level: 'FSc / O-Level', format: 'PDF' },
  { id: 'm7', title: 'Periodic Table & Formulas One-Page Revision Sheet', category: 'Revision material', subject: 'Chemistry', level: 'All Levels', format: 'PDF' },
];

const QUIZ_SETS = [
  {
    id: 'q-chem-basics', title: 'Chemistry Fundamentals Quiz (Ch. 1)', subject: 'Chemistry', durationSec: 180,
    questions: [
      { id: 1, question: 'What is the value of Avogadro’s number?', options: ['6.022 × 10²³', '3.0 × 10⁸', '1.602 × 10⁻¹⁹', '6.626 × 10⁻³⁴'], correctIndex: 0, explanation: 'One mole of any substance contains approximately 6.022 × 10²³ particles.' },
      { id: 2, question: 'Which subatomic particle carries a negative charge?', options: ['Proton', 'Neutron', 'Electron', 'Nucleon'], correctIndex: 2, explanation: 'Electrons orbit the nucleus and carry a single negative charge (-1).' },
      { id: 3, question: 'The molecular mass of H₂O (H=1, O=16) is:', options: ['17 amu', '18 amu', '20 amu', '16 amu'], correctIndex: 1, explanation: '2(1) + 16 = 18 amu.' },
      { id: 4, question: 'Which branch of chemistry deals with carbon compounds?', options: ['Inorganic Chemistry', 'Physical Chemistry', 'Organic Chemistry', 'Analytical Chemistry'], correctIndex: 2, explanation: 'Organic chemistry focuses on hydrocarbons and their derivatives.' },
      { id: 5, question: 'As you move from left to right across a period, atomic radius generally:', options: ['Increases', 'Decreases', 'Remains constant', 'Doubles'], correctIndex: 1, explanation: 'Nuclear charge increases while electrons enter the same shell, pulling electrons closer.' },
    ],
  },
  {
    id: 'q-bio-cells', title: 'Cell Biology & Enzymes Quiz', subject: 'Biology', durationSec: 180,
    questions: [
      { id: 1, question: 'Which organelle is known as the powerhouse of the cell?', options: ['Ribosome', 'Golgi apparatus', 'Mitochondrion', 'Lysosome'], correctIndex: 2, explanation: 'Mitochondria generate ATP through cellular respiration.' },
      { id: 2, question: 'Enzymes are chemically composed primarily of:', options: ['Lipids', 'Proteins', 'Carbohydrates', 'Minerals'], correctIndex: 1, explanation: 'Most enzymes are globular proteins that act as biological catalysts.' },
      { id: 3, question: 'The process of water movement across a semi-permeable membrane is called:', options: ['Active transport', 'Osmosis', 'Endocytosis', 'Transpiration'], correctIndex: 1, explanation: 'Osmosis is the net diffusion of water from higher to lower water potential.' },
      { id: 4, question: 'Which organelle is responsible for protein synthesis?', options: ['Ribosome', 'Vacuole', 'Centriole', 'Plastid'], correctIndex: 0, explanation: 'Ribosomes translate mRNA into polypeptide chains.' },
    ],
  },
];

const BLOG_POSTS = [
  { id: 'b1', title: 'How to Master Organic Chemistry Reaction Mechanisms Without Memorizing', category: 'Chemistry Concepts', readTime: '5 min read', date: 'Sample Article', excerpt: 'Learn how understanding electronegativity, nucleophiles, and electrophiles turns organic reactions into logical steps.', content: 'Organic chemistry becomes manageable when students stop rote-memorizing equations and start tracking electron flow. Always identify the electron-rich site (nucleophile) and the electron-deficient site (electrophile). Practice drawing curved arrows step by step for SN1, SN2, and elimination reactions.' },
  { id: 'b2', title: 'Effective Study Techniques for Matric & FSc Board Examinations', category: 'Exam Preparation', readTime: '4 min read', date: 'Sample Article', excerpt: 'A practical weekly revision schedule combining active recall, past paper practice, and timed MCQ drills.', content: 'Consistent weekly revision beats last-minute cramming. Divide your week into three blocks: concept learning, written short-question practice, and timed objective quizzes. Maintain a mistake notebook for numericals and definitions you miss during tests.' },
  { id: 'b3', title: 'Understanding Osmosis, Diffusion & Active Transport in Biology', category: 'Biology Explanations', readTime: '4 min read', date: 'Sample Article', excerpt: 'A clear comparison table and real-life examples to help O-Level and Matric students answer data-based questions.', content: 'Diffusion moves particles down a concentration gradient without energy. Osmosis is specific to water across a partially permeable membrane. Active transport requires ATP energy to move ions or molecules against a concentration gradient.' },
  { id: 'b4', title: 'Science Career Pathways After FSc Pre-Medical & Pre-Engineering', category: 'Career Guidance', readTime: '6 min read', date: 'Sample Article', excerpt: 'Explore degree options in chemistry, biotechnology, pharmacy, medicine, materials science, and education.', content: 'Strong fundamentals in Chemistry and Biology open doors beyond traditional tracks. Students can explore BS Chemistry, Biochemistry, Biotechnology, Pharmacy (Pharm-D), Environmental Science, Food Science, and Science Education.' },
];

export default function App() {
  const [lang, setLang] = useState('en');
  const [page, setPage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [studentNameProfile, setStudentNameProfile] = useState('Student Account');
  const [photoError, setPhotoError] = useState(false);

  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const [courses] = useState(INITIAL_COURSES);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [admissions, setAdmissions] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [announcements, setAnnouncements] = useState([
    {
      id: 'a1',
      title: 'Welcome to the New Online Session',
      body: 'Admissions are open for Matric, FSc, O-Level, and A-Level Chemistry & Biology classes. Submit the Online Admission form for class timings.',
      date: '2026',
      audience: 'All',
    },
  ]);

  const [courseFilterLevel, setCourseFilterLevel] = useState('All');
  const [courseFilterSubject, setCourseFilterSubject] = useState('All');
  const [lectureSearch, setLectureSearch] = useState('');
  const [lectureSubject, setLectureSubject] = useState('All');
  const [materialCategory, setMaterialCategory] = useState('All');
  const [reminders, setReminders] = useState({});
  const [selectedBlog, setSelectedBlog] = useState(null);

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizTimeLeft, setQuizTimeLeft] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [hideOnBoard, setHideOnBoard] = useState(false);

  const [admissionForm, setAdmissionForm] = useState({
    studentName: '', parentName: '', classLevel: '9th Class (Matric)',
    subjects: 'Chemistry', schoolName: '', phone: '', whatsapp: '',
    email: '', timing: 'Evening (4:00 PM - 7:00 PM)', tuitionType: 'Online Group',
  });
  const [admissionSubmitted, setAdmissionSubmitted] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: '', email: '', phone: '', subject: '', message: '',
  });

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '', body: '', audience: 'All',
  });

  const t = UI_TEXT[lang];
  const isRtl = lang === 'ur';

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

  useEffect(() => {
    if (!user || !db) return;

    const admRef = collection(db, 'artifacts', appId, 'public', 'data', 'admissions');
    const unsubAdm = onSnapshot(admRef, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setAdmissions(list);
    }, (err) => console.warn('Admissions read error:', err));

    const annRef = collection(db, 'artifacts', appId, 'public', 'data', 'announcements');
    const unsubAnn = onSnapshot(annRef, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) setAnnouncements(list);
    }, (err) => console.warn('Announcements read error:', err));

    const msgRef = collection(db, 'artifacts', appId, 'public', 'data', 'contacts');
    const unsubMsg = onSnapshot(msgRef, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setContactMessages(list);
    }, (err) => console.warn('Contacts read error:', err));

    const testRef = collection(db, 'artifacts', appId, 'public', 'data', 'test_results');
    const unsubTests = onSnapshot(testRef, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.percentage || 0) - (a.percentage || 0));
      setTestResults(list);
    }, (err) => console.warn('Test results read error:', err));

    return () => {
      unsubAdm();
      unsubAnn();
      unsubMsg();
      unsubTests();
    };
  }, [user]);

  const finishQuiz = async () => {
    if (!activeQuiz) return;
    setQuizFinished(true);
    let score = 0;
    activeQuiz.questions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const total = activeQuiz.questions.length;
    const percentage = Math.round((score / total) * 100);
    const result = {
      userId: user?.uid || 'local-user',
      studentName: studentNameProfile || 'Student',
      quizTitle: activeQuiz.title,
      score, total, percentage,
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

  useEffect(() => {
    if (!activeQuiz || quizFinished) return;
    if (quizTimeLeft <= 0) {
      finishQuiz();
      return;
    }
    const timer = setInterval(() => setQuizTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, quizFinished, quizTimeLeft]);

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizTimeLeft(quiz.durationSec);
    setQuizFinished(false);
  };

  const handleAdmissionSubmit = async (e) => {
    e.preventDefault();
    if (!admissionForm.studentName || !admissionForm.phone) {
      showToast('Please enter student name and contact number.', 'error');
      return;
    }
    const record = { ...admissionForm, status: 'Pending', createdAt: Date.now() };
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

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.message) {
      showToast('Please fill in your name and message.', 'error');
      return;
    }
    const msg = { ...contactForm, createdAt: Date.now() };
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

  const updateAdmissionStatus = async (id, status) => {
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

  const addAnnouncement = async (e) => {
    e.preventDefault();
    if (!newAnnouncement.title || !newAnnouncement.body) return;
    const item = {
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

  const navigateTo = (target) => {
    setPage(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryNav = [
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
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <div className="bg-[#0B1F3A] text-white text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
              <MapPin className="w-3.5 h-3.5" /> Lahore, Pakistan
            </span>
            <span className="hidden sm:inline text-white/70">•</span>
            <span className="hidden sm:inline text-emerald-300">{t.tagline}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigateTo('student-dashboard')} className="hover:text-emerald-300 transition flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> {t.nav.student}
            </button>
            <button onClick={() => navigateTo('parent-dashboard')} className="hover:text-emerald-300 transition flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> {t.nav.parent}
            </button>
            <button onClick={() => navigateTo('admin-dashboard')} className="hover:text-amber-300 transition flex items-center gap-1 text-amber-300 font-medium">
              <Shield className="w-3.5 h-3.5" /> {t.nav.admin}
            </button>
            <button onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1 transition">
              <Globe className="w-3 h-3" /> {t.langSwitch}
            </button>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigateTo('home')} className="flex items-center gap-2.5 text-left">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#059669] flex items-center justify-center text-white shadow-md">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base text-[#0B1F3A] leading-tight tracking-tight">{t.brand}</div>
              <div className="text-[10px] sm:text-[11px] text-emerald-700 font-medium">Inam Ul Hassan Shakir • MSc Chemistry, B.Ed</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {primaryNav.slice(0, 7).map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  page === item.id ? 'bg-[#0B1F3A] text-white' : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button onClick={() => navigateTo('admission')} className="ml-2 bg-[#059669] hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold shadow-sm transition">
              {t.nav.admission}
            </button>
          </nav>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 rounded-lg text-[#0B1F3A] hover:bg-slate-100" aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        <div className="hidden lg:block bg-slate-50 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-end gap-5 text-xs font-medium text-slate-600">
            <button onClick={() => navigateTo('fees')} className={`hover:text-[#059669] ${page === 'fees' ? 'text-[#059669] font-bold' : ''}`}>{t.nav.fees}</button>
            <button onClick={() => navigateTo('blog')} className={`hover:text-[#059669] ${page === 'blog' ? 'text-[#059669] font-bold' : ''}`}>{t.nav.blog}</button>
            <button onClick={() => navigateTo('contact')} className={`hover:text-[#059669] ${page === 'contact' ? 'text-[#059669] font-bold' : ''}`}>{t.nav.contact}</button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 grid grid-cols-2 gap-2 shadow-lg">
            {primaryNav.map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                  page === item.id ? 'bg-[#0B1F3A] text-white' : 'bg-slate-50 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {toast && (
        <div className="fixed bottom-20 right-4 z-50 max-w-sm animate-bounce">
          <div className={`px-4 py-3 rounded-xl shadow-xl text-white text-sm font-medium flex items-center gap-2 ${
            toast.type === 'error' ? 'bg-red-600' : toast.type === 'info' ? 'bg-[#0B1F3A]' : 'bg-[#059669]'
          }`}>
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      <main className="flex-1">
        {page === 'home' && (
          <div>
            <section className="relative bg-gradient-to-br from-[#0B1F3A] via-[#102d54] to-[#083c34] text-white overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-12 gap-10 items-center">
                <div className="md:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 text-amber-300 px-3.5 py-1.5 rounded-full text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" /> {t.heroBadge}
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight font-serif tracking-tight">{t.heroTitle}</h1>
                  <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">{t.heroSub}</p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button onClick={() => navigateTo('admission')} className="bg-[#059669] hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition flex items-center gap-2">
                      {t.cta.joinLive} <ChevronRight className="w-4 h-4" />
                    </button>
                    <button onClick={() => navigateTo('courses')} className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-6 py-3 rounded-xl font-semibold transition">
                      {t.cta.exploreCourses}
                    </button>
                    <button onClick={() => navigateTo('contact')} className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 px-6 py-3 rounded-xl font-semibold transition">
                      {t.cta.contactTeacher}
                    </button>
                  </div>
                </div>

                <div className="md:col-span-5">
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-2xl">
                    <div className="w-36 h-36 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-emerald-500/40 to-amber-400/30 border-4 border-amber-400/80 ring-4 ring-emerald-500/30 flex items-center justify-center mb-4 shadow-xl">
                      {!photoError && CONFIG.teacherPhotoUrl ? (
                        <img src={CONFIG.teacherPhotoUrl} alt={CONFIG.teacherName} onError={() => setPhotoError(true)} className="w-full h-full object-cover object-top" />
                      ) : (
                        <span className="text-3xl font-extrabold text-white tracking-wider">{CONFIG.initials}</span>
                      )}
                    </div>
                    <div className="text-center space-y-1">
                      <h2 className="text-xl font-bold text-white">{CONFIG.teacherName}</h2>
                      <p className="text-emerald-300 text-sm font-medium">MSc Chemistry • B.Ed (Chemistry & Biology)</p>
                      <p className="text-slate-300 text-xs">Experienced Science & Chemistry Educator • {CONFIG.location}</p>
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

            <section className="max-w-7xl mx-auto px-4 py-14">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-emerald-700 font-semibold text-xs uppercase tracking-wider">Core Disciplines</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 font-serif">Main Subjects Taught</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { title: 'Chemistry', icon: FlaskConical, color: 'from-[#0B1F3A] to-blue-900', desc: 'Organic, Inorganic, and Physical Chemistry with numericals, mechanisms, and board/O/A-Level past paper focus.' },
                  { title: 'Biology', icon: Dna, color: 'from-[#059669] to-teal-700', desc: 'Cell biology, human physiology, genetics, and ecology taught with clear diagrams and structured answer techniques.' },
                  { title: 'General Science', icon: Atom, color: 'from-amber-600 to-amber-500', desc: 'Strong conceptual foundations for school-level science learners preparing for Matric and O-Level tracks.' },
                ].map((sub) => (
                  <div key={sub.title} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${sub.color} text-white flex items-center justify-center mb-4`}>
                      <sub.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0B1F3A] mb-2">{sub.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{sub.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 py-14">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-emerald-700 font-semibold text-xs uppercase tracking-wider">Academic Programs</span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1 font-serif">Featured Courses</h2>
                </div>
                <button onClick={() => navigateTo('courses')} className="text-sm font-semibold text-[#059669] hover:underline flex items-center gap-1">
                  View all 11 courses <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {courses.slice(0, 4).map((c) => (
                  <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                    <div>
                      <span className="inline-block bg-emerald-50 text-[#059669] text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-2">{c.level}</span>
                      <h3 className="font-bold text-[#0B1F3A] text-lg">{c.title}</h3>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-3">{c.description}</p>
                    </div>
                    <button onClick={() => { setSelectedCourse(c); navigateTo('courses'); }} className="mt-4 w-full py-2 rounded-lg bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-semibold transition">
                      View Syllabus & Enroll
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {page === 'courses' && (
          <section className="max-w-7xl mx-auto px-4 py-12 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif">Course Catalog</h1>
                <p className="text-sm text-slate-600 mt-1">Explore all 11 Chemistry & Biology programs for Matric, FSc, O-Level, and A-Level.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select value={courseFilterLevel} onChange={(e) => setCourseFilterLevel(e.target.value)} className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm">
                  <option value="All">All Levels</option>
                  <option value="Matric">Matric (9th & 10th)</option>
                  <option value="Intermediate / FSc">Intermediate / FSc</option>
                  <option value="O-Level">O-Level</option>
                  <option value="A-Level">A-Level</option>
                </select>
                <select value={courseFilterSubject} onChange={(e) => setCourseFilterSubject(e.target.value)} className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm">
                  <option value="All">All Subjects</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="bg-emerald-50 text-[#059669] text-xs font-semibold px-2.5 py-0.5 rounded-full">{c.level}</span>
                      <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">{c.subject}</span>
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
                    <button onClick={() => setSelectedCourse(c)} className="flex-1 py-2 rounded-lg border border-[#0B1F3A] text-[#0B1F3A] hover:bg-slate-50 text-xs font-semibold transition">
                      Details & Syllabus
                    </button>
                    <button onClick={() => { setAdmissionForm((prev) => ({ ...prev, classLevel: c.title, subjects: c.subject })); navigateTo('admission'); }} className="flex-1 py-2 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-xs font-semibold transition">
                      {t.cta.enrollNow}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {selectedCourse && (
              <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold text-[#059669] uppercase">{selectedCourse.level} • {selectedCourse.subject}</span>
                      <h2 className="text-2xl font-bold text-[#0B1F3A]">{selectedCourse.title}</h2>
                    </div>
                    <button onClick={() => setSelectedCourse(null)} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
                  </div>
                  <p className="text-sm text-slate-600">{selectedCourse.description}</p>
                  <div>
                    <h3 className="font-bold text-sm text-[#0B1F3A] mb-2">Learning Outcomes</h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {selectedCourse.outcomes.map((o) => (
                        <li key={o} className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-[#059669] mt-0.5 shrink-0" /> {o}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#0B1F3A] mb-2">Course Syllabus Outline</h3>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {selectedCourse.syllabus.map((s) => (
                        <div key={s} className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700">{s}</div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button onClick={() => setSelectedCourse(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium">Close</button>
                    <button onClick={() => { setAdmissionForm((prev) => ({ ...prev, classLevel: selectedCourse.title, subjects: selectedCourse.subject })); setSelectedCourse(null); navigateTo('admission'); }} className="px-5 py-2 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-emerald-700">
                      Enroll in {selectedCourse.title}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {page === 'admission' && (
          <section className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h1 className="text-3xl font-bold text-[#0B1F3A] font-serif mb-2">Online Admission Form</h1>
              {admissionSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
                  <CheckCircle className="w-12 h-12 text-[#059669] mx-auto" />
                  <h2 className="text-xl font-bold text-[#0B1F3A]">Application Received!</h2>
                  <button onClick={() => setAdmissionSubmitted(false)} className="border border-slate-300 px-5 py-2.5 rounded-xl text-sm font-semibold">Submit Another</button>
                </div>
              ) : (
                <form onSubmit={handleAdmissionSubmit} className="grid sm:grid-cols-2 gap-4">
                  <input required placeholder="Student Full Name *" value={admissionForm.studentName} onChange={(e) => setAdmissionForm({ ...admissionForm, studentName: e.target.value })} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  <input required placeholder="Contact Number *" value={admissionForm.phone} onChange={(e) => setAdmissionForm({ ...admissionForm, phone: e.target.value })} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  <button type="submit" className="sm:col-span-2 py-3 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white font-semibold">Submit Admission Application</button>
                </form>
              )}
            </div>
          </section>
        )}

        {page === 'contact' && (
          <section className="max-w-3xl mx-auto px-4 py-12">
            <form onSubmit={handleContactSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h1 className="text-2xl font-bold text-[#0B1F3A]">Contact Teacher</h1>
              <input required placeholder="Your Full Name *" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <textarea required rows={4} placeholder="Your Message *" value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl bg-[#0B1F3A] text-white font-semibold">Send Message</button>
            </form>
          </section>
        )}

        {(page === 'student-dashboard' || page === 'parent-dashboard' || page === 'admin-dashboard') && (
          <section className="max-w-5xl mx-auto px-4 py-12 space-y-6">
            <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">Portal ({page})</h1>
                <p className="text-xs text-slate-300 mt-1">Auth Status: {authReady ? 'Connected Securely' : 'Connecting...'}</p>
              </div>
              <input value={studentNameProfile} onChange={(e) => setStudentNameProfile(e.target.value)} className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white" />
            </div>
            <form onSubmit={addAnnouncement} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h2 className="font-bold text-[#0B1F3A]">Publish Announcement</h2>
              <input value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })} placeholder="Title" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <textarea value={newAnnouncement.body} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, body: e.target.value })} placeholder="Message" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#059669] text-white text-sm font-semibold">Publish</button>
            </form>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
              {announcements.map((a) => (
                <div key={a.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-sm">{a.title}</div>
                  <div className="text-xs text-slate-600">{a.body}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
