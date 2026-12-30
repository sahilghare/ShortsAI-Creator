const SUPABASE_URL = 'https://sszjztgladkxyyxnutxh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-MlIavtSCDopQuRGSAbDqA_i4q1E1I8';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentUser = null;
let selectedPlatform = 'YouTube Shorts';
let currentLang = localStorage.getItem('shortsai_lang') || 'English';
let lastRawText = '';
let lastSpokenScript = '';
let currentTrendRegion = localStorage.getItem('shortsai_region') || 'Global';
let isSpeaking = false;
let activeModalCreatorId = null;
let currentDmCreatorId = null;
let currentTab = 'home';

const savedHistory = JSON.parse(localStorage.getItem('shortsai_history') || '[]');
const userProfile = JSON.parse(localStorage.getItem('shortsai_profile') || '{"name":"Sahil Ghare","bio":"","youtube":"","instagram":"","avatar":""}');
const dmMessages = JSON.parse(localStorage.getItem('shortsai_dms') || '{}');
const CREATOR_DIRECTORY = {};

const UI_TEXT = {
  English: {
    menuScript: 'AI Script Generator', menuTrends: 'Live Trends Radar', menuComm: 'Creator Community',
    menuMessages: 'Messages (DMs)', menuHistory: 'Saved History', menuProfile: 'My Profile', logoutBtn: 'Log Out',
    navHome: 'Home', navTrends: 'Trends', navComm: 'Community', navMessages: 'Messages', navProfile: 'Profile',
    langLabel: 'Language', saveLangBtn: 'Save Language', langSavedMsg: 'Language saved!',
    topicLabel: 'Enter Video Topic', topicPlaceholder: 'Example: Top 3 Hidden Android Settings',
    toneLabel: 'Tone (Style)', durationLabel: 'Duration', catLabel: 'Select Category (Better SEO & Hashtags)',
    genBtn: 'Generate Viral Script, SEO & Tags', genLoading: 'Generating script...',
    readyScript: 'Ready Script', listenBtn: 'Listen', stopBtn: 'Stop', copyBtn: 'Copy All', copiedMsg: 'Script copied!',
    trendsTitle: 'Live Trends Radar', regionLabel: 'Select Your Region', trendCatLabel: 'Select Category',
    trendBtn: 'Write Script on This Topic', commTitle: 'Creator Community', commSub: 'Tap any profile to view links or DM',
    chatPlaceholder: 'Write a message or channel link...', msgTitle: 'Messages', msgSub: 'Personal Chats',
    emptyHistory: 'No scripts saved yet. Generate your first script on Home!',
    choosePhotoBtn: 'Choose Photo', profNameLabel: 'Display Name', profBioLabel: 'Short Bio',
    profYtLabel: 'YouTube Channel Link', profIgLabel: 'Instagram Link', saveProfBtn: 'Save Profile',
    profSavedMsg: 'Profile saved!', dmBtn: 'Send Personal Message',
    sub_home: 'AI Script, SEO & Hook Studio', sub_trends: 'Live YouTube & Global Trends',
    sub_community: 'Creator Community Chat', sub_messages: 'Personal Messages & DMs',
    sub_history: 'Saved Scripts History', sub_profile: 'Creator Profile Builder'
  },
  Hinglish: {
    menuScript: 'AI Script Generator', menuTrends: 'Live Trends Radar', menuComm: 'Creator Community',
    menuMessages: 'Messages (DMs)', menuHistory: 'Saved History', menuProfile: 'My Profile', logoutBtn: 'Log Out',
    navHome: 'Home', navTrends: 'Trends', navComm: 'Community', navMessages: 'Messages', navProfile: 'Profile',
    langLabel: 'Language / Bhasha', saveLangBtn: 'Language Save Karein', langSavedMsg: 'Language save ho gayi!',
    topicLabel: 'Video ka Topic Likhein', topicPlaceholder: 'Example: Top 3 Hidden Android Settings',
    toneLabel: 'Tone (Style)', durationLabel: 'Duration', catLabel: 'Category Chunein (Better SEO & Hashtags)',
    genBtn: 'Viral Script, SEO & Tags Banayein', genLoading: 'Script ban rahi hai...',
    readyScript: 'Taiyar Script', listenBtn: 'Sunein', stopBtn: 'Rokein', copyBtn: 'Copy Karein', copiedMsg: 'Script copy ho gayi!',
    trendsTitle: 'Live Trends Radar', regionLabel: 'Apna Country / Region Chunein', trendCatLabel: 'Category Chunein',
    trendBtn: 'Is Topic par Script Likhein', commTitle: 'Creator Community', commSub: 'Kisi ki profile par tap karke link dekhein ya DM karein',
    chatPlaceholder: 'Message ya channel link likhein...', msgTitle: 'Messages', msgSub: 'Personal Chats',
    emptyHistory: 'Abhi koi script save nahi hai. Home par pehli script banayein!',
    choosePhotoBtn: 'Photo Chunein', profNameLabel: 'Aapka Naam', profBioLabel: 'Chhota Bio',
    profYtLabel: 'YouTube Channel Link', profIgLabel: 'Instagram Link', saveProfBtn: 'Profile Save Karein',
    profSavedMsg: 'Profile save ho gayi!', dmBtn: 'Personal Message Bhejein',
    sub_home: 'AI Script, SEO & Hook Studio', sub_trends: 'Live YouTube & Global Trends',
    sub_community: 'Creator Community Chat', sub_messages: 'Personal Messages & DMs',
    sub_history: 'Saved Scripts History', sub_profile: 'Creator Profile Builder'
  },
  Hindi: {
    menuScript: 'AI स्क्रिप्ट जनरेटर', menuTrends: 'लाइव ट्रेंड्स राडार', menuComm: 'क्रिएटर कम्युनिटी',
    menuMessages: 'मैसेजेस (DMs)', menuHistory: 'सेव्ड हिस्ट्री', menuProfile: 'मेरी प्रोफाइल', logoutBtn: 'लॉग आउट',
    navHome: 'होम', navTrends: 'ट्रेंड्स', navComm: 'कम्युनिटी', navMessages: 'मैसेज', navProfile: 'प्रोफाइल',
    langLabel: 'भाषा (Language)', saveLangBtn: 'भाषा सेव करें', langSavedMsg: 'भाषा सेव हो गई!',
    topicLabel: 'वीडियो का टॉपिक लिखें', topicPlaceholder: 'उदाहरण: Top 3 Hidden Android Settings',
    toneLabel: 'टोन (Style)', durationLabel: 'लंबाई (Duration)', catLabel: 'कैटेगरी चुनें',
    genBtn: 'वायरल Script, SEO & Tags बनाएं', genLoading: 'स्क्रिप्ट तैयार हो रही है...',
    readyScript: 'तैयार स्क्रिप्ट', listenBtn: 'सुनें', stopBtn: 'रोकें', copyBtn: 'कॉपी करें', copiedMsg: 'स्क्रिप्ट कॉपी हो गई!',
    trendsTitle: 'लाइव ट्रेंड्स राडार', regionLabel: 'अपना देश / रीजन चुनें', trendCatLabel: 'कैटेगरी चुनें',
    trendBtn: 'इस टॉपिक पर स्क्रिप्ट लिखें', commTitle: 'क्रिएटर कम्युनिटी', commSub: 'किसी की भी प्रोफाइल पर क्लिक करके लिंक देखें या DM करें',
    chatPlaceholder: 'मैसेज या चैनल लिंक लिखें...', msgTitle: 'मैसेजेस', msgSub: 'पर्सनल चैट्स',
    emptyHistory: 'अभी कोई स्क्रिप्ट सेव नहीं है।', choosePhotoBtn: 'फोटो चुनें',
    profNameLabel: 'आपका नाम', profBioLabel: 'छोटा बायो', profYtLabel: 'YouTube लिंक',
    profIgLabel: 'Instagram लिंक', saveProfBtn: 'प्रोफाइल सेव करें', profSavedMsg: 'प्रोफाइल सेव हो गई!',
    dmBtn: 'पर्सनल मैसेज करें',
    sub_home: 'AI स्क्रिप्ट, SEO और हुक स्टूडियो', sub_trends: 'लाइव यूट्यूब और ग्लोबल ट्रेंड्स',
    sub_community: 'क्रिएटर कम्युनिटी चैट', sub_messages: 'पर्सनल मैसेजेस और DMs',
    sub_history: 'सेव की गई स्क्रिप्ट्स', sub_profile: 'क्रिएटर प्रोफाइल बिल्डर'
  },
  Marathi: {
    menuScript: 'AI स्क्रिप्ट जनरेटर', menuTrends: 'लाइव्ह ट्रेंड्स रडार', menuComm: 'क्रिएटर कम्युनिटी',
    menuMessages: 'मेसेजेस (DMs)', menuHistory: 'सेव्ह हिस्ट्री', menuProfile: 'माझी प्रोफाइल', logoutBtn: 'लॉग आउट',
    navHome: 'होम', navTrends: 'ट्रेंड्स', navComm: 'कम्युनिटी', navMessages: 'मेसेज', navProfile: 'प्रोफाइल',
    langLabel: 'भाषा (Language)', saveLangBtn: 'भाषा सेव्ह करा', langSavedMsg: 'भाषा सेव्ह झाली!',
    topicLabel: 'व्हिडिओचा टॉपिक लिहा', topicPlaceholder: 'उदाहरण: Top 3 Hidden Android Settings',
    toneLabel: 'टोन (Style)', durationLabel: 'कालावधी', catLabel: 'कॅटेगरी निवडा',
    genBtn: 'व्हायरल Script, SEO & Tags बनवा', genLoading: 'स्क्रिप्ट तयार होत आहे...',
    readyScript: 'तयार स्क्रिप्ट', listenBtn: 'ऐका', stopBtn: 'थांबवा', copyBtn: 'कॉपी करा', copiedMsg: 'स्क्रिप्ट कॉपी झाली!',
    trendsTitle: 'लाइव्ह ट्रेंड्स रडार', regionLabel: 'तुमचा देश / प्रदेश निवडा', trendCatLabel: 'कॅटेगरी निवडा',
    trendBtn: 'या टॉपिकवर स्क्रिप्ट लिहा', commTitle: 'क्रिएटर कम्युनिटी', commSub: 'प्रोफाइलवर क्लिक करून लिंक पहा किंवा DM करा',
    chatPlaceholder: 'मेसेज किंवा चॅनेल लिंक लिहा...', msgTitle: 'मेसेजेस', msgSub: 'पर्सनल चॅट्स',
    emptyHistory: 'अजून कोणतीही स्क्रिप्ट सेव्ह नाही.', choosePhotoBtn: 'फोटो निवडा',
    profNameLabel: 'तुमचे नाव', profBioLabel: 'छोटा बायो', profYtLabel: 'YouTube लिंक',
    profIgLabel: 'Instagram लिंक', saveProfBtn: 'प्रोफाइल सेव्ह करा', profSavedMsg: 'प्रोफाइल सेव्ह झाली!',
    dmBtn: 'पर्सनल मेसेज करा',
    sub_home: 'AI स्क्रिप्ट, SEO आणि हुक स्टुडिओ', sub_trends: 'लाइव्ह यूट्यूब आणि ग्लोबल ट्रेंड्स',
    sub_community: 'क्रिएटर कम्युनिटी चॅट', sub_messages: 'पर्सनल मेसेजेस आणि DMs',
    sub_history: 'सेव्ह केलेल्या स्क्रिप्ट्स', sub_profile: 'क्रिएटर प्रोफाइल बिल्डर'
  },
  Arabic: {
    menuScript: 'مولد السكريبت بالذكاء الاصطناعي', menuTrends: 'رادار الترند المباشر', menuComm: 'مجتمع الصناع',
    menuMessages: 'الرسائل الخاصة', menuHistory: 'السجل المحفوظ', menuProfile: 'ملفي الشخصي', logoutBtn: 'تسجيل الخروج',
    navHome: 'الرئيسية', navTrends: 'الترند', navComm: 'المجتمع', navMessages: 'الرسائل', navProfile: 'حسابي',
    langLabel: 'اللغة', saveLangBtn: 'حفظ اللغة', langSavedMsg: 'تم حفظ اللغة!',
    topicLabel: 'أدخل موضوع الفيديو', topicPlaceholder: 'مثال: أفضل 3 إعدادات مخفية في أندرويد',
    toneLabel: 'الأسلوب', durationLabel: 'المدة', catLabel: 'اختر الفئة',
    genBtn: 'إنشاء سكريبت وSEO وهاشتاقات', genLoading: 'جاري إنشاء السكريبت...',
    readyScript: 'السكريبت الجاهز', listenBtn: 'استماع', stopBtn: 'إيقاف', copyBtn: 'نسخ الكل', copiedMsg: 'تم نسخ السكريبت!',
    trendsTitle: 'رادار الترند المباشر', regionLabel: 'اختر دولتك / منطقتك', trendCatLabel: 'اختر الفئة',
    trendBtn: 'اكتب سكريبت عن هذا الموضوع', commTitle: 'مجتمع الصناع', commSub: 'اضغط على أي ملف لعرض الروابط أو المراسلة',
    chatPlaceholder: 'اكتب رسالة أو رابط قناة...', msgTitle: 'الرسائل', msgSub: 'المحادثات الخاصة',
    emptyHistory: 'لا توجد سكريبتات محفوظة بعد.', choosePhotoBtn: 'اختر صورة',
    profNameLabel: 'الاسم المعروض', profBioLabel: 'نبذة قصيرة', profYtLabel: 'رابط يوتيوب',
    profIgLabel: 'رابط إنستغرام', saveProfBtn: 'حفظ الملف الشخصي', profSavedMsg: 'تم حفظ الملف الشخصي!',
    dmBtn: 'إرسال رسالة خاصة',
    sub_home: 'استوديو السكريبت والسيو', sub_trends: 'ترندات يوتيوب والعالم',
    sub_community: 'دردشة مجتمع الصناع', sub_messages: 'الرسائل الخاصة',
    sub_history: 'السجل المحفوظ', sub_profile: 'بناء الملف الشخصي'
  }
};

