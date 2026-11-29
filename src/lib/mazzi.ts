// Mazzi dei «Giochi rapidi» aggiunti dopo i primi: testi originali scritti per OraGO.
// Le voci separate da «|» (o una per riga) sono facili da leggere e da ampliare.

const lista = (s: string) => [...new Set(s.split('|').map((x) => x.trim()).filter(Boolean))]
const righe = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

// ================= Indovinelli =================
// livello 1: piccoli (6–8 anni) · 2: medi (9–11) · 3: grandi (12+)

export interface Indovinello { domanda: string; soluzione: string; livello: 1 | 2 | 3 }
const ind = (livello: 1 | 2 | 3, s: string): Indovinello[] => righe(s).map((r) => {
  const [domanda, soluzione] = r.split(' = ')
  return { domanda: domanda.trim(), soluzione: soluzione.trim(), livello }
})

export const INDOVINELLI: Indovinello[] = [
  ...ind(1, `
Ha i denti ma non morde, pettina ma non parla. Chi è? = Il pettine
Ha le lancette ma non punge, gira tutto il giorno e ti dice quando è ora di merenda. = L'orologio
È bianca, fredda, cade dal cielo d'inverno e con lei fai i pupazzi. = La neve
Più è calda più si scioglie, è buona al cioccolato e alla fragola. = Il gelato
Ha quattro zampe ma non cammina, ci appoggi il piatto per mangiare. = Il tavolo
Ha quattro zampe, uno schienale e non scappa mai: ti ci siedi sopra. = La sedia
Lo apri quando piove e lo chiudi quando c'è il sole. = L'ombrello
È gialla, curva, e la scimmia la sbuccia. = La banana
Ha la coda, ha le orecchie, fa «miao». = Il gatto
Ha tanti tasti ma non apre nessuna porta: ci suoni le canzoni. = Il pianoforte
Vola senza ali e piange senza occhi. = La nuvola
Va in alto se c'è vento e lo tieni con un filo. = L'aquilone
Ha le ruote, i pedali e il campanello. = La bicicletta
Porta la casa sulle spalle e lascia una striscia lucida. = La lumaca
È rotonda, la calci e la passi ai compagni. = La palla
Più ne togli e più diventa grande. = La buca
Ha un occhio solo e una lunga coda di filo: cuce i vestiti. = L'ago
Ha la cresta, canta al mattino e sveglia tutti. = Il gallo
Ti segue dappertutto quando c'è il sole, ma sparisce al buio. = L'ombra
Sta in cielo di notte, a volte è tonda e a volte è una fetta. = La luna
Ha il collo lunghissimo e mangia le foglie degli alberi alti. = La giraffa
È verde fuori, rossa dentro, piena di semi neri. = L'anguria
Si mette sui piedi, ha i lacci e va a scuola con te. = La scarpa
Ha le pagine ma non è un albero, racconta storie senza parlare. = Il libro
Sale e scende ma non si muove mai. = La scala
Ha le dita ma non le unghie: d'inverno ti scalda le mani. = Il guanto
Nasce nell'acqua, vive nell'acqua, ha le pinne e non ha i piedi. = Il pesce
Brilla in cielo di giorno e scalda la terra. = Il sole
Ha le spine ma non è un cactus, ha il profumo e un bel colore rosso. = La rosa
È fatto di cera, ha uno stoppino e fa luce quando si accende. = La candela
Ti guarda e fa le stesse cose che fai tu, ma non parla. = Lo specchio
Ha una lunga proboscide e grandi orecchie. = L'elefante
Ha la buccia arancione, è tonda e fa la spremuta. = L'arancia
Lo si mangia a colazione, ha il buco in mezzo ed è dolce. = La ciambella
Ha la gobba ed è il taxi del deserto. = Il cammello
Lo riempi d'acqua e innaffi i fiori. = L'annaffiatoio
Si gonfia, vola via se lo lasci e scoppia se lo pungi. = Il palloncino
È il re della savana e ha una grande criniera. = Il leone
Fa «cra cra» e salta nello stagno. = La rana
Ha le lettere ma non è un libro: le spedisci con il francobollo. = La busta
Sta sempre a letto ma non dorme mai. = Il cuscino
Ha un cappello ma non ha la testa: cresce nel bosco. = Il fungo
Ha sette colori e appare dopo la pioggia. = L'arcobaleno
Ha le ali, fa il miele e punge. = L'ape
Ha i tasti, lo schermo e fa le chiamate. = Il telefono
Si scrive sulla lavagna e si cancella con il cancellino. = Il gesso
È piccolo, rosso con i puntini neri e porta fortuna. = La coccinella
Ha le zampe lunghe e salta con il marsupio pieno. = Il canguro
È bianco, lo beve il gatto e lo metti nei cereali. = Il latte
`),
  ...ind(2, `
Più ce n'è, meno si vede. = Il buio
Ha le chiavi ma non apre nessuna serratura. = La tastiera
Cammina con quattro zampe al mattino, con due a mezzogiorno e con tre alla sera. = L'uomo (bambino, adulto, anziano con il bastone)
Lo puoi rompere senza toccarlo: basta dire una parola. = Il silenzio
Tutti lo hanno, ma lo usano più gli altri di te. = Il nome
Corre sempre ma non ha le gambe, ha il letto ma non dorme mai. = Il fiume
Ha un collo ma non ha la testa, ha due braccia ma non ha le mani. = La camicia
Ha un occhio ma non vede, gira gira e fa paura ai marinai. = L'uragano
Si alza senza gambe e scende senza piedi: la vedi al mattino sul prato. = La nebbia
Lo prendi senza toccarlo, quando hai la febbre e stai a letto. = Il raffreddore
È tuo, ma gli altri lo vedono meglio di te. = Il viso
Può riempire una stanza ma non occupa spazio. = La luce
Più è asciutto e più bagna. = L'asciugamano
Ha le città ma non le case, ha i fiumi ma non l'acqua, ha i monti ma non le pietre. = La carta geografica
Vola senza ali, corre senza gambe e tutti lo aspettano: non torna mai indietro. = Il tempo
Ha i denti ma non mangia, apre le porte di casa. = La chiave
Fa il giro del mondo restando sempre nello stesso angolo. = Il francobollo
Ha il cappello ma non la testa, ha il piede ma non la scarpa. = Il fungo
Ha le orecchie ma non sente, ha la pancia ma non mangia: ci metti i fiori. = Il vaso
Più è grande e meno pesa. = Il buco
Ha la testa e la coda ma non il corpo. = La moneta
Va su e giù senza muoversi. = La temperatura
Ha mille occhi ma non vede: lo trovi in cucina per scolare la pasta. = Lo scolapasta
Nasce grande e muore piccola, ti fa luce la sera. = La candela
Corre intorno al giardino senza mai muoversi. = La recinzione
Ha le gambe ma non cammina, ha la testa ma non pensa: ci dormi sopra. = Il letto
Si bagna mentre asciuga. = L'asciugamano
Entra secca, esce bagnata e ti fa bello il sorriso. = Lo spazzolino
Ce l'hai davanti ma non lo vedi mai. = Il futuro
Ha un ago ma non cuce, indica sempre il nord. = La bussola
Più ci lavori e più diventa piccola: alla fine della scuola ne resta un pezzetto. = La gomma
È tua ma la usano gli altri per chiamarti: e se la cambi resti sempre tu. = Il soprannome
È piena di buchi ma tiene l'acqua. = La spugna
Ha un fondo ma non ha il coperchio, la porti in testa d'estate. = Il cappello
Tutti la passano ma nessuno la vede: dura 60 minuti. = L'ora
Ha la coda lunga, la porta un bambino e corre nel vento. = L'aquilone
Va a letto con le scarpe. = Il cavallo (con i ferri)
Ha due gobbe, vive nel deserto e beve una volta ogni tanto. = Il cammello
Lo lanci per aria e torna da te senza che lo prendi: è australiano. = Il boomerang
Cosa ha le radici che nessuno vede ed è più alto degli alberi? = La montagna
Che cosa si rompe appena lo dici? = Un segreto (o il silenzio)
Ci entri da una parte, esci dall'altra e sei sempre fuori. = Il tunnel
Ha un sacco di anelli ma non è un gioielliere. = L'albero (con gli anelli del tronco)
Più ne fai, più ne lasci dietro di te. = I passi
Senza mai essere stanco, ti tiene su tutto il giorno: è sotto i tuoi piedi. = Il pavimento
Ha due mani e una faccia, ma non ha le braccia. = L'orologio
Si mette in tavola, si taglia, ma non si mangia. = Il mazzo di carte
Quando è nuovo è nero, quando lo usi è rosso, quando lo butti è grigio. = Il carbone
Più la temperi e più si accorcia. = La matita
Cosa ha un pollice e quattro dita ma non è vivo? = Il guanto
Ha i fogli ma non è un albero, ha le righe ma non è una prigione. = Il quaderno
Dove si trova il venerdì prima del giovedì? = Nel dizionario
Cosa porta la gente a vedere la tua casa senza muoversi? = La finestra
Si apre e si chiude, ti protegge dal sole sulla spiaggia. = L'ombrellone
Ha un letto, una bocca e corre al mare. = Il fiume
Gira tutto il giorno e ti dà l'aria fresca d'estate. = Il ventilatore
È nera, è bianca, è a strisce e non è una zebra: la attraversi per strada. = Le strisce pedonali
È rotondo come una palla, sta in cielo ed è fatto di gas: ci viviamo sopra. = Il pianeta Terra
`),
  ...ind(3, `
Più ne prendi e più ne lasci. = Le impronte
Ha città senza persone, foreste senza alberi e mari senza acqua. = La mappa
Se mi hai, vuoi condividermi; se mi condividi, non mi hai più. = Il segreto
Cosa si può prendere ma mai tenere? = Il respiro
Cosa diventa più bagnato più asciuga? = L'asciugamano
Cosa sale ma non scende mai? = L'età
Cosa appartiene a te ma lo usano gli altri? = Il tuo nome
Ha un capo ma non ha i capelli, si rompe se lo tiri. = Il filo
Lo compri per mangiare ma non lo mangi mai. = Il piatto (o le posate)
Se mi dai da mangiare vivo, se mi dai da bere muoio. = Il fuoco
Parla tutte le lingue senza averne imparata nessuna. = L'eco
Ha un collo ma non la testa, e porta un tappo come cappello. = La bottiglia
Cosa c'è al centro di Roma? = La lettera M
Quale mese ha 28 giorni? = Tutti i mesi
Un uomo guarda una foto e dice: «Non ho fratelli né sorelle, ma il padre di quest'uomo è il figlio di mio padre». Chi c'è nella foto? = Suo figlio
Se ci sono tre mele e ne prendi due, quante ne hai? = Due
Quanti animali di ogni specie portò Mosè sull'arca? = Nessuno: fu Noè
Cosa ha un cuore che non batte? = Il carciofo
Inizia con la «P», finisce con la «A» e ha migliaia di lettere. = La posta
Cosa si rompe quando la pronunci? = La promessa (o il silenzio)
Quanti mesi hanno 31 giorni? = Sette
Cosa non si può tenere senza prima darla? = La parola
Più è grande, meno la vedi. = L'oscurità
Ha mani ma non può applaudire. = L'orologio
Esiste un tipo di albero che puoi portare in mano. Quale? = La palma (della mano)
Cosa ha 13 cuori ma nessun organo? = Un mazzo di carte (13 carte di cuori)
È sempre davanti a te ma non puoi vederlo. = Il domani
Cosa ha un letto ma non dorme, una bocca ma non mangia? = Il fiume
Viaggia in tutto il mondo restando nell'angolo. = Il francobollo
Cosa va su quando la pioggia scende? = L'ombrello
Più ne togli, più diventa grande. = Il buco
Un padre e un figlio hanno un incidente. Il chirurgo dice: «Non posso operarlo, è mio figlio». Com'è possibile? = Il chirurgo è la mamma
Cosa puoi tenere nella mano destra ma non nella sinistra? = Il gomito sinistro
Qual è la cosa che più si asciuga e più si bagna? = L'asciugamano
In una corsa superi il secondo: in che posizione sei? = Secondo
Cosa ha 88 tasti ma non apre nessuna porta? = Il pianoforte
Più lo tagli, più diventa lungo. = Il fosso
Sono sempre in due, uno davanti e uno dietro, e non si vedono mai. = I talloni
Cade senza farsi male, sale senza scale. = La pioggia (e il vapore)
Quale animale salta più in alto di una casa? = Tutti: le case non saltano!
Cosa può correre ma non camminare, ha una bocca ma non parla? = Il fiume
Che cosa ha un occhio ma non vede? = L'ago
Ha radici invisibili, è più alto degli alberi, sale sale ma non cresce mai. = La montagna
Cosa trovi una volta in un minuto, due volte in un momento e mai in cento anni? = La lettera M
Quale strumento musicale non puoi suonare ma ti dà sempre il «La»? = Il diapason
Cosa ha un piede ma non cammina, una testa ma non pensa? = Il cavolo (o il fungo)
Ti do un consiglio: più mi guardi e meno mi vedi. Chi sono? = La nebbia
Più lavoro e più divento piccolo: con me disegni e scrivi. = La matita
È stato ieri, sarà domani: cos'è? = Oggi
`),
]

