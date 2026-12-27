import { Ensaio, duracao, resumo, apoios, cadencia, cadenciaContatos } from './ensaio.js'

const el = (id) => document.getElementById(id)
const painel = el('laboratorio')
const fmt = (n) => n.toFixed(1).replace('.', ',')
const densidade = (q) => (q === 1 ? 'Completa' : 'Leve')
const texto = (id, valor) => {
  if (el(id).textContent !== valor) el(id).textContent = valor
}

function mostrar(id) {
  for (const secao of painel.querySelectorAll('section')) secao.hidden = secao.id !== id
  const titulo = el(id).querySelector('h2')
  titulo.id ||= 'titulo-' + id
  painel.setAttribute('aria-labelledby', titulo.id)
  if (!painel.open) painel.showModal()
  painel.scrollTop = 0
  el('fechar').focus({ preventScroll: true })
}

async function copiar(botao, campo, relatorio) {
  try {
    await navigator.clipboard.writeText(relatorio)
    texto(botao, 'Copiado')
  } catch {
    el(campo).hidden = false
    el(campo).value = relatorio
    el(campo).focus()
    el(campo).select()
    texto(botao, 'Selecione e copie o texto')
  }
}

export function laboratorio(ossos, desenhar, redimensionar, restaurar) {
  let teste, ultimoQuadro, nivel, tamanho
  const historico = new Map()
  const canvas = document.querySelector('canvas')
  const tamanhoAtual = () => canvas.width + ' × ' + canvas.height
  const escolha = () => Number(painel.querySelector('input[name=fios]:checked').value)

  function abrir(aviso = '') {
    texto('aviso', aviso)
    el('aviso').hidden = !aviso
    mostrar('config')
  }
  function terminar() {
    teste = null
    document.body.classList.remove('rodando')
    el('logo').disabled = false
    el('progresso').hidden = true
    redimensionar()
    desenhar()
    restaurar()
  }
  function relatar() {
    const { etapas, passos } = teste
    const ultimo = historico.get(passos)
    texto('tituloResultado', passos ? 'Comparação dos passos' : 'Resultado do teste')
    el('observacao').hidden = !passos
    const ambiente = densidade(nivel) + ' · ' + tamanho + ' px · 30 s'
    texto('ambiente', ambiente)
    const linhas = [
      passos ? 'Pinguim E · Marcha A/B' : 'Pinguim E · Ensaio 1',
      ambiente,
      'Aparelho e sistema · preencher',
    ]
    el('dados').replaceChildren()
    const total = resumo(teste.intervalos.flat())
    for (const [i, nome] of [...etapas, 'Total'].entries()) {
      const r = i === etapas.length ? total : resumo(teste.intervalos[i])
      const valores = r ? [fmt(r.fps), Math.round(r.p95) + ' ms', r.lentos] : ['—', '—', '—']
      const tr = el('dados').insertRow()
      for (const valor of [nome, ...valores]) tr.insertCell().textContent = valor
      linhas.push(
        nome +
          ' · ' +
          valores[0] +
          ' FPS · P95 ' +
          valores[1] +
          ' · ' +
          valores[2] +
          ' acima de 50 ms',
      )
    }
    const comparar = ultimo && ultimo.tamanho === tamanho && ultimo.nivel !== nivel
    const nota = comparar
      ? 'Teste anterior · ' +
        densidade(ultimo.nivel) +
        ' · ' +
        fmt(ultimo.total.fps) +
        ' FPS · P95 ' +
        Math.round(ultimo.total.p95) +
        ' ms'
      : 'Repita com a outra densidade na mesma posição para comparar.'
    texto('anterior', nota)
    if (comparar) linhas.push(nota)
    if (passos) linhas.push('Qual ritmo pareceu mais natural e por quê? · preencher')
    historico.set(passos, { nivel, tamanho, total })
    texto('copiar', 'Copiar resultado')
    el('texto').hidden = true
    el('copiar').onclick = () => copiar('copiar', 'texto', linhas.join('\n'))
    terminar()
    mostrar('resultado')
  }
  el('teste').onclick = () => abrir()
  el('fechar').onclick = () => painel.close()
  painel.onclose = () => {
    if (teste) return
    limparVideo()
    ultimoQuadro = null
    restaurar()
  }
  function iniciar(passos) {
    nivel = escolha()
    painel.close()
    teste = new Ensaio(ossos, passos)
    ultimoQuadro = null
    document.body.classList.add('rodando')
    el('logo').disabled = true
    el('progresso').hidden = false
    redimensionar()
    tamanho = tamanhoAtual()
    atualizar()
  }
  el('iniciar').onclick = () => iniciar(false)
  el('comparar').onclick = () => iniciar(true)
  if (new URLSearchParams(location.search).has('passos')) {
    texto('titulo', 'Dois ritmos em 30 segundos')
    texto(
      'orientacao',
      'Compare o balanço do corpo de frente e o pouso das patas de perfil. A marcha B testa o ritmo visto em um trecho curto de um filhote acompanhando um adulto.',
    )
    el('iniciar').before(el('comparar'))
    el('comparar').classList.add('primario')
    el('iniciar').classList.remove('primario')
    texto('iniciar', 'Testar passos, ombros e olhar')
    abrir()
  }
  el('repetir').onclick = () => {
    const outro = nivel === 1 ? 0.5 : 1
    painel.querySelector('input[value="' + outro + '"]').checked = true
    abrir()
  }
  el('pararTeste').onclick = () => {
    terminar()
    abrir('Teste interrompido. Nenhum resultado parcial foi guardado.')
  }
  document.addEventListener('visibilitychange', () => {
    ultimoQuadro = null
  })

  function atualizar() {
    const ms = teste.tempo
    texto('etapa', teste.etapas[teste.etapa])
    texto('relogio', Math.floor(ms / 1000) + ' / 30 s')
    el('progresso').querySelector('progress').value = ms
  }
  return {
    get ocupado() {
      return Boolean(teste || painel.open)
    },
    quadro(agora) {
      if (!teste || document.hidden) return
      if (tamanhoAtual() !== tamanho) {
        terminar()
        abrir('O tamanho da tela mudou. Reinicie o teste na nova posição.')
        return
      }
      if (ultimoQuadro !== null) teste.avancar(agora - ultimoQuadro)
      ultimoQuadro = agora
      atualizar()
      desenhar(teste.modelo, nivel)
      if (teste.tempo >= duracao) relatar()
    },
  }
}

