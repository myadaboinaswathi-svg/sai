const { app, BrowserWindow, globalShortcut, ipcMain, desktopCapturer } = require('electron');
const path = require('path');
const fs = require('fs');
const { machineIdSync } = require('node-machine-id');

const NVIDIA_API_KEY = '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';
const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 360,
    height: 500,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
  
  // Position it in the bottom right corner
  const { screen } = require('electron');
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;
  
  mainWindow.setBounds({
    x: width - 360 - 20, // 20px padding from right
    y: height - 500 - 20, // 20px padding from bottom
    width: 360,
    height: 500
  });

  // Prevent window from being captured by screen sharing/recording
  mainWindow.setContentProtection(true);

  // Hide initially until shortcut is pressed
  // mainWindow.hide();
}

function getLicensePath() {
  return path.join(app.getPath('userData'), '.stormy_license');
}

function showLicenseWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 350,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  
  mainWindow.loadFile('license.html');
  mainWindow.center();
}

app.whenReady().then(() => {
  // Check License first
  const licensePath = getLicensePath();
  if (fs.existsSync(licensePath)) {
    createWindow();
  } else {
    showLicenseWindow();
  }

  globalShortcut.register('CommandOrControl+Shift+Y', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      if (fs.existsSync(getLicensePath())) {
        createWindow();
      } else {
        showLicenseWindow();
      }
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// IPC for UI Visibility
ipcMain.on('hide-window', () => {
  if (mainWindow) {
    mainWindow.hide();
  }
});

ipcMain.on('show-window', () => {
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
  }
});

ipcMain.on('close-app', () => {
  app.quit();
});

ipcMain.on('verify-license', async (event, key) => {
  try {
    const deviceId = machineIdSync();
    
    // Ping backend
    const response = await fetch('http://localhost:3000/api/verify-license', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: key, device_id: deviceId })
    });
    
    const data = await response.json();
    
    // The API returns { valid: true/false, message: '...' }
    if (response.ok && data.valid) {
      // Save locally
      fs.writeFileSync(getLicensePath(), key);
      
      // Close license window and load main UI
      if (mainWindow) mainWindow.close();
      createWindow();
    } else {
      event.sender.send('license-error', data.message || data.error || 'Invalid License Key.');
    }
  } catch (error) {
    event.sender.send('license-error', 'Could not connect to verification server. Please try again.');
  }
});

// IPC for Screenshot
ipcMain.handle('capture-screen', async () => {
  try {
    const { screen } = require('electron');
    // Scale down to max 720p to prevent out-of-memory crashes on 4k/scaled displays
    const sources = await desktopCapturer.getSources({ 
      types: ['screen'], 
      thumbnailSize: { 
        width: 1280, 
        height: 720 
      } 
    });
    
    // Iterate through sources to find the first valid non-blank screenshot
    for (let source of sources) {
      if (source.thumbnail && !source.thumbnail.isEmpty()) {
        return { success: true, dataUrl: source.thumbnail.toDataURL() };
      }
    }
    return { success: false, error: 'All detected screens were blank or protected.' };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// IPC for API Generation
ipcMain.handle('generate-ai', async (event, request) => {
  const { history, dataUrl } = request;
  
  const systemPrompt = `You are Stormy AI, an expert coding assistant. You can see the user's screen. Answer their questions based on the chat history. Note: Since this is a desktop app, you do not have direct text extraction from their applications, rely on your vision capabilities to see what is on their screen.`;
  
  let messages = [
    {"role": "system", "content": systemPrompt}
  ];

  const modelToUse = "meta/llama-3.2-90b-vision-instruct";
  
  for (let i = 0; i < history.length; i++) {
    const msg = history[i];
    
    if (i === history.length - 1 && msg.role === 'user' && dataUrl) {
      messages.push({
        "role": "user",
        "content": [
          {"type": "text", "text": msg.content},
          {"type": "image_url", "image_url": {"url": dataUrl}}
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
        max_tokens: 4096,
        temperature: 0.5,
        stream: true
      })
    });

    if (!response.ok) {
      event.sender.send('ai-error', 'Nvidia API Error: ' + response.status);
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
      buffer = lines.pop(); 
      
      for (let line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6).trim();
          if (dataStr === '[DONE]') {
            event.sender.send('ai-done');
            return;
          }
          try {
            const data = JSON.parse(dataStr);
            if (data.choices && data.choices[0].delta) {
              let delta = data.choices[0].delta;
              if (delta.reasoning_content) {
                event.sender.send('ai-chunk', {chunk: delta.reasoning_content, type: 'reasoning'});
              } else if (delta.content) {
                event.sender.send('ai-chunk', {chunk: delta.content, type: 'content'});
              }
            }
          } catch (e) {
            // Ignore
          }
        }
      }
    }
    event.sender.send('ai-done');
  } catch (error) {
    event.sender.send('ai-error', error.message);
  }
});
