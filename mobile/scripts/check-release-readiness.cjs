const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
const assets = [config.icon, config.splash?.image, config.android?.adaptiveIcon?.foregroundImage, config.web?.favicon].filter(Boolean);
const missing = assets.filter(file => !fs.existsSync(path.resolve(root, file)));
console.log('Configured assets: ' + assets.length);
for (const file of missing) console.error('Missing configured asset: ' + file);
const auth = fs.readFileSync(path.join(root, 'src/contexts/AuthContext.tsx'), 'utf8');
if (/\/\/ Implement login logic/.test(auth)) {
  console.error('Mobile authentication is not implemented');
  process.exitCode = 1;
}
if (missing.length) process.exitCode = 1;
