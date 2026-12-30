# Architettura — Ultimo Presidio

> Documento vivo: va aggiornato a ogni modifica. Versione descritta: **v1.6**.
> Se questo testo e il codice non dicono la stessa cosa, ha ragione il codice.

## 1. Panoramica e costruzione

Sparatutto in prima persona da browser (Three.js 0.160). Gira su PC, telefono (touch), Meta Quest (WebXR) e online fino a 4 giocatori.
Tutto è generato dal codice: nessun file immagine, modello o audio. L'unica dipendenza del gioco è Three.js, scaricato da jsdelivr (`importmap`). Le dipendenze del server sono `ws` e `pg` (Postgres, per gli account).

Storia: la compagnia militare **Corvo Nero** ha rubato **ORACOLO**, l'IA che comanda i droni. Il **Presidio** (operatore *Falco*, comandante *Vega*, tecnico *Bit*) la insegue in quattro mappe.
Scelta dell'utente sull'audio: niente musica e niente ronzii continui. Solo ambiente discreto, spari ed effetti.

Giro di costruzione:

1. Si modifica `src/`.
2. `npm run build` (cioè `node build.js`) controlla la sintassi e scrive un solo `index.html`.
3. `index.html` va rigenerato **e committato**. Così il gioco si apre con un doppio clic e il deploy non ha passi di costruzione.

`node build.js uscita.html` costruisce in un altro file senza toccare `index.html`. Non si modifica mai `index.html` a mano.

| Fuori da `src/` | Ruolo |
|---|---|
| `index.html` | Il gioco costruito (HTML, CSS e un solo modulo JS) |
| `build.js` | Unisce `src/` dentro `src/page.html` |
| `server/server.js` | Serve `index.html` e gestisce le stanze (WebSocket `/ws`) |
| `server/accounts.js` | Account e progressi (`/api/*`), archivio Postgres |
| `server/supabase-ca.crt` | Certificato radice pubblico di Supabase, per verificare la connessione al database |
| `server/test.js` | Test automatici del server |
| `package.json`, `package-lock.json` | Script `start`, `build`, `test`; dipendenze `ws` e `pg` |
| `render.yaml` | Deploy su Render |
| `README.md`, `LEGGIMI.txt` | Presentazione e istruzioni per chi gioca |
| `ARCHITETTURA.md`, `CHANGELOG.md` | Questo documento e lo storico |

## 2. I sorgenti

`build.js` unisce, in ordine di nome, tutti i `.js`, i `.css` e gli `.html` di `src/`.

### 2.1 JavaScript (`src/js/`)

| File | Ruolo |
|---|---|
| `10-core.js` | Import, utilità, `TOUCH`, `MP`, `VR`, `NETH/NETA`, `spawnAt` |
| `12-renderer.js` | Renderer, scena, camera, `offXR` |
| `14-sky.js` | Cielo, luci, ambiente delle mappe (`ENV0`, `applyEnv`) |
| `16-textures.js` | Texture procedurali |
| `18-materials.js` | Materiali `M.*` |
| `20-world.js` | Mondo, collisioni, distruttibili, `loadMap`, `bakeWorld` |
| `21-map-kit.js` | Pezzi condivisi dalle mappe (`KIT`) |
| `22-map-deposito.js` | Mappa Deposito 7 |
| `23-city.js` | Kit notturno di città: luce cotta, facciate, strade bagnate, neon |
| `24-map-citta.js` | Mappa Porto Vecchio |
| `26-map-artico.js` | Mappa Base Artica |
| `27-map-strade.js` | Mappa Quartiere Vecchio (riusa gli aiuti di `24-map-citta.js` con `MAPS.citta.build(true)`) |
| `28-map-deserto.js` | Mappa Raffineria |
| `30-particles.js` | Particelle (fumo, fuoco, scintille) |
| `31-wreck.js` | Pezzi distruttibili: stadi, crepe, detriti, fortini, ricostruzione, stato in rete |
| `32-audio.js` | Audio Web Audio, suoni e ambiente (`setAmbience`) |
| `34-post.js` | Post-processing, livelli di qualità, risoluzione automatica |
| `36-weather.js` | Pioggia, neve, polvere |
| `38-nav.js` | Navigazione a terra (`navDir`) |
| `39-weapon-kit.js` | Pezzi per i modelli delle armi: materiali, mani, mirini |
| `40-weapons.js` | Tabella armi `W`, modelli, accessori `ATT`, icone |
| `41-weapons-new.js` | Modelli delle undici armi della v1.5, chiamati dalla tabella `W` |
| `42-player.js` | Giocatore, tasti `KB`, `MOD`, scudo balistico, movimento, `hurt`, bersaglio dei nemici |
| `44-shooting.js` | Spari, colpi, ricarica, cambio arma |
| `48-unit-rig.js` | Scheletri di soldati, robot e droni (un disegno per unità) |
| `49-body-kit.js` | Persone: superfici morbide (`surf`, `tube`, `slab`, `band`, `pad`, `strap`), anatomia, teste, mani |
| `50-drones.js` | Droni (`DT`), difficoltà, proiettili nemici |
| `51-soldier-look.js` | Aspetto e animazione dei soldati |
| `52-soldiers.js` | Unità a terra: regole, tattica, `spawnSoldier`, `damageSoldier` |
| `53-foe-fx.js` | Effetti nemici: lanci, avvisi a terra, suoni |
| `54-soldier-kinds.js` | Tipi speciali di nemici e composizione delle ondate |
| `55-boss-titano.js` | Boss Titano |
| `55-gunship.js` | Bombardiere e boss Falcone |
| `56-explosions.js` | Esplosioni e barili |
| `57-grenades.js` | Granate, fumogeni, accecanti, razzi; granata rapida |
| `58-pickups.js` | Bonus e armi a terra, casse nei bunker |
| `59-places.js` | Griglia delle zone calpestabili per modalità, missioni e bot |
| `60-modes.js` | `MODES`: Sopravvivenza, Squadre contro, Dominio, Duello; `game.ob` |
| `61-a-oracolo.js`, `61-b-assedio.js`, `61-c-corvo.js` | Dati delle 18 missioni, una campagna per file |
| `61-missions.js` | Formato dei dati, `CAMPAIGNS`, `MISSIONS`, testi dei dischi di intel |
| `62-hud.js` | HUD, radar, icone |
| `63-objectives.js` | Motore della campagna, radio, intel |
| `64-flow.js` | `game`, avvio partita, morte, impostazioni, tasti, Guida |
| `65-props.js` | Oggetti degli obiettivi (cerchi, console, cariche) da `game.ob` |
| `65-tactics.js` | Astuzia: guardie, allarme, opportunità, telecamera |
| `65-vests.js` | Corazze acquistabili: dati (`VESTS`), modelli, `wearVest` |
| `66-profile.js` | Profilo, classi, abilità, XP, medaglie, premi |
| `67-endscreen.js` | Schermata di fine partita |
| `68-markers.js` | Indicatori degli obiettivi |
| `69-menus.js` | Menu principale: Campagna, Gioca, Armeria, Classi, Profilo, stanza online |
| `70-touch.js` | Comandi touch, aiuto alla mira, fuoco automatico, disposizione pulsanti |
| `71-account.js` | Account: accesso, invio e unione dei progressi |
| `78-avatars.js` | Gli altri giocatori: corpo, arma, animazione |
| `80-mp.js` | Rete lato client, lobby, rientro, abbandono |
| `85-vr.js` | Visore: rig, controller, pannello al polso, menu nel visore |
| `90-loop.js` | Ciclo principale (`frame`, `step`) |
| `95-boot.js` | Avvio e `window.__game` |
| `96-boot-missions.js` | Accessi di prova per missioni e squadre |
| `97-boot-grafica.js` | Accessi di prova per la grafica |

