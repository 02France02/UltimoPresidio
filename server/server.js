'use strict';
// Ultimo Presidio — server lobby: serve index.html e gestisce le stanze via WebSocket (/ws).
// Il server NON simula la partita: fa solo da ponte tra i giocatori (il leader simula).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const { accounts, pgStore } = require('./accounts');

const ROOT = path.join(__dirname, '..');
const MAX_PLAYERS = 4;
const MAX_MSG = 32 * 1024;        // byte per messaggio
const RATE = 240;                 // messaggi al secondo per connessione
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const ROOM_TTL = 6 * 3600 * 1000;
const rooms = new Map();

const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
const info = r => ({ code: r.code, state: r.state, host: r.host, dur: r.dur, mode: r.mode, map: r.map, mission: r.mission, max: r.max, foes: r.foes, diff: r.diff, players: [...r.players.values()].map(p => ({ id: p.id, name: p.name })) });
const cast = (r, o, except) => { for (const p of r.players.values()) if (p.id !== except) send(p.ws, o); };
const cleanName = n => String(n == null ? '' : n).replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 16) || 'Giocatore';
const tag = (v, d) => typeof v === 'string' && /^[a-z0-9_]{1,20}$/.test(v) ? v : d;   // identificatori di modalità, mappa e missione
function newCode() {
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    if (!rooms.has(c)) return c;
  }
}

function leave(ws) {
  const r = ws.room;
  if (!r) return;
  ws.room = null;
  r.players.delete(ws.pid);
  if (ws.pid === r.host) {            // la simulazione sta nel browser del leader: senza di lui la partita finisce
    cast(r, { t: 'closed', reason: 'host' });
    for (const p of r.players.values()) p.ws.room = null;
    rooms.delete(r.code);
  } else if (r.players.size === 0) {
    rooms.delete(r.code);
  } else {
    cast(r, { t: 'players', room: info(r) });
  }
}

function handle(ws, m) {
  switch (m.t) {
    case 'create': {
      if (ws.room) return send(ws, { t: 'error', msg: 'Sei già in una stanza' });
      const dur = Math.min(60, Math.max(0, Math.floor(+m.dur) || 0)); // minuti, 0 = senza limite
      const mode = tag(m.mode, 'coop');  // le modalità le conosce il client (MODES); qui conta solo 'duel': due giocatori
      const map = tag(m.map, 'deposito'), mission = tag(m.mission, null);
      const foes = ['drones', 'soldiers'].includes(m.foes) ? m.foes : 'both';    // quali nemici: droni, soldati o entrambi
      const diff = ['easy', 'hard'].includes(m.diff) ? m.diff : 'normal';        // difficoltà
      const r = { code: newCode(), state: 'lobby', dur, mode, map, mission, foes, diff, max: mode === 'duel' ? 2 : MAX_PLAYERS, host: 1, nextId: 2, players: new Map(), created: Date.now() };
      ws.room = r; ws.pid = 1;
      r.players.set(1, { id: 1, name: cleanName(m.name), ws });
      rooms.set(r.code, r);
      return send(ws, { t: 'joined', id: 1, room: info(r) });
    }
    case 'join': {
      if (ws.room) return send(ws, { t: 'error', msg: 'Sei già in una stanza' });
      const r = rooms.get(String(m.code || '').toUpperCase().trim());
      if (!r) return send(ws, { t: 'error', msg: 'Stanza non trovata' });
      if (r.state === 'ended') return send(ws, { t: 'error', msg: 'Partita terminata' });
      if (r.players.size >= r.max) return send(ws, { t: 'error', msg: 'Stanza piena' });
      const id = r.nextId++;
      ws.room = r; ws.pid = id;
      r.players.set(id, { id, name: cleanName(m.name), ws });
      send(ws, { t: 'joined', id, room: info(r) });
      if (r.state === 'playing') send(ws, { t: 'start', room: info(r), seed: r.seed }); // entrata a partita in corso
      return cast(r, { t: 'players', room: info(r) }, id);
    }
    case 'start': {
      const r = ws.room;
      if (!r) return send(ws, { t: 'error', msg: 'Non sei in una stanza' });
      if (ws.pid !== r.host) return send(ws, { t: 'error', msg: 'Solo il leader può avviare' });
      if (r.state !== 'lobby') return;
      if (r.mode === 'duel' && r.players.size < 2) return send(ws, { t: 'error', msg: 'Servono 2 giocatori per il 1v1' });
      r.state = 'playing'; r.seed = Math.floor(Math.random() * 2 ** 31);
      return cast(r, { t: 'start', room: info(r), seed: r.seed });
    }
    case 'msg': {                     // ponte generico: to = 'host' | 'all' | id numerico
      const r = ws.room;
      if (!r || r.state !== 'playing') return;
      const out = { t: 'msg', from: ws.pid, data: m.data };
      if (m.to === 'host') { if (ws.pid !== r.host) send(r.players.get(r.host).ws, out); }
      else if (ws.pid !== r.host) return;   // un ospite parla solo con il leader
      else if (m.to === 'all') cast(r, out, ws.pid);
      else { const p = r.players.get(+m.to); if (p && p.id !== ws.pid) send(p.ws, out); }
      return;
    }
    case 'end': { const r = ws.room; if (r && ws.pid === r.host) r.state = 'ended'; return; } // il tempo è scaduto: niente nuovi ingressi
    case 'leave': return leave(ws);
    case 'ping': return send(ws, { t: 'pong' });
  }
}

