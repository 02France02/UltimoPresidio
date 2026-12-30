# Ultimo Presidio

Sparatutto in prima persona da browser (Three.js) per PC, telefono e Meta Quest. Tre campagne con 18 missioni, Sopravvivenza, Squadre contro, Dominio, Duello 1v1; online fino a 4 giocatori.

Si gioca qui: https://ultimo-presidio.onrender.com

## Costruire, avviare, provare

Serve Node 18 o più recente.

```sh
npm install
npm run build   # src/ -> index.html (va committato)
npm start       # http://localhost:8080
npm test        # test del server
```

Per giocare da soli basta aprire `index.html` (serve internet per Three.js).

- Istruzioni per chi gioca: [LEGGIMI.txt](LEGGIMI.txt)
- Struttura e decisioni: [ARCHITETTURA.md](ARCHITETTURA.md)
- Storico: [CHANGELOG.md](CHANGELOG.md)