### 2.2 CSS e HTML

| File | Ruolo |
|---|---|
| `src/page.html` | Guscio della pagina: meta, `importmap`, segnaposto `/*CSS*/`, `<!--HTML-->`, `/*JS*/` |
| `src/css/10-hud.css` | HUD |
| `src/css/20-menus.css` | Menu e schermate |
| `src/css/30-touch.css` | Pulsanti a schermo |
| `src/html/10-hud.html` | Canvas e HUD |
| `src/html/20-menus.html` | Menu principale, pausa, fine partita |
| `src/html/30-touch.html` | Comandi touch |
| `src/html/40-panels.html` | Multigiocatore, inviti, abbandono, Impostazioni, Guida, Comandi, caricamento |

## 3. Regole dell'ambito unico

- Tutti i js diventano **un solo modulo**: niente `import`/`export` tra file, e i nomi globali devono essere unici.
- A livello superiore si usa solo ciò che è definito nei file precedenti. Dentro le funzioni si può usare tutto.
- Gli `import` di Three.js stanno nei file `10-core.js` e `39-weapon-kit.js`.
- Commenti brevi, in inglese. Testi di gioco in italiano.
- Il testo che arriva da altri giocatori non va inserito come HTML (vedi `esc` e `plainLines`).

## 4. Ciclo e stati di gioco

`game.state`: `boot → menu → playing ⇄ paused`, poi `down` (a terra) e `dead` (partita finita).

- `down` dura 2 secondi, poi `revivePlayer`. Il mondo continua.
- `paused` ferma il mondo solo da soli. Online il mondo continua.

`frame()` è agganciato a `renderer.setAnimationLoop`, quindi vale anche in VR. Chiama `step(dt)` (la logica) e poi disegna: `composer.render()` sullo schermo, `renderer.render` nel visore.
Ordine di `step`: tempo di partita, giocatore e arma, droni e soldati (IA sul leader, copie sugli ospiti), proiettili, granate, bonus, `MODES[game.mode].tick` (solo leader), timer `after`, rete, HUD, indicatori, effetti.
Online, una scheda nascosta avanza con i messaggi ricevuti (`hiddenStep`).

Flusso di avvio: la scelta da soli sta in `game.sel={mode,map,mission}`, online nella stanza (`MP.room`). `startGame()` carica la mappa, chiama `resetGame()` e poi `MODES[..].start()`.

## 5. Contratti

| Cosa | Contratto |
|---|---|
| **Mappa** | `MAPS.id={id,name,desc,b,seed,spawn,pts,env,build()}`. `b` è il semilato dell'arena (41–58), terreno a y=0. `spawn[0]` partenza della squadra, `spawn[1]` base avversaria, poi altri 4 punti. `pts`: `A B C` (zone), `extract`, `hack1 hack2`, `bomb1 bomb2`, `boss`, `vip`. In `build()` si aggiunge a `world`, il caso si prende solo da `R()` (stessa mappa su ogni client), le cose animate hanno `userData.keep=true`. Collisioni solo AABB. Almeno 3 bunker: le casse arma usano i primi tre. Ogni parte che si rompe è un `piece(tipo,mesh,collider,o)` in `breakables`: l'indice è uguale su ogni client, quindi `build()` non deve creare pezzi diversi tra dispositivi. Vedi 6.9. Una mappa nuova aggiunge la sua tavolozza in `PAL_E` e `PAL_A` (51) e il colore in `MAPC` (85) |
| **Modalità** | `MODES.id={name,desc,start,tick,onKill,onDeath,spawn,timeUp,noFoes,noTime,noCrates,mapFor}`. Le esegue solo il leader (o il giocatore da solo). `onKill(by,u)`: `by` 0 = nessuno. Fine con `endMatch({win,h3,h1,html,stars})` |
| **Missione** | `{id,c,n,d,name,map,brief,objs,bonus:{k,v,t},xp,cr,steps}`: `c` campagna, `n` numero nella campagna, `d` difficoltà se diversa da `n`. `steps[].k`: `reach hack collect hold destroy boss exit protect plant hunt clear escort survive kill defuse rescue chase convoy use`. `bonus.k`: `quiet time vip intel nodeath`. Obiettivi solo di vicinanza o di fuoco: il tasto Prendi (`useKey`) serve anche per usare gli oggetti |
| **Unità a terra** | `ET.kind` e `spawnSoldier(kind,{team,x,z,y,hpK,hold,name,owner})`. `team`: `'e'` nemici, `'a'` alleati. `n.K` è il tipo, `n.fl` lo stato visibile che viaggia in rete |
| **Droni** | `DT.type` e `spawnDrone(type,{x,y,z,hpK})`. Comportamenti speciali: `D.upd`, `D.die`, `D.anim` |
| **Danno** | `damageSoldier(n,dmg,dir,head,by)` (`head`: 0 no, 1 testa normale, 2 letale, 3 da troppo lontano, ne servono due), `damageDrone(d,dmg,dir,by)`, `explode(pos,raggio,danno,src,owner)`. Dal giocatore locale si passa da `dealSoldier`/`dealDrone`, che gestiscono l'ospite |
| **Armi** | Voce di `W`: `id,short,name,cls,cost,auto,rpm,dmg,mag,res0,resMax,reload,spread,…`; `hs` = metri entro cui un colpo alla testa uccide un umano; extra `melee, grenade, shield, scope, burst, pellets, spd`. `inv[4]` sono i 4 slot (-1 = vuoto). I nuovi id si aggiungono in coda |
| **Accessori** | `ATT={sight,muzzle,mag,grip}`. Compatibilità in `attFits`, effetti in `applyAtt`. Posseduti in `PROF.attOwn`, montati in `PROF.att` |
| **Classi** | `CLASSES.id={name,lv,desc,prim,kit,perks,mod,skill}` e `SKILLS.id={name,cd,dur,desc}`. `applyClass()` riempie `MOD`, `loadout()` dà i 4 id, `useSkill()` attiva |
| **Profilo** | `PROF={v,xp,lvl,cr,own,upg,att,attOwn,vest,vests,cls,clsXp,kits,done,stats,wk,med}`. Ogni campo letto viene controllato |
| **Obiettivo** | L'HUD legge solo `game.ob` (`obNew()`): `t,s,p,a,b,g,boss,m,r,o,sp,lv,sd`. Viaggia negli snapshot: tenerlo piccolo |
| **Eventi di rete** | `NETH.nome(from,…)` ospite → leader, con `mpToHost`. `NETA.nome(…)` leader → ospiti, con `mpEv`, `mpAll`, `mpDirect`. Argomenti JSON; chi riceve li controlla |
| **Ambiente** | `MAP.env` cambia solo ciò che differisce da `ENV0`: sole o luna, cielo (`night`), nebbia, colori, meteo. `applyEnv(env)` lo applica. Meteo (`WTH`): nessuno, `rain`, `snow`, `dust`. Audio d'ambiente (`AMBS`): `wind, snow, desert, city, borgo, rain` |