function start(port, store = process.env.DATABASE_URL ? pgStore(process.env.DATABASE_URL) : null) {
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const okOrigin = req => { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host || allowed.includes(o); } catch (e) { return false; } };
  const api = accounts(store, okOrigin);
  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (url === '/health') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
    if (url === '/' || url === '/index.html') {      // solo index.html: il resto della cartella non è esposto
      return fs.readFile(path.join(ROOT, 'index.html'), (e, d) => {
        if (e) { res.writeHead(500); return res.end('errore'); }
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
        res.end(d);
      });
    }
    if (url.startsWith('/api/')) return api(req, res, url.slice(5));
    res.writeHead(404); res.end('non trovato');
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MSG });
  server.on('upgrade', (req, socket, head) => {
    if (req.url.split('?')[0] !== '/ws' || !okOrigin(req)) { socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); return socket.destroy(); }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws));
  });

  wss.on('connection', ws => {
    ws.room = null; ws.pid = 0; ws.alive = true; ws.bucket = RATE; ws.bt = Date.now();
    ws.on('pong', () => { ws.alive = true; });
    ws.on('message', raw => {
      const now = Date.now();
      ws.bucket = Math.min(RATE, ws.bucket + (now - ws.bt) * RATE / 1000); ws.bt = now;
      if (--ws.bucket < 0) return ws.close(1008, 'troppi messaggi');
      let m; try { m = JSON.parse(raw); } catch (e) { return; }
      if (m && typeof m === 'object' && typeof m.t === 'string') try { handle(ws, m); } catch (e) { console.error('messaggio scartato:', e.message); } // un valore costruito male non deve fermare il server
    });
    ws.on('close', () => leave(ws));
    ws.on('error', () => {});
  });

  // keep-alive (i proxy chiudono le connessioni mute) + pulizia stanze vecchie
  const timer = setInterval(() => {
    for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
    for (const r of rooms.values()) if (Date.now() - r.created > ROOM_TTL) { cast(r, { t: 'closed', reason: 'scaduta' }); for (const p of r.players.values()) { p.ws.room = null; } rooms.delete(r.code); }
  }, 30000);
  server.on('close', () => clearInterval(timer));
  server.listen(port, () => console.log('Ultimo Presidio in ascolto su :' + server.address().port));
  return server;
}

if (require.main === module) start(process.env.PORT || 8080);
module.exports = { start, rooms };