function getT() {
  return Object.assign({}, UI_TEXT.English, UI_TEXT[currentLang] || {});
}

window.addEventListener('DOMContentLoaded', async () => {
  const regSel = document.getElementById('trendRegionSelect');
  if (regSel) regSel.value = currentTrendRegion;
  applyLanguageUI();
  renderHistory();
  loadProfileUI();
  fetchLiveTrends();
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();

  const { data: { session } } = await sb.auth.getSession();
  if (session?.user) {
    currentUser = session.user;
    await syncUserFromSupabase();
  }
  sb.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session?.user || null;
    if (currentUser) await syncUserFromSupabase();
  });

  await loadCommunityMessages();
  subscribeRealtime();
});

async function syncUserFromSupabase() {
  if (!currentUser) return;
  const { data } = await sb.from('profiles').select('*').eq('id', currentUser.id).single();
  if (data) {
    userProfile.name = data.display_name || userProfile.name;
    userProfile.bio = data.bio || userProfile.bio;
    userProfile.youtube = data.youtube_url || userProfile.youtube;
    userProfile.instagram = data.instagram_url || userProfile.instagram;
    userProfile.avatar = data.avatar_url || userProfile.avatar;
    localStorage.setItem('shortsai_profile', JSON.stringify(userProfile));
    loadProfileUI();
  }
  await loadProfilesDirectory();
  await loadDirectMessages();
}

