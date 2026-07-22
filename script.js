// ═══════════════════════════════════════════════════════════
// EduQuest AI – Frontend Controller v2.0
// ═══════════════════════════════════════════════════════════

const API = 'http://localhost:8000';

// ── Global State ────────────────────────────────────────────
let authToken = localStorage.getItem('eq_token') || null;
let currentUser = JSON.parse(localStorage.getItem('eq_user') || 'null');
let activeView = 'landing';
let proximityFilter = 'all';
let allColleges = [];

let profile = {
  classLevel: '10', board: 'CBSE', state: '', marks: 80,
  subjects: '', interests: '', skills: '', location: '', budget: 2,
  medium: 'English', careerGoal: '', stream: ''
};

// ── Initialise ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  if (authToken && currentUser) {
    enterApp();
  } else {
    showView('landing');
  }

  // Auth form submissions
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('signupForm').addEventListener('submit', handleSignup);
  document.getElementById('profileForm').addEventListener('submit', handleProfileSave);
  document.getElementById('logoutBtn').addEventListener('click', handleLogout);

  // Sidebar nav
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const v = link.getAttribute('data-view');
      if (v) showView(v);
    });
  });

  // Chat enter key
  document.getElementById('chatInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') sendChat();
  });
});

// ═══════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════
function showView(viewId, isSignup = false) {
  document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
  const section = document.getElementById('view-' + viewId);
  if (section) section.classList.add('active');

  const sidebar = document.getElementById('appSidebar');
  const main = document.getElementById('mainContent');

  const noSidebarViews = ['landing', 'auth'];
  if (noSidebarViews.includes(viewId)) {
    sidebar.style.display = 'none';
    main.classList.remove('with-sidebar');
  } else {
    sidebar.style.display = 'flex';
    main.classList.add('with-sidebar');
    // highlight active sidebar link
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    const activeLink = document.querySelector(`[data-view="${viewId}"]`);
    if (activeLink) activeLink.classList.add('active');
  }

  activeView = viewId;

  // View-specific init
  if (viewId === 'auth') {
    setAuthMode(isSignup ? 'signup' : 'login');
    clearAuthMessages();
  } else if (viewId === 'dashboard') {
    renderDashboard();
  } else if (viewId === 'colleges') {
    loadColleges();
  } else if (viewId === 'roadmap') {
    renderRoadmap();
  } else if (viewId === 'exams') {
    renderExams();
  } else if (viewId === 'scholarships') {
    renderScholarships();
  } else if (viewId === 'chat') {
    // nothing extra
  }
}

function enterApp() {
  updateSidebarUser();
  showView('dashboard');
}

// ═══════════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════════
let isSignupMode = false;

function setAuthMode(mode) {
  isSignupMode = (mode === 'signup');
  document.getElementById('loginForm').style.display = isSignupMode ? 'none' : 'block';
  document.getElementById('signupForm').style.display = isSignupMode ? 'block' : 'none';
  document.getElementById('authTitle').textContent = isSignupMode ? 'Join EduQuest AI 🎓' : 'Welcome Back!';
  document.getElementById('authSubtitle').textContent = isSignupMode
    ? 'Create your free student account' : 'Sign in to your student workspace';
  document.getElementById('authToggleText').textContent = isSignupMode ? 'Already have an account?' : "Don't have an account?";
  document.getElementById('authToggleBtn').textContent = isSignupMode ? '← Sign In' : 'Sign Up Free →';
}

function toggleAuthMode() {
  setAuthMode(isSignupMode ? 'login' : 'signup');
  clearAuthMessages();
}

function clearAuthMessages() {
  document.getElementById('authError').style.display = 'none';
  document.getElementById('authSuccess').style.display = 'none';
}

function showAuthError(msg) {
  const el = document.getElementById('authError');
  el.textContent = '⚠️ ' + msg;
  el.style.display = 'block';
  document.getElementById('authSuccess').style.display = 'none';
}

function showAuthSuccess(msg) {
  const el = document.getElementById('authSuccess');
  el.textContent = '✅ ' + msg;
  el.style.display = 'block';
  document.getElementById('authError').style.display = 'none';
}

async function handleLogin(e) {
  e.preventDefault();
  clearAuthMessages();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  setBtnLoading('loginBtn', 'loginBtnText', 'loginBtnLoader', true, 'Signing in…');

  try {
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Login failed');

    authToken = data.token;
    currentUser = { name: data.name, email: data.email, class_level: data.class_level, city: data.city };
    localStorage.setItem('eq_token', authToken);
    localStorage.setItem('eq_user', JSON.stringify(currentUser));

    // Pre-fill profile from user data
    if (data.class_level) profile.classLevel = data.class_level;
    if (data.city) profile.location = data.city;

    showAuthSuccess('Login successful! Entering your workspace…');
    setTimeout(() => {
      enterApp();
      loadSavedProfile();
    }, 800);
  } catch (err) {
    showAuthError(err.message);
  } finally {
    setBtnLoading('loginBtn', 'loginBtnText', 'loginBtnLoader', false, 'Sign In');
  }
}