// ================= Rebus con le emoji =================
// Una sequenza di emoji che fa indovinare un titolo, una fiaba, un modo di dire o una cosa.
export interface Rebus { emoji: string; soluzione: string; tipo: string }
const reb = (tipo: string, s: string): Rebus[] => righe(s).map((r) => {
  const [emoji, soluzione] = r.split(' = ')
  return { emoji: emoji.trim(), soluzione: soluzione.trim(), tipo }
})
export const REBUS: Rebus[] = [
  ...reb('Fiabe e storie', `
👧🔴🐺👵 = Cappuccetto Rosso
👸🍎😴🪞 = Biancaneve
👠🎃🕛👸 = Cenerentola
🐷🐷🐷🐺🏠 = I tre porcellini
🧒🤥🪵 = Pinocchio
👦👧🍬🏠🧙 = Hansel e Gretel
🧜‍♀️🌊🦀 = La sirenetta
🦁👑🌅 = Il re leone
👸🌹🐻 = La bella e la bestia
🧒🦁🐆🐍🌴 = Il libro della giungla
❄️👸⛄ = Frozen
🐢🏃🐇 = La lepre e la tartaruga
🦊🍇 = La volpe e l'uva
🐜🦗☀️❄️ = La cicala e la formica
🧞🪔🧔 = Aladino
👦🧚‍♀️⏰🐊🏝️ = Peter Pan
👸🐸💋 = Il principe ranocchio
🐭🐱🧀 = Topo e gatto
🦆🐣😢🦢 = Il brutto anatroccolo
👸🛏️🫛 = La principessa sul pisello
🐕🐕🐕… 1️⃣0️⃣1️⃣ = La carica dei 101
🧸🍯🐝 = Winnie the Pooh
🐟🔎👨‍👦 = Alla ricerca di Nemo
🚗⚡🏁 = Cars
🧸🤠🚀 = Toy Story
`),
  ...reb('Modi di dire', `
🐦🐦🪨 = Prendere due piccioni con una fava
😴🐿️ = Dormire come un ghiro
🌧️🐱🐶 = Piove a catinelle
⏰💰 = Il tempo è denaro
🧊💔 = Rompere il ghiaccio
🐟🌊 = Sentirsi come un pesce nell'acqua
🍰🍒 = La ciliegina sulla torta
🐘🧠 = Avere una memoria da elefante
🦊😏 = Furbo come una volpe
🐌🐢 = Lento come una lumaca
🦁❤️ = Avere un cuore di leone
🥚🐔❓ = È nato prima l'uovo o la gallina?
🤐🐟 = Muto come un pesce
🌹🌵 = Non c'è rosa senza spine
👁️👁️👂 = Occhio non vede, cuore non duole
🐎🎁👄 = A caval donato non si guarda in bocca
🐺🐑 = Lupo travestito da pecora
`),
  ...reb('Cose e luoghi', `
☀️🌻 = Il girasole
🌈🌧️☀️ = L'arcobaleno
🍕🇮🇹 = La pizza
🧊🍦 = Il gelato
⚽🏟️ = Lo stadio
🏖️⛱️🌊 = La spiaggia
🎄🎅🎁 = Natale
🥚🐰🌷 = Pasqua
🎃👻🍬 = Halloween
🎂🕯️🎉 = Il compleanno
🏰👑🐉 = Il castello
🚀🌕👨‍🚀 = Lo sbarco sulla luna
🌋🔥 = Il vulcano
🐝🌸🍯 = Il miele
🍝🍅🧀 = Gli spaghetti al pomodoro
🚂🎫🧳 = Il viaggio in treno
⛪🔔 = Il campanile
🙏☀️🎒🧒 = L'oratorio estivo!
⛺🔥🌲 = Il campeggio
🎪🤡🐘 = Il circo
`),
]