async function signInWithGoogle() {
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  });
  if (error) alert('Login error: ' + error.message);
}

async function logoutUser() {
  await sb.auth.signOut();
  currentUser = null;
  toggleMenu();
  document.getElementById('loginScreen').classList.remove('hidden');
}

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
  document.documentElement.dir = (currentLang === 'Arabic') ? 'rtl' : 'ltr';
  document.documentElement.lang = (currentLang === 'Arabic') ? 'ar' : 'en';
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
function cleanMarkdown(text) {
  return text.replace(/\*\*/g, '').replace(/\*/g, '').replace(/^#{1,6}\s*/gm, '').replace(/^-{3,}$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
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
  btn.disabled = true; btn.innerText = t.genLoading;

  const prompt = `You are a viral ${selectedPlatform} scriptwriter and SEO expert.
Topic: "${topic}"
Category: ${category}
Tone: ${tone}
Duration: ${duration}
Language: ${currentLang} (Write EVERYTHING strictly in ${currentLang})

STRICT RULES:
- Do NOT write any visual cues, camera directions, timing labels, or "Voiceover:".
- Do NOT use markdown symbols like ###, **, *, or --- anywhere.
- Follow this EXACT order:
===HOOK===
(2 punchy opening hook lines)
===SCRIPT===
(Complete direct spoken ${duration} script)
===TITLES===
(2 clickable titles)
===SEO KEYWORDS===
(Comma-separated SEO keywords)
===HASHTAGS===
(8 hashtags for ${selectedPlatform})`;

  let resultText = '';
  try {
    const res = await fetch('/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: prompt })
    });
    if (res.ok) { const data = await res.json(); resultText = data.reply || data.text || ''; }
  } catch (e) {}

  if (!resultText) resultText = 'Error: Server did not respond. Please try again.';
  lastRawText = cleanMarkdown(resultText.replace(/===/g, '\n'));
  renderFormattedSections(resultText);
  const outBox = document.getElementById('scriptOutputBox');
  outBox.classList.remove('hidden'); outBox.scrollIntoView({ behavior: 'smooth' });

  savedHistory.unshift({ topic, platform: selectedPlatform, category, duration, text: lastRawText });
  localStorage.setItem('shortsai_history', JSON.stringify(savedHistory.slice(0, 30)));
  renderHistory();
  btn.disabled = false;
  btn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg> ${t.genBtn}`;
}

function toggleSpeakScript() {
  if (!('speechSynthesis' in window)) return alert('Voice feature not supported.');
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
  const v = voices.find(x => x.lang === targetLang) || voices.find(x => x.lang.startsWith(targetLang.split('-')[0])) || voices[0];
  if (v) { utter.voice = v; utter.lang = v.lang; } else utter.lang = targetLang;
  utter.rate = 0.96; utter.pitch = 1.02;
  utter.onstart = () => { isSpeaking = true; document.getElementById('speakBtn').classList.add('speaking'); document.getElementById('speakBtnText').innerText = getT().stopBtn; };
  utter.onend = () => stopSpeaking(); utter.onerror = () => stopSpeaking();
  window.speechSynthesis.speak(utter);
}

function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  isSpeaking = false;
  const btn = document.getElementById('speakBtn'); const txt = document.getElementById('speakBtnText');
  if (btn) btn.classList.remove('speaking'); if (txt) txt.innerText = getT().listenBtn;
}

function renderHistory() {
  const box = document.getElementById('historyList');
  if (!savedHistory.length) return;
  box.innerHTML = savedHistory.map(i => `<div class="card glass history-item" style="margin-bottom:12px;"><div class="meta-row"><span class="tag-pink">${i.platform} • ${i.category}</span><span class="muted-sm">${i.duration}</span></div><h4>${i.topic}</h4><p>${i.text.slice(0, 140)}...</p></div>`).join('');
}

function copyScript() { if (lastRawText) navigator.clipboard.writeText(lastRawText).then(() => alert(getT().copiedMsg)); }

function onRegionChange() {
  const sel = document.getElementById('trendRegionSelect');
  currentTrendRegion = sel ? sel.value : 'Global';
  localStorage.setItem('shortsai_region', currentTrendRegion);
  fetchLiveTrends();
}

async function fetchLiveTrends() {
  const list = document.getElementById('trendsList'); const status = document.getElementById('trendsStatus');
  const category = (document.getElementById('trendCategorySelect') || {}).value || 'All';
  if (!list) return;
  list.innerHTML = ''; if (status) status.innerText = 'Loading today trends...';
  const todayKey = `trends_${new Date().toISOString().split('T')[0]}_${currentTrendRegion}_${category}`;
  const cached = localStorage.getItem(todayKey);
  if (cached) { renderTrendCards(JSON.parse(cached)); if (status) status.innerText = `Updated today • ${currentTrendRegion} • ${category}`; return; }
  try {
    const res = await fetch('/api/trends', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ region: currentTrendRegion, category }) });
    const data = await res.json();
    if (data.trends && data.trends.length) {
      localStorage.setItem(todayKey, JSON.stringify(data.trends));
      renderTrendCards(data.trends);
      if (status) status.innerText = `Updated today • ${currentTrendRegion} • ${category}`;
    } else if (status) status.innerText = data.error || 'Could not load trends.';
  } catch (e) { if (status) status.innerText = 'Network error.'; }
}

function renderTrendCards(items) {
  const btnText = getT().trendBtn;
  document.getElementById('trendsList').innerHTML = items.map((item, i) => `<div class="card glass trend-card"><div class="meta-row"><span class="${i % 2 === 0 ? 'tag-orange' : 'tag-pink'}">${item.rank || '#Trending'}</span><span class="muted-sm">${item.views || 'Trending Today'}</span></div><h3>${item.title}</h3><button onclick="useTopic('${String(item.title).replace(/'/g, "\\'")}', '${item.category || 'People and Blogs'}')" class="outline-btn">${btnText}</button></div>`).join('');
}

