/** Qidiruv uchun normalizatsiya: kirill ↔ lotin (ПС110-5 ≈ ps110-5), registr va ajratgichlarsiz */
const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya',
}
export function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[а-яё]/g, (c) => CYR[c] ?? c)
    .replace(/[ʻʼ'`’\s\-_.,/()×[\]]/g, '')
}
export function matches(hay: string, q: string) {
  const n = norm(q)
  return !n || norm(hay).includes(n)
}
