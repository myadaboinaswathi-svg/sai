// Stormy AI Assistant Content Script
(function() {
  // If an older version of the extension is still on the page, remove its UI first
  const oldFab = document.getElementById('stormy-ai-fab');
  if (oldFab) oldFab.remove();
  const oldOverlay = document.getElementById('stormy-ai-overlay');
  if (oldOverlay) oldOverlay.remove();

  // --- API SETTINGS MOVED TO BACKGROUND ---
  let chatHistory = [];

  // 1. Create Floating Action Button (FAB)
  const fab = document.createElement('button');
  fab.id = 'stormy-ai-fab';
  fab.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M12 2C6.48 2 2 6.03 2 11c0 2.85 1.49 5.37 3.82 7.03L5 22l3.41-1.7c1.1.32 2.27.5 3.59.5 5.52 0 10-4.03 10-9s-4.48-9-10-9zm0 16c-1.12 0-2.2-.16-3.2-.45l-.42-.12-1.95.97.52-2.02-.23-.33C4.9 14.61 4 12.89 4 11c0-3.86 3.59-7 8-7s8 3.14 8 7-3.59 7-8 7z"/>
      <circle cx="9" cy="11" r="1.5"/>
      <circle cx="15" cy="11" r="1.5"/>
    </svg>
  `;
  document.body.appendChild(fab);

  // 2. Create Chat Overlay UI
  const overlay = document.createElement('div');
  overlay.id = 'stormy-ai-overlay';
  
  overlay.innerHTML = `
    <div id="stormy-ai-header">
      <span>Stormy AI</span>
      <button id="stormy-ai-close">&times;</button>
    </div>
    <div id="stormy-ai-messages">
      <div class="stormy-ai-message ai">Hello! I am Stormy AI. Give me a coding task!</div>
    </div>
    <div id="stormy-ai-input-container">
      <input type="text" id="stormy-ai-input" placeholder="Give us a task..." autocomplete="off" />
      <button id="stormy-ai-send">
        <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
      </button>
    </div>
  `;
  document.body.appendChild(overlay);

  // DOM Elements setup
  const header = document.getElementById('stormy-ai-header');
  const closeBtn = document.getElementById('stormy-ai-close');
  const messagesArea = document.getElementById('stormy-ai-messages');
  const inputBtn = document.getElementById('stormy-ai-input');
  const sendBtn = document.getElementById('stormy-ai-send');

  // 3. Toggle Chat Event
  function toggleChat() {
    overlay.classList.toggle('stormy-ai-active');
    if (overlay.classList.contains('stormy-ai-active')) {
      inputBtn.focus();
    }
  }

  fab.addEventListener('click', toggleChat);
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    overlay.classList.remove('stormy-ai-active');
  });

  // 4. Draggable Header Logic
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  header.addEventListener('mousedown', (e) => {
    if (e.target === closeBtn) return;
    isDragging = true;
    const rect = overlay.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    
    overlay.style.transition = 'none';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const newLeft = e.clientX - dragOffsetX;
    const newTop = e.clientY - dragOffsetY;
    
    overlay.style.left = newLeft + 'px';
    overlay.style.top = newTop + 'px';
    overlay.style.bottom = 'auto'; 
    overlay.style.right = 'auto';
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      overlay.style.transition = 'opacity 0.3s ease';
    }
  });

  // 5. Page Reading Feature (Limited to contextual snippet half pages)
  function getPageContent() {
    let content = "";
    if (document.body) { content = document.body.innerText; }
    if (!content && document.documentElement) { content = document.documentElement.innerText; }
    // Fallback if innerText fails or returns very little content on certain SPAs
    if (content && content.length < 100 && document.body) {
      content += "\n" + document.body.textContent;
    }
    return content || "No readable textual content found on page.";
  }

  // 6. Basic Chat Functionality
  function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `stormy-ai-message ${sender}`;
    // very simple text formatting
    const formattedText = text.replace(/\*\*/g, "").replace(/\n/g, "<br>");
    msgDiv.innerHTML = formattedText;
    messagesArea.appendChild(msgDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
  }

  // 7. API Integrations (Streaming via Port)
  function sendStreamRequest(history, pageText, dataUrl, onChunk, onDone, onError) {
    const port = chrome.runtime.connect({name: "ai-stream"});
    port.postMessage({
      action: 'generateAIStream',
      history: history,
      pageText: pageText,
      dataUrl: dataUrl
    });

    port.onMessage.addListener((msg) => {
      if (msg.error) {
        onError(msg.error);
        port.disconnect();
      } else if (msg.done) {
        onDone();
        port.disconnect();
      } else if (msg.chunk) {
        onChunk(msg.chunk, msg.type);
      }
    });
  }

  // 8. Handler
  async function handleSend() {
    const text = inputBtn.value.trim();
    if (!text) return;

    // Show user message
    addMessage(text, 'user');
    inputBtn.value = '';
    
    // Add to chat history
    chatHistory.push({ role: 'user', content: text });
    
    // Disable inputs while generating
    inputBtn.disabled = true;
    sendBtn.disabled = true;
    
    // Instantly hide overlay so it doesn't block the AI's view of the screen
    const oldTransition = overlay.style.transition;
    overlay.style.transition = 'none';
    overlay.style.opacity = '0';
    
    // Take a screenshot of the visible tab
    let dataUrl = null;
    try {
      dataUrl = await new Promise((resolve) => {
        setTimeout(() => { // wait a tiny tick for the DOM to paint the hidden overlay
          chrome.runtime.sendMessage({ action: 'captureVisibleTab' }, (response) => {
            resolve(response && response.success ? response.dataUrl : null);
          });
        }, 50);
      });
    } catch(e) {}

    // Restore overlay visibility
    overlay.style.opacity = '';
    // Force a browser repaint so it appears instantly before transition is restored
    void overlay.offsetWidth; 
    overlay.style.transition = oldTransition;

    // Create AI response container
    const msgDiv = document.createElement('div');
    msgDiv.className = `stormy-ai-message ai`;
    msgDiv.innerHTML = "🟢 <b>Stormy AI:</b><br><br><span class='stormy-ai-content'></span>";
    messagesArea.appendChild(msgDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
    
    const contentSpan = msgDiv.querySelector('.stormy-ai-content');
    
    const fullPageText = getPageContent();
    const pageText = fullPageText.slice(0, 4000);

    let inReasoning = false;
    let fullAiResponse = "";

    sendStreamRequest(chatHistory, pageText, dataUrl,
      (chunk, type) => {
        fullAiResponse += chunk;
        if (type === 'reasoning') {
          if (!inReasoning) {
            inReasoning = true;
            contentSpan.innerHTML += `<div style="color: gray; margin-bottom: 10px; font-style: italic;">[Reasoning] `;
          }
          contentSpan.innerHTML += chunk.replace(/\n/g, '<br>');
        } else if (type === 'content') {
          if (inReasoning) {
            inReasoning = false;
            contentSpan.innerHTML += `</div><br>`;
          }
          contentSpan.innerHTML += chunk.replace(/\n/g, '<br>');
        }
        messagesArea.scrollTop = messagesArea.scrollHeight;
      },
      () => {
        if (inReasoning) {
          contentSpan.innerHTML += `</div><br>`;
        }
        chatHistory.push({ role: 'assistant', content: fullAiResponse });
        inputBtn.disabled = false;
        sendBtn.disabled = false;
        inputBtn.focus();
      },
      (err) => {
        contentSpan.innerHTML += `<br><i style="color:red">Error: ${err}</i>`;
        inputBtn.disabled = false;
        sendBtn.disabled = false;
        inputBtn.focus();
      }
    );
  }

  sendBtn.addEventListener('click', handleSend);
  inputBtn.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  // 9. Listen for keyboard shortcuts from the background script
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'toggleChat') {
        toggleChat();
      }
    });
  }

})();
