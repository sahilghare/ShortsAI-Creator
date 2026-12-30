let selectedPlatform = 'YouTube Shorts';
let currentLang = 'Hinglish';
const savedHistory = JSON.parse(localStorage.getItem('shortsai_history') || '[]');

// अगर आप बाद में Supabase जोड़ना चाहें तो यहाँ अपनी URL और ANON KEY डालें
const SUPABASE_URL = '';
const SUPABASE_ANON_KEY = '';
let supabaseClient = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// पेज लोड होने पर पुरानी हिस्ट्री दिखाएं
window.addEventListener('DOMContentLoaded', () => {
  renderHistory();
});

function toggleMenu() {
  const drawer = document.getElementById('sideDrawer');
  const overlay = document.getElementById('drawerOverlay');
  drawer.classList.toggle('open');
  overlay.classList.toggle('hidden');
}

function switchTab(tab) {
  ['home', 'trends', 'community', 'history'].forEach((id) => {
    document.getElementById('tab-' + id).classList.add('hidden');
    document.getElementById('nav-' + id).classList.remove('active');
  });
  document.getElementById('tab-' + tab).classList.remove('hidden');
  document.getElementById('nav-' + tab).classList.add('active');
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
  document.getElementById('headerSubtitle').innerText = 'Language: ' + lang;
}

function useTopic(topic, category) {
  document.getElementById('topicInput').value = topic;
  if (category) document.getElementById('categorySelect').value = category;
  switchTab('home');
}

function signInWithGoogle() {
  if (supabaseClient) {
    supabaseClient.auth.signInWithOAuth({ provider: 'google' });
  } else {
    document.getElementById('loginScreen').classList.add('hidden');
  }
}

function logoutUser() {
  toggleMenu();
  if (supabaseClient) supabaseClient.auth.signOut();
  document.getElementById('loginScreen').classList.remove('hidden');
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

  const prompt = `You are a viral ${selectedPlatform} scriptwriter & SEO expert.
Topic: "${topic}"
Category: ${category}
Tone: ${tone}
Duration: ${duration}
Language: ${currentLang}

Format cleanly:
1. 3 VIRAL HOOKS (First 3 seconds)
2. FULL SCRIPT with [Visual / B-roll cues]
3. 2 CLICKABLE TITLES
4. SEO KEYWORDS (comma separated)
5. 8 HASHTAGS for ${selectedPlatform}`;

  let resultText = '';

  try {
    // अगर Vercel (/api/chat) पर डिप्लॉय है तो रियल Gemini AI चलेगा
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: prompt })
    });
    if (res.ok) {
      const data = await res.json();
      resultText = data.reply || data.text || '';
    }
  } catch (e) {
    // मोबाइल पर बिना सर्वर टेस्टिंग के लिए स्मार्ट डेमो आउटपुट
  }

  if (!resultText) {
    const baseTag = selectedPlatform === 'YouTube Shorts'
      ? '#YouTubeShorts #Shorts #Viral'
      : '#InstagramReels #Reels #Trending';

    resultText = `प्लेटफॉर्म: ${selectedPlatform}
कैटेगरी: ${category} | टोन: ${tone}

3 वायरल HOOKS:
1. "रुकिए! क्या आपको पता है ${topic} का ये सीक्रेट?"
2. "99% लोग ${topic} में ये बड़ी गलती करते हैं..."
3. "सिर्फ ${duration} में ये ट्रिक सीख लो, बहुत काम आएगी!"

पूरी स्क्रिप्ट (${duration}):
[0–3s Visual: Fast Zoom] आज हम बात करेंगे "${topic}" के बारे में।
[3–25s Visual: Screen Clip / B-roll] अगर आप ${category} कैटेगरी में ग्रो करना चाहते हैं, तो सबसे पहले सही हुक और क्लियर पॉइंट्स रखें।
[25–${duration} Visual: Follow/Subscribe] ऐसे ही वायरल टिप्स के लिए अभी सब्सक्राइब और फॉलो करें!

SEO कीवर्ड्स:
${topic}, ${category} tips, viral ${selectedPlatform.toLowerCase()}, trending topic

हैशटैग्स:
${baseTag} #${category.replace(/[^a-zA-Z0-9]/g, '')}`;
  }

  const outBox = document.getElementById('scriptOutputBox');
  document.getElementById('scriptOutputText').innerText = resultText;
  outBox.classList.remove('hidden');
  outBox.scrollIntoView({ behavior: 'smooth' });

  savedHistory.unshift({ topic, platform: selectedPlatform, category, duration, text: resultText });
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
      <div class="msg-name">You (Sahil)</div>
      <div class="msg-text">${text}</div>
      ${isLink ? `<a href="${text}" target="_blank" class="yt-link-btn">Open Link</a>` : ''}
    </div>
  `;
  msgBox.appendChild(row);
  msgBox.scrollTop = msgBox.scrollHeight;
  input.value = '';
}

function copyScript() {
  const text = document.getElementById('scriptOutputText').innerText;
  navigator.clipboard.writeText(text).then(() => {
    alert('स्क्रिप्ट कॉपी हो गई!');
  });
}
