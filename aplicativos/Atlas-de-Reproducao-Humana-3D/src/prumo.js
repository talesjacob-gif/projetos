// Gravidade: diz para que lado da tela fica o alto de verdade, pelo sensor de inclinação do aparelho.
const RETO = { x: 0, y: 1 };

/** `mudou(podePedir)` avisa quando o botão de ligar o sensor deve aparecer ou sumir. */
export function criarPrumo(mudou) {
  let lido = null; // o alto, nos eixos do aparelho: x para a direita dele, y para o topo dele
  const alto = { ...RETO }, Evento = window.DeviceOrientationEvent;
  const ler = (e) => {
    if (e.beta === null || e.gamma === null) return;
    const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180, x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), l = Math.hypot(x, y);
    if (!lido) { lido = { ...RETO }; mudou(false); }
    if (l > 0.3) { lido.x = x / l; lido.y = y / l; } // com o aparelho deitado na mesa não há lado de cima: fica o último
  };
  window.addEventListener('deviceorientation', ler);
  // O link de teste tem a própria permissão, que vem antes da do aparelho. Fora dele, só vale a do aparelho.
  let link = null, estado = 'granted';
  setTimeout(async () => {
    if (lido || !Evento || !matchMedia('(pointer: coarse)').matches) return;
    if (window.claude) { link = await window.claude.use('permissions').catch(() => null); estado = link ? await link.state('motion').catch(() => 'unavailable') : 'unavailable'; }
    if (!lido) mudou(estado !== 'granted' || Boolean(Evento.requestPermission));
  }, 1200);
  return {
    /** Pede o sensor. Tem que sair direto do toque. Devolve 'ligado', 'negado' ou 'bloqueado' (o aplicativo que abriu a página não libera). */
    async pedir() {
      if (estado === 'prompt') { await link.request(['motion']); estado = await link.state('motion'); if (estado === 'prompt') return 'negado'; } // se a pessoa permite, a página recarrega
      if (estado !== 'granted') return estado === 'denied' ? 'negado' : 'bloqueado';
      return !Evento.requestPermission || await Evento.requestPermission() === 'granted' ? 'ligado' : 'negado';
    },
    /** Ângulo do alto na tela, no sentido do relógio. Anda macio até o lugar novo. */
    angulo(dt) {
      if (!lido) return 0;
      const k = 1 - Math.exp(-dt * 7), oposto = alto.x * lido.x + alto.y * lido.y < -0.98;
      alto.x += (lido.x + (oposto ? lido.y * 0.3 : 0) - alto.x) * k; alto.y += (lido.y - (oposto ? lido.x * 0.3 : 0) - alto.y) * k;
      const l = Math.hypot(alto.x, alto.y) || 1; alto.x /= l; alto.y /= l;
      // quando a tela também gira, o desenho desconta o giro dela na mesma hora
      const t = (window.orientation ?? screen.orientation?.angle ?? 0) * Math.PI / 180;
      return Math.atan2(alto.x * Math.cos(t) - alto.y * Math.sin(t), alto.x * Math.sin(t) + alto.y * Math.cos(t));
    },
  };
}
