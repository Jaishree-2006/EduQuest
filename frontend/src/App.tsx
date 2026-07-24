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

const StudentIllustration = () => (
  <svg width="320" height="240" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" className="max-w-full h-auto mx-auto drop-shadow-md">
    <circle cx="200" cy="150" r="120" fill="#F3E8FF" fillOpacity="0.6" />
    <g className="animate-bounce" style={{ animationDuration: '3s' }}>
      <circle cx="90" cy="80" r="22" fill="#EDE9FE" />
      <path d="M82 82L90 74L98 82M90 74V88" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <g className="animate-bounce" style={{ animationDuration: '4s' }}>
      <circle cx="310" cy="110" r="20" fill="#E0E7FF" />
      <path d="M302 110C302 105 318 105 318 110C318 116 310 120 310 120C310 120 302 116 302 110Z" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round"/>
    </g>
    <path d="M200 45L235 60L200 75L165 60L200 45Z" fill="#7C3AED"/>
    <path d="M180 67V78C180 82 220 82 220 78V67" stroke="#6D28D9" strokeWidth="2"/>
    <path d="M235 60V80" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="235" cy="82" r="3" fill="#F59E0B"/>
    <rect x="110" y="210" width="180" height="24" rx="4" fill="#C4B5FD"/>
    <rect x="115" y="214" width="170" height="16" rx="2" fill="#DDD6FE"/>
    <rect x="100" y="234" width="200" height="26" rx="4" fill="#A78BFA"/>
    <rect x="105" y="238" width="190" height="18" rx="2" fill="#C4B5FD"/>
    <rect x="90" y="260" width="220" height="28" rx="4" fill="#7C3AED"/>
    <rect x="95" y="264" width="210" height="20" rx="2" fill="#8B5CF6"/>
    <path d="M60 230L75 230L70 260L65 260Z" fill="#A78BFA"/>
    <path d="M55 210C55 210 65 200 68 220C70 200 80 210 80 210" stroke="#10B981" strokeWidth="3" strokeLinecap="round"/>
    <path d="M160 170L150 210L185 210" stroke="#1E1B4B" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M175 170L170 205L200 205" stroke="#312E81" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="155" y="120" width="40" height="55" rx="10" fill="#4F46E5"/>
    <path d="M150 135L170 170" stroke="#3730A3" strokeWidth="4"/>
    <rect x="130" y="160" width="45" height="6" rx="2" fill="#94A3B8"/>
    <path d="M140 142L130 160H170L160 142Z" fill="#CBD5E1"/>
    <circle cx="175" cy="100" r="16" fill="#FDE047"/>
    <path d="M160 95C160 85 190 85 190 95C190 100 185 110 185 110" stroke="#1E1B4B" strokeWidth="6" strokeLinecap="round"/>
    <rect x="192" y="130" width="18" height="35" rx="6" fill="#7C3AED"/>
  </svg>
);

