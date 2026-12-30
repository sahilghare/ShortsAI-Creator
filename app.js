// ==========================================
// 1. SUPABASE CONFIGURATION
// ==========================================
const SUPABASE_URL = 'https://sszjztgladkxyyxnutxh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-MlIavtSCDopQuRGSAbDqA_i4q1E1I8';
const APP_REDIRECT_URL = 'https://shortsai-creator.vercel.app';

// Supabase Client (URL से OAuth सेशन ऑटो-डिटेक्ट करने के लिए)
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

let currentUser = null;
let activeDmPartner = null;
let communityChannel = null;
let dmChannel = null;

// ==========================================
// 2. AUTHENTICATION & SESSION MANAGEMENT
// ==========================================
async function initAuth() {
  const { data: { session }, error } = await supabaseClient.auth.getSession();
  if (error) {
    console.error('Session error:', error.message);
  }
  await handleAuthState(session?.user || null);

  // लॉगिन/लॉगआउट होने पर तुरंत अपडेट करें
  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    await handleAuthState(session?.user || null);
  });
}

async function handleAuthState(user) {
  currentUser = user;
  updateProfileUI();

  if (currentUser) {
    await syncUserProfile(currentUser);
    loadCommunityMessages();
    subscribeCommunityRealtime();
  } else {
    if (communityChannel) {
      supabaseClient.removeChannel(communityChannel);
      communityChannel = null;
    }
    if (dmChannel) {
      supabaseClient.removeChannel(dmChannel);
      dmChannel = null;
    }
  }
}

// Google Sign-In बटन के लिए फंक्शन
async function signInWithGoogle() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: APP_REDIRECT_URL,
      queryParams: {
        prompt: 'select_account'
      }
    }
  });
  if (error) {
    alert('Google Sign-In Error: ' + error.message);
  }
}

// Sign-Out बटन के लिए फंक्शन
async function signOutUser() {
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    alert('Sign-Out Error: ' + error.message);
  } else {
    currentUser = null;
    updateProfileUI();
  }
}

// यूज़र की प्रोफाइल Supabase `profiles` टेबल में सेव/अपडेट करें
async function syncUserProfile(user) {
  if (!user) return;
  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'Creator';
  const avatarUrl =
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    '';

  const { error } = await supabaseClient
    .from('profiles')
    .upsert({
      id: user.id,
      email: user.email,
      full_name: displayName,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });

  if (error) {
    console.warn('Profile sync warning:', error.message);
  }
}

// UI में प्रोफाइल और लॉगिन स्टेट अपडेट करें
function updateProfileUI() {
  const loginBtn = document.getElementById('google-login-btn');
  const logoutBtn = document.getElementById('logout-btn');
  const profileName = document.getElementById('profile-name');
  const profileEmail = document.getElementById('profile-email');
  const profileAvatar = document.getElementById('profile-avatar');
  const authStatus = document.getElementById('auth-status');

  if (currentUser) {
    const name =
      currentUser.user_metadata?.full_name ||
      currentUser.user_metadata?.name ||
      currentUser.email?.split('@')[0] ||
      'Creator';
    const avatar =
      currentUser.user_metadata?.avatar_url ||
      currentUser.user_metadata?.picture ||
      '';

    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
    if (profileName) profileName.textContent = name;
    if (profileEmail) profileEmail.textContent = currentUser.email || '';
    if (profileAvatar && avatar) profileAvatar.src = avatar;
    if (authStatus) authStatus.textContent = 'Signed in';
  } else {
    if (loginBtn) loginBtn.style.display = 'inline-block';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (profileName) profileName.textContent = 'Guest User';
    if (profileEmail) profileEmail.textContent = 'Please sign in with Google';
    if (authStatus) authStatus.textContent = 'Not signed in';
  }
}
// ==========================================
// 3. COMMUNITY CHAT (REALTIME)
// ==========================================
async function loadCommunityMessages() {
  const chatBox = document.getElementById('community-messages');
  if (!chatBox) return;

  const { data, error } = await supabaseClient
    .from('community_messages')
    .select('*')
    .order('created_at', { ascending: true })
    .limit(100);

  if (error) {
    console.error('Load community messages error:', error.message);
    return;
  }

  chatBox.innerHTML = '';
  (data || []).forEach(msg => appendCommunityMessage(msg));
  chatBox.scrollTop = chatBox.scrollHeight;
}

