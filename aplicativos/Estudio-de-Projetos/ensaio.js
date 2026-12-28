// Situações de bancada da ficha #152. Não alteram arquivos nem as regras do jogo de origem.
const jump = {
  name: 'Alcançar a plataforma',
  action: 'Saltar',
  type: 'jump',
  brief: 'A esfera cai antes da borda. Como resolver sem perder a precisão?',
  options: [
    {
      label: 'Aumentar o impulso',
      from: 'regras',
      to: ['mundo', 'elenco', 'teste'],
      change:
        'O impulso vertical sobe 25%. Cenários precisa conferir a nova trajetória. Personagens revê o tempo no ar.',
    },
    {
      label: 'Aproximar a plataforma',
      from: 'mundo',
      to: ['regras', 'teste'],
      change: 'A borda avança 48 cm. O salto permanece igual. Game Design confere somente este trecho.',
    },
  ],
}
const touch = {
  name: 'Facilitar o toque',
  type: 'touch',
  brief: 'Abra a ficha no painel estreito. Compare a área de toque e o espaço de leitura.',
  options: [
    {
      label: 'Ampliar o botão',
      from: 'tela',
      to: ['texto', 'codigo', 'teste'],
      change: 'O alvo passa de 24 para 52 px. O texto perde espaço e precisa de uma revisão.',
    },
    {
      label: 'Deslizar a linha',
      from: 'tela',
      to: ['codigo', 'texto', 'teste'],
      change:
        'A linha inteira responde a um gesto para a direita. Programação e Narrativa precisam rever o gesto e a dica.',
    },
  ],
}
export const trial = (p) => (p.type === 'Jogo' ? jump : touch)
function scene(choice) {
  const edge = choice === 2 ? 206 : 254
  return `<svg class="jump" viewBox="0 0 344 151" aria-label="Esfera em uma plataforma e bandeira na outra">
 <defs><radialGradient id="metal" cx=".35" cy=".3"><stop stop-color="#fffadd"/><stop offset=".45" stop-color="#efc97d"/><stop offset="1" stop-color="#b87b22"/></radialGradient><pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r=".7" fill="#78bca6" opacity=".44"/></pattern></defs>
 <rect width="344" height="151" fill="url(#dots)"/>
 <path d="M-10 112h92v46h-92ZM${edge} 112h150v46h-150Z" fill="#357562"/>
 <path d="M0 112h82M${edge} 112H344" stroke="#83ecc2" stroke-width="4"/>
 <path d="M305 110V59l23 9-23 11" fill="#ecc67b" stroke="#efcea1" stroke-width="2"/>
 <path id="trace" fill="none" stroke="#c9ffe4" stroke-width="2" stroke-dasharray="3 6"/>
 <circle id="ball" cx="61" cy="100" r="10" fill="url(#metal)"/>
 <text x="172" y="137" fill="#e4f8ef" text-anchor="middle" font-size="12">Borda a ${edge - 61} cm</text></svg>`
}
export function trajectory(choice, power = 100) {
  const edge = choice === 2 ? 206 : 254,
    vy = choice === 1 ? 330 : 264,
    g = 650,
    vx = (205 * power) / 100
  const flight = (2 * vy) / g,
    land = 61 + vx * flight
  return {
    flight,
    land,
    edge,
    point: (t) => [61 + vx * t, 100 - vy * t + (g * t * t) / 2],
    ok: land >= edge && land < 338,
  }
}
export function drawTrial(t, s, { btn, icon, tag, esc, byKey, p }) {
  const a = t.options[s.choice - 1],
    jumping = t.type === 'jump'
  const text = p.id === 145 ? 'Fundo do útero' : 'Ficha de detalhes'
  const test = jumping
    ? scene(s.choice) +
      `<label class="speed">Velocidade <input type="range" id="power" min="82" max="108" value="100" aria-label="Velocidade horizontal" oninput="this.nextElementSibling.textContent=this.value+'%'"><output>100%</output></label>${btn('try', icon('Play') + 'Saltar', 'btn primary')}`
    : `<div class="touchpad" id="touchpad" data-mode="${s.choice}"><div class="appRow"><b>${text}</b>${s.choice === 2 ? icon('MoveRight', 34) : btn('try', icon('Plus'), 'target', 'Abrir ficha')}</div><small>${s.choice === 2 ? 'Deslize a linha para a direita ou use → no teclado' : 'Toque no + para abrir'}</small></div>`
  const info = t.options
    .map((v, i) =>
      btn(
        'choice:' + (i + 1),
        `${icon(s.choice === i + 1 ? 'CircleCheck' : byKey[v.from].icon, 19)}<strong>${v.label}</strong>`,
        'option ' + (s.choice === i + 1 ? 'picked' : ''),
      ),
    )
    .join('')
  return `<div class="stack" id="experiment">
 <div class="flex">${tag('Simulação local', 'mint')}<small>Exemplo · ${esc(p.name)}</small></div>
 <h2>${t.name}</h2><p>${t.brief}</p>
 <div class="stack bench">${test}<div class="result" role="status" id="result">${s.choice ? 'Repita o teste com a nova regra.' : 'Teste a condição inicial.'}</div></div>
 <div class="options">${info}</div>
 ${a ? `<div class="review"><b>${byKey[a.from].name} → ${a.to.map((k) => byKey[k].name).join(', ')}</b><p>${a.change}</p>${btn('trocas', icon('Send') + 'Acompanhar troca', 'btn')}</div>${btn('choice:0', icon('Undo2') + 'Voltar à condição inicial')}` : ''}
 ${
   s.tests.length
     ? '<h3>Comparação neste aparelho</h3><ol class="runs">' +
       s.tests
         .slice(0, 4)
         .map((v) => '<li>' + esc(v.text) + '</li>')
         .join('') +
       '</ol>'
     : ''
 }
 <small>Trecho simulado para comparar decisões. A versão real fica intacta.</small></div>`
}
function result(text, ok, done) {
  const el = document.getElementById('result')
  if (!el) return
  el.className = 'result ' + (ok ? 'won' : 'miss')
  el.textContent = text
  done(ok, text)
}
export function perform(t, s, quiet, done, gesture = false) {
  const c = s.choice,
    action = t.options[c - 1]?.label || 'Inicial'
  if (t.type === 'touch') {
    const ok = c === 2 ? gesture === true : gesture !== 'miss'
    const msg = ok
      ? c === 2
        ? 'Deslize reconhecido.'
        : c === 1
          ? 'Toque em 52 px.'
          : 'Toque em 24 px.'
      : 'Fora do alvo. Tente outra vez.'
    result(action + ' · ' + msg, ok, done)
    const card = document.querySelector('.appRow')
    if (ok && card)
      card.innerHTML = '<b>Ficha aberta</b><button class="btn" data-a="trial">Repetir</button>'
    return
  }
  const el = document.getElementById('ball')
  if (!el || el.dataset.running) return
  el.dataset.running = '1'
  const speed = Number(document.getElementById('power').value)
  const { flight, point, land, ok, edge } = trajectory(c, speed)
  const begin = performance.now(),
    final = flight + (ok ? 0 : 0.17)
  const status = document.getElementById('result')
  status.textContent = 'Em movimento…'
  const trace = document.getElementById('trace')
  function frame(ts) {
    if (!el.isConnected || !document.getElementById('sheet').open) return
    const z = quiet ? final : Math.min(final, (ts - begin) / 1000)
    let [x, y] = point(z)
    if (!ok && land < edge) x = Math.min(x, edge - 10)
    el.setAttribute('cx', x)
    el.setAttribute('cy', y)
    trace.setAttribute(
      'd',
      Array.from(
        { length: 36 },
        (_, i) => (i ? 'L' : 'M') + point((Math.min(z, flight) * i) / 35).join(' '),
      ).join(''),
    )
    if (z < final) requestAnimationFrame(frame)
    else {
      delete el.dataset.running
      result(
        action +
          ' · ' +
          speed +
          '% · ' +
          (ok
            ? 'Pousou com ' + Math.round(land - edge) + ' cm de margem.'
            : 'Faltaram ' + Math.round(edge - land) + ' cm.'),
        ok,
        done,
      )
    }
  }
  requestAnimationFrame(frame)
}
