// Keep the portable HTML copy in sync with the hosted source.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, 'docs', file), 'utf8');
const release = JSON.parse(read('version.json'));
const releasedAt = new Date(release.updated);
if (!/^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(release.version) ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(release.updated) ||
    !Number.isFinite(releasedAt.getTime()) ||
    releasedAt.toISOString().replace('.000Z', 'Z') !== release.updated) {
  throw new Error('Invalid release version or UTC timestamp in docs/version.json.');
}
const timeZone = 'Europe/Paris';
const date = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium',timeZone}).format(releasedAt);
const time = new Intl.DateTimeFormat('en-GB', {hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short',timeZone}).format(releasedAt);
const updated = `${date} at ${time}`;
const source = read('index.html');
const stampedSource = source
  .replace(/((?:href|src)="(?:styles\.css|planning\.css|content\.js|knowledge\.js|kickoff\.js|planning\.js|app\.js))(?:\?[^"]*)?"/g, `$1?v=${release.version}"`)
  .replace(/<span id="appRelease"[^>]*>.*?<\/span>/, `<span id="appRelease" data-version="${release.version}" data-version-manifest="version.json">Research Compass · v${release.version} · Last updated <time datetime="${release.updated}">${updated}</time></span>`);
if (source !== stampedSource) fs.writeFileSync(path.join(__dirname, 'docs', 'index.html'), stampedSource);
const html = stampedSource
  .replace(' data-version-manifest="version.json"', '')
  .replace(/<link rel="stylesheet" href="styles\.css(?:\?[^\"]*)?">/, () => `<style>${read('styles.css')}</style>`)
  .replace(/<link rel="stylesheet" href="planning\.css(?:\?[^\"]*)?">/, () => `<style>${read('planning.css')}</style>`)
  .replace(/<script src="content\.js(?:\?[^\"]*)?" defer><\/script>/, '')
  .replace(/<script src="kickoff\.js(?:\?[^\"]*)?" defer><\/script>/, '')
  .replace(/<script src="planning\.js(?:\?[^\"]*)?" defer><\/script>/, '')
  .replace(/<script src="app\.js(?:\?[^\"]*)?" defer><\/script>/, '')
  .replace(/<script src="knowledge\.js(?:\?[^\"]*)?" defer><\/script>/, '')
  .replace('</body>', () => `<script>${read('content.js')}</script><script>${read('knowledge.js')}</script><script>${read('kickoff.js')}</script><script>${read('planning.js')}</script><script>${read('app.js')}</script></body>`);
fs.writeFileSync(path.join(__dirname, 'research-compass.html'), html);
console.log('Standalone HTML updated.');