Le mappe: `deposito` (Deposito 7, scalo container al tramonto), `citta` (Porto Vecchio, notte di pioggia), `artico` (Base Artica, alba fredda), `deserto` (Raffineria, mezzogiorno), `strade` (Quartiere Vecchio, centro storico di pomeriggio, la più piccola).

## 6. Sistemi di gioco

### 6.1 Salute e protezioni

| Cosa | Valore |
|---|---|
| Vita | 100, modificata dalla classe (`MOD.hp`) |
| Rigenerazione | 8 PS/s dopo 2 s senza colpi, per `MOD.regen` (Supporto 1,6) |
| Ordine del danno (`hurt`) | corazza, piastre e resistenza (si moltiplicano, `armCut`), poi scudo energetico, poi vita |
| Piastre (a terra, `player.armor`) | 3 livelli: −15%, −30%, −45%; si perdono a fine partita |
| Corazza (comprata, `PROF.vest`) | vedi tabella sotto; vale in ogni modalità tranne il duello |
| Scudo energetico | massimo 50 + 25 per livello di piastre + scudo della corazza; all'inizio e a ogni rientro vale quanto dà la corazza; il bonus Scudo dà 50 |
| Bonus a terra | medikit +50, scudo +50, adrenalina 12 s, armatura +1, munizioni |
| Caduta | rientro dopo 2 s, 2 s di protezione, caricatore pieno e almeno il 60% delle riserve iniziali |

**Corazze** (`65-vests.js`; si comprano in armeria, una indossata per tutte le classi):

| Id | Livello / crediti | Danni | Scudo iniziale | Altro |
|---|---|---|---|---|
| `riccio` | 1 / 500 | −7% | 20 | |
| `istrice` | 4 / 1300 | −9% | 25 | esplosioni −40%, velocità −2% |
| `testuggine` | 7 / 2600 | −15% | 45 | velocità −3% |
| `cervo` | 12 / 5200 | −11% | 50 | velocità +4%, lo scudo torna da solo (7/s dopo 4 s) |
| `rinoceronte` | 17 / 7800 | −24% | 75 | esplosioni −20%, velocità −8% |

Tre rinforzi ciascuna (250, 600, 1200 crediti): −2% danni e +10 scudo l'uno. `PROF.vests[id]` vale 1 da comprata, 4 al massimo. `applyClass` mette gli effetti in `MOD.cut/sh/rg/blast/speed`. Il colpo letale alla testa le ignora. Il modello sta sul torace dell'operatore e degli altri giocatori (in rete: bit 8-10 dello stato).

