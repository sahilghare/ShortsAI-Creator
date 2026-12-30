const SUPABASE_URL = 'https://sszjztgladkxyyxnutxh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-MlIavtSCDopQuRGSAbDqA_i4q1E1I8';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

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
  if (typeof renderHistory === 'function') renderHistory();
  if (typeof loadProfileUI === 'function') loadProfileUI();
  if (typeof fetchLiveTrends === 'function') fetchLiveTrends();
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();

  // 1. पहले URL में मौजूद OAuth टोकन/कोड प्रोसेस होने दें और सेशन चेक करें
  const { data: { session } } = await sb.auth.getSession();
  if (session?.user) {
    currentUser = session.user;
    document.getElementById('loginScreen')?.classList.add('hidden');
    await syncUserFromSupabase();
  }

  // 2. केवल असली लॉगिन (SIGNED_IN) पर छिपाएँ और असली लॉगआउट (SIGNED_OUT) पर ही दिखाएँ
  sb.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_IN' || (session && session.user)) {
      currentUser = session.user;
      document.getElementById('loginScreen')?.classList.add('hidden');
      await syncUserFromSupabase();
    } else if (event === 'SIGNED_OUT') {
      currentUser = null;
      document.getElementById('loginScreen')?.classList.remove('hidden');
    }
  });

  if (typeof loadCommunityMessages === 'function') await loadCommunityMessages();
  if (typeof subscribeRealtime === 'function') subscribeRealtime();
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
    if (typeof loadProfileUI === 'function') loadProfileUI();
  }
  if (typeof loadProfilesDirectory === 'function') await loadProfilesDirectory();
  if (typeof loadDirectMessages === 'function') await loadDirectMessages();
}

async function signInWithGoogle() {
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: 'https://shortsai-creator.vercel.app',
      queryParams: { prompt: 'select_account' }
    }
  });
  if (error) alert('Login error: ' + error.message);
}

async function logoutUser() {
  await sb.auth.signOut();
  currentUser = null;
  toggleMenu();
  document.getElementById('loginScreen')?.classList.remove('hidden');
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
  const sub = document.getElementById('headerSubtitle');
  if (sub) sub.innerText = t['sub_' + currentTab] || 'ShortsAI Creator';
}

function toggleMenu() {
  document.getElementById('sideDrawer')?.classList.toggle('open');
  document.getElementById('drawerOverlay')?.classList.toggle('hidden');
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
  const sub = document.getElementById('headerSubtitle');
  if (sub) sub.innerText = getT()['sub_' + tab] || 'ShortsAI Creator';
  if (tab === 'messages' && typeof renderDmList === 'function') renderDmList();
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
  if (typeof renderHistory === 'function') renderHistory();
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
  utter.onstart = () => {
    isSpeaking = true;
    document.getElementById('speakBtn')?.classList.add('speaking');
    const txt = document.getElementById('speakBtnText');
    if (txt) txt.innerText = getT().stopBtn;
  };
  utter.onend = () => stopSpeaking();
  utter.onerror = () => stopSpeaking();
  window.speechSynthesis.speak(utter);
}

function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  isSpeaking = false;
  document.getElementById('speakBtn')?.classList.remove('speaking');
  const txt = document.getElementById('speakBtnText');
  if (txt) txt.innerText = getT().listenBtn;
}
function renderHistory() {
  const box = document.getElementById('historyList');
  if (!box) return;
  const t = getT();
  if (!savedHistory.length) {
    box.innerHTML = `<div class="card"><p style="color:#9ca3af;text-align:center;">${t.emptyHistory}</p></div>`;
    return;
  }
  box.innerHTML = savedHistory.map((item, idx) => `
    <div class="card" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong>${item.topic}</strong>
        <span style="font-size:12px;color:#ec4899;">${item.platform || 'Shorts'}</span>
      </div>
      <p style="font-size:13px;color:#d1d5db;white-space:pre-line;max-height:90px;overflow:hidden;">${item.text}</p>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="btn-secondary" onclick="copyHistoryItem(${idx})">${t.copyBtn}</button>
        <button class="btn-secondary" onclick="deleteHistoryItem(${idx})" style="color:#f87171;">Delete</button>
      </div>
    </div>
  `).join('');
}

