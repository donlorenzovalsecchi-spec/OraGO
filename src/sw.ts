/// <reference lib="webworker" />
// Service worker dell'app: cache offline (vedi skill pwa-offline) e notifiche push.
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst, NetworkFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Array<{ url: string; revision: string | null }> }

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

// Letture dal database: rete prima, copia salvata se offline
registerRoute(
  ({ url, request }) => request.method === 'GET' && url.hostname.endsWith('.supabase.co') && url.pathname.startsWith('/rest/v1/'),
  new NetworkFirst({
    cacheName: 'dati',
    networkTimeoutSeconds: 5,
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 })],
  }),
)
// Foto (URL firmati dello Storage)
registerRoute(
  ({ url }) => url.hostname.endsWith('.supabase.co') && url.pathname.startsWith('/storage/v1/object/sign/'),
  new CacheFirst({
    cacheName: 'foto',
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 })],
  }),
)
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({ cacheName: 'font', plugins: [new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 })] }),
)

self.addEventListener('message', (e) => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

// Notifiche push
self.addEventListener('push', (e) => {
  let d: { titolo?: string; testo?: string; link?: string | null; id?: string } = {}
  try { d = e.data?.json() ?? {} } catch { d = { testo: e.data?.text() } }
  // Se l'app è aperta le mandiamo anche la notifica, che la mostra come banner in alto
  const avvisaApp = self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then((lista) => lista.forEach((c) => c.postMessage({ type: 'notifica', titolo: d.titolo || 'OraGO', testo: d.testo ?? '', link: d.link || '/avvisi' })))
  e.waitUntil(Promise.all([
    avvisaApp,
    self.registration.showNotification(d.titolo || 'OraGO', {
      body: d.testo ?? '',
      icon: 'brand/icon-192.png',
      badge: 'brand/favicon-48.png',
      // Tag unico per ogni invio: con un tag già visto il telefono aggiornerebbe in silenzio
      tag: d.id ?? `orago-${Date.now()}`,
      renotify: true,
      silent: false,
      vibrate: [200, 100, 200],
      timestamp: Date.now(),
      data: { link: d.link || '/avvisi' },
    } as NotificationOptions & { renotify: boolean; vibrate: number[]; timestamp: number }),
  ]))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = new URL(self.registration.scope).href + '#' + (e.notification.data?.link ?? '/avvisi')
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
      const aperta = lista.find((c) => c.url.startsWith(self.registration.scope))
      if (aperta) return aperta.focus().then((c) => c.navigate(url))
      return self.clients.openWindow(url)
    }),
  )
})