function appendCommunityMessage(msg) {
  const chatBox = document.getElementById('community-messages');
  if (!chatBox) return;

  const isMe = currentUser && msg.user_id === currentUser.id;
  const item = document.createElement('div');
  item.className = isMe ? 'chat-msg me' : 'chat-msg other';

  const sender = document.createElement('strong');
  sender.textContent = msg.sender_name || msg.user_email || 'Creator';

  const text = document.createElement('p');
  text.textContent = msg.message || msg.content || '';

  item.appendChild(sender);
  item.appendChild(text);
  chatBox.appendChild(item);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function subscribeCommunityRealtime() {
  if (communityChannel) {
    supabaseClient.removeChannel(communityChannel);
  }

  communityChannel = supabaseClient
    .channel('public:community_messages')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'community_messages' },
      (payload) => {
        appendCommunityMessage(payload.new);
      }
    )
    .subscribe();
}

async function sendCommunityMessage() {
  const input = document.getElementById('community-input');
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  if (!currentUser) {
    const { data: { session } } = await supabaseClient.auth.getSession();
    currentUser = session?.user || null;
  }

  if (!currentUser) {
    alert('Please sign in with Google first to chat!');
    return;
  }

  const senderName =
    currentUser.user_metadata?.full_name ||
    currentUser.user_metadata?.name ||
    currentUser.email?.split('@')[0] ||
    'Creator';

  const { error } = await supabaseClient
    .from('community_messages')
    .insert({
      user_id: currentUser.id,
      sender_name: senderName,
      message: text
    });

  if (error) {
    alert('Message send error: ' + error.message);
    return;
  }

  input.value = '';
}

// ==========================================
// 4. DIRECT MESSAGES (DM)
// ==========================================
async function loadDirectMessages(partnerId) {
  activeDmPartner = partnerId;
  const dmBox = document.getElementById('dm-messages');
  if (!dmBox || !currentUser || !partnerId) return;

  const { data, error } = await supabaseClient
    .from('direct_messages')
    .select('*')
    .or(
      `and(sender_id.eq.${currentUser.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${currentUser.id})`
    )
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Load DM error:', error.message);
    return;
  }

  dmBox.innerHTML = '';
  (data || []).forEach(msg => appendDirectMessage(msg));
  dmBox.scrollTop = dmBox.scrollHeight;
  subscribeDmRealtime(partnerId);
}

function appendDirectMessage(msg) {
  const dmBox = document.getElementById('dm-messages');
  if (!dmBox) return;

  const isMe = currentUser && msg.sender_id === currentUser.id;
  const item = document.createElement('div');
  item.className = isMe ? 'chat-msg me' : 'chat-msg other';
  item.textContent = msg.message || msg.content || '';
  dmBox.appendChild(item);
  dmBox.scrollTop = dmBox.scrollHeight;
}

function subscribeDmRealtime(partnerId) {
  if (dmChannel) {
    supabaseClient.removeChannel(dmChannel);
  }

  dmChannel = supabaseClient
    .channel(`dm:${currentUser.id}:${partnerId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'direct_messages' },
      (payload) => {
        const m = payload.new;
        if (
          (m.sender_id === currentUser.id && m.receiver_id === partnerId) ||
          (m.sender_id === partnerId && m.receiver_id === currentUser.id)
        ) {
          appendDirectMessage(m);
        }
      }
    )
    .subscribe();
}

async function sendDirectMessage() {
  const input = document.getElementById('dm-input');
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  if (!currentUser) {
    const { data: { session } } = await supabaseClient.auth.getSession();
    currentUser = session?.user || null;
  }

  if (!currentUser) {
    alert('Please sign in with Google first to chat!');
    return;
  }

  if (!activeDmPartner) {
    alert('Please select a user to message.');
    return;
  }

  const { error } = await supabaseClient
    .from('direct_messages')
    .insert({
      sender_id: currentUser.id,
      receiver_id: activeDmPartner,
      message: text
    });

  if (error) {
    alert('DM send error: ' + error.message);
    return;
  }

  input.value = '';
}

// ==========================================
// 5. EVENT LISTENERS & INIT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initAuth();

  const loginBtn = document.getElementById('google-login-btn');
  if (loginBtn) loginBtn.addEventListener('click', signInWithGoogle);

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', signOutUser);

  const communitySendBtn = document.getElementById('community-send-btn');
  if (communitySendBtn) communitySendBtn.addEventListener('click', sendCommunityMessage);

  const dmSendBtn = document.getElementById('dm-send-btn');
  if (dmSendBtn) dmSendBtn.addEventListener('click', sendDirectMessage);
});

// HTML onclick के लिए ग्लोबल एक्सेस
window.signInWithGoogle = signInWithGoogle;
window.signOutUser = signOutUser;
window.sendCommunityMessage = sendCommunityMessage;
window.sendDirectMessage = sendDirectMessage;
window.loadDirectMessages = loadDirectMessages;