async function handleSignup(e) {
  e.preventDefault();
  clearAuthMessages();

  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const classLevel = document.getElementById('signupClass').value;
  const schoolName = document.getElementById('signupSchool').value.trim();
  const city = document.getElementById('signupCity').value.trim();
  const state = document.getElementById('signupState').value;

  if (!classLevel) { showAuthError('Please select your current class.'); return; }
  if (password.length < 6) { showAuthError('Password must be at least 6 characters.'); return; }

  setBtnLoading('signupBtn', 'signupBtnText', 'signupBtnLoader', true, 'Creating Account…');

  try {
    const res = await fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, classLevel, schoolName, city, state })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Registration failed');

    authToken = data.token;
    currentUser = { name, email, class_level: classLevel, city };
    localStorage.setItem('eq_token', authToken);
    localStorage.setItem('eq_user', JSON.stringify(currentUser));

    // Pre-fill profile
    profile.classLevel = classLevel;
    profile.location = city;
    profile.state = state;

    showAuthSuccess(`Welcome, ${name}! Setting up your workspace…`);
    setTimeout(() => {
      enterApp();
      // redirect to profile to fill details
      showView('profile');
      populateProfileForm();
    }, 900);
  } catch (err) {
    showAuthError(err.message);
  } finally {
    setBtnLoading('signupBtn', 'signupBtnText', 'signupBtnLoader', false, 'Create My Account');
  }
}

function handleLogout() {
  authToken = null;
  currentUser = null;
  profile = { classLevel: '10', board: 'CBSE', state: '', marks: 80, subjects: '', interests: '', skills: '', location: '', budget: 2, medium: 'English', careerGoal: '', stream: '' };
  localStorage.removeItem('eq_token');
  localStorage.removeItem('eq_user');
  allColleges = [];
  showView('landing');
}

function setBtnLoading(btnId, textId, loaderId, loading, loadingText = '') {
  const btn = document.getElementById(btnId);
  const text = document.getElementById(textId);
  const loader = document.getElementById(loaderId);
  btn.disabled = loading;
  text.textContent = loading ? loadingText : text.dataset.original || text.textContent;
  if (loading) text.dataset.original = text.textContent;
  loader.style.display = loading ? 'inline' : 'none';
}

// ═══════════════════════════════════════════════════════════
// SIDEBAR USER
// ═══════════════════════════════════════════════════════════
function updateSidebarUser() {
  if (!currentUser) return;
  const name = currentUser.name || 'Student';
  document.getElementById('sidebarUserName').textContent = name;
  document.getElementById('sidebarUserClass').textContent = `Class ${currentUser.class_level || profile.classLevel}`;
  document.getElementById('sidebarAvatar').textContent = name[0].toUpperCase();
}

// ═══════════════════════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════════════════════
function populateProfileForm() {
  document.getElementById('pClassLevel').value = profile.classLevel || '10';
  document.getElementById('pBoard').value = profile.board || 'CBSE';
  document.getElementById('pMarks').value = profile.marks || '';
  document.getElementById('pSubjects').value = profile.subjects || '';
  document.getElementById('pInterests').value = profile.interests || '';
  document.getElementById('pSkills').value = profile.skills || '';
  document.getElementById('pCareerGoal').value = profile.careerGoal || '';
  document.getElementById('pStream').value = profile.stream || '';
  document.getElementById('pLocation').value = profile.location || '';
  document.getElementById('pState').value = profile.state || '';
  document.getElementById('pBudget').value = profile.budget || '2';
  document.getElementById('pMedium').value = profile.medium || 'English';
}

async function loadSavedProfile() {
  if (!authToken) return;
  try {
    const res = await fetch(`${API}/api/profile`, { headers: { 'Authorization': `Bearer ${authToken}` } });
    if (res.ok) {
      const data = await res.json();
      if (data && Object.keys(data).length) {
        profile = {
          classLevel: data.class_level || profile.classLevel,
          board: data.board || profile.board,
          state: data.state || profile.state,
          marks: data.marks || profile.marks,
          subjects: data.subjects || profile.subjects,
          interests: data.interests || profile.interests,
          skills: data.skills || profile.skills,
          location: data.location || profile.location,
          budget: data.budget || profile.budget,
          medium: data.medium || profile.medium,
          careerGoal: data.career_goal || profile.careerGoal,
          stream: data.stream || profile.stream
        };
        populateProfileForm();
      }
    }
  } catch (_) {}
}

