import { supabase } from './supabase'

export const pushSupportate = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const installata = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

function base64UrlToUint8(b64: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4)
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  const out = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

export async function iscrizioneAttuale(): Promise<PushSubscription | null> {
  if (!pushSupportate()) return null
  const reg = await navigator.serviceWorker.getRegistration()
  return (await reg?.pushManager.getSubscription()) ?? null
}

/** Chiede il permesso (va chiamata dopo un tocco), iscrive il dispositivo e manda una notifica di prova */
export async function attivaNotifiche(): Promise<{ dispositivi: number; falliti: number }> {
  if (!pushSupportate()) throw new Error('Questo browser non supporta le notifiche.')
  const permesso = await Notification.requestPermission()
  if (permesso !== 'granted') throw new Error('Permesso negato. Puoi riattivarlo dalle impostazioni del telefono per questa app.')
  const { data, error } = await supabase.functions.invoke('notifiche', { body: { azione: 'chiave' } })
  if (error || !data?.publicKey) throw new Error('Non riesco a contattare il servizio notifiche. Riprova tra poco.')
  const reg = await navigator.serviceWorker.ready
  let sub = await reg.pushManager.getSubscription()
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToUint8(data.publicKey) })
  const j = sub.toJSON()
  const r = await supabase.rpc('registra_push', {
    p_endpoint: sub.endpoint, p_p256dh: j.keys?.p256dh ?? '', p_auth: j.keys?.auth ?? '',
    p_dispositivo: navigator.userAgent.slice(0, 200),
  })
  if (r.error) throw r.error
  const p = await supabase.functions.invoke('notifiche', { body: { azione: 'prova' } })
  return { dispositivi: p.data?.dispositivi ?? 0, falliti: p.data?.falliti ?? 0 }
}

export async function disattivaNotifiche(): Promise<void> {
  const sub = await iscrizioneAttuale()
  if (!sub) return
  await supabase.from('push_iscrizioni').delete().eq('endpoint', sub.endpoint)
  await sub.unsubscribe()
}