// ================= Vero o falso =================
// «V» o «F», l'affermazione e una breve spiegazione da leggere dopo.
export interface VeroFalso { vero: boolean; frase: string; perche: string; livello: 1 | 2 }
const vf = (livello: 1 | 2, s: string): VeroFalso[] => righe(s).map((r) => {
  const [vero, frase, perche] = r.split(' | ')
  return { vero: vero.trim() === 'V', frase: frase.trim(), perche: (perche ?? '').trim(), livello }
})
export const VERO_FALSO: VeroFalso[] = [
  ...vf(1, `
V | Il ragno ha otto zampe. | Gli insetti ne hanno sei, i ragni otto.
F | Il pomodoro è una verdura. | Per i botanici è un frutto: contiene i semi.
V | La balena è un mammifero. | Respira aria e allatta i piccoli.
F | I pinguini vivono al Polo Nord. | Vivono quasi tutti nell'emisfero sud, al Polo Sud e dintorni.
V | Le api fanno il miele. | Lo producono dal nettare dei fiori.
F | Il sole gira intorno alla Terra. | È la Terra che gira intorno al Sole.
V | La giraffa ha la lingua di colore scuro, quasi blu. | Così si scotta meno al sole mentre mangia.
F | Le mucche bevono latte. | Bevono acqua; il latte lo fanno per i vitellini.
V | Il polpo ha tre cuori. | Due pompano il sangue alle branchie, uno al resto del corpo.
F | Il cammello conserva l'acqua nella gobba. | Nella gobba c'è grasso, che usa come riserva.
V | Una settimana ha sette giorni. | Dal lunedì alla domenica.
F | La luna fa luce propria. | Riflette la luce del Sole.
V | I gatti dormono molte ore al giorno. | Anche 12–16 ore!
F | Il ghiaccio affonda nell'acqua. | Galleggia, perché è più leggero dell'acqua liquida.
V | Le stelle marine non hanno il cervello. | Hanno una rete di nervi, ma niente cervello.
F | Gli struzzi nascondono la testa sotto la sabbia. | È una leggenda: abbassano la testa per girare le uova nel nido.
V | La Terra è più grande della Luna. | Circa quattro volte più larga.
F | I pipistrelli sono uccelli. | Sono mammiferi che volano.
V | Le farfalle sentono i sapori con le zampe. | Hanno dei sensori del gusto sulle zampe.
F | Le carote fanno diventare blu la pelle. | Al massimo, mangiandone tantissime, la pelle diventa un po' arancione!
V | Il cuore è un muscolo. | Batte senza fermarsi mai.
F | I pesci rossi hanno una memoria di tre secondi. | Ricordano cose anche per mesi.
V | L'Italia ha la forma di uno stivale. | E la Sicilia sembra il pallone!
F | Il pallone da calcio ha sempre la forma di un cubo. | È una sfera, ovviamente!
V | I denti da latte cadono e ne crescono di nuovi. | Arrivano i denti definitivi.
F | Il serpente ha le zampe. | Non ne ha: striscia.
V | La neve è fatta di cristalli di ghiaccio. | Ogni fiocco ha sei punte.
F | Il colore delle foglie in autunno diventa blu. | Diventano gialle, arancioni e rosse.
V | Le rane possono respirare anche attraverso la pelle. | Per questo devono stare in posti umidi.
F | Il koala è un orso. | È un marsupiale, come il canguro.
V | L'arcobaleno ha sette colori. | Rosso, arancione, giallo, verde, azzurro, indaco, violetto.
F | Il lunedì viene dopo il martedì. | Viene prima!
V | Il formaggio si fa con il latte. | Di mucca, pecora, capra o bufala.
F | Gli elefanti hanno paura dei topi. | È una leggenda dei cartoni animati.
V | I coccodrilli non possono tirare fuori la lingua. | È attaccata al fondo della bocca.
F | La lumaca ha quattro occhi. | Ha due occhi in cima ai tentacoli lunghi.
V | Le piante hanno bisogno di luce per crescere. | Con la luce fanno la fotosintesi.
F | Il fuoco ha bisogno dell'acqua per bruciare. | Ha bisogno di ossigeno; l'acqua lo spegne.
V | Il cavalluccio marino è un pesce. | Anche se non sembra!
F | Il papà cavalluccio marino non si occupa dei piccoli. | È proprio il papà che porta le uova nella sua tasca.
V | Il Lago Maggiore bagna anche la Svizzera. | La parte nord è in Svizzera.
F | Luino si trova sul Lago di Garda. | È sul Lago Maggiore.
V | Una partita di calcio dura due tempi da 45 minuti. | Più il recupero.
F | La pallavolo si gioca con i piedi. | Si gioca con le mani (e il calcio con i piedi).
V | I pappagalli possono imitare la voce umana. | Ripetono suoni e parole.
F | Il sale e lo zucchero hanno lo stesso sapore. | Uno è salato, l'altro dolce!
V | La lingua è un muscolo. | Anzi, un gruppo di muscoli.
F | Si può vedere il vento. | Si vedono solo le cose che muove.
V | Esistono pesci che volano fuori dall'acqua. | I pesci volanti planano per decine di metri.
V | Il pesce pagliaccio vive tra i tentacoli dell'anemone di mare. | L'anemone lo protegge e lui la pulisce.
F | Le galline sanno volare alte come le aquile. | Al massimo fanno brevi voli bassi.
V | Il gufo può girare la testa quasi tutta all'indietro. | Fino a circa 270 gradi.
F | I conigli mangiano soprattutto carote. | Mangiano soprattutto fieno ed erba.
V | Le giraffe dormono pochissimo, a volte meno di due ore al giorno. | Fanno brevi pisolini, spesso in piedi.
F | Il latte di mucca è verde. | È bianco, anche se la mucca mangia l'erba.
V | La pioggia è acqua che cade dalle nuvole. | Le goccioline si uniscono e diventano pesanti.
F | D'estate in Italia fa più freddo che d'inverno. | Fa più caldo, ovviamente!
V | Il cane ha un olfatto molto più potente del nostro. | Riconosce odori che noi non sentiamo affatto.
F | Le lumache hanno le ossa. | Hanno il guscio ma niente scheletro.
V | La farfalla prima è un bruco. | Poi fa il bozzolo e si trasforma.
F | Il girino diventa una lucertola. | Diventa una rana.
V | Le api comunicano ballando. | Con una danza indicano dove sono i fiori.
F | Il sole è un pianeta. | È una stella.
V | I nostri capelli crescono anche mentre dormiamo. | Crescono circa un centimetro al mese.
F | Le orecchie servono solo per sentire. | Aiutano anche l'equilibrio!
V | Il canguro non riesce a camminare all'indietro. | Per la forma delle zampe e della coda.
F | Il pane si fa con il riso. | Si fa con la farina, di solito di grano.
V | Le zebre hanno ognuna strisce diverse. | Come le nostre impronte digitali.
F | L'acqua del mare è dolce. | È salata.
V | Il lombrico aiuta la terra a essere fertile. | Scava gallerie e la rimescola.
F | Il gatto vede benissimo nel buio totale. | Vede bene con poca luce, ma al buio completo no.
V | Una stella marina può far ricrescere un braccio perso. | Le braccia ricrescono lentamente.
V | Il mese di febbraio è il più corto dell'anno. | Ha 28 giorni, 29 negli anni bisestili.
`),
  ...vf(2, `
V | Il cuore di una balena azzurra è grande come una piccola automobile. | È il cuore più grande del mondo animale.
F | La Grande Muraglia cinese si vede a occhio nudo dalla Luna. | È troppo stretta: dalla Luna non si vede.
V | Il miele, se ben chiuso, non va a male per moltissimi anni. | Ne è stato trovato di commestibile nelle tombe egizie.
F | I fulmini non cadono mai due volte nello stesso punto. | Cadono spesso sugli stessi punti alti, come i grattacieli.
V | Il Monte Bianco è la montagna più alta delle Alpi. | Supera i 4.800 metri.
F | Roma è la città più a nord d'Italia. | È al centro: le città più a nord sono in Alto Adige e Friuli.
V | Il Po è il fiume più lungo d'Italia. | Circa 650 chilometri.
F | Il Sahara è il deserto più grande del mondo. | Se si contano anche i deserti freddi, è più grande l'Antartide.
V | La luce del Sole impiega circa 8 minuti per arrivare sulla Terra. | Viaggia a 300.000 km al secondo.
F | Gli esseri umani usano solo il 10% del cervello. | Usiamo tutto il cervello, anche se non tutto insieme.
V | Le impronte digitali sono diverse per ogni persona. | Anche per i gemelli identici.
F | Le formiche dormono 12 ore di fila. | Fanno tanti pisolini brevi durante il giorno.
V | Il diamante è fatto di carbonio, come la grafite delle matite. | Cambia il modo in cui sono legati gli atomi.
F | Venere è il pianeta più lontano dal Sole. | È il secondo più vicino; il più lontano è Nettuno.
V | Giove è il pianeta più grande del Sistema solare. | Ci starebbero dentro più di mille Terre.
F | I camaleonti cambiano colore solo per mimetizzarsi. | Lo fanno soprattutto per la temperatura e per comunicare.
V | Il corpo umano adulto ha 206 ossa. | Un neonato ne ha di più, che poi si saldano.
F | Le ossa più piccole del corpo sono nelle dita dei piedi. | Sono nell'orecchio: martello, incudine e staffa.
V | I delfini dormono con metà cervello alla volta. | Così continuano a respirare e a stare attenti.
F | La Torre di Pisa è dritta. | È famosa proprio perché è pendente.
V | Il calcio è lo sport più seguito al mondo. | Miliardi di tifosi.
F | Alle Olimpiadi antiche gareggiavano anche i robot. | Si tenevano nell'antica Grecia, quasi 3.000 anni fa.
V | Il primo uomo a camminare sulla Luna fu Neil Armstrong, nel 1969. | «Un piccolo passo per un uomo…»
F | Cristoforo Colombo arrivò in America nel 1942. | Ci arrivò nel 1492.
V | Gli squali esistevano già prima dei dinosauri. | Esistono da più di 400 milioni di anni.
F | Gli struzzi sanno volare. | Sono troppo pesanti, ma corrono velocissimi.
V | Il colibrì può volare all'indietro. | È l'unico uccello che ci riesce davvero.
F | L'acqua bolle sempre a 100 gradi, anche in alta montagna. | In montagna bolle prima, perché la pressione è più bassa.
V | In Australia ci sono più canguri che persone. | Si stimano decine di milioni di canguri.
F | La Svizzera ha il mare. | Non ha sbocchi sul mare, ma tanti laghi.
V | La Bibbia è il libro più tradotto della storia. | In migliaia di lingue.
F | San Francesco d'Assisi visse nel Novecento. | Visse tra il 1100 e il 1200.
V | San Giovanni Bosco è il santo patrono degli oratori e dei giovani. | Fondò l'oratorio a Torino nell'Ottocento.
F | Il Natale si festeggia il 25 novembre. | Il 25 dicembre.
V | Le tartarughe marine tornano a deporre le uova sulla spiaggia dove sono nate. | Si orientano con il campo magnetico terrestre.
F | Il cammello ha tre gobbe. | Il dromedario ne ha una, il cammello due.
V | Il gatto fa le fusa anche quando è nervoso o dolorante. | Non solo quando è contento.
F | I tulipani sono nati in Olanda. | Arrivano dall'Asia centrale e dalla Turchia.
V | Il sangue dei polpi è blu. | Contiene rame invece del ferro.
F | La parola «ciao» viene dall'inglese. | Viene dal veneziano «s'ciavo», cioè «sono tuo servo».
V | Il pianoforte ha 88 tasti. | 52 bianchi e 36 neri.
F | Il violino si suona soffiando. | Si suona con l'archetto sulle corde.
V | Gli orsi polari hanno la pelle nera sotto il pelo bianco. | La pelle nera assorbe meglio il calore.
F | I pomodori sono arrivati in Italia dai Romani. | Arrivarono dall'America dopo il 1500.
V | Le patate arrivano dall'America del Sud. | Dalle Ande, in Perù.
F | La pizza Margherita deve il nome a una margherita fiore. | Si racconta che fu dedicata alla regina Margherita.
V | Il cuore batte circa 100.000 volte al giorno. | Più di 35 milioni di volte in un anno.
V | Ogni fiocco di neve ha sei punte o sei lati. | Per come si legano le molecole d'acqua.
F | Mercurio è il pianeta più caldo. | È Venere, per via della sua atmosfera densa.
V | I pinguini imperatori papà tengono l'uovo sulle zampe per circa due mesi. | Senza mangiare, nel freddo antartico.
F | L'Everest si trova nelle Alpi. | È nell'Himalaya, tra Nepal e Cina.
V | La lingua più parlata come lingua madre al mondo è il cinese mandarino. | Lo parlano centinaia di milioni di persone.
F | Le banane crescono sottoterra come le patate. | Crescono in grappoli sulla pianta.
V | Gli alberi comunicano tra loro attraverso le radici e i funghi. | Si scambiano sostanze e segnali.
F | Gli occhi degli esseri umani crescono per tutta la vita. | Restano più o meno della stessa misura da adulti; naso e orecchie invece crescono un po'.
V | Il Lago Maggiore è uno dei laghi più grandi d'Italia. | Secondo solo al Lago di Garda.
F | Il ghepardo è l'animale più veloce dell'acqua. | È il più veloce sulla terra; in acqua lo è il pesce vela.
V | Il falco pellegrino in picchiata supera i 300 km all'ora. | È l'animale più veloce in assoluto.
V | I pomodori, le patate e le melanzane sono parenti. | Fanno tutti parte della famiglia delle solanacee.
F | La Gioconda fu dipinta da Michelangelo. | La dipinse Leonardo da Vinci.
V | Leonardo da Vinci scriveva spesso al contrario, come allo specchio. | Da destra a sinistra.
F | L'Italia ha 25 regioni. | Ne ha 20.
V | Il Vaticano è lo Stato più piccolo del mondo. | Meno di mezzo chilometro quadrato.
V | L'Antartide è il continente più freddo. | Si sono misurati quasi −90 gradi.
F | La Terra è perfettamente rotonda. | È un po' schiacciata ai poli.
V | L'Oceano Pacifico è il più grande del mondo. | Copre circa un terzo della superficie terrestre.
F | Saturno è l'unico pianeta con gli anelli. | Anche Giove, Urano e Nettuno hanno anelli, più sottili.
V | Un anno sulla Terra dura circa 365 giorni. | Il tempo di un giro intorno al Sole.
F | Su Marte ci sono fiumi pieni d'acqua. | Oggi l'acqua c'è solo come ghiaccio o vapore.
V | La Luna si allontana dalla Terra di qualche centimetro ogni anno. | Circa 3,8 centimetri.
F | Gli astronauti nello spazio non crescono di altezza. | Senza gravità la schiena si allunga di qualche centimetro.
V | Le piante producono l'ossigeno che respiriamo. | Con la fotosintesi.
F | L'aria è fatta soprattutto di ossigeno. | È fatta soprattutto di azoto (quasi 4/5).
V | Il suono viaggia più veloce nell'acqua che nell'aria. | Circa quattro volte più veloce.
F | Il tuono arriva prima del fulmine. | Il lampo si vede prima, perché la luce è più veloce del suono.
V | I gechi riescono a camminare sul soffitto. | Grazie a minuscoli peli sulle zampe.
F | Gli uccelli discendono dai pesci. | Discendono dai dinosauri.
V | Il pomodoro arrivò in Europa dalle Americhe. | Dopo i viaggi di Colombo.
F | Il cioccolato nasce da una pianta di fragola. | Nasce dai semi della pianta del cacao.
V | Il caffè si fa dai semi di una pianta. | La pianta del caffè, che cresce nei paesi caldi.
F | Le Alpi sono più alte dell'Himalaya. | L'Himalaya è più alto: lì c'è l'Everest.
V | Il Mar Morto è così salato che si galleggia senza fatica. | Contiene moltissimo sale.
F | Il Nilo scorre in Sud America. | Scorre in Africa; in Sud America c'è il Rio delle Amazzoni.
V | Venezia è costruita su tante piccole isole. | Collegate da ponti e canali.
F | Milano è la capitale d'Italia. | La capitale è Roma.
V | Il tricolore italiano è verde, bianco e rosso. | Da sinistra a destra.
F | L'inno d'Italia si intitola «Volare». | È il «Canto degli italiani» di Mameli.
V | Le Olimpiadi si tengono ogni quattro anni. | Le estive e le invernali si alternano ogni due anni.
F | Nel basket ogni canestro vale sempre 5 punti. | Vale 1, 2 o 3 punti.
V | Una squadra di pallavolo in campo ha sei giocatori. | Sei per parte.
F | Nel calcio il portiere può prendere la palla con le mani in tutto il campo. | Solo dentro la sua area di rigore.
V | Il Tour de France è una gara di ciclismo. | Si corre ogni estate.
F | Le Olimpiadi moderne sono nate nel 1996. | Sono nate nel 1896, ad Atene.
V | Beethoven compose musica anche quando era diventato sordo. | Tra cui la Nona Sinfonia.
F | Mozart era un pittore. | Era un grande musicista e compositore.
V | Il Colosseo si trova a Roma. | Si chiamava Anfiteatro Flavio.
F | Le piramidi di Giza si trovano in Messico. | Sono in Egitto.
V | Gli antichi Romani usavano già il cemento. | Il loro calcestruzzo è durato fino a oggi.
F | Gli antichi Egizi scrivevano con l'alfabeto italiano. | Usavano i geroglifici.
V | Il velcro è stato inventato guardando i semi di una pianta che si attaccano ai vestiti. | I semi della bardana.
F | Il telefono è stato inventato nel 2000. | Nell'Ottocento.
V | L'aspirina deriva da una sostanza che si trova nella corteccia del salice. | L'acido salicilico.
F | I vaccini sono stati inventati dagli astronauti. | Il primo vaccino è di Edward Jenner, alla fine del Settecento.
V | Il sangue fa il giro di tutto il corpo in circa un minuto. | Spinto dal cuore.
V | Ridere fa bene alla salute. | Rilassa i muscoli e mette di buon umore.
F | Le unghie sono fatte di osso. | Sono fatte di cheratina, come i capelli.
V | Il naso può riconoscere migliaia di odori diversi. | Forse molti di più!
F | I neonati hanno meno ossa degli adulti. | Ne hanno di più: circa 300, che poi si saldano.
V | Bere acqua è importante soprattutto quando fa caldo. | Si perde acqua con il sudore.
F | Il cervello sente dolore. | Il cervello non ha sensori del dolore al suo interno.
V | Esistono anche le api senza pungiglione. | Vivono nei paesi tropicali.
F | Il panda gigante mangia soprattutto pesce. | Mangia quasi solo bambù.
V | Il cuculo depone le uova nei nidi di altri uccelli. | Gli altri uccelli covano le sue uova.
F | I serpenti chiudono gli occhi per dormire. | Non hanno palpebre: dormono a occhi aperti.
V | Le formiche possono sollevare molte volte il loro peso. | Anche decine di volte.
F | Il pesce più grande del mondo è il delfino. | È lo squalo balena (e il delfino è un mammifero).
V | Il bradipo è così lento che sul suo pelo crescono delle alghe. | Per questo a volte sembra verdognolo.
F | I gatti non sanno nuotare. | Sanno nuotare, ma di solito non amano l'acqua.
V | Il pipistrello si orienta con l'eco dei suoi versi. | Si chiama ecolocalizzazione.
F | L'uovo di gallina ha due tuorli sempre. | Di solito uno; ogni tanto capitano uova con due.
`),
]