// Referência pessoal. Apenas uma URL de objeto local enquanto o painel estiver aberto.
const video = painel.querySelector('video')
let recurso = null
const marcas = []
const soContatos = el('soContatos')
soContatos.onchange = mostrarMarcas
const posicao = el('posicao')
el('reproduzir').onclick = async () => {
  if (!video.paused) return video.pause()
  try {
    video.playbackRate = 0.25
    await video.play()
  } catch (erro) {
    if (erro.name === 'AbortError' || !recurso) return
    el('falha').hidden = false
    texto('falha', 'Não foi possível reproduzir esta gravação. Tente outro vídeo.')
  }
}
posicao.oninput = () => {
  video.pause()
  video.currentTime = posicao.valueAsNumber
  atualizarTempo()
}
function limparVideo() {
  if (recurso) {
    video.pause()
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(recurso)
    recurso = null
  }
  el('arquivo').value = ''
  el('textoMarcas').value = ''
  el('copiarMarcas').onclick = null
  texto('ciclos', '')
  marcas.length = 0
  soContatos.checked = false
  el('leitor').hidden = el('falha').hidden = true
}
function atualizarTempo() {
  const pronto = Number.isFinite(video.duration) && video.duration > 0
  texto('reproduzir', video.paused ? 'Ver a 0,25×' : 'Pausar')
  posicao.disabled = !pronto
  posicao.max = pronto ? video.duration : 1
  posicao.value = video.currentTime
  texto('tempo', video.currentTime.toFixed(3).replace('.', ',') + ' s')
  el('marcar').disabled =
    !video.paused ||
    video.seeking ||
    video.readyState < 2 ||
    (marcas.length > 0 && video.currentTime <= marcas.at(-1))
}
function mostrarMarcas() {
  const pousos = soContatos.checked
  soContatos.disabled = marcas.length > 0
  const ciclos = pousos ? [] : apoios(marcas)
  const completos = pousos ? Math.max(0, marcas.length - 1) : ciclos.length
  const acao = !marcas.length ? 'Contato' : !pousos && marcas.length % 2 ? 'Saída' : 'Novo contato'
  texto('marcar', 'Marcar · ' + acao)
  el('desfazer').disabled = !marcas.length
  el('copiarMarcas').hidden = !completos
  el('textoMarcas').hidden = true
  texto('copiarMarcas', 'Copiar medições')
  const valores = ciclos.map((n) => fmt(n) + '%').join(' · ')
  const linhas = pousos
    ? [marcas.length + ' pousos · apoio indeterminado']
    : ['Apoio por ciclo · ' + valores]
  if (completos >= 3) {
    if (!pousos)
      linhas.push('Vídeo · ' + fmt(Math.min(...ciclos)) + '% a ' + fmt(Math.max(...ciclos)) + '%')
    const ritmo = pousos ? cadenciaContatos(marcas) : cadencia(marcas)
    linhas.push('Cadência · ' + fmt(ritmo) + ' passos/min')
    linhas.push('Simulação E · ' + (pousos ? '' : '61,5% a 64,2% · ') + '136,7 passos/min')
    linhas.push('Compare trechos contínuos gravados em velocidade normal.')
  }
  texto(
    'ciclos',
    completos
      ? linhas.join('\n')
      : pousos
        ? 'Marque quatro pousos seguidos da mesma pata. Para trocar de modo, desfaça as marcas.'
        : 'Pause no contato da pata. Marque a saída e o próximo contato da mesma pata.',
  )
  el('copiarMarcas').onclick = () =>
    copiar(
      'copiarMarcas',
      'textoMarcas',
      [
        ...linhas,
        pousos
          ? 'Pousos da mesma pata em segundos'
          : 'Tempos em segundos · contato, saída, retorno',
        ...(pousos
          ? marcas.map((t) => t.toFixed(3))
          : ciclos.map((_, i) =>
              marcas
                .slice(2 * i, 2 * i + 3)
                .map((t) => t.toFixed(3))
                .join(' · '),
            )),
      ].join('\n'),
    )
  atualizarTempo()
}
el('medir').onclick = () => mostrar('referencia')
el('voltar').onclick = () => {
  limparVideo()
  mostrar('config')
}
el('arquivo').onchange = () => {
  const arquivo = el('arquivo').files[0]
  if (!arquivo) return
  limparVideo()
  recurso = URL.createObjectURL(arquivo)
  video.src = recurso
  el('leitor').hidden = false
  mostrarMarcas()
}
video.onerror = () => {
  if (!recurso) return
  limparVideo()
  el('falha').hidden = false
  texto('falha', 'Este navegador não abriu o vídeo. Tente um MP4 compatível com o aparelho.')
}
for (const evento of [
  'timeupdate',
  'loadedmetadata',
  'loadeddata',
  'canplay',
  'play',
  'pause',
  'seeking',
  'seeked',
])
  video.addEventListener(evento, atualizarTempo)
for (const [id, sentido] of [
  ['menos', -1],
  ['mais', 1],
])
  el(id).onclick = () => {
    if (!Number.isFinite(video.duration)) return
    video.pause()
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + sentido * 0.02))
    atualizarTempo()
  }
el('marcar').onclick = () => {
  atualizarTempo()
  if (el('marcar').disabled) return
  marcas.push(video.currentTime)
  mostrarMarcas()
}
el('desfazer').onclick = () => {
  marcas.pop()
  mostrarMarcas()
}
