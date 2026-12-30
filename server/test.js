'use strict';
// Test del server lobby: node server/test.js
const assert = require('assert');
const WebSocket = require('ws');
const { start, rooms } = require('./server');

// Archivio account in memoria, con gli stessi metodi di quello su Postgres
function memStore() {
  const A = new Map(), S = new Map();
  return {
    add: async (key, name, pass, data) => !A.has(key) && !!A.set(key, { key, name, pass, data, rev: 1 }), get: async k => A.get(k) && { ...A.get(k) },
    save: async (k, rev, data) => { const a = A.get(k); if (a.rev !== rev) return false; a.data = data; a.rev++; return true; },
    addSession: async (id, k) => { S.set(id, k); }, session: async id => A.get(S.get(id)) && { ...A.get(S.get(id)) }, delSession: async id => { S.delete(id); }, A, S,
  };
}
const store = memStore();
const srv = start(0, store);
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

async function testAccounts() {
  const api = async (what, body, cookie, head) => {
    const r = await fetch('http://127.0.0.1:' + port() + '/api/' + what, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body || {}), headers: { ...(cookie ? { cookie } : {}), ...head } });
    return { st: r.status, set: r.headers.get('set-cookie'), cookie: (r.headers.get('set-cookie') || '').split(';')[0], ...await r.json() };
  };
  const reg = await api('register', { user: 'Falco_1', pass: 'segreta', data: { lvl: 3 } });
  assert(reg.st === 201 && reg.user === 'Falco_1' && reg.data.lvl === 3 && /HttpOnly; SameSite=Strict/.test(reg.set), 'registrazione');
  assert(!JSON.stringify([...store.A.values()]).includes('segreta') && !store.S.has(reg.cookie.slice(5)), 'password e sessione non sono in chiaro');
  assert.strictEqual((await api('register', { user: 'fALCO_1', pass: 'altra123' })).error, 'Questo nome esiste già. Scegline un altro', 'nome già preso, anche con altre maiuscole');
  const two = await Promise.all([1, 2].map(() => api('register', { user: 'Gemello', pass: 'segreta' })));
  assert.deepStrictEqual(two.map(r => r.st).sort(), [201, 409], 'due registrazioni insieme: ne passa una');
  for (const [user, pass] of [['ab', 'segreta'], ['con spazio', 'segreta'], ['<b>ciao', 'segreta'], ['Corto', '12345'], [{}, []]]) assert.strictEqual((await api('register', { user, pass })).st, 400, 'nome o password non validi');
  assert.strictEqual((await api('login', { user: 'Falco_1', pass: 'sbagliata' })).st, 401, 'password sbagliata');
  assert.strictEqual((await api('login', { user: 'Nessuno', pass: 'segreta' })).error, 'Nome o password sbagliati');
  const log = await api('login', { user: 'falco_1', pass: 'segreta' });
  assert(log.st === 200 && log.user === 'Falco_1' && log.data.lvl === 3 && log.cookie !== reg.cookie, 'accesso da un secondo dispositivo');
  assert.strictEqual((await api('save', { rev: 1, data: { lvl: 4 } }, reg.cookie)).rev, 2, 'salvataggio');
  const old = await api('save', { rev: 1, data: { lvl: 1 } }, log.cookie);
  assert(old.st === 409 && old.rev === 2 && old.data.lvl === 4, 'un dispositivo rimasto indietro non sovrascrive');
  assert.strictEqual((await api('me', {}, log.cookie)).data.lvl, 4, 'i progressi seguono il giocatore');
  assert.strictEqual((await api('save', { rev: 2, data: { lvl: 9 } })).st, 401, 'senza accesso non si salva');
  assert.strictEqual((await api('save', { rev: 2, data: [] }, reg.cookie)).st, 400);
  assert.strictEqual((await api('save', { rev: 2, data: { x: 'x'.repeat(70000) } }, reg.cookie)).st, 413, 'oltre 64 KB si rifiuta');
  assert.strictEqual((await api('login', 'non json')).st, 400);
  assert.strictEqual((await api('me', {}, reg.cookie, { origin: 'https://altro.example' })).st, 403, 'altri siti esclusi');
  await api('logout', {}, log.cookie);
  assert.strictEqual((await api('me', {}, log.cookie)).user, null, 'uscita');
  assert.strictEqual((await api('me', {}, reg.cookie)).user, 'Falco_1', 'gli altri dispositivi restano collegati');
  for (let i = 0; i < 10; i++) await api('login', { user: 'Gemello', pass: 'prova' + i });
  assert.strictEqual((await api('login', { user: 'Gemello', pass: 'segreta' })).st, 429, 'dopo 10 errori il nome si blocca per 10 minuti');
}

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

  // modalità, mappa e missione arrivano a tutti così come scelte; ciò che non è un identificatore viene scartato
  const g1 = await client(), g2 = await client(), g3 = await client();
  send(g1, { t: 'create', name: '<img src=x>', mode: 'camp', map: 'artico', mission: 'm5', dur: 999, diff: 'boh', foes: 7 }); await sleep(60);
  const gr = last(g1, 'joined').room;
  assert(gr.mode === 'camp' && gr.map === 'artico' && gr.mission === 'm5' && gr.max === 4, 'campagna');
  assert(gr.dur === 60 && gr.diff === 'normal' && gr.foes === 'both', 'valori fuori limite riportati nei limiti');
  assert.strictEqual(gr.players[0].name, 'img srcx');
  send(g2, { t: 'join', code: gr.code, name: 'G2' }); send(g3, { t: 'join', code: gr.code, name: { a: 1 } }); await sleep(60);
  send(g1, { t: 'start' }); await sleep(60);
  assert.deepStrictEqual([last(g3, 'start').room.mode, last(g3, 'start').room.map, last(g3, 'start').room.mission], ['camp', 'artico', 'm5'], 'lo start porta modalità, mappa e missione');
  const bad = await client(); send(bad, { t: 'create', mode: '<b>', map: '../x', mission: { a: 1 } }); await sleep(60);
  const br = last(bad, 'joined').room; assert(br.mode === 'coop' && br.map === 'deposito' && br.mission === null, 'identificatori non validi');
  for (const m of ['tdm', 'dom']) { const x = await client(); send(x, { t: 'create', mode: m }); await sleep(40); assert(last(x, 'joined').room.mode === m && last(x, 'joined').room.max === 4, m); x.close(); }

  // un ospite parla solo con il leader
  send(g2, { t: 'msg', to: 'all', data: { finto: 1 } }); send(g2, { t: 'msg', to: 3, data: { finto: 1 } }); send(g2, { t: 'end' }); await sleep(80);
  assert(!g3.inbox.some(m => m.t === 'msg') && !g1.inbox.some(m => m.t === 'msg'), 'niente messaggi da ospite a ospite');
  send(g1, { t: 'msg', to: 3, data: { solo: 1 } }); await sleep(60);
  assert(last(g3, 'msg').data.solo === 1 && !last(g2, 'msg'), 'messaggio diretto del leader');

  // messaggi costruiti male: il server resta in piedi e la stanza anche
  const evil = { toString: 1, valueOf: 1 };
  for (const m of [{ t: 'join', code: evil }, { t: 'create', name: evil }, { t: 'create', dur: evil }]) { const x = await client(); send(x, m); x.send('non json'); x.send('[]'); x.send('null'); await sleep(30); x.close(); }
  send(g1, { t: 'msg', to: evil, data: 1 }); await sleep(60); send(g1, { t: 'ping' }); await sleep(60); assert(last(g1, 'pong'), 'il server regge i messaggi malformati');
  let cut = false; g3.on('close', () => { cut = true; }); send(g3, { t: 'msg', to: 'host', data: 'x'.repeat(33 * 1024) }); await sleep(100);
  assert(cut && last(g1, 'players').room.players.length === 2, 'oltre 32 KB il collegamento si chiude, la stanza resta');

  const res = await fetch('http://127.0.0.1:' + port() + '/health');
  assert.strictEqual(await res.text(), 'ok');
  const page = await fetch('http://127.0.0.1:' + port() + '/');
  assert(page.ok && (await page.text()).includes('Ultimo Presidio'), 'serve index.html');
  assert.strictEqual((await fetch('http://127.0.0.1:' + port() + '/server/server.js')).status, 404, 'non espone altri file');

  await testAccounts();
  const off = start(0, null); await sleep(50);
  assert.deepStrictEqual(await (await fetch('http://127.0.0.1:' + off.address().port + '/api/me', { method: 'POST', body: '{}' })).json(), { off: true }, 'senza database gli account sono spenti');
  off.closeAllConnections(); off.close();

  console.log('TUTTI I TEST OK (' + rooms.size + ' stanze rimaste)');
  srv.closeAllConnections(); srv.close();
  setTimeout(() => process.exit(0), 100); // uscita dopo la chiusura dei socket (evita un assert libuv su Windows)
})().catch(e => { console.error('TEST FALLITO:', e.message); process.exit(1); });