// ================= Canzoni da mimare, fischiettare o canticchiare =================
export const CANZONI: Record<string, string[]> = {
  'Cartoni e film': lista(`Il cerchio della vita (Il re leone)|Hakuna matata (Il re leone)|Libre (Frozen)|Siamo amici (Toy Story)|Lo stretto indispensabile (Il libro della giungla)|Il mondo è mio (Aladdin)|In fondo al mar (La sirenetta)|La bella e la bestia|Bibbidi-bobbidi-bu (Cenerentola)|Ho un sogno (Rapunzel)|Oltre l'orizzonte (Oceania)|Non si parla di Bruno (Encanto)|Ricordami (Coco)|Ghostbusters|Supercalifragilistichespiralidoso (Mary Poppins)|Un poco di zucchero (Mary Poppins)|Un amico come me (Aladdin)|Heigh-ho (Biancaneve)|Hai un amico in me (Toy Story)|La sigla dei Puffi|La sigla dei Pokémon|La sigla di Peppa Pig|We are the champions (dagli stadi)|Il tema di Star Wars|Il tema di Harry Potter|Il tema della Pantera Rosa|Il tema dello squalo (Lo squalo)|Il tema di Mission Impossible|La sigla dei Simpson`),
  'Zecchino d\'Oro e bambini': lista(`Il coccodrillo come fa|Volevo un gatto nero|Il caffè della Peppina|Quarantaquattro gatti|Il pulcino ballerino|Le tagliatelle di nonna Pina|Whisky il ragnetto|Popoff|Il valzer del moscerino|Torero Camomillo|Lettera a Pinocchio|La gatta (Gino Paoli)|Nella vecchia fattoria|Giro giro tondo|Fra Martino campanaro|Tanti auguri a te|La bella lavanderina|Alla fiera dell'est|Il ballo del qua qua|Ninna nanna ninna oh|Batti le manine|Le ruote del bus|Se sei felice tu lo sai batti le mani|Ci son due coccodrilli|Il trenino (Ciuf ciuf)|Un elefante si dondolava|La canzone dei dinosauri|Goccia dopo goccia|Il katalicammello|Ma che musica maestro`),
  'Oratorio e grest': lista(`Jesus Christ you are my life|Alleluia (passeranno i cieli)|Resta qui con noi|Symbolum 77 (Tu sei la mia vita)|Il canto dell'amore|Laudato si'|Osanna eh|Bans del cocomero|Bans «Ram sam sam»|Bans «Ci vuole un fiore»|Bans «Il pinguino»|Bans «Banana»|Bans «Brucio»|Bans «La tartaruga»|Bans «Siamo i ragazzi dell'oratorio»|Ti ringrazio mio Signore|Servo per amore|Su ali d'aquila|Dov'è carità e amore|Vieni Spirito d'amore|Il Signore è la mia salvezza|Questo è il giorno che ha fatto il Signore|Te al centro del mio cuore|Gioia nel cuore|Cantico delle creature`),
  'Canzoni famose': lista(`Nel blu dipinto di blu (Volare)|L'italiano (Lasciatemi cantare)|Azzurro|Sarà perché ti amo|Felicità|Gloria|Ti amo|Un'emozione per sempre|Vita spericolata|Albachiara|Ragazzo fortunato|Penso positivo|L'ombelico del mondo|La notte (Arisa)|Soldi|Zitti e buoni|Brividi|Tutto molto interessante|Andamento lento|Il ballo del mattone|Bella ciao|O sole mio|Funiculì funiculà|Tu vuo' fà l'americano|Mamma Maria|Una canzone per te|50 special|Il pulcino Pio|Jingle Bells|Astro del ciel|We will rock you|Happy|Despacito|Waka waka|YMCA|Macarena|Shape of you|Bohemian Rhapsody|Let it be|Yellow submarine|Dancing Queen|Thriller|Billie Jean|Happy birthday|Seven nation army (po po po po po po po)|Gangnam style|La cucaracha|Jingle bell rock|Feliz Navidad|Il ballo di Simone`),
}