// Supabase Live Community Chat & Realtime
async function loadProfilesDirectory() {
  const { data } = await sb.from('profiles').select('*');
  if (data) data.forEach(p => { CREATOR_DIRECTORY[p.id] = { id: p.id, name: p.display_name || 'Creator', bio: p.bio || '', youtube: p.youtube_url || '', instagram: p.instagram_url || '', avatar: p.avatar_url || '' }; });
}

async function loadCommunityMessages() {
  const { data } = await sb.from('community_messages').select('*').order('created_at', { ascending: true }).limit(100);
  const msgBox = document.getElementById('chatMessages');
  if (!msgBox || currentDmCreatorId) return;
  msgBox.innerHTML = '';
  if (data && data.length) data.forEach(m => appendCommunityMsg(m));
}

function appendCommunityMsg(m) {
  const msgBox = document.getElementById('chatMessages');
  if (!msgBox || currentDmCreatorId) return;
  const isMe = currentUser && m.user_id === currentUser.id;
  const name = m.sender_name || 'Creator';
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const avatarHtml = m.sender_avatar ? `<img src="${m.sender_avatar}" alt="${name}">` : initials;
  const isLink = m.message.includes('youtube.com') || m.message.includes('youtu.be') || m.message.includes('instagram.com');
  const row = document.createElement('div');
  row.className = 'msg-row ' + (isMe ? 'me' : 'other');
  const uid = isMe ? 'me' : m.user_id;
  row.innerHTML = isMe
    ? `<div class="msg-bubble me-bubble"><div class="msg-name clickable" onclick="openCreatorProfile('${uid}')">${name}</div><div class="msg-text">${m.message}</div>${isLink ? `<a href="${m.message}" target="_blank" class="yt-link-btn">Open Link</a>` : ''}</div><div class="msg-avatar me-avatar clickable" onclick="openCreatorProfile('${uid}')">${avatarHtml}</div>`
    : `<div class="msg-avatar clickable" onclick="openCreatorProfile('${uid}')">${avatarHtml}</div><div class="msg-bubble other-bubble"><div class="msg-name clickable" onclick="openCreatorProfile('${uid}')">${name}</div><div class="msg-text">${m.message}</div>${isLink ? `<a href="${m.message}" target="_blank" class="yt-link-btn">Open Link</a>` : ''}</div>`;
  msgBox.appendChild(row);
  msgBox.scrollTop = msgBox.scrollHeight;
}

