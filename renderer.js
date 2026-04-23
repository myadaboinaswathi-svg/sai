const { ipcRenderer } = require('electron');

let chatHistory = [];

const closeBtn = document.getElementById('stormy-ai-close');
const messagesArea = document.getElementById('stormy-ai-messages');
const inputBtn = document.getElementById('stormy-ai-input');
const sendBtn = document.getElementById('stormy-ai-send');

closeBtn.addEventListener('click', () => {
  ipcRenderer.send('hide-window');
});

function addMessage(text, sender) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `stormy-ai-message ${sender}`;
  const formattedText = text.replace(/\*\*/g, "").replace(/\n/g, "<br>");
  msgDiv.innerHTML = formattedText;
  messagesArea.appendChild(msgDiv);
  messagesArea.scrollTop = messagesArea.scrollHeight;
}

// Handle streaming responses
let contentSpan = null;
let inReasoning = false;
let fullAiResponse = "";

ipcRenderer.on('ai-chunk', (event, {chunk, type}) => {
  if (!contentSpan) return;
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
    
    // We update the full response and format it on the fly to hide <think> blocks
    let displayHtml = fullAiResponse;
    
    // Simple regex to replace <think> blocks with a styled div or completely hide them
    // Since it's streaming, we handle unclosed <think> tags too
    displayHtml = displayHtml.replace(/<think>/g, '<div style="color: gray; margin-bottom: 10px; font-style: italic; font-size: 0.9em;">[Reasoning Process...]<br>');
    displayHtml = displayHtml.replace(/<\/think>/g, '</div><br>');
    
    displayHtml = displayHtml.replace(/\n/g, '<br>');
    contentSpan.innerHTML = displayHtml;
  }
  messagesArea.scrollTop = messagesArea.scrollHeight;
});

ipcRenderer.on('ai-done', () => {
  if (inReasoning) {
    contentSpan.innerHTML += `</div><br>`;
    inReasoning = false;
  }
  chatHistory.push({ role: 'assistant', content: fullAiResponse });
  inputBtn.disabled = false;
  sendBtn.disabled = false;
  inputBtn.focus();
  contentSpan = null;
});

ipcRenderer.on('ai-error', (event, error) => {
  if (contentSpan) {
    contentSpan.innerHTML += `<br><i style="color:red">Error: ${error}</i>`;
  }
  inputBtn.disabled = false;
  sendBtn.disabled = false;
  inputBtn.focus();
  contentSpan = null;
});

async function handleSend() {
  const text = inputBtn.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  inputBtn.value = '';
  chatHistory.push({ role: 'user', content: text });
  
  inputBtn.disabled = true;
  sendBtn.disabled = true;
  
  // Hide UI temporarily to take screenshot
  ipcRenderer.send('hide-window'); 
  
  // Wait a tiny bit for window to hide
  await new Promise(r => setTimeout(r, 150));
  
  const captureResult = await ipcRenderer.invoke('capture-screen');
  
  // Show window again
  ipcRenderer.send('show-window');

  if (!captureResult.success) {
    const errorDiv = document.createElement('div');
    errorDiv.className = `stormy-ai-message ai`;
    errorDiv.innerHTML = `🟢 <b>Stormy AI:</b><br><br><i style="color:red">Failed to capture screen: ${captureResult.error}. I cannot see your screen right now.</i>`;
    messagesArea.appendChild(errorDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
    
    inputBtn.disabled = false;
    sendBtn.disabled = false;
    inputBtn.focus();
    return;
  }
  
  const dataUrl = captureResult.dataUrl;
  
  // Create AI message container
  const msgDiv = document.createElement('div');
  msgDiv.className = `stormy-ai-message ai`;
  msgDiv.innerHTML = "🟢 <b>Stormy AI:</b><br><br><span class='stormy-ai-content'></span>";
  messagesArea.appendChild(msgDiv);
  messagesArea.scrollTop = messagesArea.scrollHeight;
  
  contentSpan = msgDiv.querySelector('.stormy-ai-content');
  fullAiResponse = "";
  inReasoning = false;

  ipcRenderer.invoke('generate-ai', {
    history: chatHistory,
    dataUrl: dataUrl
  });
}

sendBtn.addEventListener('click', handleSend);
inputBtn.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') handleSend();
});