// ================= Disegna e indovina =================
export const DA_DISEGNARE: Record<string, string[]> = {
  Facile: lista(`sole|luna|stella|casa|albero|fiore|cane|gatto|pesce|uccello|mela|banana|pera|ciliegia|gelato|torta|pizza|palla|bicicletta|macchina|treno|aereo|nave|barca|ombrello|occhiali|cappello|scarpa|calzino|maglietta|chiave|porta|finestra|letto|sedia|tavolo|lampadina|candela|orologio|libro|matita|forbici|telefono|televisione|cuore|nuvola|pioggia|arcobaleno|montagna|mare|serpente|lumaca|farfalla|ape|ragno|coniglio|topo|tartaruga|elefante|giraffa|fungo|carota|uovo|pane|bicchiere|tazza|cucchiaio|forchetta|coltello|chitarra|tamburo|palloncino|aquilone|regalo|stella marina|pupazzo di neve|faccina sorridente|occhio|naso|bocca|mano|piede|orecchio`),
  Medio: lista(`castello|razzo|astronauta|robot|drago|principessa|pirata|fantasma|sirena|dinosauro|vulcano|isola|palma|cactus|faro|ponte|tenda|fuoco|zaino|valigia|tenda da campeggio|pinguino|polpo|granchio|balena|squalo|delfino|coccodrillo|scimmia|canguro|cammello|gufo|pavone|gallina|mucca|maiale|pecora|cavallo|unicorno|campana|chiesa|campanile|scivolo|altalena|canestro|porta da calcio|racchetta|pattini|sci|monopattino|elicottero|sottomarino|trattore|camion dei pompieri|ambulanza|semaforo|lampione|fontana|panchina|altalena|ombrellone|sdraio|secchiello|paletta|occhiali da sole|corona|bacchetta magica|scopa|cappello da mago|calamita|lente d'ingrandimento|microscopio|computer|cuffie|macchina fotografica|lavatrice|frigorifero|ventilatore|forno|tostapane|frullatore|vasca da bagno|doccia|spazzolino|dentifricio|pettine|asciugacapelli`),
  Difficile: lista(`gioia|paura|vacanza|sogno|amicizia|compleanno|estate|inverno|tempesta|eco|silenzio|musica|terremoto|eclissi|gravità|riflesso|ombra|tramonto|alba|nebbia|vento|fulmine|cascata|deserto|giungla|polo nord|labirinto|caccia al tesoro|picnic|fuochi d'artificio|giostra|montagne russe|circo|acquario|zoo|museo|biblioteca|ospedale|supermercato|stazione|aeroporto|oratorio|grest|preghiera|merenda|squadra|arbitro|gol|rigore|fuorigioco|tifoso|campione|medaglia|podio|staffetta|tiro alla fune|nascondino|mosca cieca|ruba bandiera|telefono senza fili|sedie musicali|bolla di sapone|ragnatela|nido|alveare|formicaio|tana|igloo|piramide|mummia|cavaliere|armatura|spada|scudo|cannone|veliero|mappa del tesoro|bussola|cannocchiale|mongolfiera|paracadute|satellite|pianeta|cometa|alieno|astronave`),
}