function copyHistoryItem(idx) {
  const item = savedHistory[idx];
  if (!item) return;
  navigator.clipboard.writeText(item.text);
  alert(getT().copiedMsg);
}

function deleteHistoryItem(idx) {
  savedHistory.splice(idx, 1);
  localStorage.setItem('shortsai_history', JSON.stringify(savedHistory));
  renderHistory();
}

function copyAllScript() {
  if (!lastRawText) return;
  navigator.clipboard.writeText(lastRawText);
  alert(getT().copiedMsg);
}

function loadProfileUI() {
  const nameEl = document.getElementById('profName');
  const bioEl = document.getElementById('profBio');
  const ytEl = document.getElementById('profYt');
  const igEl = document.getElementById('profIg');
  const avatarEl = document.getElementById('profAvatarImg');
  const initialsEl = document.getElementById('headerAvatar');

  if (nameEl) nameEl.value = userProfile.name || '';
  if (bioEl) bioEl.value = userProfile.bio || '';
  if (ytEl) ytEl.value = userProfile.youtube || '';
  if (igEl) igEl.value = userProfile.instagram || '';

  if (avatarEl && userProfile.avatar) {
    avatarEl.src = userProfile.avatar;
    avatarEl.classList.remove('hidden');
  }
  if (initialsEl) {
    const parts = (userProfile.name || 'SG').trim().split(' ');
    initialsEl.innerText = parts.map(p => p[0]).join('').slice(0, 2).toUpperCase();
  }
}

async function saveUserProfile() {
  userProfile.name = document.getElementById('profName')?.value.trim() || userProfile.name;
  userProfile.bio = document.getElementById('profBio')?.value.trim() || '';
  userProfile.youtube = document.getElementById('profYt')?.value.trim() || '';
  userProfile.instagram = document.getElementById('profIg')?.value.trim() || '';
  localStorage.setItem('shortsai_profile', JSON.stringify(userProfile));
  loadProfileUI();

  if (currentUser) {
    await sb.from('profiles').upsert({
      id: currentUser.id,
      display_name: userProfile.name,
      bio: userProfile.bio,
      youtube_url: userProfile.youtube,
      instagram_url: userProfile.instagram,
      avatar_url: userProfile.avatar || ''
    }, { onConflict: 'id' });
  }
  alert(getT().profSavedMsg);
}

function handleAvatarUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    userProfile.avatar = e.target.result;
    localStorage.setItem('shortsai_profile', JSON.stringify(userProfile));
    loadProfileUI();
  };
  reader.readAsDataURL(file);
}

async function loadProfilesDirectory() {
  const { data } = await sb.from('profiles').select('*');
  if (!data) return;
  data.forEach((p) => {
    CREATOR_DIRECTORY[p.id] = p;
  });
}

async function loadCommunityMessages() {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  const { data, error } = await sb
    .from('community_messages')
    .select('*')
    .order('created_at', { ascending: true })
    .limit(100);

  if (error || !data) return;
  box.innerHTML = '';
  data.forEach((m) => appendChatBubble(m, false));
  box.scrollTop = box.scrollHeight;
}

async function loadDirectMessages() {
  if (!currentUser) return;
  const { data } = await sb
    .from('direct_messages')
    .select('*')
    .or(`sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`)
    .order('created_at', { ascending: true });

  if (!data) return;
  Object.keys(dmMessages).forEach(k => delete dmMessages[k]);
  data.forEach((m) => {
    const otherId = m.sender_id === currentUser.id ? m.receiver_id : m.sender_id;
    if (!dmMessages[otherId]) dmMessages[otherId] = [];
    dmMessages[otherId].push(m);
  });
  localStorage.setItem('shortsai_dms', JSON.stringify(dmMessages));
  if (currentTab === 'messages') renderDmList();
}