function subscribeRealtime() {
  sb.channel('live-chat')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_messages' }, payload => {
      if (!currentDmCreatorId) appendCommunityMsg(payload.new);
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, payload => {
      const m = payload.new;
      if (!currentUser) return;
      if (m.sender_id === currentUser.id || m.receiver_id === currentUser.id) {
        const peerId = m.sender_id === currentUser.id ? m.receiver_id : m.sender_id;
        if (!dmMessages[peerId]) dmMessages[peerId] = [];
        dmMessages[peerId].push({ text: m.message, ts: Date.parse(m.created_at), fromMe: m.sender_id === currentUser.id });
        if (currentDmCreatorId === peerId) renderDmThread();
        renderDmList();
      }
    })
    .subscribe();
}

async function loadDirectMessages() {
  if (!currentUser) return;
  const { data } = await sb.from('direct_messages').select('*').or(`sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`).order('created_at', { ascending: true });
  if (!data) return;
  Object.keys(dmMessages).forEach(k => delete dmMessages[k]);
  data.forEach(m => {
    const peerId = m.sender_id === currentUser.id ? m.receiver_id : m.sender_id;
    if (!dmMessages[peerId]) dmMessages[peerId] = [];
    dmMessages[peerId].push({ text: m.message, ts: Date.parse(m.created_at), fromMe: m.sender_id === currentUser.id });
  });
  renderDmList();
}