// ================= Storia a più voci =================
export const STORIA: Record<string, string[]> = {
  Inizio: righe(`
C'era una volta, in un oratorio dove le palle non cadevano mai a terra…
Una mattina d'estate, il campanile si svegliò e decise di andare in vacanza.
Nessuno sapeva perché, ma quel giorno tutti i gelati del bar parlavano.
Il don aprì il cassetto della sacrestia e trovò una mappa del tesoro.
Era la notte più calda dell'anno quando dal lago uscì una strana luce verde.
Il pullman della gita si fermò in mezzo al bosco e l'autista era sparito.
Tutto cominciò con un pallone calciato troppo forte, oltre il muro del cortile.
Quel lunedì, la merenda era sparita: al suo posto c'era un biglietto misterioso.
In un paese dove pioveva caramelle, viveva un bambino che odiava i dolci.
Il gatto dell'oratorio un giorno parlò, e la prima cosa che disse fu: «Aiuto!».
L'ultimo giorno di scuola, la campanella suonò tredici volte invece di una.
Su un'isola deserta, due amici trovarono una bottiglia con dentro… un telefono.
Il nonno raccontava sempre di un drago che viveva sotto il Lago Maggiore.
Una mattina il sole non sorse: al suo posto c'era un enorme pallone da spiaggia.
Durante la caccia al tesoro, la squadra dei Rossi scoprì una porta segreta.
In un castello abbandonato abitava un fantasma che aveva paura del buio.
La macchina del tempo era nascosta nello sgabuzzino delle scope.
Il robot da cucina della mensa, all'improvviso, decise di cucinare solo spaghetti blu.
Un giorno, al grest, arrivò un animatore nuovo che veniva dal futuro.
Era una notte buia e tempestosa e qualcuno bussò tre volte alla porta.
Il circo arrivò in paese, ma il leone era scappato prima dello spettacolo.
In fondo al giardino della nonna c'era un pozzo che parlava.
Il primo giorno di vacanza, Luca trovò sotto il letto un uovo enorme.
Sul treno per il mare, il controllore aveva un pappagallo sulla spalla.
Tutti i bambini del mondo si svegliarono con un superpotere diverso.
`),
  Personaggio: lista(`un drago timido|una principessa che fa la meccanica|un pirata che soffre il mal di mare|un astronauta in pensione|un cane che sa leggere|un gatto ladro di salsicce|una nonna campionessa di skateboard|un robot che vuole imparare a ridere|un mago che ha perso la bacchetta|un fantasma goloso di gelato|un cavaliere senza cavallo|una strega vegetariana|un gigante piccolissimo|un pinguino che vive al caldo|un detective sbadato|un cuoco che non sa cucinare|un supereroe con il raffreddore|una sirena che non sa nuotare|un alieno appassionato di calcio|un orso che fa il postino|una fata dei denti in sciopero|un dinosauro vegetariano|un re che ha paura dei topi|un clown triste|un vigile che balla|un pescatore che parla ai pesci|una scimmia maestra di scuola|un bambino che non dorme mai|una giraffa che soffre di vertigini|un pappagallo che dice solo la verità|un animatore sempre in ritardo|il don in bicicletta|una coccinella senza puntini|un ragno che fa la maglia|un cammello che odia il deserto|una mucca astronauta|un topo musicista|un leone vegetariano|uno scienziato pasticcione|una tartaruga velocissima|un pagliaccio serio serio|un cowboy senza cappello|un vampiro che ama il sole|un mostro buono sotto il letto|un'ape regina in vacanza|un elefante ballerino|un postino che non trova le case|un bambino invisibile|una gallina che fa uova d'oro|un orologio che vuole fermarsi`),
  Luogo: lista(`in un castello di gelato|sulla luna|in fondo al mare|nel cortile dell'oratorio|in una giungla piena di zanzare|in cima al campanile|dentro un frigorifero|in una città di formiche|su un'isola che si muove|in un deserto di zucchero|in una biblioteca segreta|sul tetto di un treno|dentro un videogioco|in una grotta di cristallo|nel bosco incantato|al polo nord|dentro una bolla di sapone|in una fabbrica di cioccolato|su una nave pirata|in una scuola per maghi|in un circo volante|sul Lago Maggiore|in una casa sull'albero|nel paese dove è sempre notte|in un luna park abbandonato|sotto il letto|dentro un panino gigante|in un ospedale per giocattoli|in una stazione spaziale|nel paese dei giganti`),
  Oggetto: lista(`una chiave d'oro|un pallone parlante|una mappa strappata|un ombrello magico|un paio di scarpe volanti|una bacchetta rotta|un telecomando che ferma il tempo|una lampada con dentro un genio stanco|un uovo gigante|una spada di legno|un cappello che legge i pensieri|un libro senza parole|una bussola che indica i desideri|uno specchio che dice bugie|una caramella che rende invisibili|un fischietto che chiama gli animali|una scatola che non si apre|un cannocchiale per vedere il futuro|un orologio che va all'indietro|un panino infinito|una corda lunghissima|una pozione verde|un diario segreto|una conchiglia che canta|un mantello rattoppato|una moneta antica|una torcia che fa luce colorata|un aquilone gigante|una scopa volante|un telefono senza tasti`),
  Imprevisto: lista(`all'improvviso si mette a nevicare|arriva un temporale fortissimo|tutti si addormentano tranne uno|si spegne la luce|il pavimento diventa di gelatina|un drago chiede l'autostrada|la gravità sparisce per cinque minuti|arriva una lettera dal futuro|qualcuno grida «Fermi tutti!»|il personaggio principale perde la memoria|tutti cominciano a parlare in rima|un pallone colpisce il re|spunta un arcobaleno al contrario|gli animali scioperano|la merenda prende vita|scoppia una risata contagiosa|un uccello ruba la chiave|il ponte crolla|il mare si ritira|arriva la nonna con le lasagne|una tromba d'aria porta via il cappello|il telefono squilla dentro un panino|si apre una botola nel pavimento|il tempo si ferma|qualcuno starnutisce fortissimo e tutto vola via|compare un gemello identico|la porta parla e chiede una parola d'ordine|la mappa cambia da sola|scoppia un temporale di caramelle|si scopre che era tutto un sogno… o no?|il cattivo si mette a piangere|arriva la squadra avversaria|un gatto nero attraversa la strada|tutti diventano piccoli come formiche|il don suona la campana|una gallina depone un uovo d'oro|cade un meteorite nel cortile|l'acqua del lago diventa aranciata|una voce misteriosa canta una ninna nanna|il sole tramonta a mezzogiorno`),
}

