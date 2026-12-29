export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const seguro = (u) => (/^https:\/\//.test(u) ? u : null)
const imagemOk = (u) => /^https:\/\/(raw\.githubusercontent\.com|github\.com|user-images\.githubusercontent\.com)\//.test(u)
export const imagensDe = (t = '') => [...t.matchAll(/!\[([^\]]*)\]\((https:[^)\s]+)\)|<img[^>]*?src="(https:[^"]+)"[^>]*>/g)].map((m) => ({ alt: m[1] || 'Imagem da ficha', url: m[2] || m[3] })).filter((i) => imagemOk(i.url))

function linha(t) {
  return esc(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/!\[([^\]]*)\]\((https:[^)\s]+)\)/g, (_, a, u) => (imagemOk(u) ? `<img loading="lazy" src="${u}" alt="${a}">` : a))
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => (seguro(u) ? `<a href="${u}" target="_blank" rel="noopener">${a}</a>` : a))
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\W)[*_]([^*_]+)[*_](?=\W|$)/g, '$1<i>$2</i>')
}
// Markdown simples: tudo é escapado antes, então nenhum HTML do texto original é executado.
export function marcar(t = '') {
  const L = t.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<img[^>]*?src="(https:[^"]+)"[^>]*>/g, '![Imagem]($1)').replace(/<\/?[a-z][^>\n]*>/gi, '').split('\n')
  let h = '', i = 0
  while (i < L.length) {
    const l = L[i]
    if (/^```/.test(l)) { let c = ''; i++; while (i < L.length && !/^```/.test(L[i])) c += L[i++] + '\n'; i++; h += `<pre>${esc(c)}</pre>`; continue }
    if (/^\s*\|/.test(l)) {
      const li = []; while (i < L.length && /^\s*\|/.test(L[i])) li.push(L[i++])
      const cel = (x) => x.trim().replace(/^\||\|$/g, '').split('|').map((c) => linha(c.trim()))
      const cab = cel(li[0]), corpo = li.slice(2).map(cel)
      h += '<div class="tabela"><table>' + (cab.some(Boolean) ? `<tr>${cab.map((c) => `<th>${c}</th>`).join('')}</tr>` : '') + corpo.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') + '</table></div>'; continue
    }
    const t1 = l.match(/^(#{1,6})\s+(.*)/)
    if (t1) { h += `<h4>${linha(t1[2])}</h4>`; i++; continue }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const o = /^\s*\d/.test(l) ? 'ol' : 'ul'; h += `<${o}>`
      while (i < L.length && /^\s*([-*]|\d+\.)\s+/.test(L[i])) h += `<li>${linha(L[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''))}</li>`
      h += `</${o}>`; continue
    }
    if (/^>/.test(l)) { h += `<blockquote>${linha(l.replace(/^>\s?/, ''))}</blockquote>`; i++; continue }
    if (/^\s*(---+)?\s*$/.test(l)) { i++; continue }
    let p = l; i++
    while (i < L.length && L[i].trim() && !/^(\s*\||#|>|```|\s*([-*]|\d+\.)\s)/.test(L[i])) p += ' ' + L[i++]
    h += `<p>${linha(p)}</p>`
  }
  return h
}
export const plano = (t = '') => t.replace(/^\s*\|.*\|\s*\n\s*\|[\s:|-]+\|\s*$/gm, '').replace(/!\[[^\]]*\]\([^)]*\)|<[^>]+>/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, '').replace(/[|*`#>]/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim()
export const quando = (d) => {
  const m = Math.round((Date.now() - Date.parse(d)) / 60000)
  return m < 2 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : m < 2880 ? 'há 1 dia' : `há ${Math.round(m / 1440)} dias`
}
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`
const T = {
  volta: '<path d="m14.5 5-7 7 7 7"/>', baixo: '<path d="m6 9.5 6 6 6-6"/>', play: '<path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/>', pausa: '<path d="M8 6v12M16 6v12"/>',
  fechar: '<path d="m6 6 12 12M18 6 6 18"/>', certo: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', alerta: '<path d="M12 4.5v9M12 18.4v.2"/>', girar: '<path d="M19 12a7 7 0 1 1-2-4.9M17.5 3.5v4h-4"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M6 12h12"/>', proibido: '<circle cx="12" cy="12" r="8"/><path d="m6.500 6.500 11 11"/>', fora: '<path d="M13 5h6v6M19 5l-9 9M10 6H5v13h13v-5"/>', cubo: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  texto: '<path d="M6 3.5h8l4 4v13H6ZM9 12h6M9 16h6"/>', codigo: '<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5"/>', som: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4.2 4.2 0 0 1 0 6"/>', mudo: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM16 9.5l5 5M21 9.5l-5 5"/>',
  imagem: '<path d="M4 5h16v14H4ZM4 16l5-5 4 4 2.5-2.5L20 17"/>', livro: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500ZM12 6.500v13"/>', ferramenta: '<path d="M4 6h16v10H4ZM9 20h6M12 16v4"/>', ideia: '<path d="M9 17.500h6M10 20.500h4M12 3.500a6 6 0 0 0-3.500 10.900V17h7v-2.600A6 6 0 0 0 12 3.500Z"/>', copiar: '<path d="M9 9h10v11H9ZM5 15V4h10"/>', busca: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>', mesa: '<circle cx="12" cy="12" r="5"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21"/>',
}
export const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${T[n]}</svg>`
