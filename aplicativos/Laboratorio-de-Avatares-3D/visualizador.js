// O mesmo palco recebe a cena de cada personagem. Os renderizadores só leem a câmera.
const estrutura = `<div class="palco">
  <section id="mundo" aria-label="Modelo 3D"><div id="sombra"></div><canvas id="tela" aria-label="Gire com o dedo ou as setas do teclado" tabindex="0"></canvas>
    <button id="foco" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="3"/></svg><span>Rosto</span></button>
    <div id="zoom"><button id="menos" aria-label="Afastar">−</button><button id="mais" aria-label="Aproximar">+</button></div>
    <button id="reset" aria-label="Restaurar câmera e olhar"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M3.6 10a8.5 8.5 0 1 1 1 6"/></svg></button>
    <div id="carregando" role="status">Abrindo o modelo…</div>
  </section>
  <section id="galeria" hidden><img id="foto" alt="Render do Blender"><button id="anterior" aria-label="Anterior">‹</button><button id="proxima" aria-label="Próxima">›</button><div id="legenda"></div></section>
  <section id="comparar" hidden>
    <div class="quadro novo"><img id="depois" alt="Modelo 3D"></div>
    <div class="quadro anterior"><img id="antes" alt="Arte de referência do Estúdio" loading="lazy"></div>
    <span id="rotuloBase">Original</span><span id="atual"></span>
    <div id="divisao"><b>‹ ›</b></div>
    <input type="range" aria-label="Divisão entre a referência e o render" min="0" max="100" value="50" id="corte">
  </section>
</div>
<nav aria-label="Visualização">
<button aria-pressed="true" id="modelo"><svg viewBox="0 0 24 24"><path d="M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10"/></svg>3D</button>
<button aria-pressed="false" id="imagens"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 17l6-6 6 6m-2-2 4-4 4 4"/><circle cx="14" cy="8" r="1"/></svg>Imagens</button>
<button aria-pressed="false" id="comparacao"><svg viewBox="0 0 24 24"><path d="M12 2v20M8 5H3v14h5m8 0h5V5h-5"/></svg>Comparar</button>
</nav>
<div id="angulos" role="group" aria-label="Vista do modelo em 3D" hidden>
  <button id="retrato" aria-pressed="true">Pose</button>
  <button id="perfil0" aria-pressed="false">← Perfil</button>
  <button id="costas" aria-pressed="false">Costas</button>
  <button id="perfil1" aria-pressed="false">Perfil →</button>
  <button id="frente" aria-pressed="false">Frente</button>
</div>
`

const limite = (x, min, max) => Math.max(min, Math.min(max, x))
const inicial = () => ({ angulo: 0, altura: 0.1, zoom: 1, foco: false })

export function montarVisor({
  id = 'tela',
  comPose = true,
  desenhar,
  restaurar,
  selecionar,
  navegar,
  mirando,
  mirar,
}) {
  const raiz = document.getElementById('visor')
  raiz.innerHTML = estrutura
  const el = (nome) => raiz.querySelector('#' + nome)
  if (!comPose) el('retrato').remove()
  const atalhos = [...el('angulos').querySelectorAll('button')]
  function marcarVista(id) {
    for (const b of atalhos) b.setAttribute('aria-pressed', String(b.id === id))
  }
  const canvas = el('tela')
  canvas.id = id
  const mundo = el('mundo')
  const vista = inicial()
  const dedos = new Map()
  const modos = ['modelo', 'imagens', 'comparacao']
  const paineis = ['mundo', 'galeria', 'comparar']
  function mostrar(modo) {
    dedos.clear()
    modos.forEach((nome, i) => {
      el(nome).setAttribute('aria-pressed', String(nome === modo))
      el(paineis[i]).hidden = modo !== nome
    })
  }
  function focar(ativo) {
    vista.foco = ativo
    vista.zoom = 1
    el('foco').querySelector('span').textContent = ativo ? 'Corpo' : 'Rosto'
    el('foco').setAttribute('aria-pressed', String(ativo))
  }
  function reiniciar() {
    dedos.clear()
    Object.assign(vista, inicial())
    focar(false)
  }
  function ampliar(fator) {
    vista.zoom = limite(vista.zoom * fator, 0.64, 3.4)
    desenhar()
  }
  function girar(dx, dy) {
    marcarVista(null)
    vista.angulo += dx
    vista.altura = limite(vista.altura + dy, -1.48, 1.48)
    desenhar()
  }
  function distancia() {
    const [a, b] = dedos.values()
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  }
  function olhar(e) {
    const r = mundo.getBoundingClientRect()
    mirar(
      limite((e.clientX - r.left) / r.width, 0, 1),
      limite((e.clientY - r.top) / r.height, 0, 1),
    )
  }
  // Cada modelo pode usar um contexto WebGL diferente. A captura continua no
  // canvas ativo mesmo se o dedo sair do palco durante a volta.
  mundo.onpointerdown = (e) => {
    if (e.target.tagName !== 'CANVAS' || e.button !== 0 || dedos.size >= 2) return
    e.target.setPointerCapture(e.pointerId)
    dedos.set(e.pointerId, e)
    if (mirando() && dedos.size === 1) olhar(e)
  }
  mundo.onpointermove = (e) => {
    const anterior = dedos.get(e.pointerId)
    if (!anterior) return
    const antes = dedos.size === 2 ? distancia() : 0
    dedos.set(e.pointerId, e)
    if (dedos.size === 2) {
      if (antes > 0) ampliar(distancia() / antes)
    } else if (mirando()) olhar(e)
    else
      girar(
        ((anterior.clientX - e.clientX) * 5) / mundo.clientWidth,
        ((e.clientY - anterior.clientY) * 4) / mundo.clientHeight,
      )
  }
  mundo.onpointerup =
    mundo.onpointercancel =
    mundo.onlostpointercapture =
      (e) => dedos.delete(e.pointerId)
  window.addEventListener('blur', () => dedos.clear())
  document.addEventListener('visibilitychange', () => dedos.clear())
  mundo.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      ampliar(Math.exp(-e.deltaY * 0.001))
    },
    { passive: false },
  )
  mundo.onkeydown = (e) => {
    if (e.target.tagName !== 'CANVAS') return
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      girar(
        ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] || 0) * (e.shiftKey ? Math.PI / 4 : 0.15),
        { ArrowDown: -0.12, ArrowUp: 0.12 }[e.key] || 0,
      )
    } else if (e.key === '+' || e.key === '-') ampliar(e.key === '+' ? 1.2 : 1 / 1.2)
    else if (e.key === 'Home') restaurar()
  }
  el('foco').onclick = () => {
    focar(!vista.foco)
    desenhar()
  }
  el('mais').onclick = () => ampliar(1.2)
  el('menos').onclick = () => ampliar(1 / 1.2)
  el('reset').onclick = restaurar
  el('anterior').onclick = () => navegar(-1)
  el('proxima').onclick = () => navegar(1)
  el('corte').oninput = (e) => el('comparar').style.setProperty('--meio', e.target.value + '%')
  for (const nome of modos) el(nome).onclick = () => selecionar(nome)
  return { canvas, vista, mostrar, reiniciar, marcarVista }
}