// ================= Catena di parole =================
export const MODI_CATENA: Record<string, string> = {
  'Parola legata': 'Ognuno dice una parola legata a quella di prima (es. mare → sabbia → castello → re…).',
  'Ultima sillaba': 'Ognuno dice una parola che inizia con l\'ultima sillaba di quella di prima (es. casa → sapone → neve…).',
  'Ultima lettera': 'Ognuno dice una parola che inizia con l\'ultima lettera di quella di prima (es. sole → elefante → estate…).',
  'Stessa categoria': 'A turno si dicono cose della categoria pescata, senza ripetere (es. animali: cane, gatto, giraffa…).',
}
export const CATEGORIE_CATENA = lista(`animali|frutta|verdura|colori|nomi di bambine|nomi di bambini|città italiane|nazioni del mondo|sport|cose che si trovano in cucina|cose che si trovano in bagno|cose che si trovano in oratorio|cose che si portano al mare|cose che si portano in montagna|mestieri|strumenti musicali|cibi italiani|dolci|gusti di gelato|parti del corpo|vestiti|mezzi di trasporto|giochi da cortile|personaggi dei cartoni|supereroi|animali della fattoria|animali marini|insetti|uccelli|fiori|alberi|oggetti di scuola|cose rotonde|cose gialle|cose rosse|cose che fanno rumore|cose che si accendono|cose morbide|cose che volano|santi|personaggi della Bibbia|cantanti|calciatori|squadre di calcio|merende|verbi di movimento|parole che finiscono in -one|parole che iniziano con «s»|feste dell'anno|giochi da tavolo`)

