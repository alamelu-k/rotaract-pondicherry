// ============================================================
// CHATBOT.JS — "Rota" AI Assistant for Rotaract Pondicherry
// ============================================================

(function () {
  // ---- Resolve API Base URL safely without redeclaring global const ----
  const getApiUrl = () => {
    if (typeof API_URL !== 'undefined' && API_URL) return API_URL;
    if (typeof window !== 'undefined' && window.ROTARACT_API_URL) return window.ROTARACT_API_URL;
    if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      return 'http://127.0.0.1:8000';
    }
    return 'https://trustworthy-miracle-production.up.railway.app';
  };

  // ---- State ----
  let isOpen = false;
  let isTyping = false;
  let chatHistory = [];

  // ---- Build DOM ----
  function buildChatbot() {
    if (document.getElementById('rota-chatbot-root')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'rota-chatbot-root';
    wrapper.innerHTML = `
      <!-- Floating Bubble -->
      <button class="rota-bubble" id="rota-bubble" aria-label="Open Rota AI Chat" title="Ask Rota — Rotaract AI">
        <span class="rota-bubble-icon" id="rota-bubble-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </span>
        <span class="rota-bubble-label">Ask Rota</span>
        <span class="rota-notif-dot" id="rota-notif-dot"></span>
      </button>

      <!-- Chat Window -->
      <div class="rota-window" id="rota-window" aria-hidden="true">
        <!-- Header -->
        <div class="rota-header">
          <div class="rota-header-left">
            <div class="rota-avatar">🤖</div>
            <div>
              <div class="rota-header-name">Rota</div>
              <div class="rota-header-sub">Rotaract Pondicherry AI</div>
            </div>
          </div>
          <button class="rota-close" id="rota-close" aria-label="Close chat">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <!-- Messages -->
        <div class="rota-messages" id="rota-messages">
          <!-- Welcome message injected by JS -->
        </div>

        <!-- Quick Chips -->
        <div class="rota-chips" id="rota-chips">
          <button class="rota-chip" data-msg="How do I volunteer?">🙋 Volunteer</button>
          <button class="rota-chip" data-msg="How can I sponsor an event?">💛 Sponsor</button>
          <button class="rota-chip" data-msg="How do I get my certificate?">🏆 Certificate</button>
          <button class="rota-chip" data-msg="What events are coming up?">📅 Events</button>
        </div>

        <!-- Input Row -->
        <div class="rota-input-row">
          <input
            type="text"
            class="rota-input"
            id="rota-input"
            placeholder="Ask anything about Rotaract..."
            autocomplete="off"
            maxlength="500"
          />
          <button class="rota-send" id="rota-send" aria-label="Send message">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2 15 22l-4-9-9-4 20-7z"/></svg>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);
  }

  // ---- Helpers ----
  function scrollToBottom() {
    const msgs = document.getElementById('rota-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }

  function addMessage(role, text, animate) {
    const msgs = document.getElementById('rota-messages');
    if (!msgs) return;

    const div = document.createElement('div');
    div.className = `rota-msg rota-msg-${role}${animate ? ' rota-msg-in' : ''}`;

    if (role === 'bot') {
      div.innerHTML = `<div class="rota-bot-avatar">🤖</div><div class="rota-bubble-text">${escapeHtml(text)}</div>`;
    } else {
      div.innerHTML = `<div class="rota-bubble-text">${escapeHtml(text)}</div>`;
    }

    msgs.appendChild(div);
    scrollToBottom();
  }

  function showTyping() {
    const msgs = document.getElementById('rota-messages');
    if (!msgs || document.getElementById('rota-typing')) return;
    const div = document.createElement('div');
    div.className = 'rota-msg rota-msg-bot';
    div.id = 'rota-typing';
    div.innerHTML = `<div class="rota-bot-avatar">🤖</div><div class="rota-typing-indicator"><span></span><span></span><span></span></div>`;
    msgs.appendChild(div);
    scrollToBottom();
  }

  function hideTyping() {
    const el = document.getElementById('rota-typing');
    if (el) el.remove();
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');
  }

  function setWindowOpen(open) {
    isOpen = open;
    const win = document.getElementById('rota-window');
    const dot = document.getElementById('rota-notif-dot');
    if (win) {
      win.classList.toggle('rota-window-open', open);
      win.setAttribute('aria-hidden', String(!open));
    }
    if (dot && open) dot.style.display = 'none';
    if (open) {
      setTimeout(() => {
        const input = document.getElementById('rota-input');
        if (input) input.focus();
        scrollToBottom();
      }, 300);
    }
  }

  // ---- Send message ----
  async function sendMessage(userText) {
    userText = userText.trim();
    if (!userText || isTyping) return;

    isTyping = true;

    // Hide chips after first real use
    const chips = document.getElementById('rota-chips');
    if (chips) chips.style.display = 'none';

    // Add user message to UI
    addMessage('user', userText, true);
    chatHistory.push({ role: 'user', content: userText });

    // Clear input
    const input = document.getElementById('rota-input');
    if (input) input.value = '';

    // Show typing
    showTyping();

    try {
      const baseUrl = getApiUrl();
      const res = await fetch(`${baseUrl}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: chatHistory.slice(-10) // send last 5 turns
        })
      });

      const data = await res.json();
      const reply = data.reply || "I'm sorry, I couldn't process that. Try again!";

      hideTyping();
      addMessage('bot', reply, true);
      chatHistory.push({ role: 'model', content: reply });

    } catch (err) {
      hideTyping();
      addMessage('bot', "Sorry, I'm having trouble connecting right now. Please try again in a moment! 🙏", true);
    }

    isTyping = false;
  }

  // ---- Init ----
  function init() {
    buildChatbot();

    // Show notif dot after 3s to attract attention
    setTimeout(() => {
      const dot = document.getElementById('rota-notif-dot');
      if (dot && !isOpen) dot.style.display = 'block';
    }, 3000);

    // Welcome message
    setTimeout(() => {
      addMessage('bot', "👋 Hi! I'm Rota, your Rotaract Pondicherry assistant. Ask me anything about volunteering, events, sponsorship, or certificates!", false);
    }, 100);

    // Toggle open/close
    const bubble = document.getElementById('rota-bubble');
    if (bubble) bubble.addEventListener('click', () => setWindowOpen(!isOpen));

    const closeBtn = document.getElementById('rota-close');
    if (closeBtn) closeBtn.addEventListener('click', () => setWindowOpen(false));

    // Send on button click
    const sendBtn = document.getElementById('rota-send');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        const input = document.getElementById('rota-input');
        if (input) sendMessage(input.value);
      });
    }

    // Send on Enter
    const inputField = document.getElementById('rota-input');
    if (inputField) {
      inputField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage(inputField.value);
        }
      });
    }

    // Quick chips
    document.querySelectorAll('.rota-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        setWindowOpen(true);
        sendMessage(chip.getAttribute('data-msg'));
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