async function handleProfileSave(e) {
  e.preventDefault();
  profile = {
    classLevel: document.getElementById('pClassLevel').value,
    board: document.getElementById('pBoard').value,
    marks: parseFloat(document.getElementById('pMarks').value) || 0,
    subjects: document.getElementById('pSubjects').value,
    interests: document.getElementById('pInterests').value,
    skills: document.getElementById('pSkills').value,
    careerGoal: document.getElementById('pCareerGoal').value,
    stream: document.getElementById('pStream').value,
    location: document.getElementById('pLocation').value,
    state: document.getElementById('pState').value,
    budget: parseFloat(document.getElementById('pBudget').value) || 2,
    medium: document.getElementById('pMedium').value
  };

  if (currentUser) currentUser.class_level = profile.classLevel;
  updateSidebarUser();

  // Save to backend
  if (authToken) {
    try {
      await fetch(`${API}/api/profile/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
        body: JSON.stringify({ profile })
      });
    } catch (_) {}
  }

  allColleges = []; // reset so colleges reload with new location
  showView('dashboard');
}

// ═══════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════
function renderDashboard() {
  // Greeting
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = (currentUser && currentUser.name) ? currentUser.name.split(' ')[0] : 'Student';
  document.getElementById('dashGreeting').textContent = `${greet}, ${name}! 👋`;
  document.getElementById('dashSubtext').textContent = `Class ${profile.classLevel} student — here's your personalised pathway.`;

  // Profile bar
  document.getElementById('dashClass').textContent = `Class ${profile.classLevel}`;
  document.getElementById('dashBoard').textContent = profile.board || '—';
  document.getElementById('dashMarks').textContent = profile.marks ? `${profile.marks}%` : '—';
  document.getElementById('dashCity').textContent = profile.location || '—';
  document.getElementById('dashStream').textContent = profile.stream || 'Not decided';

  // Fetch AI recommendations
  fetchRecommendations();
  fetchNearbyCollegesPreview();
}

async function fetchRecommendations() {
  const grid = document.getElementById('recommendationsGrid');
  grid.innerHTML = `<div class="rec-loading glass-card"><div class="loading-spinner"></div><p>Analysing your profile…</p></div>`;

  try {
    const res = await fetch(`${API}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    const data = await res.json();
    renderRecommendations(data.recommendations || []);
  } catch (err) {
    grid.innerHTML = `<div class="glass-card rec-card error-card"><p>⚠️ Could not load recommendations. Make sure the backend is running.</p></div>`;
  }
}

function renderRecommendations(recs) {
  const grid = document.getElementById('recommendationsGrid');
  if (!recs.length) {
    grid.innerHTML = `<div class="glass-card rec-card"><p>Complete your profile to get personalised recommendations!</p><button class="btn btn-primary mt-3" onclick="showView('profile')">Fill Profile</button></div>`;
    return;
  }
  const typeIcons = { stream: '🎓', exam: '📝', college: '🏫', skill: '💡' };
  grid.innerHTML = recs.map(r => `
    <div class="glass-card rec-card rec-${r.type || 'stream'}">
      <div class="rec-header">
        <span class="rec-type-badge">${typeIcons[r.type] || '📌'} ${capitalise(r.type || 'tip')}</span>
        <span class="rec-confidence">${r.confidence}</span>
      </div>
      <h3 class="rec-title">${r.title}</h3>
      <p class="rec-detail">${r.detail}</p>
      ${r.type === 'college' ? `<button class="btn btn-ghost btn-sm mt-2" onclick="showView('colleges')">Explore Colleges →</button>` : ''}
      ${r.type === 'exam' ? `<button class="btn btn-ghost btn-sm mt-2" onclick="showView('exams')">View Exam Details →</button>` : ''}
    </div>
  `).join('');
}

async function fetchNearbyCollegesPreview() {
  const strip = document.getElementById('nearbyCollegesPreview');
  if (!profile.location && !profile.state) {
    strip.innerHTML = `<div class="glass-card nearby-hint"><p>📍 Add your city in <a href="#" onclick="showView('profile')">your profile</a> to see nearby colleges!</p></div>`;
    return;
  }

  try {
    const params = new URLSearchParams({
      city: profile.location || '',
      state: profile.state || '',
      stream: profile.stream || '',
      marks: profile.marks || 0,
      budget: profile.budget || 0,
      limit: 4
    });
    const res = await fetch(`${API}/api/colleges?${params}`);
    const data = await res.json();
    const colleges = data.colleges || [];

    if (!colleges.length) {
      strip.innerHTML = `<div class="glass-card nearby-hint"><p>No college matches found. Try updating your profile with a stream or different city.</p></div>`;
      return;
    }

    strip.innerHTML = colleges.map(c => buildNearbyCollegeCard(c)).join('');
  } catch (_) {
    strip.innerHTML = `<div class="glass-card nearby-hint"><p>⚠️ Could not load colleges. Make sure backend is running.</p></div>`;
  }
}

function buildNearbyCollegeCard(c) {
  const nearBadge = c.near_level === 'city' ? `<span class="badge badge-warning">📍 Near You</span>` : c.near_level === 'state' ? `<span class="badge badge-info">🗺️ Your State</span>` : '';
  const matchColor = c.match_pct >= 80 ? 'badge-success' : c.match_pct >= 60 ? 'badge-warning' : 'badge-danger';
  return `
    <div class="glass-card nearby-col-card" onclick="openCollegeModal('${c.id}')">
      <div class="nccard-top">
        ${nearBadge}
        <span class="badge ${matchColor}">${c.match_pct}% Match</span>
      </div>
      <h4 class="nccard-name">${c.name}</h4>
      <p class="nccard-city">📍 ${c.city}, ${c.state}</p>
      <div class="nccard-stats">
        <div class="ncstat"><span class="ncstat-val">${c.cutoff_percent}%</span><span class="ncstat-label">Board Cutoff</span></div>
        <div class="ncstat"><span class="ncstat-val">₹${formatFees(c.fees_per_year)}</span><span class="ncstat-label">Fees/Year</span></div>
        <div class="ncstat"><span class="ncstat-val">${c.placement_pct}%</span><span class="ncstat-label">Placement</span></div>
      </div>
      <p class="nccard-exam">📝 ${c.exams.join(' / ')}</p>
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════
// COLLEGE EXPLORER
// ═══════════════════════════════════════════════════════════
async function loadColleges() {
  const grid = document.getElementById('collegesGrid');
  if (allColleges.length) { renderCollegesGrid(allColleges); return; }

  grid.innerHTML = `<div class="rec-loading glass-card col-span-full"><div class="loading-spinner"></div><p>Loading college database…</p></div>`;

  try {
    const params = new URLSearchParams({
      city: profile.location || '',
      state: profile.state || '',
      stream: profile.stream || '',
      marks: profile.marks || 0,
      budget: profile.budget || 0,
      limit: 60
    });
    const res = await fetch(`${API}/api/colleges?${params}`);
    const data = await res.json();
    allColleges = data.colleges || [];
    renderCollegesGrid(allColleges);
  } catch (_) {
    grid.innerHTML = `<div class="glass-card error-card col-span-full"><p>⚠️ Cannot connect to backend. Please start the backend server.</p></div>`;
  }
}

function setProximityFilter(f) {
  proximityFilter = f;
  document.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active-tag'));
  event.target.classList.add('active-tag');
  filterColleges();
}

function filterColleges() {
  let list = [...allColleges];
  const search = (document.getElementById('colSearch').value || '').toLowerCase();
  const stream = document.getElementById('colStream').value;
  const type = document.getElementById('colType').value;
  const sort = document.getElementById('colSort').value;

  // Proximity filter
  if (proximityFilter !== 'all') {
    list = list.filter(c => c.near_level === proximityFilter);
  }

  // Text search
  if (search) {
    list = list.filter(c =>
      c.name.toLowerCase().includes(search) ||
      c.city.toLowerCase().includes(search) ||
      c.state.toLowerCase().includes(search)
    );
  }

  // Stream filter
  if (stream) {
    list = list.filter(c => c.streams && c.streams.some(s => s.toLowerCase().includes(stream.toLowerCase())));
  }

  // Type filter
  if (type) {
    list = list.filter(c => c.type && c.type.toLowerCase().includes(type.toLowerCase()));
  }

  // Sort
  if (sort === 'match') list.sort((a, b) => b.match_pct - a.match_pct);
  else if (sort === 'rank') list.sort((a, b) => (a.nirf_rank || 999) - (b.nirf_rank || 999));
  else if (sort === 'fees_asc') list.sort((a, b) => a.fees_per_year - b.fees_per_year);
  else if (sort === 'fees_desc') list.sort((a, b) => b.fees_per_year - a.fees_per_year);
  else if (sort === 'cutoff') list.sort((a, b) => b.cutoff_percent - a.cutoff_percent);
  else list.sort((a, b) => { const o = { city: 0, state: 1, national: 2 }; return o[a.near_level] - o[b.near_level] || b.match_pct - a.match_pct; });

  renderCollegesGrid(list);
}

function renderCollegesGrid(colleges) {
  const grid = document.getElementById('collegesGrid');
  if (!colleges.length) {
    grid.innerHTML = `<div class="glass-card col-span-full" style="padding:2rem;text-align:center;"><p>No colleges match your filters. Try adjusting stream or removing filters.</p></div>`;
    return;
  }
  grid.innerHTML = colleges.map(c => buildCollegeCard(c)).join('');
}

function buildCollegeCard(c) {
  const nearBadge = c.near_level === 'city' ? `<span class="badge badge-warning">📍 Near You</span>` : c.near_level === 'state' ? `<span class="badge badge-info">🗺️ Your State</span>` : `<span class="badge badge-neutral">🌐 National</span>`;
  const matchColor = c.match_pct >= 80 ? 'match-high' : c.match_pct >= 60 ? 'match-mid' : 'match-low';
  const typeColor = (c.type || '').toLowerCase().includes('government') ? 'badge-govt' : 'badge-pvt';
  const streams = (c.streams || []).slice(0, 3).map(s => `<span class="stream-tag">${s}</span>`).join('');

  return `
    <div class="glass-card college-card" onclick="openCollegeModal('${c.id}')">
      <div class="cc-header">
        ${nearBadge}
        <span class="badge ${typeColor}">${(c.type || '').split('(')[0].trim()}</span>
      </div>
      <h3 class="cc-name">${c.name}</h3>
      <p class="cc-location">📍 ${c.city}, ${c.state}</p>
      <div class="cc-streams">${streams}</div>

      <div class="cc-stats">
        <div class="cc-stat">
          <div class="cc-stat-val cutoff-val">${c.cutoff_percent}%</div>
          <div class="cc-stat-label">Board Cutoff</div>
        </div>
        <div class="cc-stat">
          <div class="cc-stat-val">₹${formatFees(c.fees_per_year)}</div>
          <div class="cc-stat-label">Per Year</div>
        </div>
        <div class="cc-stat">
          <div class="cc-stat-val ${matchColor}">${c.match_pct}%</div>
          <div class="cc-stat-label">Your Match</div>
        </div>
      </div>

      <div class="cc-exams">
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
        ${(c.exams || []).join(' · ')}
      </div>

      <div class="cc-footer">
        <span class="cc-rank">${c.nirf_rank ? `NIRF #${c.nirf_rank}` : ''}</span>
        <span class="cc-cutoff-label">${c.cutoff_label || ''}</span>
      </div>
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════
// COLLEGE MODAL
// ═══════════════════════════════════════════════════════════
function openCollegeModal(id) {
  const c = allColleges.find(x => x.id === id);
  if (!c) return;

  const matchColor = c.match_pct >= 80 ? '#10b981' : c.match_pct >= 60 ? '#f59e0b' : '#ef4444';
  const marksGap = (profile.marks || 0) - c.cutoff_percent;
  const marksMsg = marksGap >= 0
    ? `✅ Your marks (${profile.marks}%) are above the cutoff! You're eligible.`
    : `⚠️ You need ${Math.abs(marksGap).toFixed(1)}% more to meet the cutoff (target: ${c.cutoff_percent}%).`;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-header">
      <h2>${c.name}</h2>
      <p class="modal-location">📍 ${c.city}, ${c.state} · ${c.type}</p>
    </div>
    <div class="modal-body">
      <div class="modal-alert ${marksGap >= 0 ? 'alert-success' : 'alert-warning'}">${marksMsg}</div>

      <div class="modal-stats-grid">
        <div class="modal-stat"><span class="ms-val" style="color:${matchColor}">${c.match_pct}%</span><span class="ms-label">Your Match</span></div>
        <div class="modal-stat"><span class="ms-val">${c.cutoff_percent}%</span><span class="ms-label">Board Cutoff</span></div>
        <div class="modal-stat"><span class="ms-val">₹${formatFees(c.fees_per_year)}</span><span class="ms-label">Fees/Year</span></div>
        <div class="modal-stat"><span class="ms-val">${c.placement_pct}%</span><span class="ms-label">Placement</span></div>
        ${c.nirf_rank ? `<div class="modal-stat"><span class="ms-val">#${c.nirf_rank}</span><span class="ms-label">NIRF Rank</span></div>` : ''}
        <div class="modal-stat"><span class="ms-val">${c.hostel ? '✅' : '❌'}</span><span class="ms-label">Hostel</span></div>
      </div>

      <div class="modal-section">
        <h4>📝 Entrance Exams Required</h4>
        <p>${(c.exams || []).join(', ')}</p>
        <p class="text-muted">${c.cutoff_label}</p>
      </div>

      <div class="modal-section">
        <h4>📚 Streams & Courses</h4>
        <div class="modal-streams">${(c.streams || []).map(s => `<span class="stream-tag">${s}</span>`).join('')}</div>
        <div class="modal-courses">${(c.courses || []).map(s => `<li>${s}</li>`).join('')}</div>
      </div>

      <div class="modal-section">
        <h4>ℹ️ About</h4>
        <p>${c.overview || ''}</p>
        <p class="text-muted">${c.accreditation || ''}</p>
      </div>

      ${c.website ? `<a href="${c.website}" target="_blank" class="btn btn-primary mt-4" onclick="event.stopPropagation()">🌐 Visit Official Website</a>` : ''}
    </div>
  `;
  document.getElementById('collegeModal').style.display = 'flex';
}

function closeCollegeModal(e) {
  if (!e || e.target === document.getElementById('collegeModal') || e.currentTarget.classList.contains('modal-close')) {
    document.getElementById('collegeModal').style.display = 'none';
  }
}

// ═══════════════════════════════════════════════════════════
// ROADMAP
// ═══════════════════════════════════════════════════════════
function renderRoadmap() {
  const classLevel = parseInt(profile.classLevel || 10);
  const stream = profile.stream || 'Engineering';
  const interests = profile.interests || '';
  document.getElementById('roadmapSubtext').textContent = `Roadmap for Class ${classLevel} → ${stream} stream student in ${profile.location || 'India'}.`;

  const steps = buildRoadmapSteps(classLevel, stream, interests);
  document.getElementById('roadmapContainer').innerHTML = steps.map((step, i) => `
    <div class="roadmap-step ${step.done ? 'done' : step.current ? 'current' : ''}">
      <div class="roadmap-marker">
        <div class="roadmap-dot">${step.done ? '✓' : step.current ? '▶' : i + 1}</div>
        ${i < steps.length - 1 ? '<div class="roadmap-line"></div>' : ''}
      </div>
      <div class="glass-card roadmap-content">
        <div class="roadmap-tag">${step.tag}</div>
        <h3>${step.title}</h3>
        <p>${step.desc}</p>
        ${step.action ? `<div class="roadmap-action">${step.action}</div>` : ''}
      </div>
    </div>
  `).join('');
}

function buildRoadmapSteps(classLevel, stream, interests) {
  const allSteps = [
    {
      tag: 'Class 9–10', title: 'Build Your Foundation',
      desc: 'Focus on scoring 85%+ in all subjects. Pay special attention to Maths and Science. Join school olympiads and science clubs to discover your passion.',
      action: '📌 Action: Maintain a consistent study schedule. Try NTSE / Olympiads.',
      done: classLevel > 10, current: classLevel <= 10
    },
    {
      tag: 'Class 10 Boards', title: 'Score High in Class 10',
      desc: 'Class 10 board marks matter for stream selection and many scholarships. Aim for 90%+. This is your first major milestone.',
      action: '📌 Exams: CBSE Class 10 / ICSE Class 10 / State Board. Apply for NSP scholarship.',
      done: classLevel > 10, current: classLevel === 10
    },
    {
      tag: 'Class 11 Entry', title: 'Choose the Right Stream',
      desc: stream === 'Engineering' ? 'Take PCM (Physics, Chemistry, Maths). If interested in CS, add Computer Science as 5th subject.'
        : stream === 'Medicine' ? 'Take PCB (Physics, Chemistry, Biology). Biology is MANDATORY for NEET.'
        : stream === 'Commerce' ? 'Take Commerce with Maths (recommended) + Business Studies + Economics + Accountancy.'
        : 'Choose a stream matching your interests. Science gives maximum flexibility.',
      action: `📌 Stream chosen: ${stream || 'Decide based on interests'}`,
      done: classLevel > 11, current: classLevel === 11
    },
    {
      tag: 'Class 11–12', title: 'Entrance Exam Preparation',
      desc: stream === 'Engineering' ? 'Begin JEE Main preparation. Focus on NCERT first, then coaching material. Solve 20–30 problems daily in PCM.'
        : stream === 'Medicine' ? 'Begin NEET-UG preparation. NCERT Biology + Chemistry are primary. Physics needs practice.'
        : 'Prepare for CUET (central universities), IPMAT (IIM BBA), or CA Foundation depending on your goal.',
      action: stream === 'Engineering' ? '📌 Target: JEE Main 90%ile+, JEE Advanced for IITs'
        : stream === 'Medicine' ? '📌 Target: NEET Score 600+ for government medical colleges'
        : '📌 Target: CUET 90%ile+ for DU/Central Universities',
      done: classLevel > 12, current: classLevel === 12
    },
    {
      tag: 'Class 12 Boards', title: 'Score 90%+ in Class 12 Boards',
      desc: 'Class 12 marks are the primary cutoff criteria for most colleges. Even if you crack JEE/NEET, boards matter. Don\'t ignore them!',
      action: '📌 Target: 90–95%+ in board exams (required by most top colleges)',
      done: classLevel > 12, current: classLevel === 12
    },
    {
      tag: 'Post Class 12', title: 'Apply & Counselling',
      desc: 'After boards: Fill JoSAA (for IITs/NITs), NEET MCC counselling (for MBBS), CSAB (for NITs), or state-level counselling based on your entrance exam results.',
      action: '📌 Key Dates: JoSAA – July, NEET Counselling – July/Aug, TNEA – June/July',
      done: false, current: false
    },
    {
      tag: '🎓 Goal', title: 'College Admission',
      desc: `Get admitted to your dream college near ${profile.location || 'your city'}! With the right preparation in each step above, you'll be ready.`,
      action: `📌 Visit College Explorer to see colleges matching your profile right now!`,
      done: false, current: false
    }
  ];
  return allSteps;
}

// ═══════════════════════════════════════════════════════════
// ENTRANCE EXAMS
// ═══════════════════════════════════════════════════════════
function renderExams() {
  const exams = [
    { name: 'JEE Main', stream: 'Engineering', body: 'NTA', when: 'Jan & Apr (Class 12)', eligibility: '75%+ in Class 12 PCM', cutoff: '90+ percentile for NITs', about: 'Gateway to NITs, IIITs, and GFTIs. Over 9 lakh students appear annually.', color: '#6366f1' },
    { name: 'JEE Advanced', stream: 'Engineering (IITs)', body: 'IIT', when: 'May/June (after JEE Main)', eligibility: 'Top 2.5 lakh JEE Main qualifiers', cutoff: 'Rank < 1000 for top IITs', about: 'Admission to all 23 IITs. One of the toughest exams in the world.', color: '#8b5cf6' },
    { name: 'NEET-UG', stream: 'Medicine (MBBS/BDS)', body: 'NTA', when: 'May (Class 12)', eligibility: 'PCB in Class 12, 50%+ marks', cutoff: '600+ score for Govt Medical Colleges', about: 'Single entrance for all MBBS, BDS, AYUSH courses across India.', color: '#10b981' },
    { name: 'BITSAT', stream: 'Engineering', body: 'BITS Pilani', when: 'May/June', eligibility: '75%+ in Class 12 PCM', cutoff: '340+/450 for CS at Pilani', about: 'For BITS campuses (Pilani, Goa, Hyderabad). Online, fast-paced exam.', color: '#f59e0b' },
    { name: 'VITEEE', stream: 'Engineering', body: 'VIT University', when: 'April/May', eligibility: '60%+ in Class 12 PCM', cutoff: 'Rank < 50,000', about: 'For VIT Vellore, Chennai, AP, and Bhopal campuses.', color: '#06b6d4' },
    { name: 'CUET', stream: 'All Streams (Central Universities)', body: 'NTA', when: 'May', eligibility: 'Class 12 pass (any stream)', cutoff: '95+ percentile for SRCC/LSR', about: 'Common entrance for DU, BHU, JNU, Jamia, and 200+ central universities.', color: '#ec4899' },
    { name: 'KCET', stream: 'Engineering', body: 'KEA (Karnataka)', when: 'April', eligibility: '45%+ in Class 12 PCM', cutoff: 'Rank < 5000 for RV College', about: 'Karnataka state entrance for engineering. Needed for RVCE, BMS, PESIT.', color: '#14b8a6' },
    { name: 'TNEA', stream: 'Engineering', body: 'Anna University', when: 'Merit-based (July)', eligibility: '60%+ in Class 12 PCM', cutoff: 'Cutoff mark ≥ 196/200 for Anna Univ', about: 'Tamil Nadu engineering admission based on Class 12 marks (no separate exam).', color: '#f97316' },
    { name: 'MHT-CET', stream: 'Engineering', body: 'Maharashtra CET Cell', when: 'April/May', eligibility: '45%+ in Class 12 PCM', cutoff: '97+ percentile for COEP', about: 'Maharashtra state entrance for engineering and pharmacy.', color: '#a855f7' },
    { name: 'WBJEE', stream: 'Engineering', body: 'WBJEEB', when: 'April', eligibility: '45%+ in Class 12 PCM', cutoff: 'Rank < 1000 for Jadavpur Univ', about: 'West Bengal state entrance exam for engineering.', color: '#3b82f6' },
    { name: 'NID DAT', stream: 'Design', body: 'NID', when: 'January', eligibility: 'Class 12 pass', cutoff: 'Portfolio + Aptitude test', about: 'Admission to National Institute of Design. Requires creative portfolio.', color: '#f43f5e' },
    { name: 'NATA', stream: 'Architecture', body: 'COA', when: 'Multiple sessions (April–July)', eligibility: '50%+ in Class 12 with Maths', cutoff: 'Score 80+/200', about: 'National Aptitude Test in Architecture for B.Arch admissions.', color: '#84cc16' },
  ];

  document.getElementById('examsGrid').innerHTML = exams.map(ex => `
    <div class="glass-card exam-card" style="border-top: 3px solid ${ex.color}">
      <div class="exam-header">
        <h3 class="exam-name" style="color:${ex.color}">${ex.name}</h3>
        <span class="badge" style="background:${ex.color}20;color:${ex.color}">${ex.stream}</span>
      </div>
      <div class="exam-details">
        <div class="exam-row"><span>🏛️ Conducting Body</span><span>${ex.body}</span></div>
        <div class="exam-row"><span>📅 When</span><span>${ex.when}</span></div>
        <div class="exam-row"><span>✅ Eligibility</span><span>${ex.eligibility}</span></div>
        <div class="exam-row highlight"><span>🎯 Cutoff</span><span>${ex.cutoff}</span></div>
      </div>
      <p class="exam-about">${ex.about}</p>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════════════════════
// SCHOLARSHIPS
// ═══════════════════════════════════════════════════════════
function renderScholarships() {
  const scholarships = [
    { name: 'National Scholarship Portal (NSP)', eligibility: 'Class 9–12, income < ₹8L/year, 60%+ marks', amount: '₹5,000–₹25,000/year', deadline: 'October–November', category: 'Government', link: 'https://scholarships.gov.in', about: 'Central government portal covering Pre-Matric, Post-Matric, and merit scholarships.' },
    { name: 'INSPIRE Scholarship', eligibility: 'Top 1% in Class 10/12 boards, Science stream', amount: '₹80,000/year for 5 years', deadline: 'September–October', category: 'Government', link: 'https://dst.gov.in/scientific-programmes/inspire', about: 'For science students who want to pursue research. Covers all science graduates.' },
    { name: 'KVPY Fellowship', eligibility: 'Class 11/12, strong in Science and Maths', amount: '₹60,000–₹80,000/year', deadline: 'September (apply in Class 11)', category: 'Government', link: 'https://kvpy.iisc.ernet.in', about: 'Kishore Vaigyanik Protsahan Yojana — for students aspiring to pursue basic science research.' },
    { name: 'Central Sector Scholarship', eligibility: '80%+ in Class 12, family income < ₹8L', amount: '₹12,000–₹20,000/year', deadline: 'October', category: 'Government', link: 'https://scholarships.gov.in', about: 'For top students in each state board pursuing higher education.' },
    { name: 'Post-Matric Scholarship (SC/ST)', eligibility: 'SC/ST students in Class 11–12', amount: '₹3,000–₹10,000/year', deadline: 'October–December', category: 'Government (SC/ST)', link: 'https://scholarships.gov.in', about: 'State and central scholarships for Scheduled Caste and Scheduled Tribe students.' },
    { name: 'OBC Pre-Matric Scholarship', eligibility: 'OBC students in Class 9–10', amount: '₹5,000/year', deadline: 'October', category: 'Government (OBC)', link: 'https://scholarships.gov.in', about: 'Central scholarship for OBC students in secondary school.' },
    { name: 'Foundation for Excellence (FFE)', eligibility: 'Engineering/Medical aspirants, income < ₹5L, 60%+ marks', amount: 'Full tuition + living expenses', deadline: 'July–August (after 12th results)', category: 'Private/NGO', link: 'https://ffe.org', about: 'Fully funds deserving students from financially weak backgrounds to pursue engineering/medicine.' },
    { name: 'Reliance Foundation Scholarship', eligibility: 'Class 12 pass, merit + financial need, STEM/Humanities', amount: '₹4,00,000 (full scholarship)', deadline: 'April–May', category: 'Private (Corporate)', link: 'https://rf.foundation', about: 'Competitive national scholarship for top undergraduate students across India.' },
    { name: 'Tata Capital Pankh Scholarship', eligibility: 'Class 11–12, family income < ₹4L', amount: '₹10,000–₹12,000/year', deadline: 'September–October', category: 'Private (Corporate)', link: 'https://buddy4study.com', about: 'Supports meritorious students from lower-income families to continue education.' },
    { name: 'Aditya Birla Scholarship', eligibility: 'JEE/CAT/CLAT top rankers, IIT/IIM students', amount: '₹65,000–₹1,75,000/year', deadline: 'After JEE results (July)', category: 'Private (Corporate)', link: 'https://adityabirla.com', about: 'Prestigious scholarship for students entering top IITs, Law schools, and management institutes.' },
    { name: 'CBSE Merit Scholarship', eligibility: 'CBSE Class 10 topper from Single Girl Child category', amount: '₹6,000/year until Class 12', deadline: 'August–September', category: 'Government (CBSE)', link: 'https://cbse.nic.in', about: 'For the single girl child who scores high in CBSE Class 10 boards.' },
    { name: 'State Merit Scholarships', eligibility: 'Varies by state board toppers', amount: 'Varies by state (₹5,000–₹50,000)', deadline: 'State-specific', category: 'State Government', link: 'https://scholarships.gov.in', about: 'Most state boards offer merit scholarships for top scorers. Check your state board website.' },
  ];

  const catColors = { 'Government': '#10b981', 'Government (SC/ST)': '#6366f1', 'Government (OBC)': '#8b5cf6', 'Private/NGO': '#f59e0b', 'Private (Corporate)': '#06b6d4', 'Government (CBSE)': '#ec4899', 'State Government': '#3b82f6' };

  document.getElementById('scholarshipsGrid').innerHTML = scholarships.map(s => `
    <div class="glass-card scholarship-card">
      <div class="sch-header">
        <span class="badge" style="background:${(catColors[s.category] || '#6366f1')}20;color:${catColors[s.category] || '#6366f1'}">${s.category}</span>
        <span class="sch-deadline">⏰ ${s.deadline}</span>
      </div>
      <h3 class="sch-name">${s.name}</h3>
      <p class="sch-about">${s.about}</p>
      <div class="sch-details">
        <div class="sch-row"><span>✅ Eligibility</span><span>${s.eligibility}</span></div>
        <div class="sch-row highlight"><span>💰 Amount</span><span>${s.amount}</span></div>
      </div>
      <a href="${s.link}" target="_blank" class="btn btn-ghost btn-sm mt-3">Apply / Learn More →</a>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════════════════════
// AI CHAT
// ═══════════════════════════════════════════════════════════
async function sendChat() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';

  appendChatMsg('user', msg);
  const typing = appendChatMsg('bot', '⟳ Thinking…', true);

  try {
    const res = await fetch(`${API}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg, profile })
    });
    const data = await res.json();
    typing.remove();
    appendChatMsg('bot', data.reply || 'I could not understand that. Try asking about exams, colleges, or stream selection!');
  } catch (_) {
    typing.remove();
    appendChatMsg('bot', '⚠️ Cannot reach backend. Please make sure the server is running.');
  }
}

function sendQuickMessage(msg) {
  document.getElementById('chatInput').value = msg;
  sendChat();
}

function appendChatMsg(role, text, isTemp = false) {
  const wrap = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}${isTemp ? ' typing' : ''}`;
  div.innerHTML = `<div class="chat-avatar">${role === 'bot' ? '🤖' : '👤'}</div><div class="chat-bubble">${text.replace(/\n/g, '<br>')}</div>`;
  wrap.appendChild(div);
  wrap.scrollTop = wrap.scrollHeight;
  return div;
}

// ═══════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════
function formatFees(fees) {
  if (fees >= 100000) return `${(fees / 100000).toFixed(1)}L`;
  if (fees >= 1000) return `${(fees / 1000).toFixed(0)}K`;
  return fees;
}

function capitalise(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
