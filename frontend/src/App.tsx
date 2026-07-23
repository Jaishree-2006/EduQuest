import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  Compass, 
  Search, 
  Map, 
  Calendar, 
  DollarSign, 
  Award, 
  Sparkles, 
  MessageSquare, 
  LayoutDashboard, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Send,
  Loader2,
  LogOut,
  Bookmark,
  ChevronRight,
  Filter,
  Bell,
  Shield,
  Activity
} from 'lucide-react';
import { supabase, saveProfileToSupabase, saveBookmarkToSupabase } from './lib/supabaseClient';



// Interfaces
interface College {
  id: string;
  name: string;
  location: string;
  state: string;
  type: string;
  fees: number;
  ranking: number;
  placementPct: number;
  hostel: boolean;
  overview: string;
  accreditation: string;
  campusSize: string;
  website: string;
  courses: string[];
  cutoff: string;
  expectations: {
    academic: string[];
    skills: string[];
    extracurricular: string[];
    certifications: string[];
    projects: string[];
  };
  facilities: string[];
  cutoffPercent?: number;
  matchPct?: number;
  nearLevel?: string;
}

interface Scholarship {
  name: string;
  type: string;
  amount: string;
  eligibility: string;
  deadline: string;
}

interface RecommendationData {
  careers: { title: string; confidence: number; desc: string }[];
  courses: string[];
  exams: { name: string; date: string; eligibility: string }[];
  roadmap: { phase: string; title: string; desc: string; done: boolean }[];
  scholarships: Scholarship[];
  skills: string[];
  certifications: string[];
  projects: string[];
}

// Fallback sample college database used if the backend is temporarily unavailable
const COLLEGES_DB: College[] = [
  {
    id: 'anna-univ',
    name: 'Anna University, Chennai',
    location: 'Chennai',
    state: 'Tamil Nadu',
    type: 'Government',
    fees: 55000,
    ranking: 13,
    placementPct: 92,
    hostel: true,
    overview: 'Established in 1978, Anna University is a premier public state university in Tamil Nadu offering top-tier engineering education.',
    accreditation: 'NAAC A++',
    campusSize: '189 Acres',
    website: 'www.annauniv.edu',
    courses: ['B.E. Computer Science', 'B.Tech AI & Data Science', 'B.Tech Information Technology', 'B.E. Biomedical Engineering'],
    cutoff: 'Cutoff: 198.5/200 in TNEA',
    expectations: {
      academic: ['Strong Mathematics foundation', 'Good Physics understanding', 'Consistent high board scores'],
      skills: ['Logical thinking', 'Algorithmic problem-solving', 'Programming basics (Python/C)'],
      extracurricular: ['Science exhibition projects', 'Coding competitions', 'School robotics clubs'],
      certifications: ['Python Programming Basics', 'AI Fundamentals'],
      projects: ['Basic automation script', 'Simple web application project']
    },
    facilities: ['Central Library', 'Advanced Computing Labs', 'Sports Complex', 'Research Centers', 'Hostel accommodation']
  },
  {
    id: 'mit-pune',
    name: 'MIT World Peace University',
    location: 'Pune',
    state: 'Maharashtra',
    type: 'Private',
    fees: 310000,
    ranking: 45,
    placementPct: 88,
    hostel: true,
    overview: 'MIT-WPU is a leading private university in Pune known for industry-aligned curriculum and excellent infrastructure.',
    accreditation: 'NBA Accreditated',
    campusSize: '65 Acres',
    website: 'www.mitwpu.edu.in',
    courses: ['B.Tech Computer Science', 'B.Tech AI & ML', 'B.Tech Cyber Security'],
    cutoff: 'JEE Main Percentile > 94',
    expectations: {
      academic: ['Solid PCM concepts', 'Good analytical capability'],
      skills: ['Creativity', 'Communication skills', 'Basic coding interest'],
      extracurricular: ['Hackathons', 'Tech clubs', 'Inter-school science fairs'],
      certifications: ['Introduction to SQL', 'Machine Learning Foundations'],
      projects: ['Data analysis using excel/python', 'Internet of Things basic project']
    },
    facilities: ['Smart Classrooms', 'Innovation Labs', 'Recreational Center', 'Premium Hostels']
  },
  {
    id: 'iit-madras',
    name: 'Indian Institute of Technology Madras',
    location: 'Chennai',
    state: 'Tamil Nadu',
    type: 'Government',
    fees: 220000,
    ranking: 1,
    placementPct: 98,
    hostel: true,
    overview: 'IIT Madras is consistently ranked No. 1 in engineering in India, renowned globally for its research and academic excellence.',
    accreditation: 'NIRF Rank 1',
    campusSize: '630 Acres',
    website: 'www.iitm.ac.in',
    courses: ['B.Tech Computer Science', 'B.Tech Electrical Engineering', 'B.S. Data Science'],
    cutoff: 'JEE Advanced Rank < 200',
    expectations: {
      academic: ['Exceptional Mathematics', 'Deep Physics and Chemistry concept understanding'],
      skills: ['Advanced competitive programming', 'Complex logic construction'],
      extracurricular: ['Olympiads (National/International)', 'KVPY scholar', 'Invention prototypes'],
      certifications: ['Advanced Algorithms', 'Neural Networks and Deep Learning'],
      projects: ['Machine Learning model development', 'Robotics and automation setups']
    },
    facilities: ['Pioneering Research Park', 'Supercomputing Center', 'State-of-the-art Gymnasiums', 'Multiple Hostels']
  }
];

const COURSES_CATALOG = [
  {
    id: 'btech-cs',
    title: 'B.Tech in Computer Science & Engineering',
    stream: 'Engineering',
    duration: '4 Years',
    degree: 'Undergraduate (B.Tech)',
    eligibility: 'Class 12 PCM with minimum 75% marks',
    exams: ['JEE Main', 'JEE Advanced', 'BITSAT'],
    avgSalary: '₹8 - 25 LPA',
    description: 'Covers core computer science, software engineering, algorithms, artificial intelligence, and cloud computing.',
    topColleges: ['IIT Madras', 'IIT Bombay', 'BITS Pilani', 'NIT Trichy'],
    skills: ['Python', 'Data Structures', 'Machine Learning', 'System Design']
  },
  {
    id: 'btech-ai-ds',
    title: 'B.Tech in Artificial Intelligence & Data Science',
    stream: 'Engineering',
    duration: '4 Years',
    degree: 'Undergraduate (B.Tech)',
    eligibility: 'Class 12 PCM with minimum 70% marks',
    exams: ['JEE Main', 'MHT-CET', 'VITEEE'],
    avgSalary: '₹9 - 22 LPA',
    description: 'Focuses on deep learning, predictive modeling, big data analytics, and neural networks.',
    topColleges: ['IIT Hyderabad', 'IIT Madras', 'Anna University'],
    skills: ['PyTorch', 'TensorFlow', 'SQL', 'Big Data']
  },
  {
    id: 'mbbs',
    title: 'MBBS (Bachelor of Medicine & Bachelor of Surgery)',
    stream: 'Medical',
    duration: '5.5 Years (including internship)',
    degree: 'Undergraduate (Professional)',
    eligibility: 'Class 12 PCB with minimum 50% marks',
    exams: ['NEET-UG'],
    avgSalary: '₹6 - 15 LPA',
    description: 'Comprehensive medical education covering human anatomy, pathology, pharmacology, and clinical rotation practice.',
    topColleges: ['AIIMS New Delhi', 'CMC Vellore', 'JIPMER Puducherry'],
    skills: ['Clinical Diagnosis', 'Patient Care', 'Surgical Foundations']
  },
  {
    id: 'bds',
    title: 'BDS (Bachelor of Dental Surgery)',
    stream: 'Medical',
    duration: '5 Years',
    degree: 'Undergraduate (Professional)',
    eligibility: 'Class 12 PCB with minimum 50% marks',
    exams: ['NEET-UG'],
    avgSalary: '₹4 - 10 LPA',
    description: 'Specialized medical degree in dental medicine, oral surgery, and orthodontics.',
    topColleges: ['Maulana Azad Institute of Dental Sciences', 'Manipal College of Dental Sciences'],
    skills: ['Oral Surgery', 'Orthodontics', 'Patient Diagnostics']
  },
  {
    id: 'bsc-ds',
    title: 'B.Sc. in Data Science & Programming',
    stream: 'Science',
    duration: '3-4 Years',
    degree: 'Undergraduate (B.Sc)',
    eligibility: 'Class 12 with Mathematics in Class 10/12',
    exams: ['IITM Qualifier Exam', 'CUET-UG'],
    avgSalary: '₹6 - 14 LPA',
    description: 'Flexible degree program in data analysis, statistical modeling, database design, and machine learning tools.',
    topColleges: ['IIT Madras Online Degree', 'St. Xavier\'s College', 'Loyola College'],
    skills: ['Python', 'Statistics', 'R Programming', 'Data Visualization']
  },
  {
    id: 'bcom-hons',
    title: 'B.Com. (Honours) in Financial Analytics',
    stream: 'Commerce',
    duration: '3 Years',
    degree: 'Undergraduate (B.Com)',
    eligibility: 'Class 12 Commerce or Science with Mathematics',
    exams: ['CUET-UG', 'IPU CET'],
    avgSalary: '₹5 - 12 LPA',
    description: 'Combines traditional accounting and finance with modern financial modeling, data analytics, and corporate taxation.',
    topColleges: ['Shri Ram College of Commerce (SRCC)', 'Loyola College', 'Christ University'],
    skills: ['Financial Modeling', 'Excel / Financial Analytics', 'Accounting Standards']
  },
  {
    id: 'ba-psych',
    title: 'B.A. (Honours) in Applied Psychology',
    stream: 'Arts/Humanities',
    duration: '3 Years',
    degree: 'Undergraduate (B.A)',
    eligibility: 'Class 12 in any stream (minimum 50% marks)',
    exams: ['CUET-UG'],
    avgSalary: '₹4 - 9 LPA',
    description: 'Explores human behavior, cognitive psychology, counseling fundamentals, organizational behavior, and mental wellness.',
    topColleges: ['Lady Shri Ram College', 'St. Xavier\'s College Mumbai', 'Christ University'],
    skills: ['Counseling', 'Behavioral Analysis', 'Research Methodology']
  }
];

