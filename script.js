const form = document.getElementById('profileForm');
const resultsContent = document.getElementById('resultsContent');

async function postAnalyze(payload) {
  try {
    // Try same-origin first
    let res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      // try backend on default dev port
      res = await fetch('http://127.0.0.1:8001/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch (e) {
    return { error: e.message };
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form).entries());
  data.marks = Number(data.marks || 0);

  // Call backend analyze endpoint with fallback to local mock
  const result = await postAnalyze(data);

  if (result && result.error) {
    // Fallback: local mock recommendations
    resultsContent.innerHTML = `<div class="result-card"><strong>Offline mode</strong><p>Couldn't reach backend: ${result.error}. Showing local recommendations.</p></div>`;
    const local = generateLocalRecommendations(data);
    resultsContent.innerHTML += localToHtml(local);
  } else {
    resultsContent.innerHTML = localToHtml(result);
  }
});

function generateLocalRecommendations(data) {
  const interests = (data.interests || '').toLowerCase();
  const recs = [];
  if (interests.includes('ai') || interests.includes('coding') || interests.includes('robot')) {
    recs.push({ title: 'AI & Data Science', detail: 'Programming, math, statistics.', confidence: '94%' });
  } else if (interests.includes('bio') || interests.includes('medical') || interests.includes('doctor')) {
    recs.push({ title: 'Medicine / Biomedical', detail: 'Biology, chemistry focus.', confidence: '93%' });
  } else {
    recs.push({ title: 'Commerce & Business', detail: 'Economics, business studies.', confidence: '88%' });
  }
  recs.push({ title: 'Recommended Exams', detail: 'JEE Main / State CET / University tests', confidence: '91%' });
  recs.push({ title: 'Roadmap', detail: `From Class ${data.classLevel} focus on key subjects.`, confidence: '90%' });
  return recs;
}

function localToHtml(obj) {
  const arr = Array.isArray(obj) ? obj : (obj.recommendations || []);
  return `\n    ${arr
    .map((item) => `
      <div class="result-card">
        <strong>${item.title}</strong>
        <p>${item.detail}</p>
        <p><strong>Confidence:</strong> ${item.confidence || 'N/A'}</p>
      </div>
    `)
    .join('')}`;
}
