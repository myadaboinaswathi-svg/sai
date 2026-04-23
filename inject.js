const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace('<link rel="stylesheet" href="./style.css">', '<style>\n' + css + '\n</style>');
fs.writeFileSync('index.html', html);
console.log('CSS injected successfully!');
