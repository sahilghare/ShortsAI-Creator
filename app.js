let selectedPlatform = 'YouTube Shorts';
let currentLang = localStorage.getItem('shortsai_lang') || 'English';
let lastRawText = '';
let lastSpokenScript = '';
let currentTrendRegion = 'India';
let isSpeaking = false;
let activeModalCreatorId = null;
let currentDmCreatorId = null;
let currentTab = 'home';

const savedHistory = JSON.parse(localStorage.getItem('shortsai_history') || '[]');
const userProfile = JSON.parse(localStorage.getItem('shortsai_profile') || '{"name":"Sahil Ghare","bio":"","youtube":"","instagram":"","avatar":""}');
const dmMessages = JSON.parse(localStorage.getItem('shortsai_dms') || '{}');

const CREATOR_DIRECTORY = {
  ritu_gaming: {
    id: 'ritu_gaming',
    name: 'Ritu Gaming',
    bio: 'Free Fire Shorts & Live Gaming Creator. Daily tips and custom rooms!',
    youtube: 'https://youtube.com/@Ritu6Million',
    instagram: 'https://instagram.com/ritugaming',
    avatar: ''
  }
};

const UI_TEXT = {
  English: {
    langLabel: 'Language',
    saveLangBtn: 'Save Language',
    langSavedMsg: 'Language saved!',
    topicLabel: 'Enter Video Topic',
    topicPlaceholder: 'Example: Top 3 Hidden Android Settings',
    toneLabel: 'Tone (Style)',
    durationLabel: 'Duration',
    catLabel: 'Select Category (Better SEO & Hashtags)',
    genBtn: 'Generate Viral Script, SEO & Tags',
    genLoading: 'Generating script...',
    readyScript: 'Ready Script',
    listenBtn: 'Listen',
    stopBtn: 'Stop',
    copyBtn: 'Copy All',
    copiedMsg: 'Script copied!',
    trendsTitle: 'Live Trends Radar',
    trendCatLabel: 'Select Category',
    trendBtn: 'Write Script on This Topic',
    commTitle: 'Creator Community',
    commSub: 'Tap any profile to view links or DM',
    chatPlaceholder: 'Write a message or channel link...',
    msgTitle: 'Messages',
    msgSub: 'Personal Chats',
    profNameLabel: 'Display Name',
    profBioLabel: 'Short Bio',
    profYtLabel: 'YouTube Channel Link',
    profIgLabel: 'Instagram Link',
    saveProfBtn: 'Save Profile',
    profSavedMsg: 'Profile saved!',
    sub_home: 'AI Script, SEO & Hook Studio',
    sub_trends: 'Live YouTube & Global Trends',
    sub_community: 'Creator Community Chat',
    sub_messages: 'Personal Messages & DMs',
    sub_history: 'Saved Scripts History',
    sub_profile: 'Creator Profile Builder'
  },
  Hindi: {
    langLabel: 'भाषा (Language)',
    saveLangBtn: 'भाषा सेव करें',
    langSavedMsg: 'भाषा सेव हो गई!',
    topicLabel: 'वीडियो का टॉपिक लिखें',
    topicPlaceholder: 'उदाहरण: Top 3 Hidden Android Settings',
    toneLabel: 'टोन (Style)',
    durationLabel: 'लंबाई (Duration)',
    catLabel: 'कैटेगरी चुनें (बेहतर SEO & Hashtags के लिए)',
    genBtn: 'वायरल Script, SEO & Tags बनाएं',
    genLoading: 'स्क्रिप्ट तैयार हो रही है...',
    readyScript: 'तैयार स्क्रिप्ट',
    listenBtn: 'सुनें',
    stopBtn: 'रोकें',
    copyBtn: 'कॉपी करें',
    copiedMsg: 'पूरी स्क्रिप्ट कॉपी हो गई!',
    trendsTitle: 'Live Trends Radar',
    trendCatLabel: 'कैटेगरी चुनें',
    trendBtn: 'इस टॉपिक पर स्क्रिप्ट लिखें',
    commTitle: 'Creator Community',
    commSub: 'किसी की भी प्रोफाइल पर क्लिक करके लिंक देखें या DM करें',
    chatPlaceholder: 'मैसेज या चैनल लिंक लिखें...',
    msgTitle: 'Messages',
    msgSub: 'पर्सनल चैट्स',
    profNameLabel: 'आपका नाम (Display Name)',
    profBioLabel: 'छोटा बायो (Bio)',
    profYtLabel: 'YouTube चैनल लिंक',
    profIgLabel: 'Instagram लिंक',
    saveProfBtn: 'प्रोफाइल सेव करें',
    profSavedMsg: 'प्रोफाइल सेव हो गई!',
    sub_home: 'AI Script, SEO & Hook Studio',
    sub_trends: 'Live YouTube & Global Trends',
    sub_community: 'Creator Community Chat',
    sub_messages: 'Personal Messages & DMs',
    sub_history: 'Saved Scripts History',
    sub_profile: 'Creator Profile Builder'
  },
  Marathi: {
    langLabel: 'भाषा (Language)',
    saveLangBtn: 'भाषा सेव्ह करा',
    langSavedMsg: 'भाषा सेव्ह झाली!',
    topicLabel: 'व्हिडिओचा टॉपिक लिहा',
    topicPlaceholder: 'उदाहरण: Top 3 Hidden Android Settings',
    toneLabel: 'टोन (Style)',
    durationLabel: 'कालावधी (Duration)',
    catLabel: 'कॅटेगरी निवडा (चांगल्या SEO आणि Hashtags साठी)',
    genBtn: 'व्हायरल Script, SEO & Tags बनवा',
    genLoading: 'स्क्रिप्ट तयार होत आहे...',
    readyScript: 'तयार स्क्रिप्ट',
    listenBtn: 'ऐका',
    stopBtn: 'थांबवा',
    copyBtn: 'कॉपी करा',
    copiedMsg: 'संपूर्ण स्क्रिप्ट कॉपी झाली!',
    trendsTitle: 'Live Trends Radar',
    trendCatLabel: 'कॅटेगरी निवडा',
    trendBtn: 'या टॉपिकवर स्क्रिप्ट लिहा',
    commTitle: 'Creator Community',
    commSub: 'कोणाच्याही प्रोफाइलवर क्लिक करून लिंक पहा किंवा DM करा',
    chatPlaceholder: 'मेसेज किंवा चॅनेल लिंक लिहा...',
    msgTitle: 'Messages',
    msgSub: 'पर्सनल चॅट्स',
    profNameLabel: 'तुमचे नाव (Display Name)',
    profBioLabel: 'छोटा बायो (Bio)',
    profYtLabel: 'YouTube चॅनेल लिंक',
    profIgLabel: 'Instagram लिंक',
    saveProfBtn: 'प्रोफाइल सेव्ह करा',
    profSavedMsg: 'प्रोफाइल सेव्ह झाली!',
    sub_home: 'AI Script, SEO & Hook Studio',
    sub_trends: 'Live YouTube & Global Trends',
    sub_community: 'Creator Community Chat',
    sub_messages: 'Personal Messages & DMs',
    sub_history: 'Saved Scripts History',
    sub_profile: 'Creator Profile Builder'
  }
};