// ================= Nomi, cose, città =================
export const CATEGORIE_NCC = lista(`Nomi|Cose|Città|Animali|Frutta e verdura|Colori|Mestieri|Sport|Cibi|Nazioni|Fiumi, laghi e monti|Personaggi famosi|Cantanti|Film e cartoni|Oggetti di scuola|Parti del corpo|Strumenti musicali|Vestiti|Mezzi di trasporto|Piante e fiori|Verbi|Aggettivi|Cose in oratorio|Santi|Personaggi della Bibbia|Giochi|Cose in cucina|Dolci|Calciatori|Supereroi`)
export const LETTERE_FACILI = 'ABCDEFGILMNOPRSTUV'.split('')
export const LETTERE_DIFFICILI = 'HJKQWXYZ'.split('')

// ================= Ninna nanna dei suoni: versi e rumori da imitare a voce =================
export const DA_IMITARE: Record<string, string[]> = {
  Animali: lista(`cane che abbaia|cagnolino piccolo|lupo che ulula|gatto che miagola|gatto che fa le fusa|mucca|pecora|capra|maiale|cavallo che nitrisce|cavallo che galoppa|asino|gallo|gallina che ha fatto l'uovo|pulcino|anatra|oca|tacchino|piccione|gufo|cuculo|corvo|pappagallo|uccellino|aquila|leone che ruggisce|tigre|elefante|scimmia|serpente|rana|grillo|ape|zanzara|mosca|delfino|balena|foca|pinguino|orso|topo|criceto che mangia|dinosauro|drago`),
  Rumori: lista(`sveglia|telefono che squilla|campanello|campana della chiesa|ambulanza|polizia|pompieri|treno a vapore|treno che frena|aereo che decolla|elicottero|motorino|macchina che non parte|clacson|bicicletta con il campanello|pallone che rimbalza|porta che cigola|porta che sbatte|passi sulle scale|pioggia|temporale|vento|onde del mare|ruscello|fuoco che scoppietta|pentola che bolle|caffettiera|frittura in padella|lavatrice|aspirapolvere|asciugacapelli|orologio|goccia che cade|bottiglia che si stappa|palloncino che scoppia|fuochi d'artificio|applausi|risata|starnuto|sbadiglio|russare|singhiozzo|fischietto dell'arbitro|tifosi allo stadio|computer che si accende|videogioco|robot|astronave`),
}