function getCreatorById(id) {
  if (id === 'me') return { id: 'me', name: userProfile.name || 'Creator', bio: userProfile.bio || '', youtube: userProfile.youtube || '', instagram: userProfile.instagram || '', avatar: userProfile.avatar || '' };
  return CREATOR_DIRECTORY[id] || { id, name: 'Creator', bio: '', youtube: '', instagram: '', avatar: '' };
}

function openCreatorProfile(creatorId) {
  const c = getCreatorById(creatorId);
  activeModalCreatorId = creatorId;
  const initials = c.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  document.getElementById('cmAvatar').innerHTML = c.avatar ? `<img src="${c.avatar}" alt="${c.name}">` : initials;
  document.getElementById('cmName').innerText = c.name;
  document.getElementById('cmBio').innerText = c.bio || 'No bio added yet.';
  let linksHtml = '';
  if (c.youtube) linksHtml += `<a href="${c.youtube}" target="_blank" class="cm-link-btn cm-yt">YouTube Channel</a>`;
  if (c.instagram) linksHtml += `<a href="${c.instagram}" target="_blank" class="cm-link-btn cm-ig">Instagram Profile</a>`;
  document.getElementById('cmLinks').innerHTML = linksHtml || `<p class="muted-sm">No social links added yet.</p>`;
  document.getElementById('cmDmBtn').classList.toggle('hidden', creatorId === 'me');
  document.getElementById('creatorModal').classList.remove('hidden');
}