function subscribeRealtime() {
  sb.channel('shortsai-realtime')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_messages' }, (payload) => {
      if (!currentDmCreatorId) appendChatBubble(payload.new, false);
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, (payload) => {
      const m = payload.new;
      if (!currentUser) return;
      if (m.sender_id === currentUser.id || m.receiver_id === currentUser.id) {
        const otherId = m.sender_id === currentUser.id ? m.receiver_id : m.sender_id;
        if (!dmMessages[otherId]) dmMessages[otherId] = [];
        dmMessages[otherId].push(m);
        if (currentDmCreatorId === otherId) appendChatBubble(m, true);
        if (currentTab === 'messages') renderDmList();
      }
    })
    .subscribe();
}

function appendChatBubble(msg, isDm) {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  const isMe = currentUser && (isDm ? msg.sender_id === currentUser.id : msg.user_id === currentUser.id);
  const name = isDm ? (CREATOR_DIRECTORY[msg.sender_id]?.display_name || 'Creator') : (msg.sender_name || 'Creator');
  const text = msg.message || msg.content || '';
  const div = document.createElement('div');
  div.className = `chat-bubble ${isMe ? 'me' : 'other'}`;
  div.innerHTML = `<div class="chat-sender">${name}</div><div class="chat-text">${text}</div>`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

async function sendChatMessage() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  if (!currentUser) {
    const { data: { session } } = await sb.auth.getSession();
    currentUser = session?.user || null;
  }

  if (!currentUser) {
    alert('Please sign in with Google first to chat!');
    return;
  }

  if (currentDmCreatorId) {
    const { error } = await sb.from('direct_messages').insert({
      sender_id: currentUser.id,
      receiver_id: currentDmCreatorId,
      message: text
    });
    if (error) return alert('DM Error: ' + error.message);
  } else {
    const { error } = await sb.from('community_messages').insert({
      user_id: currentUser.id,
      sender_name: userProfile.name || currentUser.user_metadata?.full_name || 'Creator',
      message: text
    });
    if (error) return alert('Chat Error: ' + error.message);
  }
  input.value = '';
}

function renderDmList() {
  const box = document.getElementById('dmList');
  if (!box) return;
  const ids = Object.keys(CREATOR_DIRECTORY).filter(id => !currentUser || id !== currentUser.id);
  if (!ids.length) {
    box.innerHTML = `<div class="card"><p style="color:#9ca3af;text-align:center;">No creators found yet.</p></div>`;
    return;
  }
  box.innerHTML = ids.map((id) => {
    const c = CREATOR_DIRECTORY[id];
    return `
      <div class="card" style="margin-bottom:10px;cursor:pointer;" onclick="openDmWith('${id}')">
        <strong>${c.display_name || 'Creator'}</strong>
        <p style="font-size:12px;color:#9ca3af;">${c.bio || 'Tap to message'}</p>
      </div>
    `;
  }).join('');
}

function openDmWith(creatorId) {
  currentDmCreatorId = creatorId;
  switchTab('community');
  const title = document.getElementById('chatHeaderTitle');
  const sub = document.getElementById('chatHeaderSub');
  if (title) title.innerText = CREATOR_DIRECTORY[creatorId]?.display_name || 'Direct Message';
  if (sub) sub.innerText = 'Personal Chat';
  const box = document.getElementById('chatMessages');
  if (box) {
    box.innerHTML = '';
    (dmMessages[creatorId] || []).forEach(m => appendChatBubble(m, true));
  }
}

function backToCommunityChat() {
  currentDmCreatorId = null;
  const t = getT();
  const title = document.getElementById('chatHeaderTitle');
  const sub = document.getElementById('chatHeaderSub');
  if (title) title.innerText = t.commTitle;
  if (sub) sub.innerText = t.commSub;
  loadCommunityMessages();
}

function fetchLiveTrends() {
  const regSel = document.getElementById('trendRegionSelect');
  if (regSel) {
    currentTrendRegion = regSel.value;
    localStorage.setItem('shortsai_region', currentTrendRegion);
  }
  if (typeof loadTrendsData === 'function') loadTrendsData(currentTrendRegion);
}