function getT() {
  return UI_TEXT[currentLang] || UI_TEXT.English;
}

window.addEventListener('DOMContentLoaded', () => {
  applyLanguageUI();
  renderHistory();
  loadProfileUI();
  fetchLiveTrends();
  renderDmList();
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
});

function saveAppLanguage() {
  const sel = document.getElementById('globalLang');
  if (!sel) return;
  currentLang = sel.value;
  localStorage.setItem('shortsai_lang', currentLang);
  applyLanguageUI();
  toggleMenu();
  alert(getT().langSavedMsg + ' (' + currentLang + ')');
}

function applyLanguageUI() {
  const t = getT();
  const sel = document.getElementById('globalLang');
  if (sel) sel.value = currentLang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) el.innerText = t[key];
  });

  const topicInput = document.getElementById('topicInput');
  if (topicInput) topicInput.placeholder = t.topicPlaceholder;

  const chatInput = document.getElementById('chatInput');
  if (chatInput && !currentDmCreatorId) chatInput.placeholder = t.chatPlaceholder;

  const chatTitle = document.getElementById('chatHeaderTitle');
  const chatSub = document.getElementById('chatHeaderSub');
  if (chatTitle && !currentDmCreatorId) chatTitle.innerText = t.commTitle;
  if (chatSub && !currentDmCreatorId) chatSub.innerText = t.commSub;

  const genBtn = document.getElementById('genBtn');
  if (genBtn && !genBtn.disabled) {
    genBtn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg> ${t.genBtn}`;
  }

  const speakTxt = document.getElementById('speakBtnText');
  if (speakTxt) speakTxt.innerText = isSpeaking ? t.stopBtn : t.listenBtn;

  document.getElementById('headerSubtitle').innerText = t['sub_' + currentTab] || 'ShortsAI Creator';
}

function toggleMenu() {
  document.getElementById('sideDrawer').classList.toggle('open');
  document.getElementById('drawerOverlay').classList.toggle('hidden');
}

function switchTab(tab) {
  stopSpeaking();
  currentTab = tab;
  ['home', 'trends', 'community', 'messages', 'history', 'profile'].forEach((id) => {
    const panel = document.getElementById('tab-' + id);
    const nav = document.getElementById('nav-' + id);
    if (panel) panel.classList.add('hidden');
    if (nav) nav.classList.remove('active');
  });
  const activePanel = document.getElementById('tab-' + tab);
  const activeNav = document.getElementById('nav-' + tab);
  if (activePanel) activePanel.classList.remove('hidden');
  if (activeNav) activeNav.classList.add('active');
  document.getElementById('headerSubtitle').innerText = getT()['sub_' + tab] || 'ShortsAI Creator';

  if (tab === 'messages') renderDmList();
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

function useTopic(topic, category) {
  document.getElementById('topicInput').value = topic;
  if (category) {
    const sel = document.getElementById('categorySelect');
    if (Array.from(sel.options).some(o => o.value === category)) sel.value = category;
  }
  switchTab('home');
}

function signInWithGoogle() {
  document.getElementById('loginScreen').classList.add('hidden');
}

function logoutUser() {
  toggleMenu();
  document.getElementById('loginScreen').classList.remove('hidden');
}
function cleanMarkdown(text) {
  return text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^-{3,}$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function renderFormattedSections(rawText) {
  const container = document.getElementById('scriptSections');
  const parts = rawText.split(/===([A-Z\s]+)===/g);
  let speakBuffer = [];

  if (parts.length > 2) {
    let html = '';
    for (let i = 1; i < parts.length; i += 2) {
      const label = parts[i].trim();
      const body = cleanMarkdown(parts[i + 1] || '');
      if (body) {
        html += `<div class="out-section-card"><span class="out-badge">${label}</span><div class="out-body">${body}</div></div>`;
        if (label === 'HOOK' || label === 'SCRIPT') speakBuffer.push(body);
      }
    }
    container.innerHTML = html;
    lastSpokenScript = speakBuffer.join('. ') || cleanMarkdown(rawText);
  } else {
    const cleaned = cleanMarkdown(rawText);
    container.innerHTML = `<div class="out-section-card"><span class="out-badge">SCRIPT</span><div class="out-body">${cleaned}</div></div>`;
    lastSpokenScript = cleaned;
  }
}

async function generateScript() {
  stopSpeaking();
  const topic = document.getElementById('topicInput').value.trim();
  const tone = document.getElementById('toneSelect').value;
  const duration = document.getElementById('durationSelect').value;
  const category = document.getElementById('categorySelect').value;
  const t = getT();

  if (!topic) return alert(t.topicLabel);

  const btn = document.getElementById('genBtn');
  btn.disabled = true;
  btn.innerText = t.genLoading;

  const prompt = `You are a viral ${selectedPlatform} scriptwriter and SEO expert.
Topic: "${topic}"
Category: ${category}
Tone: ${tone}
Duration: ${duration}
Language: ${currentLang} (Write EVERYTHING strictly in ${currentLang})

STRICT RULES:
- Do NOT write any visual cues, camera directions, timing labels (like 0-3s), "(Screen: ...)", "Text on screen:", or "Voiceover:".
- Do NOT use any markdown symbols like ###, **, *, or --- anywhere.
- Write ONLY clean, direct, natural spoken text ready to read straight from the screen.
- Follow this EXACT order and use ONLY these section markers:

===HOOK===
(Write 2 punchy opening hook lines)

===SCRIPT===
(Write the complete, direct spoken ${duration} script in clean paragraphs)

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

  if (!resultText) resultText = 'Error: Server did not respond. Please try again.';

  lastRawText = cleanMarkdown(resultText.replace(/===/g, '\n'));
  renderFormattedSections(resultText);

  const outBox = document.getElementById('scriptOutputBox');
  outBox.classList.remove('hidden');
  outBox.scrollIntoView({ behavior: 'smooth' });

  savedHistory.unshift({ topic, platform: selectedPlatform, category, duration, text: lastRawText });
  localStorage.setItem('shortsai_history', JSON.stringify(savedHistory.slice(0, 30)));
  renderHistory();

  btn.disabled = false;
  btn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg> ${t.genBtn}`;
}

function toggleSpeakScript() {
  if (!('speechSynthesis' in window)) return alert('Voice feature not supported in this browser.');
  if (isSpeaking) { stopSpeaking(); return; }

  const textToRead = (lastSpokenScript || lastRawText || '').trim();
  if (!textToRead) return;

  const VOICE_LANG_MAP = {
    English: 'en-US', Hinglish: 'en-IN', Hindi: 'hi-IN', Marathi: 'mr-IN',
    Gujarati: 'gu-IN', Punjabi: 'pa-IN', Bengali: 'bn-IN', Tamil: 'ta-IN',
    Telugu: 'te-IN', Kannada: 'kn-IN', Malayalam: 'ml-IN', Spanish: 'es-ES',
    Arabic: 'ar-SA', French: 'fr-FR', German: 'de-DE', Japanese: 'ja-JP'
  };

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(textToRead);
  const voices = window.speechSynthesis.getVoices();
  const targetLang = VOICE_LANG_MAP[currentLang] || 'en-US';
  const preferredVoice =
    voices.find(v => v.lang === targetLang) ||
    voices.find(v => v.lang.startsWith(targetLang.split('-')[0])) ||
    voices[0];

  if (preferredVoice) {
    utter.voice = preferredVoice;
    utter.lang = preferredVoice.lang;
  } else {
    utter.lang = targetLang;
  }
  utter.rate = 0.96;
  utter.pitch = 1.02;

  utter.onstart = () => {
    isSpeaking = true;
    const btn = document.getElementById('speakBtn');
    const txt = document.getElementById('speakBtnText');
    if (btn) btn.classList.add('speaking');
    if (txt) txt.innerText = getT().stopBtn;
  };
  utter.onend = () => stopSpeaking();
  utter.onerror = () => stopSpeaking();

  window.speechSynthesis.speak(utter);
}

function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  isSpeaking = false;
  const btn = document.getElementById('speakBtn');
  const txt = document.getElementById('speakBtnText');
  if (btn) btn.classList.remove('speaking');
  if (txt) txt.innerText = getT().listenBtn;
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

function copyScript() {
  if (!lastRawText) return;
  navigator.clipboard.writeText(lastRawText).then(() => alert(getT().copiedMsg));
}

function setTrendRegion(region) {
  currentTrendRegion = region;
  document.getElementById('trend-india').classList.toggle('active', region === 'India');
  document.getElementById('trend-global').classList.toggle('active', region === 'Global');
  fetchLiveTrends();
}

async function fetchLiveTrends() {
  const list = document.getElementById('trendsList');
  const status = document.getElementById('trendsStatus');
  const catEl = document.getElementById('trendCategorySelect');
  const category = catEl ? catEl.value : 'All';
  if (!list) return;

  list.innerHTML = '';
  if (status) status.innerText = 'Loading today trends...';

  const todayKey = `trends_${new Date().toISOString().split('T')[0]}_${currentTrendRegion}_${category}`;
  const cached = localStorage.getItem(todayKey);
  if (cached) {
    renderTrendCards(JSON.parse(cached));
    if (status) status.innerText = `Updated today • ${currentTrendRegion} • ${category}`;
    return;
  }

  try {
    const res = await fetch('/api/trends', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ region: currentTrendRegion, category })
    });
    const data = await res.json();
    if (data.trends && data.trends.length) {
      localStorage.setItem(todayKey, JSON.stringify(data.trends));
      renderTrendCards(data.trends);
      if (status) status.innerText = `Updated today • ${currentTrendRegion} • ${category}`;
    } else if (status) {
      status.innerText = data.error || 'Could not load trends right now.';
    }
  } catch (err) {
    if (status) status.innerText = 'Network error. Please try again.';
  }
}

function renderTrendCards(items) {
  const list = document.getElementById('trendsList');
  const btnText = getT().trendBtn;
  list.innerHTML = items.map((item, i) => `
    <div class="card glass trend-card">
      <div class="meta-row">
        <span class="${i % 2 === 0 ? 'tag-orange' : 'tag-pink'}">${item.rank || '#Trending'}</span>
        <span class="muted-sm">${item.views || 'Trending Today'}</span>
      </div>
      <h3>${item.title}</h3>
      <button onclick="useTopic('${String(item.title).replace(/'/g, "\\'")}', '${item.category || 'People and Blogs'}')" class="outline-btn">${btnText}</button>
    </div>
  `).join('');
}

function getCreatorById(id) {
  if (id === 'me') {
    return {
      id: 'me',
      name: userProfile.name || 'Creator',
      bio: userProfile.bio || 'ShortsAI Creator Member',
      youtube: userProfile.youtube || '',
      instagram: userProfile.instagram || '',
      avatar: userProfile.avatar || ''
    };
  }
  return CREATOR_DIRECTORY[id] || null;
}

function openCreatorProfile(creatorId) {
  const c = getCreatorById(creatorId);
  if (!c) return;
  activeModalCreatorId = creatorId;

  const initials = c.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  document.getElementById('cmAvatar').innerHTML = c.avatar ? `<img src="${c.avatar}" alt="${c.name}">` : initials;
  document.getElementById('cmName').innerText = c.name;
  document.getElementById('cmBio').innerText = c.bio || 'No bio added yet.';

  let linksHtml = '';
  if (c.youtube) linksHtml += `<a href="${c.youtube}" target="_blank" class="cm-link-btn cm-yt">YouTube Channel</a>`;
  if (c.instagram) linksHtml += `<a href="${c.instagram}" target="_blank" class="cm-link-btn cm-ig">Instagram Profile</a>`;
  if (!linksHtml) linksHtml = `<p class="muted-sm">No social links added yet.</p>`;
  document.getElementById('cmLinks').innerHTML = linksHtml;

  document.getElementById('cmDmBtn').classList.toggle('hidden', creatorId === 'me');
  document.getElementById('creatorModal').classList.remove('hidden');
}

function closeCreatorProfile() {
  document.getElementById('creatorModal').classList.add('hidden');
}

function startPrivateChat() {
  if (!activeModalCreatorId || activeModalCreatorId === 'me') return;
  const c = getCreatorById(activeModalCreatorId);
  currentDmCreatorId = activeModalCreatorId;
  closeCreatorProfile();

  document.getElementById('dmBackBtn').classList.remove('hidden');
  document.getElementById('chatHeaderTitle').innerText = c.name;
  document.getElementById('chatHeaderSub').innerText = 'Private Chat (DM)';
  document.getElementById('chatInput').placeholder = `Message ${c.name}...`;
  renderDmThread();
}

function closePrivateChat() {
  currentDmCreatorId = null;
  document.getElementById('dmBackBtn').classList.add('hidden');
  document.getElementById('chatHeaderTitle').innerText = getT().commTitle;
  document.getElementById('chatHeaderSub').innerText = getT().commSub;
  document.getElementById('chatInput').placeholder = getT().chatPlaceholder;
  document.getElementById('chatMessages').innerHTML = `
    <div class="msg-row other">
      <div class="msg-avatar clickable" onclick="openCreatorProfile('ritu_gaming')">R</div>
      <div class="msg-bubble other-bubble">
        <div class="msg-name clickable" onclick="openCreatorProfile('ritu_gaming')">Ritu Gaming</div>
        <div class="msg-text">Drop your latest Shorts or Reel link here, let's support each other!</div>
      </div>
    </div>
  `;
}

function renderDmThread() {
  const msgBox = document.getElementById('chatMessages');
  const thread = dmMessages[currentDmCreatorId] || [];
  if (!thread.length) {
    msgBox.innerHTML = `<div class="empty-state">Private chat with ${getCreatorById(currentDmCreatorId).name}. Say hello!</div>`;
    return;
  }
  const me = getCreatorById('me');
  const initials = me.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const avatarHtml = me.avatar ? `<img src="${me.avatar}" alt="${me.name}">` : initials;

  msgBox.innerHTML = thread.map(m => {
    const isLink = m.text.includes('youtube.com') || m.text.includes('youtu.be') || m.text.includes('instagram.com');
    return `
      <div class="msg-row me">
        <div class="msg-bubble me-bubble">
          <div class="msg-name clickable" onclick="openCreatorProfile('me')">${me.name}</div>
          <div class="msg-text">${m.text}</div>
          ${isLink ? `<a href="${m.text}" target="_blank" class="yt-link-btn">Open Link</a>` : ''}
        </div>
        <div class="msg-avatar me-avatar clickable" onclick="openCreatorProfile('me')">${avatarHtml}</div>
      </div>
    `;
  }).join('');
  msgBox.scrollTop = msgBox.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  if (currentDmCreatorId) {
    if (!dmMessages[currentDmCreatorId]) dmMessages[currentDmCreatorId] = [];
    dmMessages[currentDmCreatorId].push({ text, ts: Date.now() });
    localStorage.setItem('shortsai_dms', JSON.stringify(dmMessages));
    renderDmThread();
    renderDmList();
    input.value = '';
    return;
  }

  const isLink = text.includes('youtube.com') || text.includes('youtu.be') || text.includes('instagram.com');
  const displayName = userProfile.name || 'Creator';
  const initials = displayName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const avatarHtml = userProfile.avatar ? `<img src="${userProfile.avatar}" alt="${displayName}">` : initials;

  const msgBox = document.getElementById('chatMessages');
  const row = document.createElement('div');
  row.className = 'msg-row me';
  row.innerHTML = `
    <div class="msg-bubble me-bubble">
      <div class="msg-name clickable" onclick="openCreatorProfile('me')">${displayName}</div>
      <div class="msg-text">${text}</div>
      ${isLink ? `<a href="${text}" target="_blank" class="yt-link-btn">Open Link</a>` : ''}
    </div>
    <div class="msg-avatar me-avatar clickable" onclick="openCreatorProfile('me')">${avatarHtml}</div>
  `;
  msgBox.appendChild(row);
  msgBox.scrollTop = msgBox.scrollHeight;
  input.value = '';
}

function renderDmList() {
  const box = document.getElementById('dmList');
  if (!box) return;
  const ids = Object.keys(dmMessages).filter(id => (dmMessages[id] || []).length > 0);
  if (!ids.length) {
    box.innerHTML = `<div class="card glass empty-state">No personal messages yet. Tap a profile in Community to send a DM!</div>`;
    return;
  }
  box.innerHTML = ids.map(id => {
    const c = getCreatorById(id) || { name: id, avatar: '' };
    const lastMsg = dmMessages[id][dmMessages[id].length - 1];
    const initials = c.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const avatarHtml = c.avatar ? `<img src="${c.avatar}" alt="${c.name}">` : initials;
    const timeStr = lastMsg.ts ? new Date(lastMsg.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    return `
      <div class="dm-item" onclick="openDmFromList('${id}')">
        <div class="dm-avatar" onclick="event.stopPropagation(); openCreatorProfile('${id}')">${avatarHtml}</div>
        <div class="dm-info">
          <div class="dm-top"><span class="dm-name">${c.name}</span><span class="dm-time">${timeStr}</span></div>
          <div class="dm-preview">${lastMsg.text}</div>
        </div>
      </div>
    `;
  }).join('');
}

function openDmFromList(creatorId) {
  activeModalCreatorId = creatorId;
  switchTab('community');
  startPrivateChat();
}

function loadProfileUI() {
  document.getElementById('profName').value = userProfile.name || '';
  document.getElementById('profBio').value = userProfile.bio || '';
  document.getElementById('profYoutube').value = userProfile.youtube || '';
  document.getElementById('profInstagram').value = userProfile.instagram || '';
  document.getElementById('drawerName').innerText = userProfile.name || 'Creator';

  const initials = (userProfile.name || 'SG').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  ['headerAvatar', 'drawerAvatar', 'profileBigAvatar'].forEach((id) => {
    const el = document.getElementById(id);
    if (userProfile.avatar) el.innerHTML = `<img src="${userProfile.avatar}" alt="Profile">`;
    else el.innerText = initials;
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
  alert(getT().profSavedMsg);
}
