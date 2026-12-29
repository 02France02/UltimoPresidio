# Architettura — Ultimo Presidio

> Documento vivo: va aggiornato a ogni modifica. Versione descritta: **v0.11** (menu nel visore, VR rivista, modalità nemici e difficoltà, home da gioco, NPC più fluidi).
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
- **Qualità**: alta/media/bassa (`QUAL`). Sul telefono i livelli usano la densità di pixel reale (fino a 2x in *alta*, 1.5x in *media*, 1.15x in *bassa*) più un passaggio **FXAA** contro i bordi seghettati, senza multisampling e con ombre piccole; il livello iniziale è *media* (nitida, senza bloom). Su PC i livelli restano 0.75x–1.5x con MSAA.
- **Pochi disegni**: `bakeWorld` unisce i materiali che differiscono solo per il colore (colore nei vertici, `matKey`/`tintMat`; uno shader modificato partecipa solo se dichiara `userData.sig`) e disegna le ombre del mondo con poche mesh apposite (`shadowOnly`). Gli oggetti fermi non ricalcolano le matrici: chi muove un figlio di `world` deve avere `userData.keep`.
- **Collider vicini**: `colNear(x,z)` (griglia di 4 m) per tutto ciò che chiede ogni fotogramma; l'elenco completo `colliders` solo per i raggi e le costruzioni.
- **Scaldata**: `warm()` compila tutto con un fotogramma in cui ogni oggetto è visibile; all'avvio `warmWait()` aspetta il driver senza bloccare la pagina. Ogni mappa ha sempre due luci puntiformi: con un numero diverso si ricompilerebbero tutti gli shader. Un materiale creato solo quando serve va aggiunto a `warmG`.
- **Telefono e visore**: ombra vicina a fotogrammi alterni, nemici oltre 28 m animati a metà passo, mappa e bussola disegnate a turno.

## 3. Struttura del modulo JS (`<script type="module">`)
Le sezioni sono marcate con commenti `/* ===== NOME */`, in quest'ordine:

1. **RENDERER / SKY+LIGHT / PROCEDURAL TEXTURES / MATERIALS** — scena, luci, texture, materiali `M.*`.
2. **WORLD** — pareti, container, cassa/barriere/barili, pali, hangar esterni, nuvole.
   - Collisioni: AABB in `colliders[]`; mesh colpibili in `solids[]`.
   - `breakable()` registra oggetti distruttibili (casse, barriere) in `breakables[]`.
   - `bunker()` costruisce 4 stanze agibili (porta + feritoie + tetto) in `bunkers[]`.
3. **PARTICLES / AUDIO / POST** — `PSys` (fumo, fuoco), decal, tracce, `SND.*`, composer.
4. **WEAPONS (view model)** — 6 armi in `W` (fucile, pistola, coltello, pompa, pistola+scudo, granate) come figli di `camera`; `inv[4]` dice quali sono equipaggiate; `shieldG` è la placca con vetro.
5. **PLAYER** — stato `player`, tasti configurabili `KB` / `down()`, `movePlayer`, `updatePlayer`, `hurt`.
6. **SHOOTING** — `shoot`, `hitscan` (mondo, droni, soldati con sfere di hit: testa ×2.5), ricarica, cambio arma.
7. **DRONES** — 3 tipi (ricognitore, cannoniera, kamikaze), IA di volo, bolt nemici (`bolts[]`).
8. **SOLDIERS** — fanti NPC a terra (`npcs[]`): camminano, strafano, si incastrano → deviano, entrano nei bunker, sparano raffiche; sangue (spruzzi + macchie a terra, `bloodSplat`); modello dettagliato in `buildSoldier`.
9. **EXPLOSIONS / BARRELS / PICKUPS** — `explode`, distruzione casse/barriere, danno ai bunker, bonus a terra, `supplyDrop`.
10. **GAME FLOW + HUD** — ondate, radar, HUD, menu, pausa, morte, editor dei tasti.
11. **TOUCH CONTROLS** ✅ — joystick, sguardo, tasti a schermo (testati con emulazione desktop, non su telefono vero).
12. **VR (Meta Quest / WebXR)** 🔧 — rig, controller, pannello al polso, ingresso/uscita dalla sessione (vedi §6).
13. **MULTIPLAYER (client)** 🔧 — lobby, avatar remoti, snapshot, eventi, morte co-op (vedi §9).
14. **MAIN LOOP / BOOT** — `frame()` (agganciato a `renderer.setAnimationLoop`, quindi vale anche in VR) e `step(dt)` (logica, richiamabile anche nei test), avvio, `window.__game` (solo debug/test).

