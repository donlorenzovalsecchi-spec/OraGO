// Edge Function "notifiche": chiave pubblica VAPID, invio delle notifiche push del coordinatore, notifica di prova.
// Le chiavi VAPID sono generate al primo uso e salvate nello schema privato del database (mai nel repository).
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const risposta = (dati: unknown, status = 200) =>
  new Response(JSON.stringify(dati), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

async function chiavi(): Promise<{ public_key: string; private_key: string }> {
  const { data } = await admin.rpc('chiavi_push_leggi')
  if (data?.[0]) return data[0]
  const nuove = webpush.generateVAPIDKeys()
  await admin.rpc('chiavi_push_salva', { p_public: nuove.publicKey, p_private: nuove.privateKey })
  const { data: salvate } = await admin.rpc('chiavi_push_leggi')
  return salvate[0]
}

interface Iscrizione { id: string; endpoint: string; p256dh: string; auth: string }

async function invia(iscrizioni: Iscrizione[], payload: Record<string, unknown>) {
  const k = await chiavi()
  // Apple (web.push.apple.com) rifiuta con 403 BadJwtToken un «subject» non valido, come un dominio .invalid:
  // usiamo l'indirizzo pubblico dell'app.
  webpush.setVapidDetails('https://donlorenzovalsecchi-spec.github.io/OraGO/', k.public_key, k.private_key)
  let ok = 0
  let falliti = 0
  const scadute: string[] = []
  await Promise.all(iscrizioni.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 60 * 60 * 24, urgency: 'high' })
      ok++
    } catch (e) {
      const err = e as { statusCode?: number; body?: string; message?: string }
      if (err.statusCode === 404 || err.statusCode === 410) scadute.push(s.id)
      else {
        falliti++
        // Nel log solo il servizio (Apple, Google…) e l'errore, nessun dato della persona
        console.error('push non inviata', new URL(s.endpoint).host, err.statusCode ?? '', err.body ?? err.message ?? '')
      }
    }
  }))
  if (scadute.length) await admin.from('push_iscrizioni').delete().in('id', scadute)
  return { ok, falliti, scadute: scadute.length }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
    const { data: u } = await admin.auth.getUser(jwt)
    if (!u?.user) return risposta({ errore: 'Accesso richiesto' }, 401)
    const { data: io } = await admin.from('profili').select('id, ruolo, attivo').eq('user_id', u.user.id).maybeSingle()
    if (!io?.attivo) return risposta({ errore: 'Profilo non attivo' }, 403)

    const corpo = await req.json().catch(() => ({}))
    const azione = corpo.azione ?? 'invia'

    if (azione === 'chiave') return risposta({ publicKey: (await chiavi()).public_key })

    if (azione === 'prova') {
      const { data: subs } = await admin.from('push_iscrizioni').select('id, endpoint, p256dh, auth').eq('profilo_id', io.id)
      const r = await invia(subs ?? [], { titolo: 'Notifiche attive', testo: 'Riceverai qui gli avvisi dell\'Oratorio Estivo.', link: '/avvisi' })
      return risposta({ dispositivi: r.ok, falliti: r.falliti })
    }

    // Nuova segnalazione: chi l'ha appena scritta avvisa i coordinatori (testo discreto, nessun contenuto)
    if (azione === 'segnalazione') {
      const { data: seg } = await admin.from('segnalazioni').select('id, autore_id, gravita, created_at')
        .eq('id', String(corpo.segnalazione_id ?? '')).maybeSingle()
      if (!seg || seg.autore_id !== io.id) return risposta({ errore: 'Segnalazione non trovata' }, 404)
      if (Date.now() - new Date(seg.created_at).getTime() > 5 * 60 * 1000) return risposta({ errore: 'Segnalazione non recente' }, 400)
      const { data: coord } = await admin.from('profili').select('id').eq('attivo', true).eq('ruolo', 'coordinatore')
      const ids = (coord ?? []).map((p) => p.id).filter((id) => id !== io.id)
      const { data: subs } = ids.length
        ? await admin.from('push_iscrizioni').select('id, endpoint, p256dh, auth').in('profilo_id', ids)
        : { data: [] }
      const r = await invia(subs ?? [], {
        id: `segnalazione-${seg.id}`,
        titolo: seg.gravita === 'urgente' ? 'Segnalazione urgente' : 'Nuova segnalazione',
        testo: 'Apri OraGO per leggerla.',
        link: '/coord/segnalazioni',
      })
      return risposta({ persone: ids.length, dispositivi: r.ok })
    }

    // Invio: solo il coordinatore
    if (io.ruolo !== 'coordinatore') return risposta({ errore: 'Solo il coordinatore può inviare notifiche' }, 403)
    if (azione === 'nota_home') {
      const { data: nota } = await admin.from('contenuti_home').select('id, titolo, ruoli, fascia_id, squadra_id').eq('id', String(corpo.contenuto_id ?? '')).maybeSingle()
      if (!nota) return risposta({ errore: 'Nota non trovata' }, 404)
      const ruoli: string[] = nota.ruoli ?? []
      let q = admin.from('profili').select('id, tipo, ruolo').eq('attivo', true)
      if (nota.fascia_id) q = q.eq('fascia_id', nota.fascia_id)
      let persone = (await q).data ?? []
      // Stesse regole di contenuto_per() nel database
      if (ruoli.length) persone = persone.filter((p) =>
        (ruoli.includes('coordinatori') && p.ruolo === 'coordinatore') ||
        (ruoli.includes('volontari') && p.tipo === 'volontario') ||
        (ruoli.includes('animatori') && p.tipo === 'animatore'))
      if (nota.squadra_id) {
        const { data: sa } = await admin.from('squadre_animatori').select('profilo_id').eq('squadra_id', nota.squadra_id)
        const nella = new Set((sa ?? []).map((x) => x.profilo_id))
        persone = persone.filter((p) => nella.has(p.id))
      }
      const ids = persone.map((p) => p.id).filter((id) => id !== io.id)
      const { data: subs } = ids.length
        ? await admin.from('push_iscrizioni').select('id, endpoint, p256dh, auth').in('profilo_id', ids)
        : { data: [] }
      // Le note riservate non mostrano il titolo a schermo bloccato
      const riservata = ruoli.length > 0 || !!nota.fascia_id || !!nota.squadra_id
      const r = await invia(subs ?? [], {
        titolo: 'Nuova nota in home',
        testo: riservata ? 'C\'è una nota per te: apri OraGO per leggerla.' : String(nota.titolo).slice(0, 120),
        link: '/',
      })
      return risposta({ persone: ids.length, dispositivi: r.ok, scadute: r.scadute })
    }

    const titolo = String(corpo.titolo ?? '').trim().slice(0, 80)
    const testo = String(corpo.testo ?? '').trim().slice(0, 500)
    const link = corpo.link ? String(corpo.link) : null
    const destinatari = ['tutti', 'animatori', 'volontari', 'coordinatori'].includes(corpo.destinatari) ? corpo.destinatari : 'tutti'
    const fascia_id = corpo.fascia_id ? Number(corpo.fascia_id) : null
    if (!titolo || !testo) return risposta({ errore: 'Titolo e testo sono obbligatori' }, 400)
    if (link && !link.startsWith('/')) return risposta({ errore: 'Link non valido' }, 400)

    let q = admin.from('profili').select('id').eq('attivo', true)
    if (fascia_id) q = q.eq('fascia_id', fascia_id)
    if (destinatari === 'animatori') q = q.eq('tipo', 'animatore')
    if (destinatari === 'volontari') q = q.eq('tipo', 'volontario')
    if (destinatari === 'coordinatori') q = q.eq('ruolo', 'coordinatore')
    const { data: persone } = await q
    const ids = (persone ?? []).map((p) => p.id)

    const { data: notifica, error } = await admin.from('notifiche')
      .insert({ autore_id: io.id, titolo, testo, link, destinatari, fascia_id }).select('id').single()
    if (error) return risposta({ errore: error.message }, 400)

    const { data: subs } = ids.length
      ? await admin.from('push_iscrizioni').select('id, endpoint, p256dh, auth').in('profilo_id', ids)
      : { data: [] }
    const r = await invia(subs ?? [], { id: notifica.id, titolo, testo, link })
    await admin.from('notifiche').update({ dispositivi_raggiunti: r.ok }).eq('id', notifica.id)
    return risposta({ id: notifica.id, persone: ids.length, dispositivi: r.ok, scadute: r.scadute })
  } catch (e) {
    return risposta({ errore: String((e as Error).message ?? e) }, 500)
  }
})
