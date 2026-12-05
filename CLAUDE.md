# Caponio Events — note per chi lavora su questo sito

Sito vetrina statico di Caponio Events, pubblicato su **GitHub Pages** dal branch `main`
(cartella root). Nessun build, nessun `package.json`, nessun server: si modificano i file
e si fa push.

## Regole del progetto

- **Resta statico.** GitHub Pages serve solo file statici: niente Node, niente PHP, niente
  backend in questo repo.
- **Niente build né dipendenze da installare.** Bootstrap 5 e Font Awesome arrivano da CDN,
  il resto è HTML/CSS/JS scritto a mano.
- **Copy e commenti in italiano.**
- **Palette**: nero/dark (#0a0a0a–#1a1a1a) con rosso `--primary-red: #e63946`; titoli con
  `.section-title`, testi chiari.
- **Immagini artisti**: le foto `files.fm` sono 4:5 e riempiono la card; le quattro foto
  locali in `static/CSS/IMG/artisti/` restano quadrate e si vedono **intere**
  (`object-fit: contain`), senza ritagli né ritocchi.
- **Niente segreti nel repo.** La chiave `anon` di Supabase è pubblica per definizione; la
  `service_role` non deve mai finire qui.

## Struttura

```
index.html            home: hero, eventi, servizi, collaboratori, chi siamo, artisti, album, recensioni, contatti
galleria.html         galleria fotografica (187 immagini)
static/CSS/style.css  stili principali (+ animation.css, galleria.css, recensioni.css)
static/JS/script.js   menu, animazioni, caroselli, form contatti
static/JS/galleria.js galleria e filtri
static/JS/recensioni.js  sezione recensioni (client Supabase)
static/CSS/IMG/       immagini locali (artisti 800x1000, galleria in thumbs/)
supabase/schema-recensioni.sql  schema + permessi + bucket foto
Documentation/        checklist e appunti di lavoro
```

## Recensioni (Supabase, piano gratuito)

Il browser parla direttamente con Supabase via REST + Storage: nessuna libreria aggiunta.

1. Creare un progetto gratuito su supabase.com.
2. SQL Editor → eseguire `supabase/schema-recensioni.sql` (crea tabella `recensioni`,
   bucket pubblico `recensioni`, permessi: lettura solo delle righe `approvata = true`,
   inserimento consentito solo con `approvata = false`).
3. Incollare *Project URL* e chiave *anon public* in `CONFIGURAZIONE` dentro
   `static/JS/recensioni.js`.

La configurazione attuale punta al progetto Supabase esistente (vedi `CONFIGURAZIONE` in
`static/JS/recensioni.js`). Se le due stringhe restano vuote, la sezione resta visibile ma
in stato "in arrivo": spariscono modulo e punteggio, così non si può inviare nulla.

Le recensioni sono **pubbliche appena inviate**: nascono con `approvata = true` e il sito
ricarica l'elenco subito dopo l'invio. Per nasconderne una, Supabase → Table Editor →
`recensioni` → `approvata = false`. Per eliminarla, cancellare la riga e la foto dal bucket
`recensioni`.

L'elenco è un carosello (`#recensioniCarousel`): 3 card per slide su desktop, 2 su tablet,
1 su telefono, ricostruito da `recensioni.js` al cambio di breakpoint. Tutte le card hanno
altezza fissa (26rem); il testo è limitato a 4 righe e, se la recensione è più lunga,
compare "Leggi tutto" (che diventa "Mostra meno"). Con una sola slide pallini e frecce
restano nascosti.

## Caroselli (attenzione)

- Gli artisti sono 17 in 5 slide (3+4+3+4+3), i collaboratori 7 in 3 slide (2+2+3).
  Il raggruppamento è definito nell'HTML e **non** va riscritto via JavaScript.
- Su mobile (`max-width: 767.98px`) le card di questi due caroselli vanno a piena larghezza
  una sotto l'altra dentro la slide originale (vedi regole in `style.css`); non esiste più
  l'adattamento JS che creava una slide per card.
- Le immagini artista sono 4:5 e su mobile la card usa lo stesso 4:5 (non 3:4), così nessuna
  foto viene tagliata ai lati.
- CSS e JS locali sono richiamati con `?v=...` in `index.html` e `galleria.html`: a ogni
  modifica va cambiata la versione, altrimenti GitHub Pages continua a servire la cache
  (10 minuti) e il browser mostra il file vecchio.
- `data-bs-interval="false"` su `collaboratoriCarousel` e `artistiCarousel`: niente
  auto-avanzamento, perché le slide mobile sono alte e il contenuto va letto.
- Il carosello "Eventi in Programma" ha ancora il suo adattamento mobile separato in
  `script.js` (una slide per evento).

## Provare in locale

```bash
python3 -m http.server 3000      # oppure: node /tmp/devserver.mjs "$PWD" 3000
```

Aprire http://127.0.0.1:3000/ (index) e http://127.0.0.1:3000/galleria.html.

## Pubblicazione

```bash
git push origin main
```

GitHub Pages ricostruisce da solo in pochi minuti. Non esiste una fase di deploy separata.

## Da fare / bug noti

Vedi `Documentation/Checklist-domani.pdf` (28 novembre 2026): configurazione Supabase,
test reali, antispam, immagini esterne `files.fm`, accessibilità, SEO, galleria.
