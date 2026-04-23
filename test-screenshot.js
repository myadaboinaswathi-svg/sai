const { app, desktopCapturer } = require('electron');
const fs = require('fs');

app.whenReady().then(async () => {
  try {
    const sources = await desktopCapturer.getSources({ 
      types: ['screen'], 
      thumbnailSize: { width: 1280, height: 720 } 
    });
    
    if (sources.length > 0) {
      const imgBuffer = sources[0].thumbnail.toPNG();
      fs.writeFileSync('test-screenshot-output.png', imgBuffer);
      console.log('Saved screenshot to test-screenshot-output.png');
    } else {
      console.log('No sources found');
    }
  } catch (err) {
    console.error('Error:', err);
  }
  app.quit();
});