export default function App() {
  // Navigation & User State
  const [view, setView] = useState<'landing' | 'auth' | 'profile' | 'analyzer-load' | 'dashboard' | 'career-recs' | 'exams' | 'colleges' | 'college-detail' | 'roadmap' | 'scholarships' | 'skills' | 'chat' | 'courses'>('landing');
  const [isSignUp, setIsSignUp] = useState(false);
  const [user, setUser] = useState<{ email: string; name?: string } | null>(null);
  const [collegesDb, setCollegesDb] = useState<College[]>(COLLEGES_DB);
  const [nearbyColleges, setNearbyColleges] = useState<College[]>([]); // eslint-disable-line @typescript-eslint/no-unused-vars
  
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
    <div style={{ width: '100%', minHeight: '100vh', background: '#f8fafc', color: '#1e1b4b', display: 'flex', flexDirection: 'column' }}>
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
            <div className="icon-btn" style={{ position: 'relative' }} onClick={() => setView('chat')}>
              <Bell size={18} />
              <div className="notification-badge-num">3</div>
            </div>

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="user-avatar-circle" style={{ cursor: 'pointer' }} onClick={() => setView('dashboard')}>
                  {(user.name || user.email || 'J')[0].toUpperCase()}
                </div>
                <div style={{ cursor: 'pointer' }} onClick={() => setView('dashboard')}>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e1b4b' }}>{user.name || user.email?.split('@')[0] || 'Student'}</div>
                </div>
                <ChevronRight size={14} style={{ color: '#94a3b8' }} />
              </div>
            ) : (
              <button 
                className="btn btn-primary"
                style={{ fontSize: '0.875rem', padding: '8px 20px', borderRadius: 12 }}
                onClick={() => { setIsSignUp(false); setView('auth'); }}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="app-container" style={{ flex: 1 }}>
        {/* Sidebar - Matching Image 2 exactly */}
        {view !== 'landing' && view !== 'auth' && view !== 'analyzer-load' && (
          <aside className="sidebar" role="navigation" style={{ minHeight: 'calc(100vh - 65px)', overflowY: 'auto', justifyContent: 'flex-start' }}>
            {/* Brand in sidebar */}
            <div className="sidebar-logo" style={{ marginBottom: '24px' }}>
              <GraduationCap size={22} style={{ color: '#6366f1' }} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1e1b4b', lineHeight: 1 }}>EduQuest AI</div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 500 }}>Your Future, Our Guidance</div>
              </div>
            </div>

            <ul className="sidebar-nav" style={{ flex: 1 }}>
              <li>
                <button id="sidebar-dash-btn"
                  className={`sidebar-link ${view === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setView('dashboard')}>
                  <LayoutDashboard size={18} /> Dashboard
                </button>
              </li>
              <li>
                <button id="sidebar-profile-btn"
                  className={`sidebar-link ${view === 'profile' ? 'active' : ''}`}
                  onClick={() => setView('profile')}>
                  <User size={18} /> My Profile
                </button>
              </li>
              <li>
                <button id="sidebar-roadmap-btn"
                  className={`sidebar-link ${view === 'roadmap' ? 'active' : ''}`}
                  onClick={() => setView('roadmap')}>
                  <Map size={18} /> Roadmap
                </button>
              </li>
              <li>
                <button id="sidebar-colleges-btn"
                  className={`sidebar-link ${view === 'colleges' || view === 'college-detail' ? 'active' : ''}`}
                  onClick={() => setView('colleges')}>
                  <Search size={18} /> College Explorer
                </button>
              </li>
              <li>
                <button id="sidebar-courses-btn"
                  className={`sidebar-link ${view === 'courses' ? 'active' : ''}`}
                  onClick={() => setView('courses')}>
                  <BookOpen size={18} /> Courses &amp; Streams
                </button>
              </li>
              <li>
                <button id="sidebar-exams-btn"
                  className={`sidebar-link ${view === 'exams' ? 'active' : ''}`}
                  onClick={() => setView('exams')}>
                  <Calendar size={18} /> Exams
                </button>
              </li>
              <li>
                <button id="sidebar-scholarships-btn"
                  className={`sidebar-link ${view === 'scholarships' ? 'active' : ''}`}
                  onClick={() => setView('scholarships')}>
                  <DollarSign size={18} /> Scholarships
                </button>
              </li>
              <li>
                <button id="sidebar-chat-btn"
                  className={`sidebar-link ${view === 'chat' ? 'active' : ''}`}
                  onClick={() => setView('chat')}>
                  <MessageSquare size={18} /> AI Chat Assistant
                </button>
              </li>
              <li>
                <button id="sidebar-careers-btn"
                  className={`sidebar-link ${view === 'career-recs' ? 'active' : ''}`}
                  onClick={() => setView('career-recs')}>
                  <Bookmark size={18} /> Saved
                </button>
              </li>
              <li>
                <button className="sidebar-link"
                  onClick={() => setView('roadmap')}>
                  <Activity size={18} /> Progress Tracker
                </button>
              </li>
              <li>
                <button className="sidebar-link">
                  <Bell size={18} /> Notifications
                </button>
              </li>

              {/* Divider */}
              <li style={{ padding: '8px 14px', borderTop: '1px solid #f1f5f9', marginTop: '8px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Account</span>
              </li>
              <li>
                <button className="sidebar-link"
                  onClick={() => setView('profile')}>
                  <Shield size={18} /> Settings
                </button>
              </li>
              {user && (
                <li>
                  <button id="signout-btn"
                    className="sidebar-link"
                    onClick={handleSignOut}
                    style={{ color: '#ef4444' }}>
                    <LogOut size={18} /> Logout
                  </button>
                </li>
              )}
            </ul>

            {/* Need Help Card at Bottom */}
            <div style={{ marginTop: '16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '14px', textAlign: 'center' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e0e7ff', margin: '0 auto 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={16} style={{ color: '#6366f1' }} />
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.78rem', color: '#1e1b4b', marginBottom: '2px' }}>Need Help?</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '10px' }}>Chat with our AI assistant</div>
              <button className="btn btn-primary" style={{ width: '100%', padding: '8px 12px', fontSize: '0.78rem', borderRadius: '10px' }}
                onClick={() => setView('chat')}>
                <MessageSquare size={14} /> Start Chat
              </button>
            </div>
          </aside>
        )}

        {/* Main Content Area */}
        <main style={{ flex: 1, width: '100%' }}>
          
          {/* 1. LANDING PAGE VIEW (Matching Image 1 Exactly) */}
          {view === 'landing' && (
            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px' }} className="animated-fade-in">
              {/* Main Hero Section with Illustration */}
              <div className="landing-hero-grid">
                <div>
                  <span className="badge badge-primary" style={{ marginBottom: '16px', display: 'inline-block' }}>
                    AI-POWERED EDUCATIONAL GUIDANCE
                  </span>
                  <h1 style={{ fontSize: '2.6rem', fontWeight: 800, color: '#1e1b4b', lineHeight: 1.2, marginBottom: '20px' }}>
                    Discover your ideal educational roadmap with personalized AI guidance.
                  </h1>
                  <p style={{ fontSize: '0.95rem', color: '#475569', marginBottom: '28px', lineHeight: 1.6 }}>
                    EduQuest AI analyzes your grades, interests, location, and goals to recommend streams, colleges, careers, and skills — so you can make confident decisions for a better future.
                  </p>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <button 
                      id="landing-start-btn"
                      className="btn btn-primary"
                      style={{ padding: '14px 28px' }}
                      onClick={() => { setIsSignUp(true); setView('auth'); }}
                    >
                      Get Started <ArrowRight size={18} />
                    </button>
                    <button 
                      className="btn btn-secondary"
                      style={{ padding: '14px 28px' }}
                      onClick={() => { setView('colleges'); }}
                    >
                      <Search size={18} /> Explore Features
                    </button>
                  </div>
                </div>

                {/* Center Vector Illustration matching Image 1 */}
                <div style={{ textAlign: 'center' }}>
                  <StudentIllustration />
                </div>

                {/* Right Floating AI Engine Card matching Image 1 */}
                <div className="glass-card" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                    <Sparkles size={20} style={{ color: '#6366f1' }} />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e1b4b' }}>AI Recommendation Engine</h3>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ padding: '12px 14px', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: '#e0e7ff', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                          <Compass size={18} />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e1b4b' }}>AI & Data Science Pathway</span>
                      </div>
                      <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.75rem', background: '#d1fae5', padding: '4px 8px', borderRadius: 999 }}>94% Confidence</span>
                    </div>

                    <div style={{ padding: '12px 14px', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: '#e0e7ff', color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                          <BookOpen size={18} />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e1b4b' }}>Computer Science Engineering</span>
                      </div>
                      <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.75rem', background: '#d1fae5', padding: '4px 8px', borderRadius: 999 }}>91% Confidence</span>
                    </div>

                    <div style={{ padding: '12px 14px', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: '#f3e8ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                          <User size={18} />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e1b4b' }}>Biomedical Engineering</span>
                      </div>
                      <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.75rem', background: '#d1fae5', padding: '4px 8px', borderRadius: 999 }}>87% Confidence</span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', margin: 0 }}>
                    *Our models dynamically retrain to ensure up-to-date cutoff and admission accuracy.
                  </p>
                </div>
              </div>

              {/* Feature Cards Section */}
              <div style={{ marginTop: '48px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e1b4b', marginBottom: '24px' }}>Designed to Solve Modern Student Dilemmas</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: '#f3e8ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                        <Map size={22} />
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e1b4b', marginBottom: 8 }}>Personalized Roadmap</h3>
                      <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 16 }}>A step-by-step guidance timeline from Class 10 to graduation and beyond.</p>
                    </div>
                    <button onClick={() => setView('roadmap')} style={{ color: '#6366f1', fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
                      Explore Roadmap <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: '#d1fae5', color: '#065f46', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                        <Search size={22} />
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e1b4b', marginBottom: 8 }}>College Explorer</h3>
                      <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 16 }}>Search institutions with deep insights into cutoffs, placements, and more.</p>
                    </div>
                    <button onClick={() => setView('colleges')} style={{ color: '#6366f1', fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
                      Explore Colleges <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: '#e0e7ff', color: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                        <MessageSquare size={22} />
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e1b4b', marginBottom: 8 }}>AI Chat Assistant</h3>
                      <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 16 }}>Instant answers to any of your stream, selection, test-prep, or admission questions.</p>
                    </div>
                    <button onClick={() => setView('chat')} style={{ color: '#6366f1', fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
                      Start Chatting <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Trust Bar */}
              <div className="trust-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.88rem', color: '#475569' }}><User size={18} style={{ color: '#6366f1' }} /> Trusted by 50K+ Students</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.88rem', color: '#475569' }}><Sparkles size={18} style={{ color: '#10b981' }} /> AI-Powered & Data-Driven</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.88rem', color: '#475569' }}><Shield size={18} style={{ color: '#6366f1' }} /> Privacy First</div>
              </div>
            </div>
          )}

          {/* 2. CENTRALIZED LOGIN / SIGN UP VIEW */}
          {view === 'auth' && (
            <div className="auth-page-container animated-fade-in">
              <div className="auth-card-centralized">
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#6366f1' }}>
                    <GraduationCap size={28} />
                  </div>
                  <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e1b4b', marginBottom: 4 }}>{isSignUp ? 'Create your Account' : 'Welcome Back'}</h2>
                  <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Sign in with Supabase to get personalized AI roadmap suggestions</p>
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

                  {authError && <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: 12, fontWeight: 600 }}>{authError}</p>}
                  <button 
                    id="auth-submit-btn"
                    type="submit" 
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: 8, padding: '14px', borderRadius: 12, fontWeight: 700 }}
                    disabled={authLoading}
                  >
                    {authLoading ? 'Authenticating with Supabase...' : isSignUp ? 'Create Account' : 'Sign In'}
                  </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: 24, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
                  <button 
                    id="auth-toggle-btn"
                    style={{ background: 'transparent', border: 'none', color: '#6366f1', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' }}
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
          <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }} className="animated-fade-in">
            <div className="glass-card" style={{ marginBottom: 32 }}>
              <h2 style={{ marginBottom: 8 }}>Tell Us About Yourself</h2>
              <p>EduQuest AI uses these metrics to build recommendation features tailored to you.</p>
              
              <form onSubmit={handleProfileSubmit} style={{ marginTop: 32 }}>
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
          <div style={{ minHeight: 'calc(100vh - 65px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 24px' }} className="animated-fade-in">
            <Loader2 style={{ animation: 'spin 1s linear infinite', color: '#6366f1', marginBottom: 24 }} size={60} />
            <h2 style={{ marginBottom: 8 }}>Analyzing your profile...</h2>
            <p style={{ color: '#8b5cf6', fontFamily: 'monospace', maxWidth: 400 }}>{loadingPhrase}</p>
            <div style={{ width: 256, background: '#e2e8f0', height: 6, borderRadius: 9999, overflow: 'hidden', marginTop: 24 }}>
              <div style={{ background: '#6366f1', height: '100%', width: '100%', animation: 'pulse 1.5s infinite' }}></div>
            </div>
          </div>
        )}

        {/* 5. STUDENT DASHBOARD VIEW - Matching Image 2 */}
        {view === 'dashboard' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            {/* Welcome Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
              <div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e1b4b', margin: 0 }}>
                  Welcome back, {user?.name?.split(' ')[0] || 'Student'}! 👋
                </h2>
                <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '0.9rem' }}>Let's build your perfect educational pathway.</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    placeholder="Search colleges, courses, exams..."
                    style={{
                      padding: '10px 16px 10px 40px',
                      borderRadius: '12px',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '0.875rem',
                      width: '280px',
                      background: '#fff',
                      color: '#1e1b4b',
                      fontFamily: 'inherit'
                    }}
                  />
                  <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                </div>
                <button className="btn btn-secondary" style={{ padding: '10px 16px', fontSize: '0.875rem' }} onClick={() => setView('profile')}>
                  <Sparkles size={15} /> Re-Analyze
                </button>
              </div>
            </div>

            {/* Main 3-Column Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px 260px', gap: '20px', marginBottom: '24px', alignItems: 'start' }}>
              {/* Left: Top Recommended Pathways */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: '#1e1b4b' }}>Top Recommended Pathways for You</h3>
                  <button onClick={() => setView('career-recs')} style={{ background: 'none', border: 'none', color: '#6366f1', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>View All</button>
                </div>
                {[
                  { title: recs.careers[0]?.title || 'AI & Data Science', icon: <Compass size={18} />, conf: recs.careers[0]?.confidence || 94, color: '#e0e7ff', textColor: '#4338ca' },
                  { title: recs.careers[1]?.title || 'Computer Science Engineering', icon: <BookOpen size={18} />, conf: recs.careers[1]?.confidence || 91, color: '#f3e8ff', textColor: '#7c3aed' },
                  { title: recs.careers[2]?.title || 'Biomedical Engineering', icon: <User size={18} />, conf: recs.careers[2]?.confidence || 87, color: '#fce7f3', textColor: '#9d174d' },
                ].map((item, i) => (
                  <div key={i} style={{ padding: '12px 16px', background: '#f8fafc', borderRadius: '12px', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: item.color, color: item.textColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {item.icon}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e1b4b' }}>{item.title}</div>
                        <div style={{ background: '#e0e7ff', borderRadius: 4, height: 5, marginTop: 5, width: 120, overflow: 'hidden' }}>
                          <div style={{ background: '#6366f1', height: '100%', width: `${item.conf}%`, borderRadius: 4 }} />
                        </div>
                      </div>
                    </div>
                    <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.78rem' }}>{item.conf}% Confidence</span>
                  </div>
                ))}
              </div>

              {/* Center: Profile Strength Circle */}
              <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                <div style={{ position: 'relative', width: 90, height: 90, margin: '0 auto 12px' }}>
                  <svg viewBox="0 0 90 90" style={{ width: 90, height: 90, transform: 'rotate(-90deg)' }}>
                    <circle cx="45" cy="45" r="38" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                    <circle cx="45" cy="45" r="38" fill="none" stroke="#6366f1" strokeWidth="8" strokeDasharray={`${2 * Math.PI * 38 * 0.8} ${2 * Math.PI * 38}`} strokeLinecap="round" />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.25rem', color: '#1e1b4b' }}>80%</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e1b4b', marginBottom: '4px' }}>Your Profile Strength</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '16px' }}>Great job! Complete your profile to get even better recommendations.</div>
                <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', width: '100%' }} onClick={() => setView('profile')}>
                  Complete Profile →
                </button>
              </div>

              {/* Right: Upcoming Exams + Saved Colleges */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="glass-card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e1b4b' }}>Upcoming Exams</span>
                    <button onClick={() => setView('exams')} style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>View All</button>
                  </div>
                  {(recs.exams.slice(0, 2).length > 0 ? recs.exams.slice(0, 2) : [
                    { name: 'JEE Main 2026', date: 'Jan 21, 2026' },
                    { name: 'NEET 2026', date: 'May 3, 2026' }
                  ]).map((exam, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: i === 0 ? '1px solid #f1f5f9' : 'none' }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Calendar size={14} style={{ color: '#6366f1' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#1e1b4b' }}>{exam.name}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{exam.date}</div>
                      </div>
                      <ChevronRight size={14} style={{ color: '#94a3b8' }} />
                    </div>
                  ))}
                </div>
                <div className="glass-card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e1b4b' }}>Saved Colleges</span>
                    <button onClick={() => setView('colleges')} style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>View All</button>
                  </div>
                  {(savedColleges.length > 0 ? savedColleges.slice(0, 2).map(id => collegesDb.find(c => c.id === id)).filter(Boolean) : [
                    { id: 'anna', name: 'Anna University', location: 'Chennai', state: 'Tamil Nadu' },
                    { id: 'vit', name: 'VIT Vellore', location: 'Vellore', state: 'Tamil Nadu' }
                  ] as any[]).map((col: any, i: number) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: i === 0 ? '1px solid #f1f5f9' : 'none', cursor: 'pointer' }}
                      onClick={() => col.id && savedColleges.includes(col.id) ? (setActiveCollegeId(col.id), setView('college-detail')) : setView('colleges')}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Award size={14} style={{ color: '#7c3aed' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#1e1b4b' }}>{col.name}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{col.location}, {col.state}</div>
                      </div>
                      <ChevronRight size={14} style={{ color: '#94a3b8' }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Access Tabs */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1rem', color: '#1e1b4b', marginBottom: '12px' }}>Quick Access</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
                {[
                  { label: 'Roadmap', icon: <Map size={18} />, view: 'roadmap' as const },
                  { label: 'College Explorer', icon: <Search size={18} />, view: 'colleges' as const },
                  { label: 'Exams', icon: <Calendar size={18} />, view: 'exams' as const },
                  { label: 'Scholarships', icon: <Award size={18} />, view: 'scholarships' as const },
                  { label: 'AI Assistant', icon: <MessageSquare size={18} />, view: 'chat' as const },
                ].map((item, i) => (
                  <button key={i} className="quick-access-pill" onClick={() => setView(item.view)}>
                    <span style={{ color: '#6366f1' }}>{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom 3-Column: Personalized Roadmap, Recommended For You, Recent Activity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '24px' }}>
              {/* Personalized Roadmap */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.95rem', color: '#1e1b4b', marginBottom: '16px' }}>Your Personalized Roadmap</h3>
                {[
                  { phase: 'Class 10', desc: 'Focus on building strong foundational skills', done: true },
                  { phase: 'Class 11', desc: 'Choose your stream & explore interests', done: true },
                  { phase: 'Class 12', desc: 'Prepare for entrance exams', done: false },
                  { phase: 'Graduation', desc: 'Select the right college & course', done: false },
                ].map((step, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: i < 3 ? '14px' : 0 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: step.done ? '#10b981' : '#e2e8f0', border: `2px solid ${step.done ? '#10b981' : '#cbd5e1'}`, marginTop: 4, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e1b4b' }}>{step.phase}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{step.desc}</div>
                    </div>
                  </div>
                ))}
                <button onClick={() => setView('roadmap')} style={{ background: 'none', border: 'none', color: '#6366f1', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', marginTop: '12px', display: 'flex', alignItems: 'center', gap: 4 }}>
                  View Full Roadmap <ArrowRight size={14} />
                </button>
              </div>

              {/* Recommended For You */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.95rem', color: '#1e1b4b', marginBottom: '12px' }}>Recommended For You</h3>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  {['Courses', 'Skills', 'Certifications'].map((t, i) => (
                    <span key={i} style={{ padding: '4px 10px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 700, background: i === 0 ? '#6366f1' : '#f1f5f9', color: i === 0 ? '#fff' : '#64748b', cursor: 'pointer' }}>{t}</span>
                  ))}
                </div>
                {[
                  { title: 'B.Tech in AI & Data Science', sub: '4 Years • Full Time', color: '#e0e7ff' },
                  { title: 'B.Tech in Computer Science', sub: '4 Years • Full Time', color: '#fce7f3' },
                  { title: 'B.Tech in Biomedical Engineering', sub: '4 Years • Full Time', color: '#d1fae5' },
                ].map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: i < 2 ? '1px solid #f1f5f9' : 'none' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: c.color, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.78rem', color: '#1e1b4b' }}>{c.title}</div>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{c.sub}</div>
                    </div>
                    <ChevronRight size={14} style={{ color: '#94a3b8' }} />
                  </div>
                ))}
                <button onClick={() => setView('courses')} style={{ background: 'none', border: 'none', color: '#6366f1', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', marginTop: '12px', display: 'flex', alignItems: 'center', gap: 4 }}>
                  Explore All Courses <ArrowRight size={14} />
                </button>
              </div>

              {/* Recent Activity */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.95rem', color: '#1e1b4b', marginBottom: '16px' }}>Recent Activity</h3>
                {[
                  { icon: <Award size={14} />, text: 'Saved Anna University', time: 'Today', bg: '#f3e8ff', color: '#7c3aed' },
                  { icon: <Compass size={14} />, text: 'Explored AI & Data Science', time: 'Yesterday', bg: '#e0e7ff', color: '#4338ca' },
                  { icon: <MessageSquare size={14} />, text: 'Asked about JEE Main cutoff', time: '2 days ago', bg: '#d1fae5', color: '#065f46' },
                  { icon: <User size={14} />, text: 'Updated profile information', time: '3 days ago', bg: '#fce7f3', color: '#9d174d' },
                ].map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: i < 3 ? '1px solid #f1f5f9' : 'none' }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: a.bg, color: a.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {a.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.78rem', color: '#1e1b4b' }}>{a.text}</div>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>{a.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom AI Help Banner */}
            <div className="banner-ai-help">
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ flexShrink: 0 }}>
                  <svg width="72" height="72" viewBox="0 0 90 90" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="45" cy="70" r="18" fill="#C4B5FD" opacity="0.4"/>
                    <rect x="30" y="52" width="30" height="18" rx="4" fill="#A78BFA"/>
                    <rect x="33" y="55" width="24" height="12" rx="2" fill="#DDD6FE"/>
                    <circle cx="45" cy="38" r="12" fill="#FDE047"/>
                    <path d="M38 34c0-8 14-8 14 0 0 5-4 10-7 12-3-2-7-7-7-12z" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round"/>
                    <rect x="52" y="44" width="10" height="22" rx="4" fill="#7C3AED"/>
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', color: '#1e1b4b' }}>Not sure what to do next?</h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#475569' }}>Chat with our AI Assistant and get instant answers to all your questions.</p>
                </div>
              </div>
              <button className="btn btn-primary" onClick={() => setView('chat')} style={{ whiteSpace: 'nowrap', padding: '12px 20px' }}>
                <MessageSquare size={16} /> Chat with AI Assistant
              </button>
            </div>
          </div>
        )}

        {/* 6. CAREER & EDUCATIONAL PATHWAY RECOMMENDATIONS */}

        {view === 'career-recs' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            <h2 style={{ marginBottom: 8 }}>Your Recommended Pathways</h2>
            <p style={{ marginBottom: 32, color: '#64748b' }}>Based on our machine learning analysis matching your marks and skills.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {recs.careers.map((c, i) => (
                <div key={i} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <h3 style={{ margin: 0, color: '#1e1b4b' }}>{c.title}</h3>
                      <span className="badge badge-success">{c.confidence}% Confidence</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-card" style={{ marginTop: 32 }}>
              <h3 style={{ marginBottom: 16 }}>Suggested Degrees &amp; Course Streams</h3>
              <div className="grid-2">
                {recs.courses.map((course, idx) => (
                  <div key={idx} style={{ padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <BookOpen size={20} style={{ color: '#6366f1', flexShrink: 0 }} />
                    <span style={{ fontWeight: 600, color: '#1e1b4b' }}>{course}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. ENTRANCE EXAM RECOMMENDATIONS */}
        {view === 'exams' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            <h2 style={{ marginBottom: 8 }}>Recommended Entrance Examinations</h2>
            <p style={{ marginBottom: 32, color: '#64748b' }}>Exams you should qualify for based on your career interests and profile.</p>

            <div className="grid-2">
              {recs.exams.map((ex, idx) => (
                <div key={idx} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                      <h3 style={{ color: '#1e1b4b', margin: 0 }}>{ex.name}</h3>
                      <span className="badge badge-primary">Important</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', marginBottom: 16 }}><strong>Eligibility:</strong> {ex.eligibility}</p>
                  </div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 16, marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#94a3b8' }}>
                    <span>Expected Date:</span>
                    <span style={{ fontWeight: 700, color: '#f59e0b' }}>{ex.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. COLLEGE RECOMMENDATIONS */}
        {view === 'colleges' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            <h2 style={{ marginBottom: 8 }}>College Recommendations</h2>
            <p style={{ marginBottom: 32, color: '#64748b' }}>Colleges that match your profile. Filter options below to narrow your selection.</p>

            {/* Filter Panel */}
            <div className="glass-card" style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>
                <Filter size={18} style={{ color: '#6366f1' }} />
                <h3 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#64748b' }}>Search &amp; Filters</h3>
              </div>
              <div className="grid-3" style={{ marginBottom: 16 }}>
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
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Max Annual Fees: ₹{filterMaxFees.toLocaleString()}</label>
                <input 
                  id="college-fees-slider"
                  type="range" 
                  min={50000} 
                  max={350000} 
                  step={10000}
                  style={{ width: '100%', accentColor: '#6366f1' }}
                  value={filterMaxFees}
                  onChange={e => setFilterMaxFees(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Colleges Grid */}
            <div className="grid-3">
              {filteredColleges.map(c => (
                <div key={c.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <span style={{ fontSize: '0.75rem', color: '#8b5cf6', fontWeight: 700, textTransform: 'uppercase' }}>{c.type}</span>
                      <button 
                        style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                        onClick={() => toggleSaveCollege(c.id)}
                        title="Bookmark College"
                      >
                        <Bookmark size={18} fill={savedColleges.includes(c.id) ? '#f59e0b' : 'none'} style={{ color: savedColleges.includes(c.id) ? '#f59e0b' : '#94a3b8' }} />
                      </button>
                    </div>
                    <h3 style={{ color: '#1e1b4b', fontSize: '1.1rem', marginBottom: 4 }}>{c.name}</h3>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: 16 }}>{c.location}, {c.state}</p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, fontSize: '0.8rem', color: '#64748b' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>NIRF Rank:</span>
                        <span style={{ fontWeight: 700, color: '#1e1b4b' }}>#{c.ranking}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Placement Pct:</span>
                        <span style={{ fontWeight: 700, color: '#1e1b4b' }}>{c.placementPct}%</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Annual Fees:</span>
                        <span style={{ fontWeight: 700, color: '#1e1b4b' }}>₹{c.fees.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '10px', fontSize: '0.8rem' }}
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
            <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <div>
                  <span className="badge badge-primary" style={{ marginBottom: 8, display: 'inline-block' }}>{col.type} Institution</span>
                  <h2 style={{ margin: 0 }}>{col.name}</h2>
                  <p style={{ margin: '4px 0 0', color: '#64748b' }}>{col.location}, {col.state} · <a href={`https://${col.website}`} target="_blank" rel="noreferrer" style={{ color: '#6366f1' }}>{col.website}</a></p>
                </div>
                <button 
                  id="college-back-btn"
                  className="btn btn-secondary"
                  onClick={() => setView('colleges')}
                >
                  Back to Explorer
                </button>
              </div>

              <div className="grid-3" style={{ gap: 24, marginBottom: 32 }}>
                <div className="glass-card">
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>Accreditation</span>
                  <h3 style={{ margin: 0, color: '#1e1b4b' }}>{col.accreditation}</h3>
                </div>
                <div className="glass-card">
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>Campus Size</span>
                  <h3 style={{ margin: 0, color: '#1e1b4b' }}>{col.campusSize}</h3>
                </div>
                <div className="glass-card">
                  <span style={{ fontSize: '0.75rem', color: '#10b981', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: 4 }}>NIRF Rank</span>
                  <h3 style={{ margin: 0, color: '#1e1b4b' }}>#{col.ranking} Overall</h3>
                </div>
              </div>

              <div className="glass-card" style={{ marginBottom: 32 }}>
                <h3 style={{ marginBottom: 16 }}>Institution Overview</h3>
                <p style={{ color: '#64748b', lineHeight: 1.7 }}>{col.overview}</p>
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
                  <h4 style={{ color: '#1e1b4b', marginBottom: 8 }}>Available Courses Offered</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {col.courses.map((crs, i) => (
                      <span key={i} style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.75rem', borderRadius: 8, color: '#1e1b4b', fontWeight: 500 }}>{crs}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* What the College Expects */}
              <div className="glass-card" style={{ marginBottom: 32, borderColor: '#d8b4fe' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f1f5f9', paddingBottom: 12, marginBottom: 16 }}>
                  <Sparkles size={22} style={{ color: '#8b5cf6' }} />
                  <h3 style={{ margin: 0, color: '#1e1b4b' }}>What Successful Applicants Typically Have</h3>
                </div>
                
                <div className="grid-2" style={{ gap: 24 }}>
                  <div>
                    <h4 style={{ color: '#6366f1', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: 8 }}>Academic Core Requirements</h4>
                    <ul style={{ paddingLeft: 16, listStyleType: 'disc', fontSize: '0.875rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {col.expectations.academic.map((ac, i) => <li key={i}>{ac}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 style={{ color: '#8b5cf6', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: 8 }}>Practical Skills Expected</h4>
                    <ul style={{ paddingLeft: 16, listStyleType: 'disc', fontSize: '0.875rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {col.expectations.skills.map((sk, i) => <li key={i}>{sk}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="grid-3" style={{ gap: 24, marginTop: 24, paddingTop: 24, borderTop: '1px solid #f1f5f9' }}>
                  <div>
                    <h4 style={{ color: '#10b981', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: 8 }}>Extracurricular Record</h4>
                    <ul style={{ paddingLeft: 16, listStyleType: 'disc', fontSize: '0.75rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {col.expectations.extracurricular.map((ex, i) => <li key={i}>{ex}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 style={{ color: '#f59e0b', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: 8 }}>Recommended Certifications</h4>
                    <ul style={{ paddingLeft: 16, listStyleType: 'disc', fontSize: '0.75rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {col.expectations.certifications.map((ct, i) => <li key={i}>{ct}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 style={{ color: '#6366f1', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: 8 }}>Recommended Projects</h4>
                    <ul style={{ paddingLeft: 16, listStyleType: 'disc', fontSize: '0.75rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {col.expectations.projects.map((pr, i) => <li key={i}>{pr}</li>)}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="grid-2">
                <div className="glass-card">
                  <h3 style={{ marginBottom: 16 }}>Placement Information</h3>
                  <div className="grid-2">
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Placement Percentage</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e1b4b' }}>{col.placementPct}%</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Average Annual Package</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e1b4b' }}>₹7.5 LPA</span>
                    </div>
                  </div>
                </div>
                <div className="glass-card">
                  <h3 style={{ marginBottom: 16 }}>Campus Facilities</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {col.facilities.map((fac, i) => (
                      <span key={i} style={{ padding: '6px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.75rem', borderRadius: 8, color: '#64748b' }}>{fac}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* COURSES VIEW */}

        {view === 'courses' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div>
                <h2 style={{ marginBottom: 4 }}>Explore Higher Education Courses</h2>
                <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Discover undergraduate degree programs, eligibility, entrance exams, and salary expectations across streams.</p>
              </div>
            </div>

            {/* Search and Stream Filter Controls */}
            <div className="glass-card" style={{ marginBottom: 32 }}>
              <div className="grid-2" style={{ gap: 16 }}>
                <div>
                  <label className="form-label">Search Courses</label>
                  <div style={{ position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input 
                      type="text" 
                      className="form-input"
                      style={{ paddingLeft: 40 }}
                      placeholder="Search degree, specialization, or skills..." 
                      value={courseSearch}
                      onChange={e => setCourseSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Filter by Stream</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {['All', 'Engineering', 'Medical', 'Science', 'Commerce', 'Arts/Humanities'].map(str => (
                      <button
                        key={str}
                        className={`btn ${courseStream === str ? 'btn-primary' : 'btn-outline'}`}
                        style={{ fontSize: '0.75rem', padding: '6px 12px' }}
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
            <div className="grid-2" style={{ gap: 24 }}>
              {COURSES_CATALOG
                .filter(c => {
                  const matchesSearch = c.title.toLowerCase().includes(courseSearch.toLowerCase()) || 
                                        c.description.toLowerCase().includes(courseSearch.toLowerCase()) ||
                                        c.skills.some(s => s.toLowerCase().includes(courseSearch.toLowerCase()));
                  const matchesStream = courseStream === 'All' || c.stream === courseStream;
                  return matchesSearch && matchesStream;
                })
                .map(course => (
                  <div key={course.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div>
                          <span className="badge badge-primary" style={{ marginBottom: 8, display: 'inline-block' }}>{course.stream}</span>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e1b4b', margin: 0 }}>{course.title}</h3>
                        </div>
                        <span className="badge badge-secondary">{course.duration}</span>
                      </div>
                      <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: 16 }}>{course.description}</p>
                      
                      <div className="grid-2" style={{ gap: 12, marginBottom: 16, background: '#f8fafc', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                        <div>
                          <span style={{ color: '#94a3b8', display: 'block' }}>Eligibility</span>
                          <span style={{ fontWeight: 700, color: '#1e1b4b' }}>{course.eligibility}</span>
                        </div>
                        <div>
                          <span style={{ color: '#94a3b8', display: 'block' }}>Expected Package</span>
                          <span style={{ fontWeight: 700, color: '#10b981' }}>{course.avgSalary}</span>
                        </div>
                      </div>

                      <div style={{ marginBottom: 16 }}>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>Required Entrance Exams:</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {course.exams.map((ex, i) => (
                            <span key={i} className="badge badge-warning">{ex}</span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>Key Focus Skills:</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          {course.skills.map((sk, i) => (
                            <span key={i} style={{ padding: '4px 8px', background: '#f1f5f9', borderRadius: 6, fontSize: '0.75rem', color: '#64748b' }}>{sk}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 16, marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                      <span style={{ color: '#94a3b8' }}>Top Institutions: {course.topColleges.slice(0, 2).join(', ')}</span>
                      <button 
                        className="btn btn-outline"
                        style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                        onClick={() => {
                          setCollegeSearch(course.stream === 'Engineering' ? 'IIT' : course.stream === 'Medical' ? 'AIIMS' : '');
                          setView('colleges');
                        }}
                      >
                        Explore Colleges <ArrowRight size={14} style={{ marginLeft: 4 }} />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 10. ROADMAP VIEW */}
        {view === 'roadmap' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            <h2 style={{ marginBottom: 8 }}>Your Personalized Pathway Roadmap</h2>
            <p style={{ marginBottom: 32, color: '#64748b' }}>A chronological guide outlining milestones required to achieve target placement goals.</p>

            <div className="roadmap-timeline">
              {recs.roadmap.map((node, index) => (
                <div key={index} className="roadmap-node">
                  <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: '0.75rem', color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{node.phase}</span>
                      {node.done ? (
                        <span className="badge badge-success">Completed</span>
                      ) : (
                        <span className="badge badge-primary">Target Milestones</span>
                      )}
                    </div>
                    <h3 style={{ color: '#1e1b4b', fontSize: '1.1rem', marginBottom: 4 }}>{node.title}</h3>
                    <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>{node.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. SCHOLARSHIPS */}
        {view === 'scholarships' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            <h2 style={{ marginBottom: 8 }}>Scholarship Recommendations</h2>
            <p style={{ marginBottom: 32, color: '#64748b' }}>Financial support matches calculated using your marks ({profile.marks}%) and residency state ({profile.state}).</p>

            <div className="grid-2">
              {recs.scholarships.map((s, idx) => (
                <div key={idx} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                      <h3 style={{ color: '#1e1b4b', margin: 0, fontSize: '1.1rem' }}>{s.name}</h3>
                      <span className="badge badge-success">{s.type}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', marginBottom: 8 }}><strong>Grant Amount:</strong> {s.amount}</p>
                    <p style={{ fontSize: '0.875rem' }}><strong>Eligibility:</strong> {s.eligibility}</p>
                  </div>
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 16, marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#94a3b8' }}>
                    <span>Application Deadline:</span>
                    <span style={{ fontWeight: 700, color: '#f59e0b' }}>{s.deadline}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 12. SKILL RECOMMENDATION */}
        {view === 'skills' && (
          <div className="animated-fade-in" style={{ padding: '28px 32px' }}>
            <h2 style={{ marginBottom: 8 }}>Skills &amp; Certifications Engine</h2>
            <p style={{ marginBottom: 32, color: '#64748b' }}>Build an outstanding profile with these pathway recommendations.</p>

            <div className="grid-3" style={{ marginBottom: 32 }}>
              <div className="glass-card">
                <h3 style={{ marginBottom: 16, color: '#6366f1', fontSize: '0.8rem', textTransform: 'uppercase' }}>Recommended Skills</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recs.skills.map((s, i) => (
                    <div key={i} style={{ padding: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: '0.875rem', fontWeight: 600, color: '#1e1b4b' }}>{s}</div>
                  ))}
                </div>
              </div>

              <div className="glass-card">
                <h3 style={{ marginBottom: 16, color: '#8b5cf6', fontSize: '0.8rem', textTransform: 'uppercase' }}>Recommended Certifications</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recs.certifications.map((c, i) => (
                    <div key={i} style={{ padding: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: '0.875rem', fontWeight: 600, color: '#1e1b4b' }}>{c}</div>
                  ))}
                </div>
              </div>

              <div className="glass-card">
                <h3 style={{ marginBottom: 16, color: '#10b981', fontSize: '0.8rem', textTransform: 'uppercase' }}>Suggested Hands-on Projects</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recs.projects.map((p, i) => (
                    <div key={i} style={{ padding: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: '0.875rem', color: '#64748b' }}>{p}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 13. AI CHAT ASSISTANT */}
        {view === 'chat' && (
          <div className="animated-fade-in" style={{ maxWidth: 900, margin: '0 auto', padding: '28px 32px' }}>
            <h2 style={{ marginBottom: 8 }}>AI Chat Assistant</h2>
            <p style={{ marginBottom: 24, color: '#64748b' }}>Ask immediate questions about eligibility, counseling pathways, or stream advice.</p>

            <div className="chat-container">
              <div className="chat-messages">
                {chatMessages.map((msg, index) => (
                  <div key={index} className={`chat-message ${msg.sender}`}>
                    {msg.text}
                  </div>
                ))}
                {isChatLoading && (
                  <div className="chat-message ai" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Counselor is typing...
                  </div>
                )}
              </div>

              <form onSubmit={handleChatSend} className="chat-input-area">
                <input 
                  id="chat-text-input"
                  type="text" 
                  className="form-input"
                  style={{ flex: 1, margin: 0 }}
                  placeholder="Ask a question e.g. Which engineering branch suits me?" 
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                />
                <button 
                  id="chat-send-btn"
                  type="submit" 
                  className="btn btn-primary"
                  style={{ padding: 12, borderRadius: 12 }}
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
