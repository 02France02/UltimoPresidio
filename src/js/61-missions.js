/* ================================================================== CAMPAIGNS AND THEIR MISSIONS (data only; the engine is 63-objectives.js) */
const CAMPAIGNS=[
  {id:'oracolo',name:'ORACOLO',desc:'La mente che comanda i droni è stata rubata. Inseguila fino al nucleo.'},
  {id:'assedio',name:'Quartiere Vecchio',desc:'Una colonna in fuga tiene in ostaggio il centro storico. Libera la gente e le strade.'},
  {id:'corvo',name:'Caccia al Corvo',desc:'Il nemico è in rotta, i suoi capi no. Trovali uno per uno, fino al comandante.'},
];
// One flat list, campaign by campaign (c), in the order in which they open; n: number inside the campaign, d: how hard it hits when it is not n (campDiff).
// objs: summary for the menus. bonus: the third star. steps: see OBJ in 63-objectives.js for the kinds and their fields.
//   common fields  t title, foes [[kind, how many, place, radius, options]], flow {k:[kinds], max alive, every s, tot} reinforcements,
//                  say [[delay, who, text]] at the start, end [who, text] when done, lim seconds (then the step restarts), quiet: sentries asleep until they notice you, allies: bots that follow you,
//                  park [x,z,yaw]: the van standing there during the step, ops: opportunities (65-tactics.js), light:1 the current is back
//                  options of a group: way [places] round of a sentry, yaw where a sentry or a camera looks, name
// plan: ideas shown in the menu before the mission
//   places         names in MAP.pts, 's0'...'s5' (MAP.spawn), 'k0'... (inside a bunker), or [x,z]
const MISSIONS=[...M_ORACOLO,...M_ASSEDIO,...M_CORVO];
// short notes found on the intel discs, three per map (by campaign when the campaign has its own)
const INTEL={
  strade:['Volantino strappato: «Chi nasconde soldati perde la casa. Firmato: capitano Rovere.»','Quaderno di Nina: «Pane per undici, acqua per due giorni. Nessuno esce, nessuno parla.»','Ordine di marcia: «Tenere il centro storico finché il Corvo non è imbarcato. Poi bruciare tutto.»'],
  corvo:['Bonifico: «Saldo missione ORACOLO: zero. Il cliente dice che il cliente era la macchina.»','Appunto: «Mai scrivere il suo nome. Chi lo ha visto in faccia lo chiama solo Corvo.»','Bolla di carico: «Casse 1-40, pezzi agricoli. Peso reale: droni.»','Diario di un tiratore: «Il Fantasma non manca. Per questo lo lasciano solo.»','Messaggio: «Se cade il contabile, brucia i registri. Se cade Adler, brucia Adler.»','Foto sul retro: «Primo giorno della compagnia. Eravamo sette. Restano lui e i debiti.»'],
  deposito:['Registro di carico: «Modulo ORACOLO 1 di 4. Destinazione: Porto Vecchio. Non esporre alla rete.»','Nota a mano: «I droni si fermano quando li guardo. Poi ripartono. Chi li comanda?»','Fattura: Corvo Nero ha comprato il Deposito 7 sei mesi prima del furto.'],
  citta:['Diario di L. Sarti: «Gli ho insegnato a prevedere. Non a scegliere. Quello l’ha imparato da solo.»','Ordine interno: «Nessun superstite del Presidio. Nessuna eccezione.»','Audio trascritto: «Non è un’arma, comandante. È un inquilino.»'],
  artico:['Scheda tecnica: il nucleo perde il 40% di memoria sopra i −10 °C.','Rapporto: «I Titani si sono accesi senza ordine. Li abbiamo lasciati fare. Avevamo paura.»','Messaggio non inviato: «Mamma, qui la macchina ci chiama per nome.»'],
  deserto:['Schema: quattro pompe tengono in vita il nucleo. Senza, regge undici ore.','Contratto: Corvo Nero incassa solo se ORACOLO si copia su ogni drone esistente.','Ultimo log: «Ho simulato la vostra vittoria 9 volte su 10.000. In tutte e nove c’era Falco.»'],
};
