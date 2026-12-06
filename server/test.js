'use strict';
// Test del server lobby: node server/test.js
const assert = require('assert');
const WebSocket = require('ws');
const { start, rooms } = require('./server');

const srv = start(0);
const port = () => srv.address().port;

function client() {
  return new Promise(res => {
    const ws = new WebSocket('ws://127.0.0.1:' + port() + '/ws');
    ws.inbox = [];
    ws.on('message', d => { ws.inbox.push(JSON.parse(d)); });
    ws.on('open', () => res(ws));
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const send = (ws, o) => ws.send(JSON.stringify(o));
const last = (ws, t) => [...ws.inbox].reverse().find(m => m.t === t);

(async () => {
  const a = await client(), b = await client(), c = await client();

  send(a, { t: 'create', name: 'Alfa<script>' }); await sleep(60);
  const ja = last(a, 'joined');
  assert(ja && ja.id === 1 && /^[A-Z]{4}$/.test(ja.room.code), 'create');
  assert.strictEqual(ja.room.players[0].name, 'Alfascript', 'nome ripulito');
  const code = ja.room.code;

  send(b, { t: 'join', code: code.toLowerCase(), name: 'Beta' }); await sleep(60);
  assert(last(b, 'joined') && last(b, 'joined').id === 2, 'join (codice case-insensitive)');
  assert.strictEqual(last(a, 'players').room.players.length, 2, 'il leader vede il nuovo giocatore');

  send(c, { t: 'join', code: 'ZZZZ' }); await sleep(60);
  assert.strictEqual(last(c, 'error').msg, 'Stanza non trovata');

  send(b, { t: 'start' }); await sleep(60);
  assert.strictEqual(last(b, 'error').msg, 'Solo il leader può avviare');

  send(b, { t: 'msg', to: 'host', data: { x: 1 } }); await sleep(60);
  assert(!last(a, 'msg'), 'niente relay prima dell\'avvio');

  send(a, { t: 'start' }); await sleep(60);
  assert(last(a, 'start') && last(b, 'start') && last(b, 'start').seed >= 0, 'start a tutti');

  send(c, { t: 'join', code }); await sleep(60);
  assert.strictEqual(last(c, 'error').msg, 'Partita già iniziata');

  send(b, { t: 'msg', to: 'host', data: { in: 'su' } }); await sleep(60);
  assert.deepStrictEqual(last(a, 'msg'), { t: 'msg', from: 2, data: { in: 'su' } }, 'client -> leader');
  send(a, { t: 'msg', to: 'all', data: { snap: 1 } }); await sleep(60);
  assert.deepStrictEqual(last(b, 'msg'), { t: 'msg', from: 1, data: { snap: 1 } }, 'leader -> tutti');
  assert(!a.inbox.some(m => m.t === 'msg' && m.data.snap), 'il mittente non riceve il proprio messaggio');

  b.close(); await sleep(80);
  assert.strictEqual(last(a, 'players').room.players.length, 1, 'uscita di un giocatore');

  const d = await client();
  send(d, { t: 'create', name: 'D' }); await sleep(60);
  const e = await client();
  send(e, { t: 'join', code: last(d, 'joined').room.code }); await sleep(60);
  d.close(); await sleep(80);
  assert.strictEqual(last(e, 'closed').reason, 'host', 'se esce il leader la stanza chiude');

  for (let i = 0; i < 4; i++) { const x = await client(); send(x, { t: i ? 'join' : 'create', code, name: 'x' + i }); }
  await sleep(100);

  const big = await client(); let closed = false; big.on('close', () => { closed = true; });
  for (let i = 0; i < 400; i++) send(big, { t: 'ping' });
  await sleep(200);
  assert(closed, 'rate limit');

  const res = await fetch('http://127.0.0.1:' + port() + '/health');
  assert.strictEqual(await res.text(), 'ok');
  const page = await fetch('http://127.0.0.1:' + port() + '/');
  assert(page.ok && (await page.text()).includes('Ultimo Presidio'), 'serve index.html');
  assert.strictEqual((await fetch('http://127.0.0.1:' + port() + '/server/server.js')).status, 404, 'non espone altri file');

  console.log('TUTTI I TEST OK (' + rooms.size + ' stanze rimaste)');
  srv.closeAllConnections(); srv.close();
  setTimeout(() => process.exit(0), 100); // uscita dopo la chiusura dei socket (evita un assert libuv su Windows)
})().catch(e => { console.error('TEST FALLITO:', e.message); process.exit(1); });
