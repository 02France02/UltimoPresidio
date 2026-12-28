'use strict';
// Unisce i sorgenti di src/ in un unico index.html (nessuna dipendenza): `npm run build`.
// Tutti i file js finiscono nello stesso modulo, in ordine di nome: condividono lo stesso ambito.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const src = path.join(__dirname, 'src'), out = process.argv[2] || path.join(__dirname, 'index.html');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const all = (d, ext) => fs.readdirSync(path.join(src, d)).filter(f => f.endsWith(ext)).sort().map(f => ({ f: d + '/' + f, s: read(path.join(src, d, f)) }));
const join = l => l.map(x => x.s.endsWith('\n') ? x.s : x.s + '\n').join('');
const js = all('js', '.js');
const tmp = path.join(os.tmpdir(), 'up-check-' + process.pid + '.mjs');
fs.writeFileSync(tmp, join(js));
const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
fs.unlinkSync(tmp);
if (r.status) { // riporta l'errore sul file sorgente
  let n = +(/:(\d+)\n/.exec(r.stderr) || [])[1] || 0, where = '';
  for (const x of js) { const c = join([x]).split('\n').length - 1; if (n <= c) { where = 'src/' + x.f + ':' + n; break; } n -= c; }
  console.error('Errore di sintassi in ' + where + '\n' + r.stderr); process.exit(1);
}
let page = read(path.join(src, 'page.html'));
const put = (tag, s) => { if (!page.includes(tag)) throw new Error('manca ' + tag); page = page.replace(tag, () => s); };
put('/*CSS*/\n', join(all('css', '.css'))); put('<!--HTML-->\n', join(all('html', '.html'))); put('/*JS*/\n', join(js));
fs.writeFileSync(out, page);
console.log('OK ' + path.relative(process.cwd(), out) + ' ' + Math.round(page.length / 1024) + ' KB');
