# Architettura — Ultimo Presidio

> Documento vivo: va aggiornato a ogni modifica. Versione descritta: **v0.6** (touch, lobby e co-op online; il test a due client è in corso).
> Stato delle parti: ✅ fatto · 🔧 fatto, in verifica · 📋 pianificato (non esiste ancora nel codice).

## 1. Panoramica
Sparatutto in prima persona da browser: l'operatore resiste a ondate di droni e soldati in un deposito.
Il gioco è un unico `index.html` senza build e senza asset esterni a parte Three.js: da solo funziona anche aprendolo con doppio clic.
Per il multiplayer c'è un piccolo server Node (`server/`) che serve `index.html` e gestisce le stanze.

| File | Ruolo |
|---|---|
| `index.html` | Tutto il gioco: HTML, CSS e un modulo JS (~1450 righe) |
| `server/server.js` | Server lobby: stanze, ingresso, avvio del leader, ponte messaggi (WebSocket `/ws`) |
| `server/test.js` | Test automatici del server (`npm test`) |
| `package.json`, `package-lock.json` | Dipendenza unica: `ws`; script `start` e `test` |
| `render.yaml` | Configurazione di deploy su Render |
| `ARCHITETTURA.md` | Questo documento |
| `CHANGELOG.md` | Storico versioni |
| `LEGGIMI.txt` | Istruzioni per chi riceve il gioco |

Dipendenza esterna: Three.js 0.160 da jsdelivr (`importmap`). Senza internet il gioco resta su "Caricamento…".

## 2. Come è fatto (e perché pesa poco)
Tutto è generato a runtime, nessun file immagine/modello/audio:
- **Texture**: rumore procedurale (`hash`, `vnoise`, `fbm`) su canvas → colore + normal map + roughness map.
- **Modelli**: armi, droni, soldati, bunker, pickup sono primitive (box, cilindri, capsule, sfere).
- **Audio**: Web Audio API (oscillatori e rumore filtrato), vento ambientale, nessun ronzio continuo.
- **Resa**: cielo `Sky` + mappa ambiente (IBL), ombre 4096, tone mapping ACES, post-processing (MSAA, bloom, aberrazione cromatica, vignetta, grana).
- **Qualità**: alta/media/bassa (`QUAL`); su telefono parte su *bassa*.

## 3. Struttura del modulo JS (`<script type="module">`)
Le sezioni sono marcate con commenti `/* ===== NOME */`, in quest'ordine:

1. **RENDERER / SKY+LIGHT / PROCEDURAL TEXTURES / MATERIALS** — scena, luci, texture, materiali `M.*`.
2. **WORLD** — pareti, container, cassa/barriere/barili, pali, hangar esterni, nuvole.
   - Collisioni: AABB in `colliders[]`; mesh colpibili in `solids[]`.
   - `breakable()` registra oggetti distruttibili (casse, barriere) in `breakables[]`.
   - `bunker()` costruisce 4 stanze agibili (porta + feritoie + tetto) in `bunkers[]`.
3. **PARTICLES / AUDIO / POST** — `PSys` (fumo, fuoco), decal, tracce, `SND.*`, composer.
4. **WEAPONS (view model)** — armi 1-3 + arma 4 (pistola + scudo balistico) come figli di `camera`; `shieldG` è la placca con vetro.
5. **PLAYER** — stato `player`, tasti configurabili `KB` / `down()`, `movePlayer`, `updatePlayer`, `hurt`.
6. **SHOOTING** — `shoot`, `hitscan` (mondo, droni, soldati con sfere di hit: testa ×2.5), ricarica, cambio arma.
7. **DRONES** — 3 tipi (ricognitore, cannoniera, kamikaze), IA di volo, bolt nemici (`bolts[]`).
8. **SOLDIERS** — fanti NPC a terra (`npcs[]`): camminano, strafano, si incastrano → deviano, entrano nei bunker, sparano raffiche.
9. **EXPLOSIONS / BARRELS / PICKUPS** — `explode`, distruzione casse/barriere, danno ai bunker, bonus a terra, `supplyDrop`.
10. **GAME FLOW + HUD** — ondate, radar, HUD, menu, pausa, morte, editor dei tasti.
11. **TOUCH CONTROLS** ✅ — joystick, sguardo, tasti a schermo (testati con emulazione desktop, non su telefono vero).
12. **MULTIPLAYER (client)** 🔧 — lobby, avatar remoti, snapshot, eventi, morte co-op (vedi §9).
13. **MAIN LOOP / BOOT** — `frame()` (rAF + render) e `step(dt)` (logica, richiamabile anche nei test), avvio, `window.__game` (solo debug/test).

