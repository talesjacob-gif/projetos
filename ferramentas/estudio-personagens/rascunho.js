// Um rascunho por origem do editor. IndexedDB suporta projetos com PNGs grandes.
let banco
function abrirBanco() {
  if (!banco)
    banco = new Promise((resolve, reject) => {
      const pedido = indexedDB.open('tales-estudio-personagens', 1)
      pedido.onupgradeneeded = () => pedido.result.createObjectStore('rascunhos')
      pedido.onsuccess = () => {
        pedido.result.onclose = () => {
          banco = null
        }
        resolve(pedido.result)
      }
      pedido.onerror = () => reject(pedido.error)
    })
  return banco
}

async function acessar(acao, dados) {
  const db = await abrirBanco()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('rascunhos', acao === 'ler' ? 'readonly' : 'readwrite')
    const store = tx.objectStore('rascunhos')
    const req =
      acao === 'ler'
        ? store.get('atual')
        : acao === 'gravar'
          ? store.put(dados, 'atual')
          : store.delete('atual')
    tx.oncomplete = () => resolve(req.result)
    tx.onabort = () => reject(tx.error)
  })
}

export function criarRascunho(obter, avisar) {
  let timer,
    pendente = false,
    avisado = false
  function falhou() {
    banco = null
    if (!avisado) avisar('Rascunho local indisponível. Use Salvar para guardar uma cópia.')
    avisado = true
  }
  function gravar() {
    clearTimeout(timer)
    if (!pendente) return
    pendente = false
    try {
      acessar('gravar', { quando: Date.now(), projeto: obter() }).catch(falhou)
    } catch {
      falhou()
    }
  }
  function agendar() {
    if (!pendente) timer = setTimeout(gravar, 350)
    pendente = true
  }
  function apagar() {
    clearTimeout(timer)
    pendente = false
    return acessar('apagar').catch(falhou)
  }
  window.addEventListener('pagehide', gravar)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) gravar()
  })
  return { agendar, gravar, apagar, ler: () => acessar('ler').catch(falhou) }
}
