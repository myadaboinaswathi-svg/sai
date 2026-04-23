const fs = require('fs');
const archiver = require('archiver');
const path = require('path');

const output = fs.createWriteStream(path.join(__dirname, 'sales-website', 'public', 'StormyAI.zip'));
const archive = archiver('zip', {
  zlib: { level: 5 } // Standard compression
});

output.on('close', function() {
  console.log('Zip file successfully created: ' + archive.pointer() + ' total bytes');
});

archive.on('error', function(err) {
  throw err;
});

archive.pipe(output);

// append files from the directory
archive.directory(path.join(__dirname, 'dist', 'StormyAI-win32-x64'), 'StormyAI');

archive.finalize();