## 4. Stati e ciclo di gioco
`game.state`: `boot → menu → playing ⇄ paused → dead → (retry) playing`.
Stati extra in multiplayer: `down` (sei a terra, il mondo continua) e `paused` che non ferma la simulazione.
Ordine per `step(dt)` quando il mondo è vivo: `updatePlayer`/`updateWeapon` (solo `playing`) → nemici (host: IA vera; ospite: proxy) → `updateBolts` → `updatePickups` → `updateWaves` (solo host/solo) → timer (`after`) → `updateRemotes` + `mpTick` (se online) → `updateHud`, poi effetti; `frame()` fa `step` + `composer.render()`.
Ondata completata ⇒ `restoreBunkers`, `restoreBreakables`, rifornimenti in 2 bunker, armatura nelle ondate pari, barili rigenerati.

## 5. Sistemi di gioco
- **Salute e protezioni** (`hurt`): armatura (3 livelli: −15/−30/−45%) → scudo energetico (+25 per livello, max 50–125) → PS.
- **Scudo balistico** (arma 4): integrità `rsHp` 200, rigenera 40/s dopo 3 s senza colpi, rotto a 0 (torna attivo al 25%).
  - Alzato (clic destro / tasto Scudo): copre il 90% del corpo davanti (piedi scoperti). Non alzato: sulla schiena (spalle–fianchi).
  - Logica in `shieldBlock()`/`shieldHit()`; i nemici mirano dove lo scudo non copre (`aimAt`).
- **Bonus a terra**: medikit, scudo energetico, adrenalina (12 s), armatura, munizioni.
- **Distruzione**: casse e barriere cadono con le esplosioni; i bunker crollano alla 3ª esplosione interna (`bunkerHit` → `collapseBunker`), non con le armi.
- **Esplosioni**: danno ridotto se c'è un muro in mezzo (35%) o lo scudo davanti/dietro (40%).

## 6. Input
- **PC**: tastiera + mouse con pointer lock. Tasti rimappabili (menu *Comandi*), 2 slot per azione, salvati in `localStorage` (`up_keys`). Default: WASD, Q corsa, Shift/C abbassarsi, Spazio salto, R ricarica, 1-4 armi, clic sx fuoco, clic dx mira/scudo.
- **Telefono** 🔧 (`TOUCH` = `pointer:coarse` oppure `?touch`): niente pointer lock.
  - Joystick flottante a sinistra (spinto al massimo = corsa), trascinamento a destra = sguardo.
  - Pulsanti: fuoco (tenuto), mira/scudo (on/off), salto, giù (on/off), ricarica, armi 1-4, pausa.
  - Stato virtuale in `tj` (`x,y,sprint,jump,crouch`) letto da `updatePlayer`; `mouse.l/r` pilotati dai pulsanti.
  - Avvio: schermo intero + blocco orizzontale (dove supportato), qualità *bassa*, pausa in verticale o se la pagina va in background.

## 7. Persistenza e parametri
- `localStorage`: `up_best` (record), `up_keys` (tasti).
- URL: `?nolock` (senza pointer lock, per test), `?touch` (forza i controlli touch).
- `window.__game`: stato e funzioni esposte per i test automatici.

## 8. Test
Nessuna suite automatica nel repo. Le verifiche si fanno nel browser pilotando `window.__game` (server statico + `?nolock`). Con il pannello browser nascosto `requestAnimationFrame` si ferma.

## 9. Multiplayer

Obiettivo: partite cooperative online con lobby, giocatori misti PC/telefono, il leader avvia.
Hosting scelto: **Render** (Web Service Node con WebSocket; Vercel non supporta WebSocket persistenti).

| Passo | Contenuto | Stato |
|---|---|---|
| 1 | Controlli touch + layout telefono | ✅ |
| 2a | Server: stanze con codice, ingresso, avvio del leader, ponte messaggi, deploy Render | ✅ test automatici (`npm test`) |
| 2b | Lobby nel client (crea/unisciti, elenco giocatori, Avvia solo per il leader) | 🔧 scritta, test a due client in corso |
| 3 | Sincronizzazione co-op host-authoritative | 🔧 scritta, test a due client in corso |