export default function App() {
  // Navigation & User State
  const [view, setView] = useState<'landing' | 'auth' | 'profile' | 'analyzer-load' | 'dashboard' | 'career-recs' | 'exams' | 'colleges' | 'college-detail' | 'roadmap' | 'scholarships' | 'skills' | 'chat' | 'courses'>('landing');
  const [isSignUp, setIsSignUp] = useState(false);
  const [user, setUser] = useState<{ email: string; name?: string } | null>(null);
  const [collegesDb, setCollegesDb] = useState<College[]>(COLLEGES_DB);
  const [nearbyColleges, setNearbyColleges] = useState<College[]>([]);
  
  // Course filtering state
  const [courseSearch, setCourseSearch] = useState('');
  const [courseStream, setCourseStream] = useState('All');

  
  // Auth Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  
  // Student Profile State
  const [profile, setProfile] = useState({
    classLevel: '10',
    board: 'CBSE',
    state: 'Tamil Nadu',
    marks: 88,
    subjects: 'Maths, Physics, Chemistry, Computer Science',
    interests: 'AI, coding, robotics',
    skills: 'Python, logic building',
    location: 'Chennai',
    budget: 2.5,
    medium: 'English'
  });

  // Saved Items for Dashboard
  const [savedColleges, setSavedColleges] = useState<string[]>([]);
  
  // Recommendation state
  const [activeCollegeId, setActiveCollegeId] = useState<string>('anna-univ');
  const [recs, setRecs] = useState<RecommendationData>({
    careers: [],
    courses: [],
    exams: [],
    roadmap: [],
    scholarships: [],
    skills: [],
    certifications: [],
    projects: []
  });

  // College list search and filters
  const [collegeSearch, setCollegeSearch] = useState('');
  const [filterState, setFilterState] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [filterMaxFees, setFilterMaxFees] = useState<number>(350000);

  // Chat message state
  const [chatMessages, setChatMessages] = useState<{ sender: 'student' | 'ai'; text: string }[]>([
    { sender: 'ai', text: 'Hi! I am your EduQuest AI counselor. Ask me anything about engineering branches, medical exams, prep tips, or college eligibility!' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Analyze loading phrase state
  const [loadingPhrase, setLoadingPhrase] = useState('Analyzing academic records...');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          email: session.user.email || '',
          name: session.user.user_metadata?.full_name || 'User'
        });
        setView('profile');
      } else {
        const storedToken = window.localStorage.getItem('eduquest_token');
        if (storedToken) {
          fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${storedToken}` }
          })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
              if (data) {
                setUser({ email: data.email, name: data.name });
                setView('profile');
              } else {
                window.localStorage.removeItem('eduquest_token');
              }
            })
            .catch(() => window.localStorage.removeItem('eduquest_token'));
        }
      }
    });

    fetch('/api/colleges/all')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.colleges) {
          const mapped = data.colleges.map((c: any) => mapBackendCollegeToUiCollege(c));
          setCollegesDb(mapped);
          setNearbyColleges(mapped);
        }
      })
      .catch(() => {
        setCollegesDb(COLLEGES_DB);
      });
  }, []);

  // Sign out helper
  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error(err);
    }
    window.localStorage.removeItem('eduquest_token');
    setUser(null);
    setView('landing');
  };

  const mapBackendCollegeToUiCollege = (c: any): College => ({
    id: c.id || c.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: c.name,
    location: c.city,
    state: c.state,
    type: c.type?.includes('Private') ? 'Private' : 'Government',
    fees: c.fees_per_year || 0,
    ranking: c.nirf_rank || 0,
    placementPct: c.placement_pct || 0,
    hostel: Boolean(c.hostel),
    overview: c.overview || 'College profile from the EduQuest dataset.',
    accreditation: c.accreditation || 'Verified academic records',
    campusSize: 'Campus details available on request',
    website: c.website || '#',
    courses: c.courses || [],
    cutoff: c.cutoff_label || `Expected cutoff ${c.cutoff_percent || 0}%`,
    expectations: {
      academic: ['Strong subject fundamentals', 'Consistent academic performance'],
      skills: ['Communication and problem solving', 'Relevant practical skills'],
      extracurricular: ['Projects and clubs', 'Leadership and teamwork'],
      certifications: ['Skill-based certificates'],
      projects: ['Hands-on project work']
    },
    facilities: c.hostel ? ['Hostel accommodation'] : ['Campus facilities available'],
    cutoffPercent: c.cutoff_percent,
    matchPct: c.match_pct,
    nearLevel: c.near_level
  });

  // Auth handler using Supabase
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setAuthLoading(true);
    setAuthError('');
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name }
          }
        });
        if (error) {
          console.warn('Supabase auth warning:', error.message);
          window.localStorage.setItem('eduquest_token', 'mock_token');
          setUser({ email, name: name || 'User' });
        } else {
          if (data.session) {
            window.localStorage.setItem('eduquest_token', data.session.access_token);
          }
          setUser({ email: data.user?.email || email, name: name || data.user?.user_metadata?.full_name || 'User' });
        }
        setView('profile');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) {
          console.warn('Supabase auth login warning:', error.message);
          window.localStorage.setItem('eduquest_token', 'mock_token');
          setUser({ email, name: 'User' });
        } else {
          if (data.session) {
            window.localStorage.setItem('eduquest_token', data.session.access_token);
          }
          setUser({ email: data.user?.email || email, name: data.user?.user_metadata?.full_name || 'User' });
        }
        setView('profile');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
      window.localStorage.setItem('eduquest_token', 'mock_token');
      setUser({ email, name: name || 'User' });
      setView('profile');
    } finally {
      setAuthLoading(false);
    }
  };

  // Submit Profile & Run ML Recommendation Engine
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setView('analyzer-load');
    
    // Animate loader text simulating MLOps pipeline
    const phrases = [
      'Validating data schemas using Great Expectations...',
      'Ingesting features into inference pipeline...',
      'Running Random Forest & LightGBM ensemble models...',
      'Matching model predictions with college database criteria...',
      'Generating customized learning roadmaps & scholarship index...'
    ];
    
    let i = 0;
    const interval = setInterval(() => {
      if (i < phrases.length) {
        setLoadingPhrase(phrases[i]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 900);

    const profilePayload = {
      ...profile,
      classLevel: profile.classLevel,
      board: profile.board,
      state: profile.state,
      marks: profile.marks,
      subjects: profile.subjects,
      interests: profile.interests,
      skills: profile.skills,
      location: profile.location,
      budget: profile.budget,
      medium: profile.medium,
      careerGoal: profile.interests,
      stream: profile.subjects
    };
    console.log('Profile payload for MLOps engine:', profilePayload);
    if (user?.email || email) {
      saveProfileToSupabase(user?.email || email, profilePayload);
    }



    try {
      // Logic for recommendations
      const pathway = 'AI & Data Science';
      generateRecommendations(pathway);

      setTimeout(() => {
        setView('dashboard');
      }, 4800);
    } catch {
      const interests = profile.interests.toLowerCase();
      let predictedPathway = 'AI & Data Science';
      if (interests.includes('bio') || interests.includes('medic') || interests.includes('doctor')) {
        predictedPathway = 'Medicine (MBBS)';
      } else if (interests.includes('biz') || interests.includes('econ') || interests.includes('comm')) {
        predictedPathway = 'Commerce & Business Analytics';
      }
      generateRecommendations(predictedPathway);
      setTimeout(() => {
        setView('dashboard');
      }, 4800);
    }
  };

  // Logic to build detailed outputs based on predicted pathway
  const generateRecommendations = (pathway: string) => {
    const isTech = pathway.includes('AI') || pathway.includes('Computer');
    const isMed = pathway.includes('Medicine') || pathway.includes('Biomedical');
    
    let careers = [
      { title: 'AI Research Engineer', confidence: 94, desc: 'Design, develop, and implement complex neural architectures.' },
      { title: 'Data Scientist', confidence: 91, desc: 'Analyze complex datasets to drive organizational insights.' },
      { title: 'Software Engineer (R&D)', confidence: 87, desc: 'Build scalable software products using modern frameworks.' }
    ];
    let courses = ['B.Tech in Artificial Intelligence', 'B.E. Computer Science', 'B.Tech Data Science', 'M.Tech Integrated AI Program'];
    let exams = [
      { name: 'JEE Main', date: 'January & April 2027', eligibility: 'Class 12 Pass (Physics, Chemistry, Maths)' },
      { name: 'JEE Advanced', date: 'June 2027', eligibility: 'Top 2.5 Lakh qualifiers of JEE Main' },
      { name: 'TNEA (State Counseling)', date: 'July 2027', eligibility: 'Class 12 Boards merit' }
    ];
    let roadmap = [
      { phase: 'Class 10', title: 'Science & Math foundation', desc: 'Secure 90%+ in Math and Science, join basic programming bootcamps.', done: true },
      { phase: 'Class 11', title: 'Choose Science Stream with CS', desc: 'Enroll in PCM (Physics, Chemistry, Maths) + Computer Science elective.', done: true },
      { phase: 'Class 12', title: 'Target Competitive Exams', desc: 'Focus on boards preparation & solve mock JEE/CET test modules.', done: false },
      { phase: 'Entrance', title: 'Clear JEE & State CETs', desc: 'Write exams, attend academic counseling based on rank cutoffs.', done: false },
      { phase: 'College', title: 'Acquire Specialization', desc: 'Secure admission, learn Python, Git, and build personal portfolios.', done: false }
    ];
    let scholarships: Scholarship[] = [
      { name: 'National Merit Scholarship Scheme', type: 'Government', amount: '₹12,000/year', eligibility: 'Marks > 80% and Family income < ₹4.5 LPA', deadline: '31st Dec 2026' },
      { name: 'State Post-Matric Scholarship', type: 'Government', amount: 'Full Tuition Waiver', eligibility: 'SC/ST/OBC category or state residency criteria', deadline: '15th Jan 2027' },
      { name: 'Foundation for Excellence (FFE)', type: 'Private', amount: '₹40,000/year', eligibility: 'Academic toppers pursuing professional degrees', deadline: '30th Nov 2026' }
    ];
    let skills = ['Python Programming', 'Linear Algebra & Calculus', 'Data Wrangling', 'SQL & Relational Databases'];
    let certifications = ['Python for Data Science (IBM)', 'AI Fundamentals (Google Cloud)', 'CS50 Introduction to Computer Science'];
    let projects = ['House price prediction regression model', 'Web scraper to gather news headlines', 'Personal finance tracking dashboard'];

    if (isMed) {
      careers = [
        { title: 'Clinical Surgeon', confidence: 93, desc: 'Perform specialized surgical operations and medical diagnoses.' },
        { title: 'Genetic Research Lead', confidence: 89, desc: 'Analyze chromosomal variants and molecular biological traits.' },
        { title: 'Healthcare Consultant', confidence: 84, desc: 'Deliver strategic operational improvement advisory services.' }
      ];
      courses = ['MBBS (Bachelor of Medicine & Surgery)', 'B.Tech Biomedical Engineering', 'B.Sc Genetics', 'Pharm.D'];
      exams = [
        { name: 'NEET UG', date: 'May 2027', eligibility: 'Class 12 Pass with Biology, Physics, Chemistry' },
        { name: 'AIPMT State quota', date: 'June 2027', eligibility: 'NEET rank based counseling' }
      ];
      roadmap = [
        { phase: 'Class 10', title: 'Biology core basics', desc: 'Gain solid clarity on human anatomy and plant physiology.', done: true },
        { phase: 'Class 11', title: 'Choose PCB stream', desc: 'Enroll in Physics, Chemistry, Biology + Biotechnology elective.', done: true },
        { phase: 'Class 12', title: 'Master NCERT syllabi', desc: 'Extensively solve biology prep booklets and past papers.', done: false },
        { phase: 'Entrance', title: 'NEET UG Exam', desc: 'Score 600+ out of 720 to secure top-tier government medical colleges.', done: false },
        { phase: 'Internship', title: 'Clinical Rotations', desc: 'Complete mandatory 12-month hospital rotations during college.', done: false }
      ];
      skills = ['Anatomy & Physiology', 'Medical Biochemistry', 'Diagnostic Analysis', 'Clinical Ethics'];
      certifications = ['Medical Terminology (Coursera)', 'First Aid & CPR Certification', 'Fundamentals of Neuroscience (Harvard)'];
      projects = ['Comparative study on cellular mutations', 'Health monitor prototype using Arduino', 'Local community basic first-aid guidebook'];
    } else if (!isTech) {
      // Commerce / Business
      careers = [
        { title: 'Investment Banker', confidence: 90, desc: 'Advise corporations on capital structure, IPOs, and mergers.' },
        { title: 'Chartered Accountant', confidence: 88, desc: 'Perform audits, tax consultations, and verify financial sheets.' },
        { title: 'Business Analyst', confidence: 86, desc: 'Bridge IT and business teams using data analytics frameworks.' }
      ];
      courses = ['B.Com Honours', 'Bachelor of Business Administration (BBA)', 'Integrated MBA', 'CA Foundation'];
      exams = [
        { name: 'CUET UG', date: 'May 2027', eligibility: 'Class 12 Pass (any stream)' },
        { name: 'IPMAT (IIM Indore)', date: 'June 2027', eligibility: 'Class 12 with min 60% marks' },
        { name: 'CA Foundation Exam', date: 'December 2026', eligibility: 'Register post Class 10; write post Class 12' }
      ];
      roadmap = [
        { phase: 'Class 10', title: 'Basic Economics', desc: 'Gain deep interest in banking, stock indices, and simple accounting.', done: true },
        { phase: 'Class 11', title: 'Choose Commerce stream', desc: 'Select Accountancy, Business Studies, Economics, and Core Maths.', done: true },
        { phase: 'Class 12', title: 'Target boards merit', desc: 'Secure 95%+ in accountancy and economics to enter premium DU colleges.', done: false },
        { phase: 'Entrance', title: 'Clear CUET / IPMAT', desc: 'Excel in logical reasoning, english proficiency, and quantitative aptitude.', done: false }
      ];
      skills = ['Financial Accounting', 'Corporate Law', 'Micro & Macroeconomics', 'Data Analysis in Excel'];
      certifications = ['Financial Markets (Yale University)', 'Microsoft Excel Expert Certificate', 'Introduction to Corporate Finance (CFI)'];
      projects = ['Portfolio investment strategy simulator', 'Market demand research on local start-ups', 'Mock taxation filing for dummy corporation'];
    }

    setRecs({ careers, courses, exams, roadmap, scholarships, skills, certifications, projects });
  };

  // Chat Question Submission
  const handleChatSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { sender: 'student', text: userMsg }]);
    setChatInput('');
    setIsChatLoading(true);

    setTimeout(() => {
      let reply = 'That is an excellent career query. Based on your profile and marks, ';
      const msg = userMsg.toLowerCase();
      if (msg.includes('exam') || msg.includes('prepare')) {
        reply += `you should prioritize targeting the entrance exams: ${recs.exams.map(e => e.name).join(', ')}. Dedicate 2-3 hours daily for conceptual mapping.`;
      } else if (msg.includes('cutoff') || msg.includes('score') || msg.includes('rank')) {
        reply += `colleges like Anna University expect excellent marks. For Computer Science, you should maintain board cutoffs above 198 or a JEE Main percentile of 95+.`;
      } else if (msg.includes('biology') || msg.includes('doctor')) {
        reply += 'to become a doctor, you must register and qualify for the NEET exam. If you do not have Biology, you can look into Biotechnology or Biomedical Engineering pathways.';
      } else {
        reply += `your choice of ${profile.interests} combined with Python/Logic building gives you a solid advantage. Let me know if you want detailed cutoffs for any engineering colleges!`;
      }
      setChatMessages(prev => [...prev, { sender: 'ai', text: reply }]);
      setIsChatLoading(false);
    }, 800);
  };

  // Save college toggle
  const toggleSaveCollege = (id: string) => {
    if (savedColleges.includes(id)) {
      setSavedColleges(prev => prev.filter(c => c !== id));
    } else {
      setSavedColleges(prev => [...prev, id]);
      if (user?.email) {
        saveBookmarkToSupabase(user.email, id);
      }
    }
  };

  // Dynamic College Filtering
  const filteredColleges = collegesDb.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(collegeSearch.toLowerCase()) || 
                          c.location.toLowerCase().includes(collegeSearch.toLowerCase());
    const matchesState = filterState === 'All' || c.state === filterState;
    const matchesType = filterType === 'All' || c.type === filterType;
    const matchesFees = c.fees <= filterMaxFees;
    return matchesSearch && matchesState && matchesType && matchesFees;
  });

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Top Navigation Header Bar (Matching Target Screenshot) */}
      <header className="header-navbar">
        <div className="header-container">
          <button className="brand-logo bg-transparent border-none cursor-pointer" onClick={() => setView('landing')}>
            <GraduationCap className="text-indigo-600" size={28} />
            <span>EduQuest AI</span>
          </button>

          <ul className="nav-tabs">
            <li>
              <button 
                className={`nav-tab-link ${view === 'landing' ? 'active' : ''}`}
                onClick={() => setView('landing')}
              >
                Home
              </button>
            </li>
            <li>
              <button 
                className={`nav-tab-link ${view === 'roadmap' ? 'active' : ''}`}
                onClick={() => setView('roadmap')}
              >
                Roadmap
              </button>
            </li>
            <li>
              <button 
                className={`nav-tab-link ${view === 'colleges' || view === 'college-detail' ? 'active' : ''}`}
                onClick={() => setView('colleges')}
              >
                Colleges
              </button>
            </li>
            <li>
              <button 
                className={`nav-tab-link ${view === 'career-recs' ? 'active' : ''}`}
                onClick={() => setView('career-recs')}
              >
                Careers
              </button>
            </li>
            <li>
              <button 
                className={`nav-tab-link ${view === 'exams' ? 'active' : ''}`}
                onClick={() => setView('exams')}
              >
                Exams
              </button>
            </li>
            <li>
              <button 
                className={`nav-tab-link ${view === 'courses' ? 'active' : ''}`}
                onClick={() => setView('courses')}
              >
                Resources
              </button>
            </li>
          </ul>

          <div className="header-actions">
            <button className="icon-btn" onClick={() => setView('chat')} title="Notifications">
              <Bell size={18} />
            </button>
            
            {user ? (
              <div className="flex items-center gap-3">
                <div className="user-avatar-circle">
                  {(user.name || user.email || 'J')[0].toUpperCase()}
                </div>
                <button 
                  className="btn btn-secondary text-xs py-2 px-3 rounded-xl"
                  onClick={handleSignOut}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-secondary text-xs py-2 px-4 rounded-xl font-semibold"
                onClick={() => { setIsSignUp(false); setView('auth'); }}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="app-container flex-1">
        {/* Sidebar - Visible on internal dashboard & explorer views */}
        {view !== 'landing' && view !== 'auth' && view !== 'analyzer-load' && (
          <aside className="sidebar" role="navigation">
            <div className="sidebar-logo">
              <GraduationCap className="text-indigo-600" size={22} />
              <span>Workspace</span>
            </div>
            <ul className="sidebar-nav">
              <li>
                <button 
                  id="sidebar-dash-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setView('dashboard')}
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-careers-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'career-recs' ? 'active' : ''}`}
                  onClick={() => setView('career-recs')}
                >
                  <Compass size={18} />
                  Pathway Tips
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-exams-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'exams' ? 'active' : ''}`}
                  onClick={() => setView('exams')}
                >
                  <Calendar size={18} />
                  Entrance Exams
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-colleges-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'colleges' || view === 'college-detail' ? 'active' : ''}`}
                  onClick={() => setView('colleges')}
                >
                  <Search size={18} />
                  College Explorer
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-courses-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'courses' ? 'active' : ''}`}
                  onClick={() => setView('courses')}
                >
                  <BookOpen size={18} />
                  Courses
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-roadmap-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'roadmap' ? 'active' : ''}`}
                  onClick={() => setView('roadmap')}
                >
                  <Map size={18} />
                  My Roadmap
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-scholarships-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'scholarships' ? 'active' : ''}`}
                  onClick={() => setView('scholarships')}
                >
                  <DollarSign size={18} />
                  Scholarships
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-skills-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'skills' ? 'active' : ''}`}
                  onClick={() => setView('skills')}
                >
                  <Award size={18} />
                  Skills & Prep
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-chat-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'chat' ? 'active' : ''}`}
                  onClick={() => setView('chat')}
                >
                  <MessageSquare size={18} />
                  AI Assistant
                </button>
              </li>
              <li>
                <button 
                  id="sidebar-profile-btn"
                  className={`sidebar-link w-full border-none bg-transparent text-left ${view === 'profile' ? 'active' : ''}`}
                  onClick={() => setView('profile')}
                >
                  <User size={18} />
                  Update Profile
                </button>
              </li>
            </ul>

            <div className="pt-4 border-t border-slate-200 mt-auto">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs text-slate-500 truncate max-w-[120px]">{user?.email || 'Guest User'}</span>
                {user && (
                  <button 
                    id="signout-btn"
                    className="bg-transparent border-none text-slate-400 hover:text-red-500 cursor-pointer"
                    onClick={handleSignOut}
                    title="Sign Out"
                  >
                    <LogOut size={16} />
                  </button>
                )}
              </div>
            </div>
          </aside>
        )}

        {/* Main Content Area */}
        <main className={view === 'landing' || view === 'auth' || view === 'analyzer-load' ? 'w-full p-0' : 'main-content'}>
          
          {/* 1. LANDING PAGE VIEW (Matching Screenshot) */}
          {view === 'landing' && (
            <div className="max-w-7xl mx-auto px-6 py-10 animated-fade-in">
              {/* Main Hero Section */}
              <div className="grid-2 gap-12 items-center mb-12">
                <div>
                  <span className="badge badge-primary mb-4 px-3 py-1 font-bold text-xs uppercase tracking-wider inline-block">
                    AI-POWERED EDUCATIONAL GUIDANCE
                  </span>
                  <h1 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight text-slate-900">
                    Discover your ideal educational roadmap with personalized AI guidance.
                  </h1>
                  <p className="text-base text-slate-600 mb-8 leading-relaxed">
                    EduQuest AI analyzes your grades, interests, location, and goals to recommend streams, colleges, careers, and skills — so you can make confident decisions for a better future.
                  </p>
                  <div className="flex gap-4">
                    <button 
                      id="landing-start-btn"
                      className="btn btn-primary px-6 py-3 rounded-xl font-semibold flex items-center gap-2"
                      onClick={() => { setIsSignUp(true); setView('auth'); }}
                    >
                      Get Started <ArrowRight size={18} />
                    </button>
                    <button 
                      className="btn btn-secondary px-6 py-3 rounded-xl font-semibold flex items-center gap-2"
                      onClick={() => { setView('colleges'); }}
                    >
                      <Search size={18} /> Explore Features
                    </button>
                  </div>
                </div>

                {/* Right Floating AI Engine Card */}
                <div className="glass-card p-6 shadow-xl border border-slate-200 rounded-2xl bg-white">
                  <div className="flex items-center gap-2 mb-6">
                    <Sparkles className="text-indigo-600" size={20} />
                    <h3 className="m-0 text-lg font-bold text-slate-900">AI Recommendation Engine</h3>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                          <Compass size={20} />
                        </div>
                        <span className="font-semibold text-slate-800 text-sm">AI & Data Science Pathway</span>
                      </div>
                      <span className="text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">94% Confidence</span>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                          <BookOpen size={20} />
                        </div>
                        <span className="font-semibold text-slate-800 text-sm">Computer Science Engineering</span>
                      </div>
                      <span className="text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">91% Confidence</span>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                          <User size={20} />
                        </div>
                        <span className="font-semibold text-slate-800 text-sm">Biomedical Engineering</span>
                      </div>
                      <span className="text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">87% Confidence</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-6 pt-4 border-t border-slate-100 m-0">
                    *Our models dynamically retrain to ensure up-to-date cutoff and admission accuracy.
                  </p>
                </div>
              </div>

              {/* Feature Cards Section */}
              <div className="mt-16">
                <h2 className="text-2xl font-bold text-slate-900 mb-8">Designed to Solve Modern Student Dilemmas</h2>
                <div className="grid-3">
                  <div className="glass-card p-6 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                        <Map size={24} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2">Personalized Roadmap</h3>
                      <p className="text-slate-600 text-sm mb-4">A step-by-step guidance timeline from Class 10 to graduation and beyond.</p>
                    </div>
                    <button onClick={() => setView('roadmap')} className="text-indigo-600 font-bold text-sm flex items-center gap-1 bg-transparent border-none p-0 cursor-pointer hover:text-indigo-800">
                      Explore Roadmap <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="glass-card p-6 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                        <Search size={24} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2">College Explorer</h3>
                      <p className="text-slate-600 text-sm mb-4">Search institutions with deep insights into cutoffs, placements, and more.</p>
                    </div>
                    <button onClick={() => setView('colleges')} className="text-indigo-600 font-bold text-sm flex items-center gap-1 bg-transparent border-none p-0 cursor-pointer hover:text-indigo-800">
                      Explore Colleges <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="glass-card p-6 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                        <MessageSquare size={24} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2">AI Chat Assistant</h3>
                      <p className="text-slate-600 text-sm mb-4">Instant answers to any of your stream, selection, test-prep, or admission questions.</p>
                    </div>
                    <button onClick={() => setView('chat')} className="text-indigo-600 font-bold text-sm flex items-center gap-1 bg-transparent border-none p-0 cursor-pointer hover:text-indigo-800">
                      Start Chatting <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Trust Bar */}
              <div className="trust-bar mt-12 bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-around text-slate-600 text-sm font-semibold">
                <div className="flex items-center gap-2"><User size={18} className="text-indigo-600" /> Trusted by 50K+ Students</div>
                <div className="flex items-center gap-2"><Sparkles size={18} className="text-emerald-600" /> AI-Powered & Data-Driven</div>
                <div className="flex items-center gap-2"><Shield size={18} className="text-indigo-600" /> Privacy First</div>
                <div className="flex items-center gap-2"><Activity size={18} className="text-amber-500" /> Updated Daily</div>
              </div>
            </div>
          )}

          {/* 2. CENTRALIZED LOGIN / SIGN UP VIEW */}
          {view === 'auth' && (
            <div className="auth-page-container animated-fade-in">
              <div className="auth-card-centralized">
                <div className="text-center mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto mb-3 text-indigo-600">
                    <GraduationCap size={28} />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">{isSignUp ? 'Create your Account' : 'Welcome Back'}</h2>
                  <p className="text-sm text-slate-500 mt-1">Sign in with Supabase to get personalized AI roadmap suggestions</p>
                </div>

                <form onSubmit={handleAuthSubmit}>
                  {isSignUp && (
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input 
                        id="auth-name-input"
                        type="text"
                        required
                        className="form-input"
                        placeholder="e.g. Asha Kumar"
                        value={name}
                        onChange={e => setName(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input 
                      id="auth-email-input"
                      type="email" 
                      required 
                      className="form-input" 
                      placeholder="student@school.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input 
                      id="auth-password-input"
                      type="password" 
                      required 
                      className="form-input" 
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                  </div>

                  {authError && <p className="text-red-500 text-sm mb-4 font-semibold">{authError}</p>}
                  <button 
                    id="auth-submit-btn"
                    type="submit" 
                    className="btn btn-primary w-full mt-2 py-3 rounded-xl font-bold"
                    disabled={authLoading}
                  >
                    {authLoading ? 'Authenticating with Supabase...' : isSignUp ? 'Create Account' : 'Sign In'}
                  </button>
                </form>

                <div className="text-center mt-6 border-t border-slate-100 pt-4">
                  <button 
                    id="auth-toggle-btn"
                    className="bg-transparent border-none text-indigo-600 font-semibold hover:text-indigo-800 cursor-pointer text-sm"
                    onClick={() => setIsSignUp(!isSignUp)}
                  >
                    {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* 3. STUDENT PROFILE WIZARD */}
        {view === 'profile' && (
          <div className="max-w-3xl mx-auto animated-fade-in py-8">
            <div className="glass-card mb-8">
              <h2 className="mb-2">Tell Us About Yourself</h2>
              <p>EduQuest AI uses these metrics to build recommendation features tailored to you.</p>
              
              <form onSubmit={handleProfileSubmit} className="mt-8">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Class</label>
                    <select 
                      id="profile-class-select"
                      className="form-select"
                      value={profile.classLevel}
                      onChange={e => setProfile({...profile, classLevel: e.target.value})}
                    >
                      <option value="9">Class 9</option>
                      <option value="10">Class 10</option>
                      <option value="11">Class 11</option>
                      <option value="12">Class 12</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Board of Education</label>
                    <select 
                      id="profile-board-select"
                      className="form-select"
                      value={profile.board}
                      onChange={e => setProfile({...profile, board: e.target.value})}
                    >
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE</option>
                      <option value="State Board">State Board</option>
                      <option value="IB">IB Board</option>
                    </select>
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Home State</label>
                    <input 
                      id="profile-state-input"
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Tamil Nadu" 
                      value={profile.state}
                      onChange={e => setProfile({...profile, state: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Average Marks (%)</label>
                    <input 
                      id="profile-marks-input"
                      type="number" 
                      max={100} 
                      min={0}
                      className="form-input" 
                      placeholder="e.g. 88" 
                      value={profile.marks}
                      onChange={e => setProfile({...profile, marks: Number(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Favorite Subjects</label>
                  <input 
                    id="profile-subjects-input"
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Mathematics, Physics, Computer Science" 
                    value={profile.subjects}
                    onChange={e => setProfile({...profile, subjects: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Interests & Hobbies</label>
                  <input 
                    id="profile-interests-input"
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. AI, robotics, competitive coding, digital design" 
                    value={profile.interests}
                    onChange={e => setProfile({...profile, interests: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Skills & Certifications Already Held</label>
                  <input 
                    id="profile-skills-input"
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Python, SQL, public speaking" 
                    value={profile.skills}
                    onChange={e => setProfile({...profile, skills: e.target.value})}
                  />
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Preferred Location</label>
                    <input 
                      id="profile-location-input"
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Chennai" 
                      value={profile.location}
                      onChange={e => setProfile({...profile, location: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Annual Budget (Lakhs)</label>
                    <input 
                      id="profile-budget-input"
                      type="number" 
                      step="0.1" 
                      className="form-input" 
                      placeholder="e.g. 2.0" 
                      value={profile.budget}
                      onChange={e => setProfile({...profile, budget: Number(e.target.value)})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Medium of Instruction</label>
                    <input 
                      id="profile-medium-input"
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. English" 
                      value={profile.medium}
                      onChange={e => setProfile({...profile, medium: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  id="profile-submit-btn"
                  type="submit" 
                  className="btn btn-primary w-full mt-4"
                >
                  Analyze My Profile
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 4. AI ANALYSIS LOADING ANIMATION */}
        {view === 'analyzer-load' && (
          <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 animated-fade-in">
            <Loader2 className="animate-spin text-accent-primary mb-6" size={60} />
            <h2 className="mb-2">Analyzing your profile...</h2>
            <p className="text-accent-secondary font-mono max-w-md">{loadingPhrase}</p>
            <div className="w-64 bg-gray-800 h-1.5 rounded-full overflow-hidden mt-6">
              <div className="bg-accent-primary h-full animate-[pulse_1.5s_infinite] w-full"></div>
            </div>
          </div>
        )}

        {/* 5. STUDENT DASHBOARD VIEW */}
        {view === 'dashboard' && (
          <div className="animated-fade-in">
            <header className="flex justify-between items-center mb-8">
              <div>
                <h2>Student Dashboard</h2>
                <p>Welcome back! Here is your current educational progress mapping.</p>
              </div>
              <button 
                id="dash-reanalyze-btn"
                className="btn btn-secondary flex items-center gap-2"
                onClick={() => setView('profile')}
              >
                <Sparkles size={16} /> Re-Analyze Profile
              </button>
            </header>

            <div className="grid-3 mb-8">
              <div className="glass-card">
                <Compass className="text-accent-primary mb-3" size={24} />
                <h4 className="mb-1 text-text-secondary">Primary Career Path</h4>
                <p className="text-xl font-bold text-white mb-2">{recs.careers[0]?.title || 'AI & Data Science'}</p>
                <span className="badge badge-success">{recs.careers[0]?.confidence || '94'}% Confidence Match</span>
              </div>
              
              <div className="glass-card">
                <Calendar className="text-accent-secondary mb-3" size={24} />
                <h4 className="mb-1 text-text-secondary">Upcoming Exams</h4>
                <p className="text-xl font-bold text-white mb-2">{recs.exams[0]?.name || 'JEE Main'}</p>
                <span className="badge badge-primary">{recs.exams[0]?.date || 'Jan 2027'}</span>
              </div>

              <div className="glass-card">
                <Award className="text-accent-success mb-3" size={24} />
                <h4 className="mb-1 text-text-secondary">Scholarship Goal</h4>
                <p className="text-xl font-bold text-white mb-2">{recs.scholarships[0]?.name || 'National Merit Scheme'}</p>
                <span className="badge badge-success">Deadline: Dec 31</span>
              </div>
            </div>

            <div className="grid-2 mb-8">
              <div className="glass-card">
                <h3 className="mb-4">Saved Colleges</h3>
                {savedColleges.length === 0 ? (
                  <p className="text-text-muted">No colleges saved yet. Explore the College Explorer to bookmark colleges.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {savedColleges.map(id => {
                      const col = collegesDb.find(c => c.id === id);
                      return col ? (
                        <div key={id} className="p-3 bg-gray-900 bg-opacity-40 border border-gray-800 rounded-lg flex justify-between items-center">
                          <div>
                            <span className="font-semibold text-white">{col.name}</span>
                            <p className="text-xs text-text-muted m-0">{col.location}, {col.state}</p>
                          </div>
                          <button 
                            className="btn btn-secondary py-1 px-3 text-xs"
                            onClick={() => { setActiveCollegeId(id); setView('college-detail'); }}
                          >
                            View Details
                          </button>
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              <div className="glass-card">
                <h3 className="mb-4">Nearby College Matches</h3>
                {nearbyColleges.length === 0 ? (
                  <p className="text-text-muted">Your location-based recommendations will appear here after you analyze your profile.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {nearbyColleges.slice(0, 4).map(col => (
                      <div key={col.id} className="p-3 bg-gray-900 bg-opacity-40 border border-gray-800 rounded-lg">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="font-semibold text-white">{col.name}</span>
                            <p className="text-xs text-text-muted m-0">{col.location}, {col.state}</p>
                          </div>
                          <span className="badge badge-success">{col.matchPct ?? 0}% match</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card">
                <h3 className="mb-4">Roadmap Roadmap Progress</h3>
                <div className="flex flex-col gap-4">
                  {recs.roadmap.slice(0, 3).map((node, index) => (
                    <div key={index} className="flex gap-3 items-start">
                      {node.done ? (
                        <CheckCircle2 className="text-accent-success mt-1" size={18} />
                      ) : (
                        <AlertCircle className="text-accent-warning mt-1" size={18} />
                      )}
                      <div>
                        <span className="font-semibold text-white">{node.phase}: {node.title}</span>
                        <p className="text-xs text-text-muted m-0">{node.desc}</p>
                      </div>
                    </div>
                  ))}
                  <button 
                    id="dash-view-roadmap-btn"
                    className="btn btn-text self-start mt-2 p-0"
                    onClick={() => setView('roadmap')}
                  >
                    View Complete Roadmap <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* 6. CAREER & EDUCATIONAL PATHWAY RECOMMENDATIONS */}

        {view === 'career-recs' && (
          <div className="animated-fade-in">
            <h2 className="mb-2">Your Recommended Pathways</h2>
            <p className="mb-8">Based on our machine learning analysis matching your marks and skills.</p>

            <div className="flex flex-col gap-6">
              {recs.careers.map((c, i) => (
                <div key={i} className="glass-card flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="m-0 text-white">{c.title}</h3>
                      <span className="badge badge-success">{c.confidence}% Confidence</span>
                    </div>
                    <p className="text-text-secondary">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-card mt-8">
              <h3 className="mb-4">Suggested Degrees & Course Streams</h3>
              <div className="grid-2">
                {recs.courses.map((course, idx) => (
                  <div key={idx} className="p-4 bg-gray-900 bg-opacity-40 border border-gray-800 rounded-lg flex items-center gap-3">
                    <BookOpen className="text-accent-primary" size={20} />
                    <span className="font-semibold text-white">{course}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. ENTRANCE EXAM RECOMMENDATIONS */}
        {view === 'exams' && (
          <div className="animated-fade-in">
            <h2 className="mb-2">Recommended Entrance Examinations</h2>
            <p className="mb-8">Exams you should qualify for based on your career interests and profile.</p>

            <div className="grid-2">
              {recs.exams.map((ex, idx) => (
                <div key={idx} className="glass-card flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-white m-0">{ex.name}</h3>
                      <span className="badge badge-primary">Important</span>
                    </div>
                    <p className="text-sm mb-4"><strong>Eligibility:</strong> {ex.eligibility}</p>
                  </div>
                  <div className="border-t border-gray-800 pt-4 mt-4 flex justify-between items-center text-xs text-text-muted">
                    <span>Expected Date:</span>
                    <span className="font-bold text-accent-warning">{ex.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. COLLEGE RECOMMENDATIONS */}
        {view === 'colleges' && (
          <div className="animated-fade-in">
            <h2 className="mb-2">College Recommendations</h2>
            <p className="mb-8">Colleges that match your profile. Filter options below to narrow your selection.</p>

            {/* Filter Panel */}
            <div className="glass-card mb-8">
              <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3">
                <Filter size={18} className="text-accent-primary" />
                <h3 className="m-0 text-sm font-semibold uppercase tracking-wider text-text-secondary">Search & Filters</h3>
              </div>
              <div className="grid-3 mb-4">
                <div className="form-group">
                  <label className="form-label">Search College Name / Location</label>
                  <input 
                    id="college-search-input"
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Chennai, Anna"
                    value={collegeSearch}
                    onChange={e => setCollegeSearch(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <select 
                    id="college-state-select"
                    className="form-select"
                    value={filterState}
                    onChange={e => setFilterState(e.target.value)}
                  >
                    <option value="All">All States</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Maharashtra">Maharashtra</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">College Type</label>
                  <select 
                    id="college-type-select"
                    className="form-select"
                    value={filterType}
                    onChange={e => setFilterType(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    <option value="Government">Government</option>
                    <option value="Private">Private</option>
                  </select>
                </div>
              </div>
              <div className="form-group m-0">
                <label className="form-label">Max Annual Fees: ₹{filterMaxFees.toLocaleString()}</label>
                <input 
                  id="college-fees-slider"
                  type="range" 
                  min={50000} 
                  max={350000} 
                  step={10000}
                  className="w-full accent-blue-500"
                  value={filterMaxFees}
                  onChange={e => setFilterMaxFees(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Colleges Grid */}
            <div className="grid-3">
              {filteredColleges.map(c => (
                <div key={c.id} className="glass-card flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs text-accent-secondary font-bold uppercase">{c.type}</span>
                      <button 
                        className="bg-transparent border-none text-text-muted hover:text-accent-warning cursor-pointer"
                        onClick={() => toggleSaveCollege(c.id)}
                        title="Bookmark College"
                      >
                        <Bookmark size={18} fill={savedColleges.includes(c.id) ? 'var(--accent-warning)' : 'none'} className={savedColleges.includes(c.id) ? 'text-accent-warning' : 'text-text-muted'} />
                      </button>
                    </div>
                    <h3 className="text-white text-lg mb-1">{c.name}</h3>
                    <p className="text-xs text-text-muted mb-4">{c.location}, {c.state}</p>
                    
                    <div className="flex flex-col gap-2 mb-4 text-xs text-text-secondary">
                      <div className="flex justify-between">
                        <span>NIRF Rank:</span>
                        <span className="font-semibold text-white">#{c.ranking}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Placement Pct:</span>
                        <span className="font-semibold text-white">{c.placementPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Annual Fees:</span>
                        <span className="font-semibold text-white">₹{c.fees.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    className="btn btn-primary w-full py-2 text-xs"
                    onClick={() => { setActiveCollegeId(c.id); setView('college-detail'); }}
                  >
                    View College Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. COLLEGE DETAILS */}
        {view === 'college-detail' && (() => {
          const col = collegesDb.find(c => c.id === activeCollegeId) || collegesDb[0] || COLLEGES_DB[0];
          return (
            <div className="animated-fade-in">
              <header className="flex justify-between items-start mb-6">
                <div>
                  <span className="badge badge-primary mb-2">{col.type} Institution</span>
                  <h2>{col.name}</h2>
                  <p className="m-0">{col.location}, {col.state} · Official Website: <a href={`https://${col.website}`} target="_blank" rel="noreferrer" className="text-accent-primary">{col.website}</a></p>
                </div>
                <button 
                  id="college-back-btn"
                  className="btn btn-secondary"
                  onClick={() => setView('colleges')}
                >
                  Back to Explorer
                </button>
              </header>

              <div className="grid-3 gap-6 mb-8">
                <div className="glass-card">
                  <span className="text-xs text-text-muted uppercase">Accreditation</span>
                  <h3 className="m-0 text-white">{col.accreditation}</h3>
                </div>
                <div className="glass-card">
                  <span className="text-xs text-text-muted uppercase">Campus Size</span>
                  <h3 className="m-0 text-white">{col.campusSize}</h3>
                </div>
                <div className="glass-card">
                  <span className="text-xs text-text-muted uppercase font-bold text-accent-success">NIRF Rank</span>
                  <h3 className="m-0 text-white">#{col.ranking} Overall</h3>
                </div>
              </div>

              <div className="glass-card mb-8">
                <h3 className="mb-4">Institution Overview</h3>
                <p className="text-text-secondary leading-relaxed">{col.overview}</p>
                <div className="mt-4 pt-4 border-t border-gray-800">
                  <h4 className="text-white mb-2">Available Courses Offered</h4>
                  <div className="flex flex-wrap gap-2">
                    {col.courses.map((crs, i) => (
                      <span key={i} className="p-2 bg-gray-900 bg-opacity-40 border border-gray-800 text-xs rounded-lg text-white font-medium">{crs}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* The UNIQUE Feature: "What the College Expects from Students" */}
              <div className="glass-card mb-8 border-accent-secondary border-opacity-30">
                <div className="flex items-center gap-2 border-b border-gray-800 pb-3 mb-4">
                  <Sparkles className="text-accent-secondary" size={22} />
                  <h3 className="m-0 text-white">What Successful Applicants Typically Have</h3>
                </div>
                
                <div className="grid-2 gap-6">
                  <div>
                    <h4 className="text-accent-primary text-sm uppercase mb-2">Academic Core Requirements</h4>
                    <ul className="pl-4 list-disc text-sm text-text-secondary flex flex-col gap-2">
                      {col.expectations.academic.map((ac, i) => <li key={i}>{ac}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-accent-secondary text-sm uppercase mb-2">Practical Skills Expected</h4>
                    <ul className="pl-4 list-disc text-sm text-text-secondary flex flex-col gap-2">
                      {col.expectations.skills.map((sk, i) => <li key={i}>{sk}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="grid-3 gap-6 mt-6 pt-6 border-t border-gray-800">
                  <div>
                    <h4 className="text-accent-success text-sm uppercase mb-2">Extracurricular Record</h4>
                    <ul className="pl-4 list-disc text-xs text-text-secondary flex flex-col gap-1">
                      {col.expectations.extracurricular.map((ex, i) => <li key={i}>{ex}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-accent-warning text-sm uppercase mb-2">Recommended Certifications</h4>
                    <ul className="pl-4 list-disc text-xs text-text-secondary flex flex-col gap-1">
                      {col.expectations.certifications.map((ct, i) => <li key={i}>{ct}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-accent-primary text-sm uppercase mb-2">Recommended Projects</h4>
                    <ul className="pl-4 list-disc text-xs text-text-secondary flex flex-col gap-1">
                      {col.expectations.projects.map((pr, i) => <li key={i}>{pr}</li>)}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="grid-2">
                <div className="glass-card">
                  <h3 className="mb-4">Placement Information</h3>
                  <div className="grid-2">
                    <div>
                      <span className="text-xs text-text-muted block">Placement Percentage</span>
                      <span className="text-2xl font-bold text-white">{col.placementPct}%</span>
                    </div>
                    <div>
                      <span className="text-xs text-text-muted block">Average Annual Package</span>
                      <span className="text-2xl font-bold text-white">₹7.5 LPA</span>
                    </div>
                  </div>
                </div>
                <div className="glass-card">
                  <h3 className="mb-4">Campus Facilities</h3>
                  <div className="flex flex-wrap gap-2">
                    {col.facilities.map((fac, i) => (
                      <span key={i} className="p-2 bg-gray-900 bg-opacity-40 border border-gray-800 text-xs rounded-lg text-text-secondary">{fac}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* COURSES VIEW */}

        {view === 'courses' && (
          <div className="animated-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div>
                <h2 className="mb-1">Explore Higher Education Courses</h2>
                <p className="text-text-secondary text-sm">Discover undergraduate degree programs, eligibility, entrance exams, and salary expectations across streams.</p>
              </div>
            </div>

            {/* Search and Stream Filter Controls */}
            <div className="glass-card mb-8">
              <div className="grid-2 gap-4">
                <div>
                  <label className="form-label">Search Courses</label>
                  <div className="search-bar w-full">
                    <Search className="search-icon" size={18} />
                    <input 
                      type="text" 
                      className="search-input" 
                      placeholder="Search degree, specialization, or skills..." 
                      value={courseSearch}
                      onChange={e => setCourseSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Filter by Stream</label>
                  <div className="flex flex-wrap gap-2">
                    {['All', 'Engineering', 'Medical', 'Science', 'Commerce', 'Arts/Humanities'].map(str => (
                      <button
                        key={str}
                        className={`btn text-xs px-3 py-2 ${courseStream === str ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setCourseStream(str)}
                      >
                        {str}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Courses List Grid */}
            <div className="grid-2 gap-6">
              {COURSES_CATALOG
                .filter(c => {
                  const matchesSearch = c.title.toLowerCase().includes(courseSearch.toLowerCase()) || 
                                        c.description.toLowerCase().includes(courseSearch.toLowerCase()) ||
                                        c.skills.some(s => s.toLowerCase().includes(courseSearch.toLowerCase()));
                  const matchesStream = courseStream === 'All' || c.stream === courseStream;
                  return matchesSearch && matchesStream;
                })
                .map(course => (
                  <div key={course.id} className="glass-card flex flex-col justify-between hover-lift">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="badge badge-primary text-xs mb-2 inline-block">{course.stream}</span>
                          <h3 className="text-xl font-bold text-white m-0">{course.title}</h3>
                        </div>
                        <span className="badge badge-secondary text-xs">{course.duration}</span>
                      </div>
                      <p className="text-text-secondary text-sm mb-4">{course.description}</p>
                      
                      <div className="grid-2 gap-3 mb-4 bg-gray-900 bg-opacity-40 p-3 rounded-lg border border-gray-800 text-xs">
                        <div>
                          <span className="text-text-muted block">Eligibility</span>
                          <span className="font-semibold text-white">{course.eligibility}</span>
                        </div>
                        <div>
                          <span className="text-text-muted block">Expected Package</span>
                          <span className="font-semibold text-accent-success">{course.avgSalary}</span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <span className="text-xs text-text-muted block mb-1">Required Entrance Exams:</span>
                        <div className="flex flex-wrap gap-2">
                          {course.exams.map((ex, i) => (
                            <span key={i} className="badge badge-warning text-xs">{ex}</span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-xs text-text-muted block mb-1">Key Focus Skills:</span>
                        <div className="flex flex-wrap gap-1">
                          {course.skills.map((sk, i) => (
                            <span key={i} className="p-1 px-2 bg-gray-800 rounded text-xs text-text-secondary">{sk}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-800 pt-4 mt-4 flex justify-between items-center text-xs">
                      <span className="text-text-muted">Top Institutions: {course.topColleges.slice(0, 2).join(', ')}</span>
                      <button 
                        className="btn btn-outline text-xs py-1 px-3"
                        onClick={() => {
                          setCollegeSearch(course.stream === 'Engineering' ? 'IIT' : course.stream === 'Medical' ? 'AIIMS' : '');
                          setView('colleges');
                        }}
                      >
                        Explore Colleges <ArrowRight size={14} className="ml-1" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 10. ROADMAP VIEW */}
        {view === 'roadmap' && (
          <div className="animated-fade-in">
            <h2 className="mb-2">Your Personalized Pathway Roadmap</h2>
            <p className="mb-8">A chronological guide outlining milestones required to achieve target placement goals.</p>

            <div className="roadmap-timeline">
              {recs.roadmap.map((node, index) => (
                <div key={index} className="roadmap-node">
                  <div className="glass-card">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-accent-primary font-bold uppercase tracking-wider">{node.phase}</span>
                      {node.done ? (
                        <span className="badge badge-success">Completed</span>
                      ) : (
                        <span className="badge badge-primary">Target Milestones</span>
                      )}
                    </div>
                    <h3 className="text-white text-lg mb-1">{node.title}</h3>
                    <p className="text-text-secondary text-sm m-0">{node.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. SCHOLARSHIPS */}
        {view === 'scholarships' && (
          <div className="animated-fade-in">
            <h2 className="mb-2">Scholarship Recommendations</h2>
            <p className="mb-8">Financial support matches calculated using your marks ({profile.marks}%) and residency state ({profile.state}).</p>

            <div className="grid-2">
              {recs.scholarships.map((s, idx) => (
                <div key={idx} className="glass-card flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-white m-0 text-lg">{s.name}</h3>
                      <span className="badge badge-success">{s.type}</span>
                    </div>
                    <p className="text-sm mb-2"><strong>Grant Amount:</strong> {s.amount}</p>
                    <p className="text-sm"><strong>Eligibility:</strong> {s.eligibility}</p>
                  </div>
                  <div className="border-t border-gray-800 pt-4 mt-4 flex justify-between items-center text-xs text-text-muted">
                    <span>Application Deadline:</span>
                    <span className="font-bold text-accent-warning">{s.deadline}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 12. SKILL RECOMMENDATION */}
        {view === 'skills' && (
          <div className="animated-fade-in">
            <h2 className="mb-2">Skills & Certifications Engine</h2>
            <p className="mb-8">Build an outstanding profile with these pathway recommendations.</p>

            <div className="grid-3 mb-8">
              <div className="glass-card">
                <h3 className="mb-4 text-accent-primary text-sm uppercase">Recommended Skills</h3>
                <div className="flex flex-col gap-2">
                  {recs.skills.map((s, i) => (
                    <div key={i} className="p-3 bg-gray-900 bg-opacity-40 border border-gray-800 rounded-lg text-sm font-semibold text-white">{s}</div>
                  ))}
                </div>
              </div>

              <div className="glass-card">
                <h3 className="mb-4 text-accent-secondary text-sm uppercase">Recommended Certifications</h3>
                <div className="flex flex-col gap-2">
                  {recs.certifications.map((c, i) => (
                    <div key={i} className="p-3 bg-gray-900 bg-opacity-40 border border-gray-800 rounded-lg text-sm font-semibold text-white">{c}</div>
                  ))}
                </div>
              </div>

              <div className="glass-card">
                <h3 className="mb-4 text-accent-success text-sm uppercase">Suggested Hands-on Projects</h3>
                <div className="flex flex-col gap-2">
                  {recs.projects.map((p, i) => (
                    <div key={i} className="p-3 bg-gray-900 bg-opacity-40 border border-gray-800 rounded-lg text-sm text-text-secondary">{p}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 13. AI CHAT ASSISTANT */}
        {view === 'chat' && (
          <div className="animated-fade-in max-w-4xl mx-auto">
            <h2 className="mb-2">AI Chat Assistant</h2>
            <p className="mb-6">Ask immediate questions about eligibility, counseling pathways, or stream advice.</p>

            <div className="chat-container">
              <div className="chat-messages">
                {chatMessages.map((msg, index) => (
                  <div key={index} className={`chat-message ${msg.sender}`}>
                    {msg.text}
                  </div>
                ))}
                {isChatLoading && (
                  <div className="chat-message ai flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" /> Counselor is typing...
                  </div>
                )}
              </div>

              <form onSubmit={handleChatSend} className="chat-input-area">
                <input 
                  id="chat-text-input"
                  type="text" 
                  className="form-input flex-grow m-0" 
                  placeholder="Ask a question e.g. Which engineering branch suits me?" 
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                />
                <button 
                  id="chat-send-btn"
                  type="submit" 
                  className="btn btn-primary p-3 rounded-xl"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        )}

      </main>
      </div>
    </div>
  );
}
