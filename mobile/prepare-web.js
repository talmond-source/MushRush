// Copies the built app version of the game (../dist/app/index.html, made by `python3 tools/build.py`) into www/,
// which Capacitor bundles inside the iPhone/iPad app. Everything (art, music, code) is inside that one file.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'dist', 'app', 'index.html'), www = path.join(__dirname, 'www');
if (!fs.existsSync(src)) { console.error('Build the game first: python3 tools/build.py'); process.exit(1); }
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
fs.copyFileSync(src, path.join(www, 'index.html'));
console.log(`www/index.html: ${(fs.statSync(src).size / 1048576).toFixed(1)} MB`);
