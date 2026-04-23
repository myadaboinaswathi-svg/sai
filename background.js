// background.js

const NVIDIA_API_KEY = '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';
const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureVisibleTab') {
    chrome.tabs.captureVisibleTab(null, { format: 'jpeg', quality: 50 }, (dataUrl) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, dataUrl: dataUrl });
      }
    });
    return true; // Keep message channel open for async response
  }

  // (generateAI logic removed from here as we moved to streaming via connect)
});

chrome.runtime.onConnect.addListener((port) => {
  if (port.name === "ai-stream") {
    port.onMessage.addListener(async (request) => {
      if (request.action === 'generateAIStream') {
        const systemPrompt = `You are Stormy AI, an expert coding assistant. You can see the user's screen. Answer their questions based on the chat history and the Page Content Context provided.\n\nPage Content Context: ${request.pageText}`;
        
        let messages = [
          {"role": "system", "content": systemPrompt}
        ];

        const history = request.history || [];
        const lastUserMsg = history.length > 0 ? history[history.length - 1].content : "";
        
        // Simple heuristic: if it asks a question, use the powerful vision/reasoning model.
        // Otherwise, use sarvam-m for language generation, summaries, rewriting, etc.
        const isQuestion = lastUserMsg.includes('?') || /\b(what|how|why|who|when|where|which|explain|can you|analyze)\b/i.test(lastUserMsg);
        const modelToUse = isQuestion ? "meta/llama-3.2-90b-vision-instruct" : "sarvamai/sarvam-m";
        
        for (let i = 0; i < history.length; i++) {
          const msg = history[i];
          
          if (i === history.length - 1 && msg.role === 'user' && request.dataUrl && modelToUse === "meta/llama-3.2-90b-vision-instruct") {
            // This is the latest user message, attach the image to it (only if using the vision model)
            messages.push({
              "role": "user",
              "content": [
                {"type": "text", "text": msg.content},
                {"type": "image_url", "image_url": {"url": request.dataUrl}}
              ]
            });
          } else {
            messages.push({
              "role": msg.role,
              "content": msg.content
            });
          }
        }

        try {
          const response = await fetch(NVIDIA_API_URL, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${NVIDIA_API_KEY}`,
              'Content-Type': 'application/json',
              'Accept': 'text/event-stream'
            },
            body: JSON.stringify({
              model: modelToUse,
              messages: messages,
              max_tokens: 16384,
              temperature: 0.5,
              stream: true
            })
          });

          if (!response.ok) {
            port.postMessage({error: 'Nvidia API Error: ' + response.status});
            return;
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            buffer += decoder.decode(value, {stream: true});
            let lines = buffer.split('\n');
            buffer = lines.pop(); // keep incomplete line
            
            for (let line of lines) {
              if (line.startsWith('data: ')) {
                const dataStr = line.slice(6).trim();
                if (dataStr === '[DONE]') {
                  port.postMessage({done: true});
                  return;
                }
                try {
                  const data = JSON.parse(dataStr);
                  if (data.choices && data.choices[0].delta) {
                    let delta = data.choices[0].delta;
                    if (delta.reasoning_content) {
                      port.postMessage({chunk: delta.reasoning_content, type: 'reasoning'});
                    } else if (delta.content) {
                      port.postMessage({chunk: delta.content, type: 'content'});
                    }
                  }
                } catch (e) {
                  // Ignore parse error for incomplete JSON strings
                }
              }
            }
          }
          port.postMessage({done: true});
        } catch (error) {
          console.error('AI Error:', error);
          port.postMessage({error: 'Error connecting to AI.'});
        }
      }
    });
  }
});

chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-chat') {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {action: "toggleChat"}).catch(() => {
          // Ignore error. This happens if the user presses the shortcut on a page 
          // where the extension cannot run (like chrome:// pages or file:// URLs without permission).
        });
      }
    });
  }
});

chrome.runtime.onInstalled.addListener(() => {
  // Automatically inject the content script into all existing tabs when the extension is reloaded
  // This prevents the user from having to manually refresh all their tabs!
  chrome.tabs.query({url: ["http://*/*", "https://*/*"]}, (tabs) => {
    for (let tab of tabs) {
      chrome.scripting.executeScript({
        target: {tabId: tab.id},
        files: ['content.js']
      }).catch(() => {});
      
      chrome.scripting.insertCSS({
        target: {tabId: tab.id},
        files: ['style.css']
      }).catch(() => {});
    }
  });
});
