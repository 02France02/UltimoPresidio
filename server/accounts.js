'use strict';
// Account: nome utente e password, senza email. I progressi sono un JSON che il server conserva senza interpretarlo.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);

const MAX_BODY = 64 * 1024;
const YEAR = 365 * 24 * 3600;
const NAME = /^[\p{L}\p{N}_.-]{3,16}$/u;
const keyOf = n => n.normalize('NFKC').toLowerCase();      // "Falco" e "falco" sono lo stesso nome
const sha = t => crypto.createHash('sha256').update(t).digest('hex');

async function hashPass(p) { const s = crypto.randomBytes(16); return s.toString('hex') + ':' + (await scrypt(p, s, 32)).toString('hex'); }
async function checkPass(p, h) { const [s, k] = h.split(':').map(x => Buffer.from(x, 'hex')); return crypto.timingSafeEqual(k, await scrypt(p, s, 32)); }

// Archivio su Postgres. Nei test lo sostituisce un oggetto in memoria con gli stessi metodi.
function pgStore(url) {
  const { Pool } = require('pg');
  let connectionString = url.trim(), ssl;
  if (/\.supabase\.com?[:/]/.test(connectionString)) {            // Supabase firma i certificati da sé: senza questo la connessione sarebbe in chiaro
    connectionString = connectionString.replace(/\?[^@]*$/, '');  // un sslmode nella stringa avrebbe la precedenza su ssl
    ssl = { ca: fs.readFileSync(path.join(__dirname, 'supabase-ca.crt'), 'utf8') };
  }
  const pool = new Pool({ connectionString, ssl, max: 5, connectionTimeoutMillis: 15000 });
  pool.on('error', e => console.error('database:', e.message));   // senza ascoltatore una connessione caduta fermerebbe il server
  let ready = null;
  const q = async (sql, v) => {
    await (ready = ready || pool.query(`
      create table if not exists accounts (key text primary key, name text not null, pass text not null, data text not null, rev integer not null default 1, created timestamptz not null default now());
      create table if not exists sessions (id text primary key, key text not null references accounts(key) on delete cascade, seen timestamptz not null default now());
      alter table accounts enable row level security; alter table sessions enable row level security;`)   // Supabase espone le tabelle via API: così le legge solo il server
      .catch(e => { ready = null; throw e; }));
    return pool.query(sql, v);
  };
  return {
    add: async (key, name, pass, data) => (await q('insert into accounts (key, name, pass, data) values ($1, $2, $3, $4) on conflict do nothing', [key, name, pass, data])).rowCount === 1,
    get: async key => (await q('select * from accounts where key = $1', [key])).rows[0],
    save: async (key, rev, data) => (await q('update accounts set data = $3, rev = rev + 1 where key = $1 and rev = $2', [key, rev, data])).rowCount === 1,
    addSession: async (id, key) => { await q("delete from sessions where seen < now() - interval '1 year'"); await q('insert into sessions (id, key) values ($1, $2)', [id, key]); },
    session: async id => (await q('with s as (update sessions set seen = now() where id = $1 returning key) select a.* from accounts a join s on s.key = a.key', [id])).rows[0],
    delSession: async id => { await q('delete from sessions where id = $1', [id]); },
    close: () => pool.end(),
  };
}

function readBody(req) {
  return new Promise((ok, no) => {
    let n = 0; const l = [];
    req.on('data', c => { n += c.length; if (n <= MAX_BODY) l.push(c); });   // il resto si scarta: la risposta 413 arriva comunque
    req.on('end', () => { if (n > MAX_BODY) return no({ code: 413 }); try { const o = JSON.parse(Buffer.concat(l)); o && typeof o === 'object' ? ok(o) : no({ code: 400 }); } catch (e) { no({ code: 400 }); } });
    req.on('error', no);
  });
}

