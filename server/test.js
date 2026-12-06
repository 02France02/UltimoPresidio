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

  send(a, { t: 'create', name: 'Alfa<script>', dur: 15, foes: 'drones', diff: 'hard' }); await sleep(60);
  const ja = last(a, 'joined');
  assert(ja && ja.id === 1 && /^[A-Z]{4}$/.test(ja.room.code), 'create');
  assert.strictEqual(ja.room.players[0].name, 'Alfascript', 'nome ripulito');
  const code = ja.room.code;
  assert.strictEqual(ja.room.dur, 15, 'durata scelta alla creazione');
  assert(ja.room.foes === 'drones' && ja.room.diff === 'hard', 'nemici e difficoltà scelti alla creazione');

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

  send(c, { t: 'join', code, name: 'Gamma' }); await sleep(80);
  assert(last(c, 'joined') && last(c, 'start'), 'entrata a partita in corso');
  assert.strictEqual(last(a, 'players').room.players.length, 3, 'il leader vede il terzo giocatore');
  c.close(); await sleep(80);
  assert.strictEqual(last(a, 'players').room.players.length, 2, 'il terzo giocatore esce');

  send(b, { t: 'msg', to: 'host', data: { in: 'su' } }); await sleep(60);
  assert.deepStrictEqual(last(a, 'msg'), { t: 'msg', from: 2, data: { in: 'su' } }, 'client -> leader');
  send(a, { t: 'msg', to: 'all', data: { snap: 1 } }); await sleep(60);
  assert.deepStrictEqual(last(b, 'msg'), { t: 'msg', from: 1, data: { snap: 1 } }, 'leader -> tutti');
  assert(!a.inbox.some(m => m.t === 'msg' && m.data.snap), 'il mittente non riceve il proprio messaggio');

  send(a, { t: 'msg', to: 'all', data: { k: 'e', e: [['ov']] } }); send(a, { t: 'end' }); await sleep(80);
  assert.deepStrictEqual(last(b, 'msg').data, { k: 'e', e: [['ov']] }, 'la fine partita arriva agli ospiti prima della chiusura');
  const late = await client(); send(late, { t: 'join', code, name: 'Tardi' }); await sleep(60);
  assert.strictEqual(last(late, 'error').msg, 'Partita terminata', 'niente ingressi dopo la fine');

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

  // modalità 1v1: massimo 2 giocatori, si parte solo in due
  const d1 = await client(), d2 = await client(), d3 = await client();
  send(d1, { t: 'create', name: 'D1', mode: 'duel', dur: 5 }); await sleep(60);
  const jd = last(d1, 'joined');
  assert(jd.room.mode === 'duel' && jd.room.max === 2, '1v1 creato');
  send(d1, { t: 'start' }); await sleep(60);
  assert.strictEqual(last(d1, 'error').msg, 'Servono 2 giocatori per il 1v1');
  send(d2, { t: 'join', code: jd.room.code, name: 'D2' }); await sleep(60);
  send(d3, { t: 'join', code: jd.room.code, name: 'D3' }); await sleep(60);
  assert.strictEqual(last(d3, 'error').msg, 'Stanza piena', 'il 1v1 ha al massimo 2 giocatori');
  send(d1, { t: 'start' }); await sleep(60);
  assert(last(d2, 'start') && last(d2, 'start').room.mode === 'duel', '1v1 avviato');

  const res = await fetch('http://127.0.0.1:' + port() + '/health');
  assert.strictEqual(await res.text(), 'ok');
  const page = await fetch('http://127.0.0.1:' + port() + '/');
  assert(page.ok && (await page.text()).includes('Ultimo Presidio'), 'serve index.html');
  assert.strictEqual((await fetch('http://127.0.0.1:' + port() + '/server/server.js')).status, 404, 'non espone altri file');

  console.log('TUTTI I TEST OK (' + rooms.size + ' stanze rimaste)');
  srv.closeAllConnections(); srv.close();
  setTimeout(() => process.exit(0), 100); // uscita dopo la chiusura dei socket (evita un assert libuv su Windows)
})().catch(e => { console.error('TEST FALLITO:', e.message); process.exit(1); });
