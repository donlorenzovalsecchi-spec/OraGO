import { supabase } from './supabase'

/** Ritaglia al centro un quadrato e lo riduce a 400 px, in JPEG */
export async function preparaFoto(file: File, lato = 400): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const min = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - min) / 2
  const sy = (bitmap.height - min) / 2
  const canvas = document.createElement('canvas')
  canvas.width = lato
  canvas.height = lato
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bitmap, sx, sy, min, min, 0, 0, lato, lato)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Foto non valida'))), 'image/jpeg', 0.85),
  )
}

/** Carica la foto del profilo nel bucket privato "foto" come <id>.jpg */
export async function caricaFoto(profiloId: string, file: File): Promise<string> {
  const blob = await preparaFoto(file)
  const path = `${profiloId}.jpg`
  const { error } = await supabase.storage.from('foto').upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
  if (error) throw error
  return path
}

const cacheUrl = new Map<string, { url: string; scade: number }>()

/** URL firmato (valido 7 giorni) per mostrare una foto privata */
export async function urlFoto(path: string | null, versione?: string): Promise<string | null> {
  if (!path) return null
  const chiave = path + (versione ?? '')
  const c = cacheUrl.get(chiave)
  if (c && c.scade > Date.now()) return c.url
  const { data } = await supabase.storage.from('foto').createSignedUrl(path, 60 * 60 * 24 * 7)
  if (!data) return null
  cacheUrl.set(chiave, { url: data.signedUrl, scade: Date.now() + 1000 * 60 * 60 * 24 * 6 })
  return data.signedUrl
}
