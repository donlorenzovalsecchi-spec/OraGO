/** Numero per i link tel: e WhatsApp (prefisso +39 se manca) */
export function telefonoInternazionale(t: string): string {
  let n = t.replace(/[^\d+]/g, '')
  if (n.startsWith('00')) n = '+' + n.slice(2)
  if (!n.startsWith('+')) n = '+39' + n
  return n
}
export const linkChiama = (t: string) => `tel:${telefonoInternazionale(t)}`
export const linkWhatsApp = (t: string) => `https://wa.me/${telefonoInternazionale(t).slice(1)}`