## 4. Stati e ciclo di gioco
`game.state`: `boot → menu → playing ⇄ paused → dead → (retry) playing`.
Stati extra in multiplayer: `down` (sei a terra, il mondo continua) e `paused` che non ferma la simulazione.
Ordine per `step(dt)` quando il mondo è vivo: `updatePlayer`/`updateWeapon` (solo `playing`) → nemici (host: IA vera; ospite: proxy) → `updateBolts` → `updatePickups` → `updateWaves` (solo host/solo) → timer (`after`) → `updateRemotes` + `mpTick` (se online) → `updateHud`, poi effetti; `frame()` fa `step` + `composer.render()`.
Ondata completata ⇒ `restoreBunkers`, `restoreBreakables`, rifornimenti in 2 bunker, armatura nelle ondate pari, barili rigenerati.

## 5. Sistemi di gioco
- **Salute**: dopo 2 s senza essere colpiti (anche contro lo scudo balistico) la vita risale di 4 PS/s (`lastHurt` in `updatePlayer`).
- **Morte e respawn**: a 0 PS si va in stato `down` per 2 s (il mondo continua), poi `revivePlayer` riporta al punto di partenza con vita piena e 2 s di protezione (`invT`); si perdono scudo energetico e adrenalina, restano ondata, punteggio, armi e armatura. Non c'è più "missione fallita": il record si salva a ogni caduta. In co-op ognuno rientra da solo.
- **Modalità 1v1** (si sceglie alla creazione online, `room.mode = 'duel'`, massimo 2 giocatori, il server vuole 2 giocatori per avviare): **niente droni, soldati e ondate**. I due si sparano a vicenda (colpi hitscan contro le sfere dell'avatar, testa ×2.5), si usano granate, coltello e scudo; vince chi ha più eliminazioni allo scadere del tempo (parità = pareggio).
  - Il danno lo applica chi lo subisce (scudo/armatura/scudo balistico come sempre): chi spara manda `pv` al leader, che lo inoltra a chi è colpito (`pd`); `lastAtk` ricorda chi ti ha colpito per ultimo (anche con una granata, `owner` nell'evento `b`) e alla morte la vittima manda `kl`: il leader aggiorna `game.duel` (eliminazioni per id, negli snapshot come `ds`) e avvisa tutti (`dk`, messaggio nel feed).
  - Rientro dopo 2 s nel punto di partenza **più lontano dall'avversario** (`spawnAt`, 6 punti liberi); l'avversario non compare sul radar, ha l'avatar rosso e **nessun nome** (né sopra la testa né nel feed delle eliminazioni). Ogni ~18 s il leader fa comparire un bonus in un bunker (`duelTick`); le casse arma restano sulla mappa.
  - HUD: *Tu* / *Avversario* / *Cadute* al posto di Ondata / Ostili / Punti; riepilogo finale "Hai vinto / Hai perso / Pareggio".
- **Nemici e difficoltà** (da soli: *Impostazioni*; online: alla creazione, nella stanza `foes`/`diff`): nemici = droni e soldati / solo droni / solo soldati (`startWave` compone la coda di conseguenza); difficoltà facile/normale/difficile (`DIFF`: vita, danno, intervallo di fuoco, numero e precisione dei nemici, applicati con `dm()`).
- **Granate finite**: quando lanci l'ultima, lo slot sparisce (`dropGrenades`) e sale un'altra arma; riprendendo granate lo slot torna.
- **Soldati più fluidi**: passo in funzione del movimento relativo (avanti, indietro, passi laterali, `animSoldier`), rinculo del busto a ogni colpo, sussulto quando vengono colpiti, e `soldierDeath`: le ginocchia cedono, cadono nella direzione del colpo con un piccolo rimbalzo e poi affondano.
- **Durata partita** (`game.duration`, minuti scelti alla creazione: 5/10/15/20/30 o illimitata; predefinito 10): il tempo scorre sul leader/da soli (in pausa da soli si ferma), è nel HUD (`Tempo`) e negli snapshot (`tm`). Allo scadere `timeUp` mostra il riepilogo (ondata, nemici, punteggio, cadute, record) a tutti; il leader avvisa il server (`end`) che chiude gli ingressi.
- **Salute e protezioni** (`hurt`): armatura (3 livelli: −15/−30/−45%) → scudo energetico (+25 per livello, max 50–125) → PS.
- **Scudo balistico** (arma 4): integrità `rsHp` 200, rigenera 40/s dopo 3 s senza colpi, rotto a 0 (torna attivo al 25%).
  - Alzato (clic destro / tasto Scudo): copre il 90% del corpo davanti (piedi scoperti). Non alzato: sulla schiena (spalle–fianchi).
  - Logica in `shieldBlock()`/`shieldHit()`; i nemici mirano dove lo scudo non copre (`aimAt`).
- **Bonus a terra**: medikit, scudo energetico, adrenalina (12 s), armatura, munizioni.
- **Equipaggiamento (max 4)**: si parte con fucile d'assalto (slot 1), pistola (2) e coltello (3); il 4º slot è libero. **Pompa, scudo balistico e granate** si trovano in casse con una colonna di luce dentro i bunker (ricreate a ogni ondata se mancano) o cadono dai nemici (5% droni, 8% soldati). Qualunque arma può stare in qualunque slot (`inv[4]`).
  - Con uno slot libero l'arma a terra si prende da sola. Con **tutti e 4 gli slot pieni non si scambia più da solo**: avvicinandosi compare il suggerimento e si preme **T** (`takeWeapon`; sul telefono il pulsante *Prendi*): l'arma nello slot in cui ti trovi viene sostituita da quella a terra e la tua cade a terra con le sue munizioni (`p.w`).
  - Se l'arma è già tua si prendono solo munizioni. Tasti 1-4 e rotellina scorrono gli slot occupati. In multiplayer lo scambio passa dal leader (evento `sw`).
- **Scivolata**: sprint + accovacciati → slitta ~0.9 s con inerzia (cooldown 1.4 s), si può saltare per uscirne. Sul touch il tasto *Giù* mentre corri.
- **Granate** (slot 4): clic = lancio (parabola, rimbalzi sulle pareti, miccia 2.3 s, raggio 5.2 m). La simulazione è del leader (`grenades[]`, snapshot `gr`).
- **Coltello**: attacco a corto raggio (2.4 m, 55 danni, ×2.5 alla testa), niente munizioni.
- **Droni più deboli**: ricognitore 3.5, cannoniera 5.5 per colpo; esplosioni dei kamikaze 16/20, schianto 10/24.
- **Scudo balistico più coprente**: alzato copre il corpo davanti salvo gli ultimi ~5% (piedi), cono di ±75°; sulla schiena copre dai fianchi in su, cono di ±75°. Vale solo se lo scudo è nell'equipaggiamento (`hasShield()`); la barra grigia compare solo allora.
- **Strutture più fragili**: ogni esplosione contata su un bunker ne stacca 3 pezzi di muro (2 se esterna ma forte); alla 3ª crolla. Casse e barriere (≥4.5 m di raggio) cadono subito, i **container** d'acciaio reggono 2 esplosioni forti (≥5 m; ammaccature e polvere la prima volta) e trascinano quelli impilati.
- **Distruzione**: casse e barriere cadono con le esplosioni; i bunker crollano alla 3ª esplosione interna (`bunkerHit` → `collapseBunker`), non con le armi.
- **Esplosioni**: danno ridotto se c'è un muro in mezzo (35%) o lo scudo davanti/dietro (40%).

## 6. Input
- **PC**: tastiera + mouse con pointer lock. Tasti rimappabili (menu *Comandi*), 2 slot per azione, salvati in `localStorage` (`up_keys`). Default: WASD, Q corsa, Shift/C abbassarsi (Q + Shift/C = scivolata), Spazio salto, R ricarica, T prendi/scambia arma, 1-4 slot, clic sx fuoco/lancio/coltellata, clic dx mira/scudo.
- **Telefono** 🔧 (`TOUCH` = `pointer:coarse` oppure `?touch`): niente pointer lock.
  - Joystick flottante a sinistra (spinto al massimo = corsa), trascinamento a destra = sguardo. **Fuoco e Mira si possono anche trascinare**: tenendo premuto Fuoco e muovendo lo stesso dito la visuale ruota mentre si spara (e con Mira attiva si guarda e si mira insieme).
  - Pulsanti: fuoco (tenuto), mira/scudo (on/off), salto, giù (on/off, con scivolata se corri), ricarica, *Prendi* (compare solo vicino a un'arma da scambiare), slot 1-4, pausa.
  - **Layout personalizzabile**: *Layout pulsanti* (menu o pausa) apre l'editor: si trascinano i pulsanti dove si vuole, un cursore regola la dimensione, *Ripristina* torna ai valori base. Salvato in `localStorage` (`up_tl`) come frazioni dello schermo.
  - Stato virtuale in `tj` (`x,y,sprint,jump,crouch`) letto da `updatePlayer`; `mouse.l/r` pilotati dai pulsanti.
  - Avvio: schermo intero + blocco orizzontale (dove supportato), qualità *bassa*, pausa in verticale o se la pagina va in background.

### Pausa, abbandono e inviti
- **Pausa** (Esc, o il pulsante II sul telefono; anche da a terra in co-op): *Riprendi*, **Impostazioni** (`#setm`: da qui solo quelle di gioco, dal menu anche nemici/difficoltà/durata), **Schermo intero** (solo telefono, sotto Riprendi; stesso pulsante nel menu principale; `toggleFullscreen`, con blocco orizzontale; su iPhone Safari non esiste l'API: avviso con il trucco *Aggiungi alla schermata Home*, e le meta tag `apple-mobile-web-app-capable` la fanno partire a tutto schermo da lì), *Aggiungi giocatore* (solo online), *Comandi*, *Leggenda*, **Abbandona partita**.
- **Abbandona partita** chiede conferma e torna al menu (`quitToMenu`): da soli perde i progressi, da ospite lascia la squadra (gli altri continuano, il suo avatar sparisce), da leader chiude la partita per tutti.
- **Aggiungi giocatore** mostra il codice stanza e un link `…/?room=CODICE` (copia / condividi): chi lo apre trova la lobby con il codice già inserito, scrive il nome e preme *Unisciti*. Lo stesso pulsante *Copia link invito* c'è in lobby.

### Menu principale
Sotto *Inizia missione* e *Multiplayer* ci sono due sezioni ben visibili, e l'elenco dei tasti compare solo lì dentro (stessi due pulsanti anche in pausa):
- **Comandi** (`#keysm`): rimappatura dei tasti (PC) e, sul telefono, *Layout pulsanti*.
- **Leggenda** (`#legm`): movimento, mouse, scivolata, slot, prendi/scambia, bonus, equipaggiamento, bunker, scudo.

### VR – Meta Quest 3 (WebXR) 🔧
Si gioca dal browser del Quest all'indirizzo https del gioco (WebXR richiede https; Render lo fornisce). Il pulsante **Entra in VR** compare in menu e in pausa solo se `navigator.xr` supporta `immersive-vr`.
- **Il menu è nel visore** (`vrUI`, `uiOpen/uiDraw/vrUiUpdate`): un pannello 2×1.25 m di fronte a te (canvas 1280×800), il controller destro è il puntatore (raggio azzurro), il grilletto destro clicca. Schermate: *Menu* (Inizia missione → *Prima della missione* con nemici/difficoltà/durata e Avvia; Multiplayer, Impostazioni, Comandi, Esci dalla VR), *Impostazioni* (nemici, difficoltà, durata: gli stessi valori del menu piatto) e *Audio, comfort e vibrazione* (`set2`: volume, rotazione a scatti `SET.snap`, vignettatura `SET.vig`, vibrazione `SET.hapt`; salvati in `up_vr`), *Multiplayer* (crea coop/1v1, tastiera di lettere per il codice, lobby con elenco giocatori e *Avvia*), *Pausa* (Y in partita: Riprendi, Comandi, Abbandona, Esci), *Conferma* e *Fine partita*. Entrando in VR dal menu non parte nulla: si sceglie. Il raggio `uiRay` è `transparent:true`: gli oggetti opachi si disegnano prima della cupola e ne verrebbero coperti. La mano sinistra (`vrHand`: guanto + avambraccio via `fist`) è figlia del controller sinistro, indipendente dall'arma. Una cupola scura (`vrBack`, segue la testa) nasconde l'arena in menu/fine partita e la attenua in pausa. In stato `menu` `uiOpen` riposiziona ogni volta rig (0,0,36) e pannello: serve dopo `quitToMenu()`, che sposta il rig mentre il pannello è già aperto.
- **Rig**: `camera` è figlia di `rig`; il rig segue `player.pos` (`local-floor`). `player.yaw/pitch` derivano dalla testa (movimento, scudo e avatar online guardano dove guardi). Ci si abbassa **davvero**: `crouchT` deriva dall'altezza della testa (nessun tasto, nessuna scivolata); si corre spingendo lo stick a fondo.
- **Comandi** (tutti i comandi del PC sui controller, tranne accovacciarsi e correre): stick sinistro movimento; stick destro ←/→ rotazione a scatti di 30°, ↑/↓ cambia slot; grilletto destro fuoco/lancio/coltello; **grip (una mano qualsiasi) = mira, o alza lo scudo**; A salta; B ricarica; X arma successiva; grilletto sinistro prendi/scambia; Y menu di pausa.
- **Arma a una mano**: in VR la mano di appoggio dei modelli (`w.lh`, sotto il paramano del fucile e sulla pompa del fucile a pompa) è nascosta: si impugna con il solo controller destro; con due mani vicine la mira si stabilizza comunque. I suggerimenti a schermo (`hintKey`) nominano i pulsanti del dispositivo in uso: *B* e *grilletto sinistro* in VR, *RIC.* e *PRENDI* sul telefono, il tasto configurato sul PC.
- **Arma**: `vm` sul controller destro, scala per arma (`W[i].vrs`: pistola 1.15, fucile 0.72, coltello 1.5...); `aimRay` prende origine e direzione dal controller. **Una sola mano**: `vm` ha sempre l'orientamento del controller destro (la presa a due mani con aggancio alla mano sinistra è stata rimossa, v0.16). Con la mira (grip) compare un **mirino laser** (`vrLaserUpdate`).
- **Scudo**: placca grande (×1.15) tenuta a 42 cm davanti agli occhi, con il piccolo vetro a livello degli occhi, e il **braccio che si allunga in avanti** (`vrArm`) quando lo alzi.
- **Realismo** analizzato e aggiunto: vibrazione dei controller (sparo per arma, danno, esplosioni per distanza, scudo colpito), audio spazializzato HRTF (`aOut`), vignettatura di comfort mentre ci si muove o si ruota, mirino laser, due mani sul fucile, altezza reale della testa per la sagoma, pannello al polso (`vrHud`) con vita/scudi/arma/slot/radar/messaggi e lampo rosso quando si è colpiti. Ancora da fare: ricarica fisica, mani tracciate (hand tracking), audio 3D completo (davanti/dietro) e collisioni con il movimento reale nella stanza.
- **Grafica**: livello `vr` (1× risoluzione, MSAA sul layer XR perché il renderer è creato con `antialias` fuori dai telefoni, ombre 2048, foveation .25, niente post-processing; il tone mapping resta quello del renderer).
- Non provata su un visore reale.

### Impostazioni di gioco (PC e telefono)
Pannello `#setm`, aperto dal menu principale o dalla pausa; ogni valore si applica **subito** e si salva in `localStorage` (`up_set`, più `up_foes/up_diff/up_dur/up_quality`): sensibilità (`sens`, mouse e touch), sensibilità in mira (`SET.ads`, quanto si riduce con ADS), campo visivo (`SET.fov`, base del FOV in `updatePlayer`), volume generale (`masterG`), inverti asse verticale, mostra mirino, mostra FPS (`#fpsb`) e qualità grafica (`applyQuality`). Dalla pausa il gruppo *Partita* (nemici, difficoltà, durata) è nascosto perché vale solo all'avvio.

## 7. Persistenza e parametri
- `localStorage`: `up_best` (record), `up_keys` (tasti), `up_name` (nome in lobby), `up_tl` (layout dei pulsanti touch).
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
| 2b | Lobby nel client (crea/unisciti, elenco giocatori, Avvia solo per il leader) | ✅ provata con 4 pagine in Chrome |
| 3 | Sincronizzazione host-authoritative, tutte le modalità | ✅ provata con 4 pagine in Chrome, anche con 150 ms di latenza |

### 9.1 Server (`server/server.js`)
- HTTP: `/` serve **solo** `index.html`, `/health` per Render; tutto il resto 404.
- WebSocket su `/ws` (controllo `Origin`, o `ALLOWED_ORIGINS`), messaggi JSON max 32 KB, 240 msg/s per connessione (oltre, il collegamento viene chiuso). Un messaggio costruito male viene scartato senza fermare il server.
- Stanza: codice di 4 lettere, massimo 4 giocatori, stato `lobby` → `playing`. Si può entrare anche a partita iniziata (fino a 4): il server manda subito `start` al nuovo arrivato, che si allinea con gli snapshot del leader.
- Il **leader** (id 1) avvia. Se il leader esce la stanza si chiude (la simulazione è nel suo browser, non si può migrare). Le stanze scadono dopo 6 ore.
- Keep-alive con ping ogni 30 s (i proxy chiudono le connessioni mute).

| Client → server | Effetto |
|---|---|
| `{t:'create',name,dur,mode,map,mission,foes,diff}` | crea la stanza (`dur` = minuti 0-60, 0 illimitata; `mode`: identificatore di `MODES`, `duel` = max 2, gli altri max 4; `map`, `mission` identificatori) → `joined` |
| `{t:'join',code,name}` | entra → `joined` (+ `start` se la partita è già in corso); gli altri ricevono `players` |
| `{t:'start'}` | solo leader → tutti ricevono `start` (con `seed`) |
| `{t:'msg',to,data}` | ponte in partita: `to` = `'host'` \| `'all'` \| id (un ospite può scrivere solo a `'host'`); il destinatario riceve `{t:'msg',from,data}` |
| `{t:'end'}` | solo leader: tempo scaduto, la stanza non accetta più ingressi |
| `{t:'leave'}` / `{t:'ping'}` | esci / `pong` |

Server → client: `joined`, `players`, `start`, `msg`, `closed` (`reason`: `host`/`scaduta`), `error` (`msg`), `pong`.

### 9.2 Deploy su Render
1. Il progetto va su un repository GitHub (la cartella `ultimo-presidio/` è la radice del repo).
2. Su Render: *New → Blueprint* sul repo (usa `render.yaml`) oppure *New → Web Service* con build `npm install` e start `node server/server.js`.
3. Il gioco sarà su `https://<nome>.onrender.com` (il WebSocket usa `wss://` sullo stesso indirizzo). La regione è Francoforte (`render.yaml`). Ogni push su `main` fa ripartire il deploy da solo.
4. Piano gratuito: il servizio si addormenta dopo ~15 min senza traffico (primo accesso lento). Per averlo sempre acceso serve un piano a pagamento. Verificare prezzi e limiti sul sito di Render.

### 9.3 Modello di rete (client)
**Il leader simula, gli ospiti rispecchiano.** Il server non sa nulla del gioco (§9.1).
- **Ospite → leader** (messaggio `p`, 20 Hz): stato del giocatore `[x,y,z,yaw,pitch,arma,flag,accovacciato,hp]` + eventi accodati: `h` colpo a drone/soldato/barile (id, danno, direzione), `pv` colpo a un giocatore (1v1), `kl` eliminazione subita (1v1), `t` richiesta di raccogliere un bonus, `thr` lancio di granate e razzi (tipo, posizione, velocità), `sk` abilità, `tr` traccia di sparo, `dn` sono a terra.
- **Leader → tutti** (messaggio `s`, 15 Hz): snapshot con ondata/punteggio/nemici rimasti, droni `[id,tipo,x,y,z,yaw,morente]`, soldati, proiettili nemici, bonus `[id,tipo,x,y,z,keep]` (anche le casse arma), granate `gr`, tutti i giocatori (flag: vedi Avatar), bitmap del mondo (casse/container, barili, stato dei bunker e pezzi di muro staccati `c`) ed eventi: `dk` eliminazione (1v1), `b` esplosione (con il proprietario della granata), `ban` banner, `sh` sparo nemico, `wd` ondata finita, `tr` traccia.
- **Eventi diretti** (`e`, subito): `pd` danno da un giocatore (1v1), `ph` un proiettile ti ha colpito (lo applichi tu con scudo/armatura/scudo balistico), `gv` bonus assegnato, `rv` rianimato, `ov` fine partita.
- **Ognuno applica il danno al proprio giocatore**: salute, scudo, armatura e scudo balistico restano locali. Il mondo (nemici, bonus, distruzioni) è deciso solo dal leader.
- **Proxy**: sugli ospiti `drones` e `npcs` contengono solo copie visive che inseguono lo snapshot; i colpi dell'ospite passano da `dealDrone/dealSoldier/dealBarrel` → evento `h` al leader.
- **Avatar** (`78-avatars.js`): soldato del Presidio con l'arma vera (`tpGun` unisce i pezzi del modello in una mesh), mosso da `infAnim`/`soldierDeath`. Flag dello stato: 1 scudo alzato, 2 rotto, 4 vivo, 8 ha lo scudo, 16 mira, 32 ricarica, 64 lancio, 128 coltellata.
- **Torretta in 1v1**: sul client di chi la mette è `team 'a'`, su quello dell'avversario `'e'`; conta `n.owner`.
- **Scheda nascosta**: senza fotogrammi il gioco avanza con i messaggi ricevuti (`hiddenStep`). Se il telefono del leader si blocca del tutto, il mondo si ferma.
- **Controlli**: gli ospiti ascoltano solo il leader; il leader verifica numeri, indici e distanze (massimo 60 eventi per messaggio, 12 lanci in volo a testa).
- **Traffico misurato** (4 giocatori, tutti i tipi di nemici, due boss, fuoco continuo): leader ~36 KB/s in uscita, snapshot mediano 2,3 KB, massimo 2,9 KB; ospite ~2 KB/s.
- **Bersaglio dei nemici** (`pickTarget` → `TGT`): il giocatore vivo più vicino, locale o remoto.
- **Esplosioni**: `explodeFx` (effetti + danno al giocatore locale, su tutti i client) e `explode` (solo leader: danno al mondo + evento `b` agli ospiti).
- **Morte**: ognuno rientra da solo dopo 2 s (vedi §5); la partita finisce allo scadere del tempo o se il leader esce.
- **Pausa**: in multiplayer non ferma il mondo; lo stato `paused` mostra solo il menu.
- Limiti noti: nessuna predizione/riconciliazione per gli ospiti (si muovono in locale e il leader si fida), nessuna migrazione del leader, danno agli ospiti con la latenza dell'evento `ph`.