### 9.1 Server (`server/server.js`)
- HTTP: `/` serve **solo** `index.html`, `/health` per Render; tutto il resto 404.
- WebSocket su `/ws` (controllo `Origin`, o `ALLOWED_ORIGINS`), messaggi JSON max 16 KB, 120 msg/s per connessione.
- Stanza: codice di 4 lettere, massimo 4 giocatori, stato `lobby` → `playing`. Non si entra a partita iniziata.
- Il **leader** (id 1) avvia. Se il leader esce la stanza si chiude (la simulazione è nel suo browser, non si può migrare). Le stanze scadono dopo 6 ore.
- Keep-alive con ping ogni 30 s (i proxy chiudono le connessioni mute).

| Client → server | Effetto |
|---|---|
| `{t:'create',name}` | crea la stanza → `joined` |
| `{t:'join',code,name}` | entra → `joined`; gli altri ricevono `players` |
| `{t:'start'}` | solo leader → tutti ricevono `start` (con `seed`) |
| `{t:'msg',to,data}` | ponte in partita: `to` = `'host'` \| `'all'` \| id; il destinatario riceve `{t:'msg',from,data}` |
| `{t:'leave'}` / `{t:'ping'}` | esci / `pong` |

Server → client: `joined`, `players`, `start`, `msg`, `closed` (`reason`: `host`/`scaduta`), `error` (`msg`), `pong`.

### 9.2 Deploy su Render
1. Il progetto va su un repository GitHub (la cartella `ultimo-presidio/` è la radice del repo).
2. Su Render: *New → Blueprint* sul repo (usa `render.yaml`) oppure *New → Web Service* con build `npm install` e start `node server/server.js`.
3. Il gioco sarà su `https://<nome>.onrender.com` (il WebSocket usa `wss://` sullo stesso indirizzo).
4. Piano gratuito: il servizio si addormenta dopo ~15 min senza traffico (primo accesso lento). Per averlo sempre acceso serve un piano a pagamento. Verificare prezzi e limiti sul sito di Render.

### 9.3 Modello di rete (client)
**Il leader simula, gli ospiti rispecchiano.** Il server non sa nulla del gioco (§9.1).
- **Ospite → leader** (messaggio `p`, 20 Hz): stato del giocatore `[x,y,z,yaw,pitch,arma,flag,accovacciato,hp]` + eventi accodati: `h` colpo a drone/soldato/barile (id, danno, direzione), `t` richiesta di raccogliere un bonus, `tr` traccia di sparo, `dn` sono a terra.
- **Leader → tutti** (messaggio `s`, 15 Hz): snapshot con ondata/punteggio/nemici rimasti, droni `[id,tipo,x,y,z,yaw,morente]`, soldati, proiettili nemici, bonus `[id,tipo,x,y,z,keep]`, tutti i giocatori, bitmap del mondo (casse, barili, stato dei bunker) ed eventi: `b` esplosione, `ban` banner, `sh` sparo nemico, `wd` ondata finita, `tr` traccia.
- **Eventi diretti** (`e`, subito): `ph` un proiettile ti ha colpito (lo applichi tu con scudo/armatura/scudo balistico), `gv` bonus assegnato, `rv` rianimato, `ov` fine partita.
- **Ognuno applica il danno al proprio giocatore**: salute, scudo, armatura e scudo balistico restano locali. Il mondo (nemici, bonus, distruzioni) è deciso solo dal leader.
- **Proxy**: sugli ospiti `drones` e `npcs` contengono solo copie visive che inseguono lo snapshot; i colpi dell'ospite passano da `dealDrone/dealSoldier/dealBarrel` → evento `h` al leader.
- **Bersaglio dei nemici** (`pickTarget` → `TGT`): il giocatore vivo più vicino, locale o remoto.
- **Esplosioni**: `explodeFx` (effetti + danno al giocatore locale, su tutti i client) e `explode` (solo leader: danno al mondo + evento `b` agli ospiti).
- **Morte**: a terra finché non arriva l'ondata successiva (rianimazione a 60 PS); tutti a terra = fine partita. Se il leader esce, la partita finisce per tutti.
- **Pausa**: in multiplayer non ferma il mondo; lo stato `paused` mostra solo il menu.
- Limiti noti: nessuna predizione/riconciliazione per gli ospiti (si muovono in locale e il leader si fida), nessuna migrazione del leader, danno agli ospiti con la latenza dell'evento `ph`, entrata in corso di partita non supportata.
