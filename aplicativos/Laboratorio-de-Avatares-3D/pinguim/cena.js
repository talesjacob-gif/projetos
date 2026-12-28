import { Filhote } from './web/movimento.js'
import { renderizador } from './web/render.js'
import { periodoB } from './web/ensaio.js'
import { nomes, intervalo } from './web/expressoes.js'

async function ler(nome) {
  const resposta = await fetch(new URL('./web/' + nome, import.meta.url))
  if (!resposta.ok) throw Error(nome + ' ' + resposta.status)
  return nome.endsWith('.bin') ? resposta.arrayBuffer() : resposta.text()
}

// A câmera é independente da marcha. Pausar congela os ossos, não a vista.
export async function carregarE(canvas) {
  const [ossos, ...dados] = await Promise.all(
    ['ossos.json', 'malha.bin', 'pele.vert', 'pele.frag', 'fundo.frag'].map(ler),
  )
  const desenhar = renderizador(canvas, ...dados)
  const nomesOssos = JSON.parse(ossos)
  let modelo, normal
  function reiniciar() {
    modelo = new Filhote(nomesOssos)
    modelo.aderecos = false
    modelo.orbit = true
    modelo.update(0)
    normal = modelo.gait.periodo
  }
  let qualidade = 1,
    segundos = 0,
    quadros = 0
  let serie = null,
    indice = -1
  function tocar(nome) {
    serie = null
    indice = -1
    const andar = nome === 'andar' || nome === 'rapida'
    modelo.gait.periodo = nome === 'rapida' ? periodoB : normal
    modelo.wait = null
    if (andar !== modelo.gait.on) modelo.action('andar')
    if (nome === 'serie') {
      serie = modelo.time
      indice = 0
    }
    modelo.expressao(serie !== null ? nomes[0] : nomes.includes(nome) ? nome : null)
    if (nome === 'pulo' || nome === 'asas' || nome === 'carinho') modelo.action(nome)
  }
  function avancar(dt, olhar) {
    modelo.touch = olhar ? { x: olhar.x, y: -olhar.y } : null
    // Não pular etapas de apoio quando o navegador espaça dois quadros.
    const n = Math.max(1, Math.ceil(dt * 60))
    for (let i = 0; i < n; i++) {
      modelo.update(dt / n)
      if (serie !== null) {
        const atual = Math.floor((modelo.time - serie + 1e-7) / intervalo)
        if (atual !== indice) {
          indice = atual
          modelo.expressao(nomes[atual] || null)
          if (atual >= nomes.length) serie = null
        }
      }
    }
    if (dt > 0 && qualidade > 0.5) {
      segundos += dt
      quadros++
      if (segundos >= 2) {
        if (quadros / segundos < 32) qualidade = 0.5
        segundos = quadros = 0
      }
    }
  }
  function render({ angulo, altura, zoom, foco }) {
    const px = Math.round(
      canvas.clientWidth * Math.min(2, devicePixelRatio) * (qualidade === 1 ? 1 : 0.82),
    )
    if (!px) return
    if (canvas.width !== px) canvas.width = canvas.height = px
    modelo.angle = (-angulo * 180) / Math.PI
    // Projetar também o centro da câmera ao inclinar, mantendo o pivô
    // dentro do pescoço ou da barriga, inclusive na vista de cima.
    const centro =
      (foco ? 4.32 : 2.79) * Math.cos(altura) -
      (foco ? 0.19 : 0) * Math.cos(angulo) * Math.sin(altura)
    const escala = (2 * zoom) / (foco ? 3.84 : 6.72 + 0.57 * modelo.expand)
    desenhar(modelo, [escala, escala, (2.684 - centro) * escala], qualidade, altura)
  }
  return { reiniciar, tocar, avancar, render, atual: () => (serie === null ? null : nomes[indice]) }
}
