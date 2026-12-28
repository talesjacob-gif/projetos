import { editarPose } from './retrato.js'
import { montarVisor } from './visualizador.js'
import { nomes, intervalo } from './pinguim/web/expressoes.js'

const el = (id) => document.getElementById(id)
const pressionar = (id, ativo) => el(id).setAttribute('aria-pressed', String(ativo))
const fotos = {
  e: 'acervo/pinguim-e.png',
  c: 'pinguim/c.png',
  arte: 'pinguim/web/arte.jpg',
  anterior: 'pinguim/web/anterior.png',
}
const galeria = [
  [fotos.e, 'Pose principal'],
  ['pinguim/0-90.jpg', 'Perfil'],
  ['pinguim/0-180.jpg', 'Costas'],
  ...nomes.map((nome, i) => ['pinguim/' + (i + 1) + '.jpg', nome]),
  [fotos.anterior, 'E anterior'],
  [fotos.c, 'Versão C'],
  [fotos.arte, 'Arte original'],
]

export function criarPinguim() {
  let aberto = false,
    versao = 'e',
    modo = 'modelo',
    foto = 0,
    lado = false
  let ultimaPose = null
  let pausa = false,
    seguir = false,
    gesto = 'olhar',
    olhar = null
  let quadro = 0,
    ultimo = null,
    carga = 0,
    ativo = null,
    erro = false
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
  const modelos = new Map()
  const visor = montarVisor({
    id: 'animacao',
    comPose: false,
    desenhar: solicitar,
    selecionar,
    restaurar,
    navegar,
    mirando: () => seguir,
    mirar(x, y) {
      olhar = { x: 2 * x - 1, y: 2 * y - 1 }
      if (pausa) enviarPausa(false)
      else solicitar()
    },
  })
  // O GLB usa Three.js. A penugem de E tem seu próprio programa WebGL.
  // Uma superfície por motor evita compartilhar estado ou recompilar ao trocar.
  const telas = { e: visor.canvas, c: visor.canvas.cloneNode(false) }
  telas.c.id = 'modeloC'
  telas.e.after(telas.c)
  for (const [nome, tela] of Object.entries(telas)) {
    tela.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      modelos.delete(nome)
      if (versao === nome) {
        ativo = null
        if (aberto && modo === 'modelo') alternativa()
      }
    })
    tela.addEventListener('webglcontextrestored', () => {
      if (aberto && versao === nome && erro) selecionar('modelo')
    })
  }
  new ResizeObserver(solicitar).observe(el('mundo'))
  for (const nome of nomes) {
    const botao = document.createElement('button')
    botao.textContent = nome
    botao.dataset.emocao = nome
    el('gestos').append(botao)
  }
  const botoes = [...el('clipes').querySelectorAll('[data-gesto],[data-emocao]')]
  function marcar() {
    const atual = gesto === 'serie' ? ativo.atual() : gesto
    ultimaPose = atual
    for (const b of botoes) {
      const valor = b.dataset.gesto || b.dataset.emocao
      b.setAttribute('aria-pressed', String(atual === valor))
    }
    pressionar('sequencia', gesto === 'serie')
    el('sequencia').textContent = gesto === 'serie' ? 'Parar sequência' : 'Ver as 8 · 30 s'
  }
  function enviarPausa(parar) {
    pausa = parar
    ultimo = !parar && gesto === 'serie' ? performance.now() : null
    el('pausa').textContent = pausa ? 'Continuar' : 'Pausar'
    solicitar()
  }
  function tocar(nome) {
    if (!ativo) return
    gesto = nome
    ativo.tocar(nome)
    // Trazer a cabeça de volta à vista ao escolher uma expressão no fim da lista.
    el('mundo').scrollIntoView({ block: 'nearest' })
    marcar()
    enviarPausa(false)
  }
  for (const b of botoes) b.onclick = () => tocar(b.dataset.gesto || b.dataset.emocao)
  el('sequencia').onclick = () => tocar(gesto === 'serie' ? 'olhar' : 'serie')
  el('pausa').onclick = () => enviarPausa(!pausa)
  function dica() {
    el('dica').textContent =
      modo === 'imagens'
        ? erro
          ? '3D indisponível. Veja as imagens ou tente abrir o 3D de novo.'
          : 'Use as setas para ver outras poses.'
        : modo === 'comparacao'
          ? lado
            ? 'Compare o bico e a curva dos ombros.'
            : 'Deslize a divisória para comparar.'
          : seguir
            ? 'Mova o dedo para guiar o olhar. Toque de novo para girar.'
            : 'Arraste para girar. Use dois dedos para ampliar.'
  }
  const vistas = { perfil0: Math.PI / 2, costas: Math.PI, perfil1: -Math.PI / 2, frente: 0 }
  for (const id of Object.keys(vistas)) el(id).onclick = () => orientar(id)
  function restaurar() {
    visor.reiniciar()
    orientar('frente')
  }
  function orientar(id) {
    Object.assign(visor.vista, { angulo: vistas[id], altura: 0.1, zoom: 1 })
    visor.marcarVista(id)
    seguir = false
    olhar = null
    pressionar('seguir', false)
    dica()
    solicitar()
  }
  el('seguir').onclick = () => {
    seguir = !seguir
    pressionar('seguir', seguir)
    olhar = null
    if (seguir) {
      visor.marcarVista('frente')
      visor.vista.angulo = 0
      visor.vista.altura = 0.1
    }
    dica()
    solicitar()
  }
  function suspender() {
    cancelAnimationFrame(quadro)
    quadro = 0
    ultimo = null
  }
  function solicitar() {
    if (!quadro && aberto && modo === 'modelo' && ativo && !document.hidden)
      quadro = requestAnimationFrame(animar)
  }
  el('editarPinguim').onclick = () => {
    if (!ativo || modo !== 'modelo') return
    editarPose('pinguim', telas[versao], () => ativo.render(visor.vista), versao.toUpperCase())
  }
  function animar() {
    quadro = 0
    if (!aberto || !ativo || modo !== 'modelo' || document.hidden) return
    // A sessão cronometrada acompanha o tempo ativo mesmo ao perder quadros.
    // Na animação livre, limitar o salto para conservar os apoios da marcha.
    const agora = performance.now()
    const limite = gesto === 'serie' ? intervalo * nomes.length : 0.12
    const dt = pausa || ultimo === null ? 0 : Math.min(limite, (agora - ultimo) / 1000)
    ultimo = agora
    ativo.avancar(dt, olhar)
    ativo.render(visor.vista)
    if (gesto === 'serie') {
      const atual = ativo.atual()
      if (!atual) gesto = 'olhar'
      if (atual !== ultimaPose) marcar()
    }
    if (!pausa) solicitar()
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? suspender() : solicitar()))
  async function carregar(v) {
    if (v === 'e') return (await import('./pinguim/cena.js')).carregarE(telas.e)
    const render = await (await import('./pinguim.js')).carregar3D(telas.c)
    let tempo = 0,
      nome = 'olhar',
      x = 0,
      y = 0
    return {
      tocar(gesto) {
        tempo = 0
        nome = gesto
      },
      avancar(dt, alvo) {
        tempo += dt
        x = alvo?.x ?? 0
        y = alvo?.y ?? 0
      },
      render(vista) {
        const sombra = el('sombra').style
        sombra.opacity = vista.foco
          ? 0
          : Math.max(0, Math.min(1, 10 * vista.altura, 2 - 2 * vista.altura))
        sombra.top = 50 + 41 * vista.zoom * Math.cos(vista.altura) + '%'
        sombra.width = 54 * vista.zoom + '%'
        render(nome, tempo, vista, x, y)
      },
    }
  }
  function alternativa() {
    selecionar('imagens')
    erro = true
    dica()
  }
  async function iniciar() {
    const chave = versao,
      pedido = carga
    el('carregando').hidden = false
    el('angulos').hidden = el('clipes').hidden = true
    if (!modelos.has(chave)) {
      const promessa = carregar(chave)
      modelos.set(chave, promessa)
      promessa.catch(() => {
        if (modelos.get(chave) === promessa) modelos.delete(chave)
      })
    }
    try {
      const cena = await modelos.get(chave)
      if (carga !== pedido) return
      ativo = cena
      ativo.reiniciar?.()
      ativo.tocar(gesto)
      marcar()
      el('carregando').hidden = true
      el('angulos').hidden = el('clipes').hidden = false
      solicitar()
    } catch (e) {
      if (carga === pedido) {
        console.warn('Falha ao carregar o pinguim', e)
        alternativa()
      }
    }
  }
  function selecionar(proximo) {
    carga++
    suspender()
    modo = proximo
    erro = false
    visor.mostrar(modo)
    el('carregando').hidden = true
    el('baseComparacao').hidden = modo !== 'comparacao'
    el('angulos').hidden = el('clipes').hidden = modo !== 'modelo' || !ativo
    if (modo === 'modelo') {
      if (ativo) solicitar()
      else iniciar()
    } else if (modo === 'imagens') navegar(0)
    else comparar()
    dica()
  }
  function navegar(passo) {
    foto = (foto + passo + galeria.length) % galeria.length
    const [url, nome] = galeria[foto]
    el('foto').src = url
    el('foto').alt = 'Pinguim · ' + nome
    el('legenda').textContent = nome + ' · ' + (foto + 1) + '/' + galeria.length
  }
  function comparar() {
    const lista = el('baseVersao')
    for (const item of lista.options) item.disabled = item.value === versao
    if (lista.value === versao) lista.value = 'arte'
    el('antes').src = fotos[lista.value]
    el('depois').src = fotos[versao]
    el('antes').alt = lista.selectedOptions[0].textContent + ' do pinguim'
    el('depois').alt = 'Pinguim ' + versao.toUpperCase()
    el('rotuloBase').textContent = lista.selectedOptions[0].textContent
    el('atual').textContent = 'Versão ' + versao.toUpperCase()
    el('comparar').classList.toggle('dupla', lado)
    el('divisao').hidden = el('corte').hidden = lado
    pressionar('dupla', lado)
    dica()
  }
  el('dupla').onclick = () => {
    lado = !lado
    comparar()
  }
  el('baseVersao').onchange = comparar
  function trocar(v) {
    suspender()
    ativo = null
    versao = v
    gesto = 'olhar'
    foto = v === 'e' ? 0 : galeria.length - 2
    for (const id of ['e', 'c']) {
      pressionar('v' + id, id === v)
      telas[id].hidden = id !== v
      el('etapa' + id.toUpperCase()).classList.toggle('ativa', v === id)
    }
    el('filhote').dataset.versao = v
    el('versao').textContent = v.toUpperCase()
    for (const e of el('filhote').querySelectorAll('[data-c]')) e.hidden = v !== 'c'
    for (const e of el('filhote').querySelectorAll('[data-e]')) e.hidden = v !== 'e'
    enviarPausa(reduzir.matches)
    restaurar()
    selecionar(modo)
  }
  el('vc').onclick = () => trocar('c')
  el('ve').onclick = () => trocar('e')
  return {
    abrir() {
      aberto = true
      modo = 'modelo'
      trocar('e')
    },
    fechar() {
      aberto = false
      carga++
      suspender()
      ativo = null
    },
  }
}