**Dove si colpisce** (umani, zone `HZ` agganciate alle ossa in 52-soldiers, anche per l'avversario nel duello):

| Zona | Effetto |
|---|---|
| Testa | uccide subito entro `hs` (pistola 22 m, mitraglietta 25, magnum 35, mitragliatrice 40, fucile 42, carabina 45, precisione sempre, pompa 10 con almeno 3 pallini); oltre servono 2 colpi. Ignora scudo energetico, armatura e vita |
| Petto / addome | danno ×1,15 / ×1,05 |
| Braccia e gambe | danno ×0,8 |

Eccezioni: robot, torrette, boss (`n.boss`). Al Corazzato il primo colpo alla testa toglie il casco (`n.hlm`), il secondo uccide. I colpi nemici sul giocatore: testa ×1,35 (mai letale da sola), busto ×1, arti ×0,8.

### 6.2 Scudo balistico

Integrità 200. Rigenera 40/s dopo 3 s senza colpi. A 0 è rotto e torna attivo al 25%.
Alzato ferma i colpi davanti (circa ±75°), lasciando scoperto il 5% in basso. Abbassato ferma i colpi alle spalle, escluso il 20% in basso e la testa. I nemici mirano dove lo scudo non copre.

### 6.3 Difficoltà

Valori: vita, danno, intervallo di fuoco (più alto = più lento), numero, dispersione (più alta = meno precisi).

| Tabella | Facile | Normale | Difficile |
|---|---|---|---|
| `DIFF` (Sopravvivenza) | .7 / .45 / 1.35 / .75 / 1.5 | .95 / .72 / 1.05 / 1 / 1.15 | 1.2 / .92 / .88 / 1.2 / .9 |
| `DIFF_T` (Squadre contro, Dominio) | .9 / .75 / 1.15 / 1 / 1.1 | 1.2 / 1.7 / .8 / 1 / .65 | 1.5 / 2.1 / .7 / 1 / .55 |

In campagna (`campDiff`) si usa `DIFF` con il danno moltiplicato per 0,65 + 0,04 × difficoltà della missione (`d`, altrimenti `n`).

La dispersione moltiplica l'errore di mira di `aimDir` (in metri sul bersaglio), uguale per soldati, droni, torrette, boss e bot alleati: cresce con distanza, movimento di entrambi e colpi subiti, e deriva da un colpo all'altro. In `DIFF_T`, `bb` è la dispersione tra bot. A normale un Fante colpisce chi sta fermo circa il 54% delle volte a 8 m, 39% a 15 m, 23% a 25 m.

### 6.4 Modalità

| Id | Nome | Regole |
|---|---|---|
| `coop` | Sopravvivenza | Ondate senza fine. Boss ogni 5 ondate: Titano (5, 15…), Falcone (10, 20…), con eccezioni se è attivo un solo tipo di nemici. Ogni ondata pari porta un evento: rifornimento, caposquadra o centralina. Tra le ondate tornano bunker e casse |
| `camp` | Campagna | 3 campagne, 18 missioni a passi. Chi cade torna al punto di controllo e usa una riserva |
| `tdm` | Squadre contro | A 50 eliminazioni. La squadra è di 5 con i bot alleati; i nemici sono 4, 5 o 6 |
| `dom` | Dominio | Zone A, B, C. 0,5 punti al secondo per zona; si vince a 250 |
| `duel` | Duello 1v1 | Solo online, 2 giocatori, niente nemici |

- **Durata**: 5, 10, 15, 20, 30 minuti o illimitata; predefinita 10. La campagna non ha durata.
- **Nemici** (droni e soldati, solo droni, solo soldati): vale dove la modalità non ha `noFoes`, cioè in Sopravvivenza.
- **Riserve della campagna**: 9 facile, 6 normale, 5 difficile, più 2 per ogni compagno. Finite le riserve, la caduta successiva chiude la missione. I passi hanno un tempo limite solo dove c'è `lim`.
- **Stelle**: una per la vittoria, una se non si superano le riserve, una per l'obiettivo facoltativo.
- **Sblocco** (`missionOpen`): la prima missione di ogni campagna è sempre aperta, le altre dopo aver vinto la precedente. I dischi di intel sono 3 per mappa.

### 6.5 Missioni

Dati in `61-a-oracolo.js`, `61-b-assedio.js`, `61-c-corvo.js`. Regole seguite nella v1.6: ogni missione ha un piano suo, 4-6 passi in gran parte silenziosi, 8-16 nemici previsti, al massimo un combattimento obbligato, nemici che diminuiscono verso la fine.

| Id | Nome | Mappa | Idea |
|---|---|---|---|
| m1 | Porta di servizio | Deposito 7 | far cadere il carico della gru sul Custode |
| m2 | Linea spezzata | Deposito 7 | rubare l'esplosivo e far saltare tre scorte da lontano |
| m3 | Pioggia nera | Porto Vecchio | blackout, poi accompagnare fuori la dottoressa |
| m4 | Ali di ferro | Porto Vecchio | entrare in divisa, armare le batterie contro il Falcone |
| m5 | Zero assoluto | Base Artica | avvelenare il tè di Varga, bruciare i server |
| m6 | Cuore freddo | Base Artica | liberare i tecnici e togliere corrente al Titano |
| m7 | Sete | Raffineria | radunare i comandanti con una radio, chiudere le valvole |
| m8 | ORACOLO | Raffineria | telecamere, terminali, minare il Titano addormentato |
| s1 | La bottega di Nina | Quartiere Vecchio | la missione che insegna: corrente, silenziatore, ostaggi |
| s2 | Conto alla rovescia | Quartiere Vecchio | bombe a tempo, poi le sue cariche contro l'Artificiere |
| s3 | Il furgone di Ferranti | Quartiere Vecchio | gasolio rubato in divisa, strada preparata, due viaggi |
| s4 | Acqua alta | Porto Vecchio | porto al buio, magazzino minato, appello alla radio |
| s5 | Liberazione | Quartiere Vecchio | ostaggi, Titano sotto la gru, capitano Rovere |
| c1 | Il contabile | Quartiere Vecchio | bersaglio con abitudini: carico, caffè, divisa |
| c2 | Merce fragile | Deposito 7 | Greta Dogana ha lo scudo: alle spalle o un incidente, poi il camion |
| c3 | Il Fantasma | Base Artica | cecchino con quattro postazioni |
| c4 | Pressione critica | Raffineria | Adler fra le sue bombe |
| c5 | L'ultima nave | Porto Vecchio | il sosia e il vero Corvo |

**Astuzia** (`65-tactics.js`, solo sull'host; gli ospiti vedono `game.ob`): vale nei passi con `quiet:1`.

- **Sospetto** `n.al` 0..1: una guardia vede a 19 m, la metà se sei abbassato o al buio, solo davanti a sé e senza ostacoli o fumo. In piedi servono circa 0,7 s a 4 m, 1,6 s a 9 m, 3 s a 16 m. Oltre 0,4 viene a controllare; a 1 chiama con la radio per 2,4 s: uccisa prima, niente allarme.
- **Rumore** (`noise`): spari 32 m, silenziati 6 m, esplosioni 40 m. In campagna la P9 è silenziata.
- **Allarme**: si svegliano le guardie entro 30 m e arrivano i rinforzi di `flow`. Dopo 3 s senza vederti cercano dove ti hanno visto l'ultima volta (`TC.lost`); dopo altri 14 s tornano di guardia.
- **Opportunità** (`ops`), con il tasto Prendi: `luce` corrente, `esca` rumore, `divisa` travestimento (gli ufficiali non ci cascano), `carico` che cade (a un boss toglie il 55%), `carica` a distanza, `veleno` nelle bevande.
- **Passi**: `use` (`act`, `eff`, `prop`, `yaw`) è un gesto con lo stesso tasto; `plant` con `remote:1` esplode a comando. `foes` accetta `{way,yaw,name}`: giro fisso, direzione, nome. Unità `telecamera`. `plan`: idee mostrate nel menu.
- **In rete**: `ob.u` cose usabili, `ob.di` travestiti, `ob.dk` buio, `ob.hs` stato; l'ospite manda `use`, l'host controlla la distanza.

Passi introdotti nella v1.5 (tutti di vicinanza o di fuoco):

| Passo | Regola | Fallisce se |
|---|---|---|
| `defuse` | `cd`: secondi di ogni bomba; stai vicino per disinnescarla | ne esplode una |
| `rescue` | ostaggi in `at`: liberali, ti seguono fino a `to` | uno viene ucciso |
| `chase` | il fuggitivo percorre `way` fino all'uscita | esce dalla mappa |
| `convoy` | il mezzo percorre `way` solo se sei vicino e la strada è libera | il mezzo è distrutto |

`park` lascia il mezzo fermo durante un passo. Unità: `mezzo`, `civile`, `tecnico`, `fuggitivo` (65-props).

### 6.6 Nemici

- A terra: Fante, Assaltatore, Cecchino, Granatiere, Scudato, Corazzato, Segugio, Torretta; boss Titano.
- Droni: Ricognitore, Cannoniera, Kamikaze, Bombardiere; boss Falcone.

### 6.7 Armi

| Slot | Armi (id) |
|---|---|
| Principale | `rifle smg shotgun carbine lmg sniper bull dmr pdw auto12 minig xbow` |
| Secondaria | `pistol magnum shield` (pistola con scudo balistico) `mpist sawed` |
| Corpo a corpo | `knife` (55 danni, portata 2,4 m), `axe` (118 danni, 2,9 m, lenta) |
| Equipaggiamento | `gren flash smoke launcher glaunch molo` |

- Particolari: la rotante (`minig`) gira 0,7 s prima di sparare; la balestra (`xbow`) è silenziosa e ha un dardo; `glaunch` spara 6 granate a impatto; `molo` incendia il terreno per 6 s e brucia anche chi l'ha lanciata.
- Proiettili (`grenades[].k`): 0 frammentazione, 1 accecante, 2 fumogeno, 3 razzo, 4 nube, 5 granata a impatto, 6 bottiglia, 7 fuoco a terra. Un ospite può chiedere solo 0-3, 5 e 6.
- Ogni classe parte con 4 slot pieni. Le armi principali usabili dipendono dalla classe (`prim`).
- A terra, con uno slot libero l'arma si prende da sola. Con 4 slot pieni si usa *Prendi*.
- Casse arma: una nei primi tre bunker. I nemici lasciano un'arma nel 5% dei casi (droni) o nell'8% (soldati).
- La granata rapida non cambia l'arma in mano. Finiti i lanci, lo slot sparisce e torna raccogliendo granate.
- Esplosione: danno ridotto al 35% dietro un muro. Un bunker crolla dopo circa 6 granate o 4 razzi (6.9).

### 6.8 Classi e progressi

| Classe | Livello | Abilità (ricarica / durata) | Tratti |
|---|---|---|---|
| Assalto | 1 | Adrenalina (40 / 8 s) | +8% velocità, −15% rinculo |
| Supporto | 1 | Cassa rifornimenti (45 / 14 s) | +40% munizioni, +60% rigenerazione |
| Ricognitore | 2 | Scansione (35 / 6 s) | +14% velocità, +35% cambio arma, +15% ricarica |
| Pesante | 4 | Corazza (45 / 8 s) | 135 salute, −30% danni da esplosioni, 7% più lento |
| Geniere | 6 | Torretta (60 s, resta 35 s) | −50% danni da esplosioni, abilità 20% prima |
| Cecchino | 8 | Occultamento (45 / 8 s) | +35% mira, +10% danno, −25% dispersione |

- Livello giocatore massimo 50, livello classe massimo 10 (+2 salute e abilità 2% prima per livello).
- XP per il livello `l`: giocatore 2500 + 900 × (l−1), classe 2500 + 1500 × (l−1).
- Si parte con 300 crediti. Potenziamenti (Danno, Controllo, Ricarica, Capienza) fino a 3 livelli.
- Accessori: mirino, volata, caricatore, impugnatura.
- Nel duello corazze, potenziamenti e accessori non valgono; `dmgD` è il danno di un'arma nel duello, se diverso (ascia 70, balestra 75). I tratti di classe restano attivi.
- Non ci sono soldi veri. I progressi restano nel browser.

### 6.9 Distruzione (`31-wreck.js`)

Ogni pezzo ha punti vita e tre stadi: crepato, molto rovinato, distrutto (resta un residuo basso che non blocca). Lo rompono proiettili, granate, razzi, barili e droni che cadono; non il coltello. Colpi misurati:

| | Fucile | Precisione | Pompa | Granate | Razzi | Drone piccolo |
|---|---|---|---|---|---|---|
| Cassa | 25 | 5 | 5 | 1 | 1 | 2 |
| Sezione di container | 148 | 29 | 30 | 3 | 2 | 6 |
| Pannello di muro (2 m) | 137 | 27 | 28 | 3 | 2 | 6 |
| Barriera di cemento | 143 | 28 | 29 | 3 | 2 | 6 |
| Muro di fortino | 193 | 38 | 39 | 4 | 3 | 7 |
| Fortino al crollo | – | – | – | 6 | 4 | 13–16 |

- **Non si rompono**: terreno, confini, pilastri, tetti, passerelle, scale, gru, serbatoi grandi. Gli edifici grandi perdono finestre, balconi e intonaco ma non crollano.
- **Ricostruzione**: Sopravvivenza tra le ondate; Squadre, Dominio e Duello dopo 70–80 s se nessuno è vicino; campagna al punto di controllo; tutto intatto a ogni partita.
- **Costruire**: gli aiuti del KIT (`container`, `crate`, `barrier`, `bunker`, `K.shed`, `K.jeep`…) sono già distruttibili. A mano: `K.brk('wall',()=>{…},{pan:'x',top:true})` ogni 2 m circa (`pan` direzione, `top` regge qualcosa), `K.wrap(tipo,fn)`, `K.fix(()=>{…})` per ciò che deve restare. Tipi: `wood metal sheet cont wall conc bunk car bags fence trim glass`; resistenze in `WK_MT` (20-world). `wkFinish` trasforma da solo gli ostacoli isolati.
- **Disegno**: i pezzi sono intervalli di vertici nelle mesh unite (`p.runs`, `p.sh`), piegati o azzerati sul posto. Crepe, macerie e detriti sono istanze da `WPool`. Massimo 2 rotture per fotogramma. Collisioni con `colDrop`/`colBack`; chi ne tiene una mappa guarda `colV`.
- **Limiti**: i proiettili attraversano le reti; i lampioni delle due città non si rompono; i crateri sugli edifici grandi non arrivano a chi entra dopo.

## 7. Input

**Mancino** (Impostazioni, `setLefty` in 64-flow, `SET.lefty` in `up_vr`): una sola voce per tutti i dispositivi, la stessa della mano dell'arma nel visore. Specchia l'arma (`vm.scale.x` negativo), l'HUD e i pulsanti touch (`body.lefty` in 30-touch.css) e sposta il joystick a destra. La disposizione personalizzata dei pulsanti è salvata come per un destro e specchiata da `sideX`. Su PC, se i tasti sono quelli predefiniti passano a `KB_LEFT` (I J K L), e si scambiano i pulsanti del mouse (`mswap`, voce separata).

### 7.1 PC

| Azione | Tasto predefinito |
|---|---|
| Movimento | W A S D |
| Corsa | automatica andando avanti (W); si ferma mentre spari o miri |
| Trattieni il respiro nel mirino | Q |
| Accovacciati; scivolata se corri | Shift / C |
| Salto; scavalca un ostacolo basso | Spazio |
| Fuoco; mira o scudo | clic sinistro; clic destro |
| Ricarica | R |
| Abilità | F |
| Granata rapida | G |
| Armi | 1 2 3 4 o rotellina |
| Prendi, scambia arma, usa | T |
| Pausa | Esc |

I tasti si cambiano in *Comandi*, due per azione.

### 7.2 Touch (`pointer:coarse` oppure `?touch`)

- Joystick a sinistra (in fondo si corre), trascinamento a destra per guardare. Si guarda anche trascinando Fuoco, Mira, Granata e Abilità.
- Pulsanti: Fuoco, Mira o scudo, Salto, Giù, Ricarica, Granata, Abilità, Prendi, armi 1-4, Pausa.
- *Comandi → Layout pulsanti*: si spostano i pulsanti e si sceglie la dimensione.
- Impostazioni in più: **Aiuto alla mira** (predefinito 0,6) e **Fuoco automatico** (predefinito spento).
- In verticale compare l'avviso di ruotare il telefono.

Schermi bassi: in orizzontale, con le barre del browser visibili, un telefono piccolo lascia 230–300 punti di altezza. Le regole `@media (max-height:340px)` (10-hud, 20-menus) compattano menu, HUD e pulsanti. La pagina iniziale scorre e il suo piede (Impostazioni, Schermo intero, VR) resta sempre in vista. Una schermata nuova deve scorrere (`.scroll` o `.sbody`) e va provata almeno a 780x280.

### 7.3 VR (Meta Quest, WebXR)

Serve l'indirizzo https. *Entra in VR* compare solo se il browser supporta `immersive-vr`.

Vincoli decisi dall'utente, da non cambiare senza chiederlo:

- L'arma si tiene con **una mano sola**: segue solo il suo controller.
- Il **raggio** del menu è sempre visibile (`uiRay` è `transparent:true`, sopra la cupola `vrBack`).
- Entrando nel visore si vede il **menu**, non parte nessuna partita.
- **Abbandona** e *Torna al menu* riportano al menu **davanti** al giocatore.
- I suggerimenti usano i **nomi dei tasti del controller** (`vrKey`).
- **Niente pulsanti di corsa o abbassarsi**: si corre spingendo lo stick in avanti a fondo (`stickMove` in 10-core, la stessa del telefono: velocità in base a quanto spingi), ci si abbassa davvero.

Regola tecnica: ogni disegno fuori schermo (render target, PMREM, texture calcolate) va dentro `offXR(…)`. Senza, nel visore finisce nel buffer sbagliato.
Altre regole: niente post-processing; `camera` è figlia di `rig` e la sua posizione non si scrive mai in VR; l'HTML non si vede nel visore.

| Controller (mano destra predefinita) | Azione |
|---|---|
| Stick sinistro | movimento, più veloce quanto più spingi (avanti in fondo: corsa) |
| Clic stick sinistro | abilità |
| Stick destro ←/→ | rotazione a scatti (30°) o fluida |
| Stick destro ↑/↓ | cambia arma |
| Clic stick destro | granata rapida |
| Grilletto destro | fuoco, lancio, coltello, clic nel menu |
| Grip (una mano qualsiasi) | mira o scudo |
| A / B | salta / ricarica |
| X | arma successiva |
| Grilletto sinistro | prendi o scambia |
| Y | pausa |

Con *Mano dell'arma: sinistra* i comandi si specchiano (ricarica Y, salto X, arma successiva A, pausa B, prendi col grilletto destro).

- **Menu nel visore** (`UIS`): Gioca subito, Campagna, Gioca, Multigiocatore, Classe, Impostazioni, Comandi, Esci; Pausa, Conferma, Fine partita. L'armeria non c'è: si usa dalla pagina.
- **Impostazioni nel visore** (`up_vr`): rotazione a scatti (15–60°) o fluida (45–180°/s), bordi scuri, gioco da seduto, altezza degli occhi, mano dell'arma, vibrazione, volume.
- Il pannello al polso mostra mappa, punteggio, tempo, obiettivo, salute, munizioni e abilità.

## 8. Qualità grafica e prestazioni

| Dispositivo | Livelli |
|---|---|
| PC | Ultra, Alta, Media, Bassa. Ultra, Alta e Media hanno il post-processing |
| Telefono | Alta, Media, Bassa. Solo Alta ha il post-processing |
| Visore | livello `vr`: risoluzione 1x, ombre 2048, foveation 0,25 |

- Al primo avvio `autoLevel()` misura il dispositivo e sceglie il livello.
- *Risoluzione automatica* (`autoRes`) abbassa la densità se i fotogrammi calano. Mai in VR.
- Obiettivi di progetto: 30 fps sul telefono, 72 sul Quest. Sul visore vero non sono stati misurati.
- Riusare geometrie e materiali, usare `InstancedMesh`, niente allocazioni per fotogramma, poche luci dinamiche. `bakeWorld` unisce le mesh ferme con lo stesso materiale.
- `bakeWorld` unisce anche i materiali che differiscono solo per il colore (`matKey`, `tintMat`: uno shader modificato partecipa solo se dichiara `userData.sig`) e disegna le ombre del mondo con poche mesh apposite (`shadowOnly`). Gli oggetti fermi non ricalcolano le matrici: chi muove un figlio di `world` deve avere `userData.keep`.
- `colNear(x,z)` dà i collider vicini a un punto (griglia di 4 m): usarlo per tutto ciò che si chiede a ogni fotogramma.
- `warm()` compila gli shader con un fotogramma in cui tutto è visibile; all'avvio `warmWait()` aspetta il driver senza bloccare la pagina. Ogni mappa ha sempre due luci puntiformi: con un numero diverso si ricompilerebbe tutto. Un materiale creato solo quando serve va aggiunto a `warmG`.
- Telefono e visore: ombra vicina a fotogrammi alterni, nemici oltre 28 m animati a metà passo, mappa e bussola disegnate a turno.

- Soldati: tre dettagli per distanza (`LD`, scelti da `lodPick`), costruiti a fette (`warmUnits`, `askShape`); `rigGeo` accetta pelli pesate su due ossa.
- Un suolo opaco grande si disegna dopo gli edifici (`renderOrder` > 0): si dipinge solo la parte visibile.

## 9. Multiplayer

Cooperativo online o uno contro uno, anche tra PC, telefono e visore. Hosting: **Render** (Web Service Node con WebSocket).

### 9.1 Server (`server/server.js`)
- HTTP: `/` e `/index.html` servono **solo** il gioco, `/health` per Render, `/api/*` per gli account (9.3); tutto il resto 404.
- WebSocket su `/ws` (controllo `Origin`, o `ALLOWED_ORIGINS`), messaggi JSON max 32 KB, 240 msg/s per connessione (oltre, il collegamento viene chiuso). Un messaggio costruito male viene scartato senza fermare il server.
- Stanza: codice di 4 lettere, massimo 4 giocatori, stato `lobby` → `playing` → `ended`. Si può entrare anche a partita iniziata: il server manda subito `start` al nuovo arrivato, che si allinea con gli snapshot del leader.
- Il **leader** (id 1) avvia. Se il leader esce la stanza si chiude (la simulazione è nel suo browser, non si può sostituire). Le stanze scadono dopo 6 ore.
- Keep-alive con ping ogni 30 s (i proxy chiudono le connessioni mute).

| Client → server | Effetto |
|---|---|
| `{t:'create',name,dur,mode,map,mission,foes,diff}` | crea la stanza (`dur` = minuti 0-60, 0 illimitata; `mode`: identificatore di `MODES`, `duel` = max 2, gli altri max 4) → `joined` |
| `{t:'join',code,name}` | entra → `joined` (+ `start` se la partita è già in corso); gli altri ricevono `players` |
| `{t:'start'}` | solo leader → tutti ricevono `start` (con `seed`) |
| `{t:'msg',to,data}` | ponte in partita: `to` = `'host'` \| `'all'` \| id (un ospite può scrivere solo a `'host'`); il destinatario riceve `{t:'msg',from,data}` |
| `{t:'end'}` | solo leader: tempo scaduto, la stanza non accetta più ingressi |
| `{t:'leave'}` / `{t:'ping'}` | esci / `pong` |

Server → client: `joined`, `players`, `start`, `msg`, `closed` (`reason`: `host`/`scaduta`), `error` (`msg`), `pong`.

### 9.2 Modello di rete (client)
**Il leader simula, gli ospiti rispecchiano.** Il server non sa nulla del gioco.
- **Ospite → leader** (messaggio `p`, 20 Hz): stato del giocatore `[x,y,z,yaw,pitch,arma,flag,accovacciato,hp]` + eventi accodati: `h` colpo a drone/soldato/barile (id, danno, direzione), `wkh` danni alla mappa (raggruppati, controllati e limitati dal leader), `pv` colpo a un giocatore (1v1; `h`, `pv` e `pd` portano per ultimo il livello "testa", controllato da `headOk`), `kl` eliminazione subita (1v1), `t` richiesta di raccogliere un bonus, `thr` lancio di granate e razzi (tipo, posizione, velocità), `sk` abilità, `tr` traccia di sparo, `dn` sono a terra.
- **Leader → tutti** (messaggio `s`, 15 Hz): snapshot con ondata/punteggio/nemici rimasti, droni `[id,tipo,x,y,z,yaw,morente]`, soldati, proiettili nemici, bonus `[id,tipo,x,y,z,keep]` (anche le casse arma), granate `gr`, tutti i giocatori (flag: vedi Avatar) ed eventi: mondo (`wkp` pezzi [indice, stadio], `wkb` fortini, `wkr` barili, `wkf` stato completo ogni 6 s e a chi lo chiede con `wkq`), `dk` eliminazione (1v1), `b` esplosione (con il proprietario della granata), `ban` banner, `sh` sparo nemico, `wd` ondata finita, `tr` traccia.
- **Eventi diretti** (`e`, subito): `pd` danno da un giocatore (1v1), `ph` un proiettile ti ha colpito (lo applichi tu con scudo/armatura/scudo balistico), `gv` bonus assegnato, `rv` rianimato, `ov` fine partita.
- **Ognuno applica il danno al proprio giocatore**: salute, scudo, armatura e scudo balistico restano locali. Il mondo (nemici, bonus, distruzioni) è deciso solo dal leader.
- **Proxy**: sugli ospiti `drones` e `npcs` contengono solo copie visive che inseguono lo snapshot; i colpi dell'ospite passano da `dealDrone/dealSoldier/dealBarrel` → evento `h` al leader.
- **Avatar** (`78-avatars.js`): soldato del Presidio con l'arma vera, mosso dalle animazioni dei soldati. Flag dello stato: 1 scudo alzato, 2 rotto, 4 vivo, 8 ha lo scudo, 16 mira, 32 ricarica, 64 lancio, 128 coltellata, 256-1792 corazza (posizione in `VID` + 1).
- **Torretta in 1v1**: sul client di chi la mette è `team 'a'`, su quello dell'avversario `'e'`; conta `n.owner`.
- **Duello**: l'avversario non compare sul radar e non ha nome. Si rientra nel punto più lontano da lui. Ogni tanto compare un bonus in un bunker.
- **Scheda nascosta**: senza fotogrammi il gioco avanza con i messaggi ricevuti (`hiddenStep`). Se il telefono del leader si blocca del tutto, il mondo si ferma.
- **Controlli**: gli ospiti ascoltano solo il leader; il leader verifica numeri, indici e distanze (massimo 60 eventi per messaggio, 12 lanci in volo a testa).
- **Traffico misurato** (4 giocatori, tutti i tipi di nemici, due boss, fuoco continuo): leader ~36 KB/s in uscita, snapshot mediano 2,3 KB, massimo 2,9 KB; ospite ~2 KB/s.
- **Bersaglio dei nemici** (`pickTarget` → `TGT`): il giocatore vivo più vicino, locale o remoto.
- **Esplosioni**: `explodeFx` (effetti e danno al giocatore locale, su tutti i client) e `explode` (solo leader: danno al mondo ed evento `b` agli ospiti).
- **Morte**: ognuno rientra da solo dopo 2 s. La partita finisce allo scadere del tempo, per le regole della modalità o se il leader esce.
- **Inviti**: il link `…/?room=CODICE` apre la stanza con il codice già scritto.

### 9.3 Account (`server/accounts.js`, `71-account.js`)

Nome utente e password, senza email. L'account è facoltativo: senza, tutto resta nel browser come prima.

| `POST /api/…` | Effetto |
|---|---|
| `register {user,pass,data}` | crea l'account con i progressi del dispositivo; 409 se il nome esiste già (maiuscole e minuscole non contano) |
| `login {user,pass}` | `{user,rev,data}` e cookie di sessione |
| `me` | chi è collegato, con i suoi progressi; `{off:true}` se manca il database |
| `save {rev,data}` | salva se `rev` è quella corrente, altrimenti 409 con i dati attuali |
| `logout` | chiude la sessione di questo dispositivo |

- **Database**: Postgres indicato da `DATABASE_URL`. Tabelle `accounts` e `sessions`, create da sole. Senza la variabile gli account sono spenti e il gioco nasconde "Accedi". Il disco di Render si svuota a ogni deploy: non va usato per i dati.
- **Sicurezza**: password con `scrypt` e sale; nel database c'è solo l'impronta della sessione. Cookie `HttpOnly`, `SameSite=Strict`, `Secure` in https, valido un anno. Controllo `Origin`. Limiti ogni 10 minuti: 40 accessi o registrazioni per indirizzo, 10 password sbagliate per nome. Corpo massimo 64 KB.
- **Salvataggio**: `profSave()` → `accDirty()` → invio al massimo ogni 10 s, e quando la pagina si chiude o va in secondo piano. Finché il server non conferma, `up_acc.dirty` resta segnato e l'invio riparte al prossimo avvio.
- **Più dispositivi**: con una `rev` vecchia il gioco unisce le due copie (`profMerge`: il meglio di entrambe) e riprova. Dopo un conflitto vero un acquisto può risultare gratis: accettato.
- **Progressi senza account**: all'accesso vanno in `up_prof_guest` e il gioco chiede se unirli; all'uscita tornano. Tasti, impostazioni e pulsanti restano per dispositivo.
- **Limiti**: nessun recupero né cambio della password. Il server si fida dei progressi inviati dal browser (non ci sono classifiche). Il nome di un account non è riservato nelle stanze: chi gioca senza account può scriverne uno uguale. Nel visore si accede dalla pagina, prima di "Entra in VR".

## 10. Persistenza e parametri

| Chiave `localStorage` | Contenuto |
|---|---|
| `up_prof` | profilo (`up_prof_bad`: copia di un profilo illeggibile) |
| `up_acc` | account collegato: nome, revisione, da inviare, scaduto |
| `up_prof_guest` | progressi fatti senza account, messi da parte durante l'accesso |
| `up_sel` | ultima modalità, mappa e missione da soli |
| `up_best` | record |
| `up_name` | nome del giocatore |
| `up_keys` | tasti |
| `up_set` | impostazioni di visuale, mira e audio |
| `up_vr` | impostazioni del visore |
| `up_tl` | disposizione dei pulsanti touch |
| `up_th` | miniature delle mappe |
| `up_foes`, `up_diff`, `up_dur`, `up_quality` | nemici, difficoltà, durata, qualità |

Parametri URL: `?nolock` (senza cattura del mouse, per le prove), `?touch` (comandi touch), `?room=CODICE` (invito).

## 11. Come si prova

- `npm run build`: segnala gli errori di sintassi con file e riga.
- `npm test`: esegue `server/test.js` (stanze, permessi, limiti, messaggi malformati, account con archivio in memoria).
- Il client non ha test automatici nel repository. Si apre il gioco con `?nolock` e si pilota `window.__game`:

```js
const g = window.__game;
g.game.sel = {mode:'coop', map:'deposito', mission:null};
g.startGame();
for (let i = 0; i < 600; i++) g.step(1/60);   // 10 secondi di gioco
```

Con la scheda nascosta il browser non dà fotogrammi: usare `step`. `__hud` espone HUD e pannelli del visore.

## 12. Deploy su Render

1. Il repository ha il gioco nella radice.
2. Su Render: *New → Blueprint* sul repository (usa `render.yaml`), oppure *New → Web Service* con build `npm install` e start `node server/server.js`.
3. Indirizzo: https://ultimo-presidio.onrender.com (regione Francoforte; il WebSocket usa `wss://` sullo stesso indirizzo). Ogni push su `main` rifà il deploy.
4. Render non costruisce `index.html`: va committato già aggiornato.
5. Account: creare un database Postgres (Neon o Supabase, piano gratuito, regione Francoforte) e mettere la stringa di connessione in *Environment* → `DATABASE_URL`. È un segreto: mai nel repository. Con Supabase serve la stringa **Session pooler** (quella diretta è solo IPv6); il piano gratuito va in pausa dopo 7 giorni senza traffico e si riattiva a mano. Il Postgres gratuito di Render scade dopo 30 giorni, quindi non va bene.
6. Piano gratuito: il servizio si addormenta quando non c'è traffico e il primo accesso è lento.

## 13. Limiti noti e cose non verificate

- Visore e telefoni veri: non provati. Le prove sono state fatte in Chrome su computer.
- La durata delle missioni nuove non è stata misurata con persone: il pilota automatico impiega 1–3,5 minuti.
- I nemici non evitano il fuoco a terra.
- L'audio non è mai stato ascoltato da chi l'ha scritto.
- Il bilanciamento non è stato provato con persone vere.
- Il leader non si può sostituire: se esce, la partita finisce.
- Gli ospiti muovono il proprio giocatore in locale e il leader si fida: nessuna riconciliazione.
- Il danno agli ospiti arriva con il ritardo dell'evento `ph`.
- In VR non ci sono l'armeria né la ricarica manuale; non si usano le mani tracciate.