function closeCreatorProfile() { document.getElementById('creatorModal').classList.add('hidden'); }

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
  loadCommunityMessages();
}

function renderDmThread() {
  const msgBox = document.getElementById('chatMessages');
  const thread = dmMessages[currentDmCreatorId] || [];
  if (!thread.length) { msgBox.innerHTML = `<div class="empty-state">Private chat with ${getCreatorById(currentDmCreatorId).name}. Say hello!</div>`; return; }
  msgBox.innerHTML = thread.map(m => {
    const cls = m.fromMe ? 'me' : 'other';
    return `<div class="msg-row ${cls}"><div class="msg-bubble ${cls}-bubble"><div class="msg-text">${m.text}</div></div></div>`;
  }).join('');
  msgBox.scrollTop = msgBox.scrollHeight;
}

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  if (!currentUser) { alert('Please sign in with Google first to chat!'); document.getElementById('loginScreen').classList.remove('hidden'); return; }
  input.value = '';
  if (currentDmCreatorId) {
    await sb.from('direct_messages').insert({ sender_id: currentUser.id, receiver_id: currentDmCreatorId, message: text });
    return;
  }
  await sb.from('community_messages').insert({ user_id: currentUser.id, sender_name: userProfile.name || 'Creator', sender_avatar: userProfile.avatar || '', message: text });
}

