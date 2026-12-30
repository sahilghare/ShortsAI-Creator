let selectedPlatform = 'YouTube Shorts';
let currentLang = 'Hinglish';
let lastRawText = '';

const savedHistory = JSON.parse(localStorage.getItem('shortsai_history') || '[]');
const userProfile = JSON.parse(localStorage.getItem('shortsai_profile') || '{"name":"Sahil Ghare","bio":"","youtube":"","instagram":"","avatar":""}');

const TAB_SUBTITLES = {
  home: 'AI Script, SEO & Hook Studio',
  trends: 'Live YouTube & Global Trends',
  community: 'Creator Community Chat',
  history: 'Saved Scripts History',
  profile: 'Creator Profile Builder'
};

window.addEventListener('DOMContentLoaded', () => {
  renderHistory();
  loadProfileUI();
});

function toggleMenu() {
  document.getElementById('sideDrawer').classList.toggle('open');
  document.getElementById('drawerOverlay').classList.toggle('hidden');
}

function switchTab(tab) {
  ['home', 'trends', 'community', 'history', 'profile'].forEach((id) => {
    document.getElementById('tab-' + id).classList.add('hidden');
    document.getElementById('nav-' + id).classList.remove('active');
  });
  document.getElementById('tab-' + tab).classList.remove('hidden');
  document.getElementById('nav-' + tab).classList.add('active');
  document.getElementById('headerSubtitle').innerText = TAB_SUBTITLES[tab] || 'ShortsAI Creator';
}

function selectPlatform(platform) {
  selectedPlatform = platform;
  const yt = document.getElementById('btn-youtube');
  const ig = document.getElementById('btn-instagram');
  yt.className = 'platform-btn';
  ig.className = 'platform-btn';
  if (platform === 'YouTube Shorts') yt.classList.add('active-yt');
  else ig.classList.add('active-ig');
}

function changeLanguage(lang) {
  currentLang = lang;
}

function useTopic(topic, category) {
  document.getElementById('topicInput').value = topic;
  if (category) document.getElementById('categorySelect').value = category;
  switchTab('home');
}

function signInWithGoogle() {
  document.getElementById('loginScreen').classList.add('hidden');
}

function logoutUser() {
  toggleMenu();
  document.getElementById('loginScreen').classList.remove('hidden');
}

// मार्कडाउन के ###, **, *, --- को साफ करके सादा टेक्स्ट बनाना
function cleanMarkdown(text) {
  return text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^-{3,}$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// आउटपुट को अलग-अलग साफ कार्ड्स (Hooks, Script, Titles, SEO, Hashtags) में दिखाना
function renderFormattedSections(rawText) {
  const container = document.getElementById('scriptSections');
  const parts = rawText.split(/===([A-Z\s]+)===/g);

  if (parts.length > 2) {
    let html = '';
    for (let i = 1; i < parts.length; i += 2) {
      const label = parts[i].trim();
      const body = cleanMarkdown(parts[i + 1] || '');
      if (body) {
        html += `
          <div class="out-section-card">
            <span class="out-badge">${label}</span>
            <div class="out-body">${body}</div>
          </div>
        `;
      }
    }
    container.innerHTML = html;
  } else {
    container.innerHTML = `
      <div class="out-section-card">
        <span class="out-badge">SCRIPT</span>
        <div class="out-body">${cleanMarkdown(rawText)}</div>
      </div>
    `;
  }
}

async function generateScript() {
  const topic = document.getElementById('topicInput').value.trim();
  const tone = document.getElementById('toneSelect').value;
  const duration = document.getElementById('durationSelect').value;
  const category = document.getElementById('categorySelect').value;

  if (!topic) return alert('कृपया पहले वीडियो का टॉपिक लिखें!');

  const btn = document.getElementById('genBtn');
  btn.disabled = true;
  btn.innerText = 'स्क्रिप्ट तैयार हो रही है...';

  const prompt = `You are a viral ${selectedPlatform} scriptwriter and SEO expert.
Topic: "${topic}"
Category: ${category}
Tone: ${tone}
Duration: ${duration}
Language: ${currentLang}

IMPORTANT RULES:
- Do NOT use any markdown symbols like ###, **, *, or --- anywhere.
- Write in clean, plain, natural language ready to speak.
- Use ONLY these exact section markers:

===HOOKS===
(Write 3 short viral hooks for the first 3 seconds)

===SCRIPT===
(Write the full ${duration} script with simple timing like 0-3s, 3-20s, etc. and what to show on screen)

===TITLES===
(Write 2 clickable titles)

===SEO KEYWORDS===
(Write comma-separated SEO keywords)

===HASHTAGS===
(Write 8 hashtags for ${selectedPlatform})`;

  let resultText = '';
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: prompt })
    });
    if (res.ok) {
      const data = await res.json();
      resultText = data.reply || data.text || '';
    }
  } catch (e) {}

  if (!resultText) {
    resultText = 'Error: अभी सर्वर से जवाब नहीं मिला। कृपया थोड़ी देर बाद दोबारा कोशिश करें।';
  }

  lastRawText = cleanMarkdown(resultText.replace(/===/g, '\n'));
  renderFormattedSections(resultText);

  const outBox = document.getElementById('scriptOutputBox');
  outBox.classList.remove('hidden');
  outBox.scrollIntoView({ behavior: 'smooth' });

  savedHistory.unshift({ topic, platform: selectedPlatform, category, duration, text: lastRawText });
  localStorage.setItem('shortsai_history', JSON.stringify(savedHistory.slice(0, 30)));
  renderHistory();

  btn.disabled = false;
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg> वायरल Script, SEO & Tags बनाएं';
}

