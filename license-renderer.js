const { ipcRenderer } = require('electron');

const verifyBtn = document.getElementById('verify-btn');
const keyInput = document.getElementById('license-key');
const errorMsg = document.getElementById('error-message');
const closeBtn = document.getElementById('close-btn');

closeBtn.addEventListener('click', () => {
  ipcRenderer.send('close-app');
});

verifyBtn.addEventListener('click', () => {
  const key = keyInput.value.trim();
  if (!key) {
    errorMsg.innerText = "Please enter a key.";
    return;
  }
  
  verifyBtn.disabled = true;
  verifyBtn.innerText = "Verifying...";
  errorMsg.innerText = "";
  
  ipcRenderer.send('verify-license', key);
});

ipcRenderer.on('license-error', (event, message) => {
  verifyBtn.disabled = false;
  verifyBtn.innerText = "Verify Key";
  errorMsg.innerText = message;
});