function accounts(store, okOrigin) {
  const hits = new Map();             // tentativi negli ultimi 10 minuti, per indirizzo e per nome
  const timer = setInterval(() => hits.clear(), 600000); timer.unref();
  const hit = k => { const n = (hits.get(k) || 0) + 1; hits.set(k, n); return n; };

  return async function api(req, res, what) {
    const reply = (code, o, cookie) => {
      const h = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
      if (cookie !== undefined) h['set-cookie'] = 'up_s=' + cookie + '; Path=/api; HttpOnly; SameSite=Strict; Max-Age=' + (cookie ? YEAR : 0) + (req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '');
      res.writeHead(code, h); res.end(JSON.stringify(o));
    };
    const out = (a, extra) => ({ user: a.name, rev: a.rev, data: JSON.parse(a.data), ...extra });
    try {
      if (req.method !== 'POST' || !okOrigin(req)) return reply(403, { error: 'Richiesta non valida' });
      const ip = req.headers['cf-connecting-ip'] || req.socket.remoteAddress;   // Render sta dietro Cloudflare
      if (hit('ip ' + ip) > 1500) return reply(429, { error: 'Troppe richieste. Riprova tra 10 minuti' });
      const b = await readBody(req);
      if (!store) return reply(200, { off: true });                             // nessun database collegato: il gioco nasconde gli account
      const token = (/(?:^|;\s*)up_s=([\w-]+)/.exec(req.headers.cookie || '') || [])[1];
      const enter = async (a, code) => { const t = crypto.randomBytes(32).toString('base64url'); await store.addSession(sha(t), a.key); reply(code, out(a), t); };
      const packed = () => b.data && typeof b.data === 'object' && !Array.isArray(b.data) ? JSON.stringify(b.data) : null;

      if (what === 'register' || what === 'login') {
        const name = typeof b.user === 'string' ? b.user.trim().normalize('NFC') : '', pass = typeof b.pass === 'string' ? b.pass : '', key = keyOf(name);
        if (hit('acc ' + ip) > 40) return reply(429, { error: 'Troppi tentativi. Riprova tra 10 minuti' });
        if (what === 'register') {
          if (!NAME.test(name)) return reply(400, { error: 'Il nome deve avere da 3 a 16 caratteri: lettere, numeri, punto, trattino. Niente spazi' });
          if (pass.length < 6 || pass.length > 128) return reply(400, { error: 'La password deve avere almeno 6 caratteri' });
          const data = packed() || '{}';
          if (await store.get(key) || !await store.add(key, name, await hashPass(pass), data)) return reply(409, { error: 'Questo nome esiste già. Scegline un altro' });
          return await enter({ key, name, rev: 1, data }, 201);
        }
        if ((hits.get('no ' + key) || 0) >= 10) return reply(429, { error: 'Troppi tentativi con questo nome. Riprova tra 10 minuti' });
        const a = NAME.test(name) && pass.length <= 128 && await store.get(key);
        if (!a || !await checkPass(pass, a.pass)) { hit('no ' + key); return reply(401, { error: 'Nome o password sbagliati' }); }
        hits.delete('no ' + key);
        return await enter(a, 200);
      }
      const a = token && await store.session(sha(token));
      if (what === 'me') return a ? reply(200, out(a), token) : reply(200, { user: null });
      if (what === 'logout') { if (token) await store.delSession(sha(token)); return reply(200, {}, ''); }
      if (what === 'save') {
        if (!a) return reply(401, { error: 'Accedi di nuovo' });
        const data = packed(); if (!data) return reply(400, { error: 'Dati non validi' });
        if (b.rev === a.rev && await store.save(a.key, a.rev, data)) return reply(200, { rev: a.rev + 1 });
        return reply(409, out(await store.get(a.key)));   // un altro dispositivo ha salvato nel frattempo: il gioco unisce e riprova
      }
      reply(404, { error: 'Non trovato' });
    } catch (e) {
      if (e && e.code === 413 || e && e.code === 400) return reply(e.code, { error: 'Dati non validi' });
      console.error('account:', e && e.message);
      reply(500, { error: 'Il servizio account non risponde. Riprova tra poco' });
    }
  };
}

module.exports = { accounts, pgStore };
