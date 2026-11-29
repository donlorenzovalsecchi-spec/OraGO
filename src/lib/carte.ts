// Mazzi per gli strumenti di animazione: testi originali scritti per OraGO.
// Separare le voci con «|» rende le liste lunghe facili da leggere e da ampliare.

const lista = (s: string) => s.split('|').map((x) => x.trim()).filter(Boolean)

/** Elemento casuale (generatore del telefono) */
export function aCaso<T>(l: T[]): T {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return l[a[0] % l.length]
}

/** Copia mescolata (Fisher–Yates) */
export function mescola<T>(l: T[]): T[] {
  const r = [...l]
  const a = new Uint32Array(1)
  for (let i = r.length - 1; i > 0; i--) {
    crypto.getRandomValues(a)
    const j = a[0] % (i + 1)
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

// ================= Mimo e «telefono in fronte» =================

export const CATEGORIE_MIMO: Record<string, string[]> = {
  Animali: lista(`cane|gatto|elefante|giraffa|canguro|pinguino|scimmia|serpente|coccodrillo|leone|tigre|orso|coniglio|tartaruga|rana|gallina|mucca|cavallo|maiale|pecora|aquila|gufo|pappagallo|delfino|squalo|polpo|granchio|medusa|farfalla|ape|zanzara|ragno|lumaca|formica|cammello|zebra|ippopotamo|rinoceronte|koala|panda|lupo|volpe|scoiattolo|riccio|pipistrello|struzzo|fenicottero|cigno|anatra|tacchino|balena|foca|tricheco|lucertola|camaleonte|gorilla|bradipo|criceto|pesce rosso|cavalletta|coccinella|lombrico|talpa|cervo|asino`),
  Mestieri: lista(`cuoco|pompiere|poliziotto|medico|dentista|infermiere|maestra|parrucchiere|idraulico|elettricista|muratore|falegname|pilota|astronauta|calciatore|cantante|ballerina|pittore|fotografo|giardiniere|contadino|pescatore|postino|cameriere|barista|panettiere|pasticcere|meccanico|autista di autobus|benzinaio|sarto|calzolaio|vigile urbano|bagnino|allenatore|arbitro|direttore d'orchestra|mago|clown|giocoliere|domatore|veterinario|farmacista|bibliotecario|giornalista|scienziato|archeologo|spazzacamino|lavavetri|guida turistica|sub|alpinista|marinaio|pirata|cavaliere|re|regina|chierichetto|sacrestano|animatore`),
  Sport: lista(`calcio|pallavolo|pallacanestro|tennis|ping pong|nuoto|tuffi|sci|snowboard|pattinaggio|hockey|rugby|baseball|golf|ciclismo|corsa|salto in alto|salto in lungo|lancio del peso|giavellotto|boxe|karate|judo|scherma|tiro con l'arco|equitazione|canoa|vela|surf|arrampicata|ginnastica|danza|bowling|biliardo|freccette|skateboard|pallamano|beach volley|maratona|staffetta|curling|bocce|calcio balilla|tiro alla fune|corsa nei sacchi`),
  Azioni: lista(`lavarsi i denti|pettinarsi|allacciarsi le scarpe|fare la doccia|cucinare la pasta|stirare|lavare i piatti|passare l'aspirapolvere|fare il letto|annaffiare i fiori|guidare la macchina|andare in bicicletta|prendere l'autobus|fare la spesa|pagare alla cassa|fotografare|telefonare|scrivere un messaggio|leggere il giornale|fare i compiti|suonare la chitarra|suonare il pianoforte|suonare la batteria|dirigere un coro|pescare|remare|piantare un albero|montare una tenda|accendere un fuoco|arrampicarsi su un albero|camminare sul ghiaccio|attraversare un ponte che traballa|fare surf|gonfiare un palloncino|scartare un regalo|soffiare le candeline|mangiare uno spaghetto lunghissimo|bere da una cannuccia|mangiare un gelato che si scioglie|sbucciare una banana|aprire un barattolo duro|cambiare un pannolino|portare a spasso il cane|fare la verticale|fare le flessioni|saltare la corda|giocare a nascondino|truccarsi|radersi|mettere le lenti a contatto|stendere il bucato|fare un pupazzo di neve|tirare palle di neve|svegliarsi tardi|prendere il sole|spalmare la crema|nuotare a rana|fare il bagno al cane|incartare un regalo`),
  Oggetti: lista(`ombrello|forbici|telefono|televisore|frigorifero|lavatrice|aspirapolvere|ventilatore|phon|spazzolino|chiave|lucchetto|campanello|orologio|sveglia|occhiali|cappello|guanti|sciarpa|zaino|valigia|bicicletta|monopattino|pattini|aquilone|palloncino|candela|lampadina|torcia|martello|cacciavite|sega|scala|scopa|secchio|annaffiatoio|tosaerba|trapano|pentola|padella|frullatore|tostapane|caffettiera|cavatappi|apribottiglie|grattugia|mattarello|bilancia|termometro|cerotto|siringa|stetoscopio|microfono|chitarra|tromba|violino|fisarmonica|tamburo|macchina fotografica|binocolo|cannocchiale|bussola|mappa|tenda|sacco a pelo|amaca|altalena|scivolo|trampolino|paracadute|elicottero|razzo|sottomarino|nave|ancora|faro|semaforo|ascensore|scala mobile|porta girevole`),
  Cibi: lista(`pizza|spaghetti|lasagne|gelato|panino|patatine fritte|hamburger|anguria|banana|limone|arancia|mela|uva|ciliegie|fragole|ananas|cocco|pannocchia|carota|cipolla|patata|pomodoro|peperoncino|uovo sodo|frittata|torta|biscotto|cioccolato|caramella|lecca lecca|zucchero filato|popcorn|brioche|cornetto|polenta|risotto|minestrone|tortellini|gnocchi|formaggio|prosciutto|salame|olive|noci|castagne|fichi|kiwi|melone|pesca|pera|cetriolo|melanzana|zucca|insalata|pane|grissini|focaccia|crêpe|frittella|budino|yogurt|latte|tè freddo|limonata|spremuta`),
  Luoghi: lista(`spiaggia|montagna|deserto|giungla|polo nord|vulcano|grotta|isola deserta|castello|piramide|circo|zoo|acquario|museo|biblioteca|scuola|ospedale|farmacia|supermercato|mercato|stazione|aeroporto|porto|autostrada|benzinaio|ristorante|pizzeria|gelateria|cinema|teatro|stadio|piscina|palestra|parco giochi|luna park|campeggio|fattoria|bosco|lago|fiume|cascata|ponte|faro|grattacielo|chiesa|oratorio|campanile|cimitero|ufficio postale|banca|parrucchiere|lavanderia|discoteca|sala giochi|spazio|luna|sottomarino|nave da crociera|treno|autobus|ascensore`),
  'Feste e oratorio': lista(`bans|preghiera del mattino|merenda|gita|giocone|caccia al tesoro|squadra che vince|squadra che perde|fischietto|pallone bucato|ginocchio sbucciato|crema solare|cappellino|maglietta dell'oratorio|festa finale|spettacolo|fuochi d'artificio|torta di compleanno|Natale|Pasqua|carnevale|Halloween|capodanno|matrimonio|battesimo|prima comunione|processione|campanella|coro|chitarrista|animatore stanco|animatore che dorme|don che arriva|foto di gruppo|selfie|gavettone|battaglia d'acqua|ballo di gruppo|karaoke|tombola|lotteria|corsa nei sacchi|tiro alla fune|staffetta|bandiera|nascondino|uno due tre stella`),
}

// ================= Parole vietate =================
// Si fa indovinare la parola senza dire nessuna delle cinque parole vietate (né parti di esse).

export interface CartaVietata { parola: string; vietate: string[] }
const cv = (s: string): CartaVietata[] => s.trim().split('\n').map((r) => {
  const [parola, resto] = r.split(':')
  return { parola: parola.trim(), vietate: resto.split(',').map((x) => x.trim()) }
})

export const PAROLE_VIETATE: CartaVietata[] = cv(`
Pizza: forno, pomodoro, mozzarella, Napoli, margherita
Spiaggia: mare, sabbia, ombrellone, sole, estate
Scuola: maestra, compiti, classe, banco, studiare
Calcio: pallone, gol, porta, squadra, arbitro
Gelato: freddo, cono, coppetta, gusto, estate
Natale: dicembre, regali, albero, Babbo, presepe
Oratorio: don, parrocchia, giocare, animatori, chiesa
Bicicletta: pedali, ruote, sella, catena, manubrio
Telefono: chiamare, schermo, messaggi, cellulare, numero
Cane: abbaiare, coda, cuccia, osso, animale
Gatto: miagolare, topo, baffi, felino, animale
Elefante: proboscide, grande, Africa, zanne, grigio
Ombrello: pioggia, aprire, bagnato, manico, riparare
Montagna: neve, salire, vetta, alta, sci
Pompiere: fuoco, incendio, acqua, camion, sirena
Medico: malato, ospedale, cura, visita, dottore
Compleanno: torta, candeline, auguri, festa, anni
Televisione: schermo, canale, guardare, telecomando, programma
Treno: binari, stazione, vagoni, biglietto, locomotiva
Aereo: volare, pilota, ali, aeroporto, cielo
Libro: pagine, leggere, autore, copertina, storia
Chitarra: corde, suonare, strumento, musica, accordi
Pallacanestro: canestro, pallone, rimbalzo, squadra, tiro
Nuoto: acqua, piscina, bracciata, costume, stile
Cioccolato: dolce, cacao, marrone, tavoletta, fondente
Panino: pane, prosciutto, imbottito, merenda, formaggio
Sole: caldo, luce, cielo, stella, giorno
Luna: notte, cielo, piena, astronauta, satellite
Pioggia: acqua, nuvole, ombrello, bagnato, temporale
Neve: bianca, freddo, inverno, fiocchi, pupazzo
Arcobaleno: colori, pioggia, cielo, sole, sette
Pirata: nave, tesoro, benda, uncino, mare
Castello: re, regina, torri, ponte levatoio, mura
Drago: fuoco, ali, cavaliere, sputare, mostro
Fantasma: lenzuolo, paura, bianco, spirito, castello
Mago: magia, bacchetta, cappello, coniglio, trucco
Circo: clown, tendone, acrobati, leone, spettacolo
Zoo: animali, gabbie, visitare, leone, scimmie
Fattoria: mucca, contadino, trattore, galline, campi
Trattore: campi, contadino, ruote, agricoltura, guidare
Ospedale: malati, medici, infermieri, letto, cura
Supermercato: spesa, carrello, cassa, comprare, scaffali
Cinema: film, schermo, popcorn, biglietto, sala
Teatro: palco, attori, sipario, spettacolo, recitare
Museo: quadri, statue, visitare, arte, storia
Biblioteca: libri, prestito, silenzio, leggere, scaffali
Piscina: acqua, nuotare, costume, tuffo, cloro
Vacanza: viaggio, estate, riposo, mare, valigia
Valigia: viaggio, vestiti, ruote, partire, bagaglio
Zaino: spalle, scuola, portare, cerniera, gita
Orologio: ore, tempo, polso, lancette, minuti
Sveglia: mattina, suonare, dormire, ore, svegliarsi
Letto: dormire, cuscino, coperta, materasso, notte
Cuscino: testa, dormire, morbido, letto, piume
Doccia: acqua, lavarsi, bagno, sapone, calda
Spazzolino: denti, dentifricio, lavare, bocca, setole
Forbici: tagliare, carta, lame, appuntite, punte
Matita: scrivere, disegnare, gomma, temperino, mina
Gomma: cancellare, matita, errore, pulire, sbagliato
Quaderno: scuola, scrivere, pagine, righe, quadretti
Lavagna: gesso, scuola, scrivere, nera, maestra
Bandiera: colori, sventolare, nazione, palo, Italia
Italia: Roma, nazione, stivale, tricolore, pizza
Roma: capitale, Colosseo, Italia, Papa, città
Papa: Vaticano, Roma, Chiesa, bianco, Francesco
Chiesa: Messa, altare, preghiera, campane, sacerdote
Campanile: campane, alto, chiesa, suonare, torre
Angelo: ali, cielo, custode, aureola, Paradiso
Presepe: Natale, Gesù, grotta, pastori, statuine
Pasqua: uova, coniglio, resurrezione, colomba, primavera
Uovo: gallina, guscio, tuorlo, sodo, frittata
Gallina: uova, pollaio, coccodè, piume, fattoria
Mucca: latte, muggire, fattoria, macchie, erba
Pesce: acqua, nuotare, pinne, mare, squame
Squalo: denti, mare, pinna, pericoloso, pesce
Delfino: mare, intelligente, saltare, mammifero, acqua
Farfalla: ali, colori, bruco, volare, fiori
Ape: miele, pungere, alveare, fiori, regina
Formica: piccola, lavorare, colonia, zucchero, insetto
Ragno: ragnatela, zampe, otto, insetto, paura
Serpente: strisciare, veleno, lungo, sibilo, rettile
Coccodrillo: denti, fiume, verde, rettile, lacrime
Leone: re, criniera, ruggito, savana, felino
Scimmia: banana, albero, saltare, zoo, coda
Giraffa: collo, lungo, macchie, Africa, alta
Canguro: marsupio, saltare, Australia, cucciolo, tasca
Pinguino: ghiaccio, polo, uccello, bianco, nero
Vulcano: lava, eruzione, fuoco, montagna, Etna
Deserto: sabbia, caldo, cammello, oasi, sete
Isola: mare, acqua, circondata, spiaggia, naufrago
Lago: acqua, dolce, Maggiore, barca, riva
Fiume: acqua, scorrere, ponte, mare, sponda
Ponte: attraversare, fiume, sopra, strada, passare
Faro: luce, mare, navi, torre, notte
Barca: acqua, remi, vela, navigare, lago
Sottomarino: acqua, sotto, mare, immergersi, periscopio
Razzo: spazio, lanciare, astronauta, decollare, luna
Astronauta: spazio, luna, tuta, razzo, stelle
Robot: macchina, metallo, programmare, automa, intelligente
Computer: tastiera, schermo, mouse, internet, programma
Internet: rete, sito, computer, navigare, collegamento
Fotografia: macchina, scattare, immagine, ricordo, foto
Specchio: riflesso, guardarsi, vetro, immagine, bagno
Finestra: vetro, aprire, aria, casa, guardare
Porta: entrare, chiave, maniglia, aprire, chiudere
Chiave: porta, aprire, serratura, mazzo, lucchetto
Scala: gradini, salire, scendere, pioli, piani
Ascensore: piani, salire, bottone, palazzo, scendere
Semaforo: rosso, verde, giallo, strada, fermarsi
Autobus: fermata, biglietto, autista, passeggeri, viaggiare
Taxi: autista, pagare, macchina, gialla, passaggio
Benzina: macchina, distributore, carburante, pieno, pagare
Macchina: ruote, guidare, auto, volante, motore
Volante: guidare, girare, macchina, ruote, mani
Mappa: strada, cartina, orientarsi, luoghi, viaggio
Bussola: nord, ago, orientarsi, direzione, magnete
Tenda: campeggio, dormire, picchetti, montare, sacco a pelo
Fuoco: fiamme, caldo, legna, bruciare, accendere
Candela: cera, fiamma, stoppino, luce, accendere
Lampadina: luce, elettricità, accendere, filamento, Edison
Frigorifero: freddo, cibo, cucina, ghiaccio, conservare
Forno: cuocere, caldo, pizza, torta, cucina
Pentola: cucinare, acqua, coperchio, pasta, fornello
Cucchiaio: minestra, posate, forchetta, mangiare, coltello
Forchetta: posate, pasta, punte, mangiare, coltello
Torta: compleanno, dolce, forno, candeline, fetta
Biscotto: latte, colazione, dolce, croccante, inzuppare
Caffè: tazzina, bar, nero, mattina, zucchero
Latte: mucca, bianco, colazione, bere, tazza
Acqua: bere, bottiglia, trasparente, sete, rubinetto
Pane: forno, fornaio, mollica, crosta, farina
Pasta: spaghetti, cuocere, sugo, Italia, piatto
Formaggio: latte, grattugiato, mozzarella, topo, parmigiano
Mela: frutto, rossa, Biancaneve, albero, morso
Banana: gialla, scimmia, sbucciare, frutto, buccia
Fragola: rossa, frutto, panna, piccola, estate
Anguria: estate, rossa, semi, verde, fetta
Carota: arancione, coniglio, verdura, orto, vista
Pomodoro: rosso, sugo, insalata, orto, pizza
Fiore: profumo, petali, giardino, rosa, primavera
Albero: foglie, tronco, rami, bosco, radici
Bosco: alberi, foglie, funghi, sentiero, animali
Giardino: fiori, erba, piante, annaffiare, casa
Erba: verde, prato, tagliare, giardino, mucca
Estate: caldo, vacanze, mare, sole, giugno
Inverno: freddo, neve, Natale, dicembre, cappotto
Autunno: foglie, cadere, settembre, castagne, stagione
Primavera: fiori, marzo, stagione, sbocciare, rondini
Vento: soffiare, aria, aquilone, forte, tempesta
Aquilone: volare, vento, filo, cielo, colorato
Palloncino: gonfiare, aria, festa, scoppiare, elio
Regalo: pacco, carta, compleanno, Natale, sorpresa
Festa: musica, ballare, amici, divertirsi, invitati
Ballare: musica, danza, discoteca, passi, ritmo
Cantare: voce, canzone, musica, coro, microfono
Musica: suonare, note, canzone, ascoltare, strumento
Batteria: tamburi, bacchette, suonare, ritmo, strumento
Pianoforte: tasti, suonare, bianchi, neri, strumento
Violino: archetto, corde, suonare, strumento, violinista
Fischietto: arbitro, soffiare, suono, partita, allenatore
Arbitro: partita, fischietto, cartellino, regole, fallo
Gol: rete, porta, segnare, pallone, calcio
Medaglia: oro, vincere, premio, gara, collo
Coppa: vincere, trofeo, campione, premio, alzare
Gara: vincere, corsa, partecipare, traguardo, competizione
Squadra: gruppo, giocatori, insieme, capitano, maglia
Amico: amicizia, compagno, insieme, fidarsi, giocare
Famiglia: mamma, papà, figli, fratelli, casa
Nonna: nonno, anziana, mamma, papà, nipoti
Bambino: piccolo, giocare, figlio, neonato, scuola
Neonato: piccolo, culla, pannolino, piangere, bambino
Re: corona, regina, trono, castello, regno
Corona: re, testa, regina, oro, gioielli
Tesoro: oro, cercare, pirati, forziere, mappa
Caccia al tesoro: indizi, cercare, squadre, gioco, trovare
Nascondino: contare, nascondersi, cercare, tana, gioco
Gita: pullman, viaggio, visitare, pranzo al sacco, giornata
Pullman: autista, gita, viaggio, sedili, posti
Pranzo: mangiare, mezzogiorno, tavola, cibo, pasto
Merenda: pomeriggio, mangiare, panino, spuntino, bambini
Compiti: scuola, casa, esercizi, maestra, studiare
Vacanze: scuola, estate, riposo, finite, partire
Sorriso: bocca, felice, ridere, denti, faccia
Paura: spaventarsi, buio, tremare, fantasma, coraggio
Buio: notte, luce, nero, spegnere, paura
Sogno: dormire, notte, immaginare, incubo, letto
Preghiera: Dio, pregare, Padre Nostro, mani, chiesa
Gesù: Dio, figlio, Maria, Natale, croce
`.trim())

// ================= Parola segreta con l'infiltrato =================
// Tutti ricevono la prima parola, l'infiltrato la seconda (simile) oppure niente.

export const COPPIE_INFILTRATO: [string, string][] = lista(`
mare/lago|gelato/ghiacciolo|cane/lupo|gatto/tigre|pizza/focaccia|spaghetti/tagliatelle|calcio/pallamano|pallavolo/beach volley|tennis/ping pong|bicicletta/monopattino|treno/metropolitana|aereo/elicottero|nave/traghetto|montagna/collina|neve/grandine|pioggia/temporale|sole/lampadina|luna/stella|caffè/tè|latte/yogurt|panino/toast|biscotto/cracker|torta/crostata|cioccolato/caramella|mela/pera|arancia/mandarino|fragola/ciliegia|anguria/melone|banana/ananas|carota/zucchina|pomodoro/peperone|patata/cipolla|cuscino/coperta|letto/divano|sedia/sgabello|tavolo/scrivania|porta/finestra|chiave/lucchetto|forbici/coltello|matita/penna|quaderno/diario|libro/giornale|chitarra/violino|pianoforte/tastiera|tamburo/batteria|tromba/flauto|televisione/computer|telefono/tablet|radio/stereo|orologio/sveglia|occhiali/lenti a contatto|cappello/berretto|sciarpa/cravatta|guanti/calzini|scarpe/ciabatte|zaino/borsa|valigia/borsone|ombrello/impermeabile|spiaggia/piscina|zoo/fattoria|cinema/teatro|museo/biblioteca|chiesa/cappella|scuola/università|ospedale/farmacia|supermercato/mercato|ristorante/pizzeria|bar/gelateria|parco/giardino|bosco/giungla|fiume/ruscello|isola/penisola|vulcano/montagna|deserto/spiaggia|castello/palazzo|re/principe|regina/principessa|mago/strega|pirata/corsaro|cavaliere/soldato|drago/dinosauro|fantasma/zombie|angelo/fata|astronauta/pilota|medico/infermiere|maestra/professoressa|cuoco/pizzaiolo|pompiere/poliziotto|calciatore/allenatore|cantante/attore|ballerina/ginnasta|pittore/scultore|contadino/giardiniere|postino/corriere|leone/tigre|elefante/rinoceronte|giraffa/zebra|scimmia/gorilla|delfino/balena|squalo/piranha|pinguino/foca|aquila/falco|gufo/civetta|gallina/oca|mucca/bue|cavallo/asino|pecora/capra|coniglio/lepre|topo/criceto|serpente/lucertola|rana/rospo|farfalla/libellula|ape/vespa|formica/scarafaggio|ragno/scorpione|Natale/Capodanno|Pasqua/Carnevale|compleanno/onomastico|matrimonio/battesimo|estate/primavera|inverno/autunno|mattina/pomeriggio|colazione/merenda|pranzo/cena|bans/canzone|gioco/sport|caccia al tesoro/orienteering|nascondino/acchiapparella|gita/escursione|tenda/camper|fuoco/brace|candela/torcia|frigorifero/freezer|forno/microonde|pentola/padella|cucchiaio/forchetta|bicchiere/tazza|bottiglia/borraccia|acqua/succo|aranciata/limonata|pane/grissini|pasta/riso|formaggio/burro|prosciutto/salame|uovo/frittata|sale/zucchero|aquilone/palloncino|altalena/scivolo|pallone/frisbee|fischietto/campanella|medaglia/coppa|bandiera/striscione|mappa/bussola|razzo/satellite|robot/computer|fotografia/disegno|specchio/vetro|scala/ascensore|autobus/pullman|macchina/moto|semaforo/strisce pedonali|ponte/galleria|faro/lanterna|sottomarino/barca|sapone/shampoo|spazzolino/pettine|doccia/vasca|asciugamano/accappatoio`).map((c) => c.split('/') as [string, string])

// ================= Venti domande =================
// Uno pensa (o pesca) una cosa, gli altri hanno 20 domande con risposta sì/no per indovinarla.

export const CATEGORIE_VENTI: Record<string, string[]> = {
  Animali: lista(`elefante|giraffa|pinguino|delfino|ape|formica|aquila|gufo|serpente|coccodrillo|cavallo|mucca|gallina|cane|gatto|criceto|tartaruga|lumaca|farfalla|ragno|balena|squalo|polpo|canguro|koala|panda|leone|zebra|scimmia|orso polare|pipistrello|riccio|scoiattolo|volpe|lupo|rana|pappagallo|struzzo|cammello|lombrico`),
  Oggetti: lista(`ombrello|forbici|chiave|orologio|occhiali|cappello|zaino|valigia|bicicletta|pallone|aquilone|candela|lampadina|torcia|martello|scopa|secchio|pentola|cucchiaio|frigorifero|lavatrice|televisore|telefono|computer|libro|matita|gomma|quaderno|lavagna|sedia|tavolo|letto|cuscino|specchio|spazzolino|sapone|asciugamano|chitarra|tamburo|fischietto|medaglia|bandiera|mappa|bussola|tenda|sacco a pelo|altalena|scivolo|palloncino|regalo|campanella|crocifisso|rosario|zainetto da gita|borraccia`),
  Cibi: lista(`pizza|gelato|spaghetti|panino|cioccolato|banana|mela|anguria|fragola|limone|carota|patata|pomodoro|uovo|formaggio|pane|biscotto|torta|caramella|popcorn|latte|miele|nutella|olive|noci|castagne|zucchero filato|polenta|risotto|tortellini|lasagne|patatine|hamburger|cornetto|yogurt|insalata|minestrone|frittata|budino|pesca`),
  Luoghi: lista(`spiaggia|montagna|deserto|polo nord|giungla|castello|piramide|zoo|circo|museo|biblioteca|scuola|ospedale|supermercato|stazione|aeroporto|cinema|teatro|stadio|piscina|parco giochi|luna park|fattoria|bosco|lago Maggiore|vulcano|grotta|isola|faro|chiesa|oratorio|campanile|Roma|Venezia|Milano|Parigi|luna|spazio|sottomarino|treno`),
  Personaggi: lista(`Babbo Natale|la Befana|un pirata|un astronauta|un cavaliere|una principessa|un re|un mago|un clown|un pompiere|un medico|un cuoco|un calciatore|un arbitro|un poliziotto|un contadino|un pescatore|un maestro|un fantasma|un drago|una fata|un angelo|un robot|un supereroe|un cowboy|un indiano d'America|un vichingo|un faraone|un gladiatore|un esploratore|San Francesco|San Luigi|Noè|Mosè|Davide e Golia|il buon samaritano|il figliol prodigo|il pastore con la pecorella|un chierichetto|un animatore dell'oratorio`),
}

// ================= Capo d'orchestra =================
// Il «capo» cambia gesto ogni tanto, tutti lo copiano; chi sta al centro deve scoprire chi è il capo.

export const GESTI_ORCHESTRA = lista(`battere le mani|battere i piedi|schioccare le dita|battere le mani sulle ginocchia|grattarsi la testa|toccarsi il naso|tirarsi le orecchie|fare ciao con la mano|suonare la chitarra|suonare il violino|suonare la tromba|suonare il pianoforte|suonare la batteria|dirigere l'orchestra|remare|nuotare a stile libero|pedalare con le mani|guidare la macchina|fare il volante della moto|lavarsi i denti|pettinarsi|lavarsi la faccia|mangiare la pasta|bere da un bicchiere|mescolare la pentola|impastare la pizza|martellare un chiodo|segare la legna|zappare l'orto|lanciare la canna da pesca|fare le corna da toro|fare il pollo con le braccia|fare la scimmia|fare il coniglio con le orecchie|fare l'elefante con la proboscide|fare il serpente con il braccio|volare come un uccello|fare il pugile|fare il karate|tirare a canestro|palleggiare|fare il portiere|fare il saluto militare|scrivere sul quaderno|fotografare|telefonare|asciugarsi il sudore|sbadigliare|stirarsi|applaudire in alto|ruotare le braccia|spolverare|lavare i vetri|fare la ola|fare il mulinello con le mani|toccarsi le spalle|toccarsi la pancia|grattarsi la schiena|fare il gesto della vittoria|fare pollice in su|indicare il cielo|fare il cuore con le mani|fare il saluto con il cappello|fare finta di piangere|ridere a crepapelle|fare il robot|fare il DJ|ballare il twist|fare la marionetta|fare l'aeroplano|nuotare a rana|spazzare per terra|scuotere le maracas`)

// ================= Lupus nel villaggio =================

export interface Ruolo { nome: string; squadra: 'lupi' | 'villaggio'; descrizione: string; notte?: string }

export const RUOLI_LUPUS: Record<string, Ruolo> = {
  lupo: { nome: 'Lupo', squadra: 'lupi', descrizione: 'Ogni notte, d\'accordo con gli altri lupi, scegli in silenzio una persona da eliminare. Di giorno fingi di essere un cittadino.', notte: 'Lupi, aprite gli occhi e riconoscetevi. Indicate in silenzio chi volete eliminare… Lupi, chiudete gli occhi.' },
  cittadino: { nome: 'Cittadino', squadra: 'villaggio', descrizione: 'Non hai poteri speciali. Di giorno ascolta, ragiona e vota per scoprire i lupi.' },
  veggente: { nome: 'Veggente', squadra: 'villaggio', descrizione: 'Ogni notte indichi una persona e il narratore ti fa capire con un gesto se è un lupo (pollice giù) o no (pollice su).', notte: 'Veggente, apri gli occhi. Indica la persona di cui vuoi conoscere il segreto… (pollice su: non è lupo; pollice giù: è lupo). Veggente, chiudi gli occhi.' },
  guardia: { nome: 'Guardia', squadra: 'villaggio', descrizione: 'Ogni notte proteggi una persona (anche te stesso, ma non la stessa per due notti di fila): se i lupi la scelgono, si salva.', notte: 'Guardia, apri gli occhi. Indica chi vuoi proteggere questa notte… Guardia, chiudi gli occhi.' },
  cacciatore: { nome: 'Cacciatore', squadra: 'villaggio', descrizione: 'Quando vieni eliminato (di notte o di giorno) puoi subito portare con te un altro giocatore a tua scelta.' },
  medium: { nome: 'Medium', squadra: 'villaggio', descrizione: 'Ogni notte il narratore ti dice se l\'ultima persona eliminata di giorno era un lupo o no.', notte: 'Medium, apri gli occhi. (Il narratore indica con il pollice se l\'ultimo eliminato di giorno era un lupo.) Medium, chiudi gli occhi.' },
  innamorati: { nome: 'Innamorato', squadra: 'villaggio', descrizione: 'Sei legato a un altro innamorato: se uno dei due viene eliminato, anche l\'altro lascia il gioco. Vincete con la vostra squadra.', notte: 'Solo la prima notte: innamorati, aprite gli occhi e riconoscetevi… Chiudete gli occhi.' },
  scemo: { nome: 'Scemo del villaggio', squadra: 'villaggio', descrizione: 'Se il villaggio ti elimina con il voto, riveli la carta e resti in gioco, ma da quel momento non puoi più votare.' },
}

export const NARRATORE = {
  inizio: [
    'Tutti seduti in cerchio. Il narratore non gioca: guida la partita e conosce tutti i ruoli.',
    '«Scende la notte sul villaggio: tutti chiudono gli occhi e abbassano la testa.» Chiedete di battere piano le mani sulle ginocchia per coprire i rumori.',
  ],
  giorno: [
    '«Sorge il sole: tutti aprono gli occhi.» Annuncia chi è stato eliminato nella notte (o che nessuno è stato eliminato se la guardia l\'ha salvato).',
    'Chi viene eliminato non rivela il ruolo (a meno che giochiate con i ruoli scoperti) e non parla più.',
    'Discussione libera (consigliati 3–5 minuti con il timer): ognuno dice chi sospetta e perché.',
    'Votazione: al tre tutti indicano una persona. Chi ha più voti viene eliminato. In caso di pareggio, breve difesa dei sospettati e nuovo voto tra loro.',
    'Poi scende di nuovo la notte.',
  ],
  vittoria: [
    'Il villaggio vince quando tutti i lupi sono stati eliminati.',
    'I lupi vincono quando sono tanti quanti (o più) gli altri giocatori rimasti.',
  ],
  consigli: [
    'Per gruppi giovani: un lupo ogni 4–5 giocatori e al massimo due ruoli speciali.',
    'Racconta la notte con fantasia: «Un ululato nel bosco… stamattina il fornaio non apre la bottega».',
    'Nessuno deve restare escluso a lungo: con tanti giocatori, gli eliminati possono aiutare il narratore.',
  ],
}