function renderHistory() {
  const box = document.getElementById('historyList');
  if (!savedHistory.length) return;
  box.innerHTML = savedHistory.map((item) => `
    <div class="card glass history-item" style="margin-bottom:12px;">
      <div class="meta-row">
        <span class="tag-pink">${item.platform} • ${item.category}</span>
        <span class="muted-sm">${item.duration}</span>
      </div>
      <h4>${item.topic}</h4>
      <p>${item.text.slice(0, 140)}...</p>
    </div>
  `).join('');
}

function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  const isLink = text.includes('youtube.com') || text.includes('youtu.be') || text.includes('instagram.com');
  const msgBox = document.getElementById('chatMessages');
  const row = document.createElement('div');
  row.className = 'msg-row me';
  row.innerHTML = `
    <div class="msg-bubble me-bubble">
      <div class="msg-name">${userProfile.name || 'You'}</div>
      <div class="msg-text">${text}</div>
      ${isLink ? `<a href="${text}" target="_blank" class="yt-link-btn">Open Link</a>` : ''}
    </div>
  `;
  msgBox.appendChild(row);
  msgBox.scrollTop = msgBox.scrollHeight;
  input.value = '';
}

function copyScript() {
  if (!lastRawText) return;
  navigator.clipboard.writeText(lastRawText).then(() => {
    alert('पूरी स्क्रिप्ट कॉपी हो गई!');
  });
}

// प्रोफाइल बिल्डर फंक्शन्स
function loadProfileUI() {
  document.getElementById('profName').value = userProfile.name || '';
  document.getElementById('profBio').value = userProfile.bio || '';
  document.getElementById('profYoutube').value = userProfile.youtube || '';
  document.getElementById('profInstagram').value = userProfile.instagram || '';
  document.getElementById('drawerName').innerText = userProfile.name || 'Creator';

  const initials = (userProfile.name || 'SG')
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  ['headerAvatar', 'drawerAvatar', 'profileBigAvatar'].forEach((id) => {
    const el = document.getElementById(id);
    if (userProfile.avatar) {
      el.innerHTML = `<img src="${userProfile.avatar}" alt="Profile">`;
    } else {
      el.innerText = initials;
    }
  });
}

function handleAvatarUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (ev) {
    userProfile.avatar = ev.target.result;
    localStorage.setItem('shortsai_profile', JSON.stringify(userProfile));
    loadProfileUI();
  };
  reader.readAsDataURL(file);
}

function saveProfile() {
  userProfile.name = document.getElementById('profName').value.trim() || 'Creator';
  userProfile.bio = document.getElementById('profBio').value.trim();
  userProfile.youtube = document.getElementById('profYoutube').value.trim();
  userProfile.instagram = document.getElementById('profInstagram').value.trim();
  localStorage.setItem('shortsai_profile', JSON.stringify(userProfile));
  loadProfileUI();
  alert('प्रोफाइल सेव हो गई!');
}
