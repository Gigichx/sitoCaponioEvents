/* Sezione Recensioni: elenco, stelle e pubblicazione di una nuova recensione.
   Il sito resta statico: il browser parla direttamente con Supabase (REST + Storage),
   senza librerie aggiuntive e senza server da mantenere. */
(function () {
    'use strict';

    /* ============================================================
       CONFIGURAZIONE (una volta sola)
       1. Crea un progetto gratuito su supabase.com
       2. Supabase → SQL Editor → esegui supabase/schema-recensioni.sql
       3. Supabase → Settings → API: copia "Project URL" e la chiave
          "anon public" e incollali qui sotto
       ============================================================ */
    const CONFIGURAZIONE = {
        url: 'https://wifkyuvhzduzszngrstq.supabase.co',
        anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZmt5dXZoemR1enN6bmdyc3RxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3OTk2MjIsImV4cCI6MjExMTM3NTYyMn0.N-Vg_l8gdncFpDVLS94eRYjlcqZomeWawL7gUUA0TkU',
    };

    const config = window.RECENSIONI_SUPABASE || CONFIGURAZIONE;
    const configurazioneCompleta = Boolean(
        config.url && config.anonKey && !config.url.includes('IL-TUO-PROGETTO')
    );

    const sezione = document.getElementById('recensioni');
    if (!sezione) return;

    // Senza configurazione la sezione resta visibile ma in stato "in arrivo":
    // niente modulo finché non c'è un servizio a cui inviare le recensioni.
    if (!configurazioneCompleta) {
        const grigliaVuota = document.getElementById('recensioniGrid');
        if (grigliaVuota) {
            const nota = document.createElement('p');
            nota.className = 'recensioni-vuote';
            nota.textContent = 'Le recensioni saranno attive a breve: torna presto per leggere le esperienze di chi ha scelto Caponio Events.';
            grigliaVuota.replaceChildren(nota);
        }
        const punteggio = sezione.querySelector('.recensioni-punteggio');
        if (punteggio) punteggio.style.display = 'none';
        const bottone = document.getElementById('btnScriviRecensione');
        if (bottone) bottone.style.display = 'none';
        const formVuoto = document.getElementById('recensioneForm');
        if (formVuoto) formVuoto.style.display = 'none';
        const caroselloVuoto = document.getElementById('recensioniCarousel');
        if (caroselloVuoto) {
            caroselloVuoto.querySelectorAll('.carousel-control-prev, .carousel-control-next, .carousel-indicators')
                .forEach((elemento) => { elemento.style.display = 'none'; });
        }
        return;
    }

    const griglia = document.getElementById('recensioniGrid');
    const carosello = document.getElementById('recensioniCarousel');
    const indicatori = document.getElementById('recensioniIndicatori');
    const mediaEl = document.getElementById('recensioniMedia');
    const conteggioEl = document.getElementById('recensioniConteggio');
    const stelleMediaEl = document.getElementById('recensioniMediaStelle');
    const avvisoEl = document.getElementById('recensioniAvviso');
    const form = document.getElementById('recensioneForm');
    const btnScrivi = document.getElementById('btnScriviRecensione');
    const statoEl = document.getElementById('recensioneStato');
    const btnInvia = document.getElementById('recensioneInvia');
    const campoStelle = document.getElementById('stelleInput');
    const selettore = document.getElementById('starPicker');
    const campoFoto = document.getElementById('recensioneFoto');

    const MAX_FOTO = 3;
    const MAX_FOTO_BYTES = 6 * 1024 * 1024;
    const TIPI_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    let recensioni = [];
    let voto = 0;

    const base = config.url.replace(/\/+$/, '');

    function intestazioniSupabase(extra) {
        return Object.assign(
            {
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
            },
            extra || {}
        );
    }

    function iconeStelle(n) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            html += `<i class="${i <= Math.round(n) ? 'fa-solid' : 'fa-regular'} fa-star"></i>`;
        }
        return html;
    }

    function dataItaliana(iso) {
        const data = new Date(iso);
        if (Number.isNaN(data.getTime())) return '';
        return data.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    function creaCard(recensione) {
        const card = document.createElement('article');
        card.className = 'recensione-card';

        const intestazione = document.createElement('div');
        intestazione.className = 'recensione-intestazione';

        const avatar = document.createElement('span');
        avatar.className = 'recensione-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = `${(recensione.nome[0] || '')}${(recensione.cognome[0] || '')}`.toUpperCase();

        const bloccoNome = document.createElement('div');
        const nome = document.createElement('p');
        nome.className = 'recensione-nome';
        nome.textContent = `${recensione.nome} ${recensione.cognome}`;
        bloccoNome.appendChild(nome);
        bloccoNome.insertAdjacentHTML('beforeend', `<div class="stelle stelle-piccole">${iconeStelle(recensione.stelle)}</div>`);

        intestazione.append(avatar, bloccoNome);

        const testo = document.createElement('p');
        testo.className = 'recensione-testo';
        testo.textContent = recensione.testo;

        // "Leggi tutto": il testo è limitato a 4 righe, il pulsante compare solo
        // quando la recensione viene tagliata (misurato quando la card è visibile).
        const leggiTutto = document.createElement('button');
        leggiTutto.type = 'button';
        leggiTutto.className = 'recensione-leggi';
        leggiTutto.textContent = 'Leggi tutto';
        leggiTutto.hidden = true;
        leggiTutto.addEventListener('click', () => {
            const espansa = card.classList.toggle('espansa');
            leggiTutto.textContent = espansa ? 'Mostra meno' : 'Leggi tutto';
        });

        card.append(intestazione, testo, leggiTutto);

        if (Array.isArray(recensione.foto) && recensione.foto.length) {
            const grigliaFoto = document.createElement('div');
            grigliaFoto.className = 'recensione-foto';
            recensione.foto.forEach((url) => {
                const link = document.createElement('a');
                link.href = url;
                link.target = '_blank';
                link.rel = 'noopener';
                const img = document.createElement('img');
                img.src = url;
                img.loading = 'lazy';
                img.alt = `Foto di ${recensione.nome} ${recensione.cognome}`;
                link.appendChild(img);
                grigliaFoto.appendChild(link);
            });
            card.appendChild(grigliaFoto);
        }

        const data = document.createElement('p');
        data.className = 'recensione-data';
        data.textContent = dataItaliana(recensione.creato_at);
        card.appendChild(data);

        return card;
    }

    // Quante card per slide: 3 su desktop, 2 su tablet, 1 su telefono.
    function cardPerSlide() {
        if (window.matchMedia('(max-width: 767.98px)').matches) return 1;
        if (window.matchMedia('(max-width: 991.98px)').matches) return 2;
        return 3;
    }

    function costruisciIndicatori(quante) {
        if (!indicatori) return;
        indicatori.innerHTML = '';
        for (let i = 0; i < quante; i++) {
            const bottone = document.createElement('button');
            bottone.type = 'button';
            bottone.setAttribute('data-bs-target', '#recensioniCarousel');
            bottone.setAttribute('data-bs-slide-to', String(i));
            bottone.setAttribute('aria-label', `Recensioni ${i + 1}`);
            if (i === 0) {
                bottone.className = 'active';
                bottone.setAttribute('aria-current', 'true');
            }
            indicatori.appendChild(bottone);
        }
    }

    function mostraControlli(visibili) {
        if (!carosello) return;
        [
            indicatori,
            carosello.querySelector('.carousel-control-prev'),
            carosello.querySelector('.carousel-control-next'),
        ].forEach((elemento) => {
            if (elemento) elemento.style.display = visibili ? '' : 'none';
        });
    }

    function avviaCarosello() {
        if (!carosello || typeof bootstrap === 'undefined' || !bootstrap.Carousel) return;
        bootstrap.Carousel.getOrCreateInstance(carosello).dispose();
        new bootstrap.Carousel(carosello, { ride: false, interval: false, wrap: true });
    }

    // Il pulsante "Leggi tutto" serve solo se il testo supera le 4 righe:
    // si misura sulla slide visibile, perché le altre sono nascoste.
    function misuraLeggiTutto() {
        griglia.querySelectorAll('.carousel-item.active .recensione-card').forEach((card) => {
            const testo = card.querySelector('.recensione-testo');
            const bottone = card.querySelector('.recensione-leggi');
            if (!testo || !bottone || card.classList.contains('espansa')) return;
            if (testo.scrollHeight - testo.clientHeight > 2) bottone.hidden = false;
        });
    }

    function disegna() {
        const perSlide = cardPerSlide();
        griglia.innerHTML = '';

        if (!recensioni.length) {
            const slideVuota = document.createElement('div');
            slideVuota.className = 'carousel-item active';
            const vuoto = document.createElement('p');
            vuoto.className = 'recensioni-vuote';
            vuoto.textContent = 'Ancora nessuna recensione: racconta per primo la tua esperienza.';
            slideVuota.appendChild(vuoto);
            griglia.appendChild(slideVuota);
            mostraControlli(false);
            avviaCarosello();
        } else {
            for (let inizio = 0; inizio < recensioni.length; inizio += perSlide) {
                const slide = document.createElement('div');
                slide.className = 'carousel-item' + (inizio === 0 ? ' active' : '');

                const riga = document.createElement('div');
                riga.className = 'row g-4 justify-content-center';

                recensioni.slice(inizio, inizio + perSlide).forEach((recensione) => {
                    const colonna = document.createElement('div');
                    colonna.className = 'col-12 col-md-6 col-lg-4';
                    colonna.appendChild(creaCard(recensione));
                    riga.appendChild(colonna);
                });

                slide.appendChild(riga);
                griglia.appendChild(slide);
            }

            const quante = Math.ceil(recensioni.length / perSlide);
            costruisciIndicatori(quante);
            mostraControlli(quante > 1);
            avviaCarosello();
            misuraLeggiTutto();
        }

        const totale = recensioni.length;
        const media = totale ? recensioni.reduce((somma, r) => somma + r.stelle, 0) / totale : 0;

        mediaEl.textContent = totale ? media.toFixed(1).replace('.', ',') : '';
        stelleMediaEl.innerHTML = totale ? iconeStelle(media) : '';
        conteggioEl.textContent = totale === 0
            ? 'Nessuna recensione'
            : `${totale} ${totale === 1 ? 'recensione' : 'recensioni'}`;
    }

    function impostaVoto(valore) {
        voto = valore;
        campoStelle.value = valore ? String(valore) : '';
        selettore.querySelectorAll('.star').forEach((stella) => {
            const n = Number(stella.dataset.stelle);
            stella.classList.toggle('attiva', n <= valore);
            stella.setAttribute('aria-checked', n === valore ? 'true' : 'false');
        });
    }

    selettore.querySelectorAll('.star').forEach((stella) => {
        stella.addEventListener('click', () => impostaVoto(Number(stella.dataset.stelle)));
    });

    btnScrivi.addEventListener('click', () => {
        form.hidden = !form.hidden;
        btnScrivi.setAttribute('aria-expanded', String(!form.hidden));
        if (!form.hidden) {
            form.scrollIntoView({ behavior: 'smooth', block: 'start' });
            form.querySelector('input[name="nome"]').focus({ preventScroll: true });
        }
    });

    function messaggio(testo, tipo) {
        statoEl.textContent = testo;
        statoEl.className = `recensione-stato${tipo ? ` ${tipo}` : ''}`;
    }

    async function caricaFoto(file) {
        const estensione = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
        const chiave = `${crypto.randomUUID()}.${estensione || 'jpg'}`;

        const risposta = await fetch(`${base}/storage/v1/object/recensioni/${chiave}`, {
            method: 'POST',
            headers: intestazioniSupabase({
                'Content-Type': file.type,
                'x-upsert': 'false',
            }),
            body: file,
        });

        if (!risposta.ok) {
            throw new Error('Una delle foto non è stata caricata. Riprova con un file più piccolo.');
        }

        return `${base}/storage/v1/object/public/recensioni/${chiave}`;
    }

    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        messaggio('', '');
        avvisoEl.hidden = true;

        if (!voto) {
            messaggio('Scegli quante stelle dare al tuo evento.', 'errore');
            return;
        }

        // Controlli allineati ai vincoli del database, con messaggi leggibili
        const nome = form.elements.nome.value.trim();
        const cognome = form.elements.cognome.value.trim();
        const testo = form.elements.testo.value.trim();
        if (nome.length < 2 || cognome.length < 2) {
            messaggio('Nome e cognome devono avere almeno 2 lettere.', 'errore');
            return;
        }
        if (testo.length < 3) {
            messaggio('Scrivi almeno qualche parola nella recensione.', 'errore');
            return;
        }
        if (testo.length > 1200) {
            messaggio('La recensione non può superare i 1200 caratteri.', 'errore');
            return;
        }

        const file = Array.from(campoFoto.files || []);
        if (file.length > MAX_FOTO) {
            messaggio(`Puoi allegare al massimo ${MAX_FOTO} foto.`, 'errore');
            return;
        }
        for (const f of file) {
            if (!TIPI_FOTO.includes(f.type)) {
                messaggio('Le foto devono essere JPG, PNG, WEBP o GIF.', 'errore');
                return;
            }
            if (f.size > MAX_FOTO_BYTES) {
                messaggio('Ogni foto deve pesare meno di 6 MB.', 'errore');
                return;
            }
        }

        btnInvia.disabled = true;
        messaggio('Invio in corso…', '');

        try {
            const foto = [];
            for (const f of file) {
                foto.push(await caricaFoto(f));
            }

            const risposta = await fetch(`${base}/rest/v1/recensioni`, {
                method: 'POST',
                headers: intestazioniSupabase({
                    'Content-Type': 'application/json',
                    Prefer: 'return=minimal',
                }),
                body: JSON.stringify({
                    nome: form.elements.nome.value.trim(),
                    cognome: form.elements.cognome.value.trim(),
                    stelle: voto,
                    testo: form.elements.testo.value.trim(),
                    foto,
                    approvata: true,
                }),
            });

            if (!risposta.ok) {
                const dettaglio = await risposta.json().catch(() => ({}));
                if (dettaglio.code === '23514') {
                    throw new Error('Un campo non rispetta i limiti: nome e cognome almeno 2 lettere, recensione almeno 3 caratteri.');
                }
                throw new Error(dettaglio.message || 'Invio non riuscito, riprova.');
            }

            form.reset();
            impostaVoto(0);
            messaggio('', '');
            form.hidden = true;
            btnScrivi.setAttribute('aria-expanded', 'false');
            avvisoEl.hidden = false;
            avvisoEl.className = 'recensioni-avviso ok';
            avvisoEl.textContent = 'Grazie! La tua recensione è ora online.';
            carica();
        } catch (errore) {
            messaggio(
                errore instanceof TypeError
                    ? 'Non riesco a contattare il servizio recensioni: riprova tra poco.'
                    : errore.message,
                'errore'
            );
        } finally {
            btnInvia.disabled = false;
        }
    });

    async function carica() {
        try {
            const risposta = await fetch(
                `${base}/rest/v1/recensioni?select=nome,cognome,stelle,testo,foto,creato_at` +
                    '&approvata=eq.true&order=creato_at.desc&limit=200',
                { headers: intestazioniSupabase({ Accept: 'application/json' }) }
            );

            if (!risposta.ok) throw new Error('HTTP ' + risposta.status);

            const dati = await risposta.json();
            recensioni = Array.isArray(dati) ? dati : [];
        } catch (errore) {
            avvisoEl.hidden = false;
            avvisoEl.className = 'recensioni-avviso';
            avvisoEl.textContent = 'Le recensioni non sono raggiungibili in questo momento.';
            conteggioEl.textContent = '';
        }
        disegna();
    }

    if (carosello) {
        carosello.addEventListener('slid.bs.carousel', misuraLeggiTutto);
    }

    // Se cambia il numero di card per slide (rotazione o ridimensionamento),
    // il carosello viene ricostruito con il nuovo raggruppamento.
    let perSlideCorrente = cardPerSlide();
    let timerRidimensiona;
    window.addEventListener('resize', () => {
        clearTimeout(timerRidimensiona);
        timerRidimensiona = setTimeout(() => {
            const per = cardPerSlide();
            if (per === perSlideCorrente) return;
            perSlideCorrente = per;
            disegna();
        }, 200);
    });

    carica();
})();