function renderDmList() {
  const box = document.getElementById('dmList');
  if (!box) return;
  const ids = Object.keys(dmMessages).filter(id => (dmMessages[id] || []).length > 0);
  if (!ids.length) { box.innerHTML = `<div class="card glass empty-state">No personal messages yet. Tap a profile in Community to send a DM!</div>`; return; }
  box.innerHTML = ids.map(id => {
    const c = getCreatorById(id); const lastMsg = dmMessages[id][dmMessages[id].length - 1];
    const initials = c.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const avatarHtml = c.avatar ? `<img src="${c.avatar}" alt="${c.name}">` : initials;
    const timeStr = lastMsg.ts ? new Date(lastMsg.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    return `<div class="dm-item" onclick="openDmFromList('${id}')"><div class="dm-avatar" onclick="event.stopPropagation(); openCreatorProfile('${id}')">${avatarHtml}</div><div class="dm-info"><div class="dm-top"><span class="dm-name">${c.name}</span><span class="dm-time">${timeStr}</span></div><div class="dm-preview">${lastMsg.text}</div></div></div>`;
  }).join('');
}

function openDmFromList(creatorId) { activeModalCreatorId = creatorId; switchTab('community'); startPrivateChat(); }

function loadProfileUI() {
  document.getElementById('profName').value = userProfile.name || '';
  document.getElementById('profBio').value = userProfile.bio || '';
  document.getElementById('profYoutube').value = userProfile.youtube || '';
  document.getElementById('profInstagram').value = userProfile.instagram || '';
  document.getElementById('drawerName').innerText = userProfile.name || 'Creator';
  const initials = (userProfile.name || 'SG').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  ['headerAvatar', 'drawerAvatar', 'profileBigAvatar'].forEach(id => {
    const el = document.getElementById(id);
    if (userProfile.avatar) el.innerHTML = `<img src="${userProfile.avatar}" alt="Profile">`;
    else el.innerText = initials;
  });
}

function handleAvatarUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => { userProfile.avatar = ev.target.result; localStorage.setItem('shortsai_profile', JSON.stringify(userProfile)); loadProfileUI(); };
  reader.readAsDataURL(file);
}

async function saveProfile() {
  userProfile.name = document.getElementById('profName').value.trim() || 'Creator';
  userProfile.bio = document.getElementById('profBio').value.trim();
  userProfile.youtube = document.getElementById('profYoutube').value.trim();
  userProfile.instagram = document.getElementById('profInstagram').value.trim();
  localStorage.setItem('shortsai_profile', JSON.stringify(userProfile));
  if (currentUser) {
    await sb.from('profiles').upsert({ id: currentUser.id, display_name: userProfile.name, bio: userProfile.bio, youtube_url: userProfile.youtube, instagram_url: userProfile.instagram, avatar_url: userProfile.avatar, updated_at: new Date().toISOString() });
  }
  loadProfileUI();
  alert(getT().profSavedMsg);
}
