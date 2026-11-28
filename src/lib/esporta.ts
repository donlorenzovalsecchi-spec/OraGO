/** Scarica un CSV leggibile da Excel in italiano (BOM UTF-8, separatore ;) */
export function scaricaCsv(nomeFile: string, righe: (string | number | null | undefined)[][]) {
  const cella = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const testo = righe.map((r) => r.map(cella).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['﻿' + testo], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = nomeFile
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** AAAA-MM-GG → GG/MM/AAAA */
export const dataIt = (iso: string) => iso.split('-').reverse().join('/')
