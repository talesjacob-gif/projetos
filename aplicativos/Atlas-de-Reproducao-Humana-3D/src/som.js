// Som dos propulsores, feito na hora pelo aparelho: um sopro grave de ruído filtrado. Nenhum arquivo de áudio.
/** Só pode nascer depois de um toque; antes disso o iPhone não deixa tocar nada. */
export function criarSom() {
  const Contexto = window.AudioContext ?? window.webkitAudioContext;
  if (!Contexto) return null;
  const c = new Contexto(), n = c.sampleRate * 2, ruido = c.createBuffer(1, n, c.sampleRate), x = ruido.getChannelData(0);
  for (let i = 0, a = 0; i < n; i++) { a = a * 0.96 + (Math.random() * 2 - 1) * 0.28; x[i] = a; } // ruído já sem o chiado agudo
  const m = Math.floor(c.sampleRate * 0.05); // emenda do laço, sem estalo
  for (let i = 0; i < m; i++) x[n - m + i] = x[n - m + i] * (1 - i / m) + x[i] * (i / m);
  const fonte = c.createBufferSource(); fonte.buffer = ruido; fonte.loop = true; fonte.loopStart = m / c.sampleRate;
  const canal = (tipo, freq, q) => { const f = c.createBiquadFilter(), g = c.createGain(); f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; fonte.connect(f).connect(g).connect(c.destination); return { f, g }; };
  const grave = canal('lowpass', 260, 0.8), sopro = canal('bandpass', 1500, 0.7);
  fonte.start();
  let ligado = true;
  const ate = (p, v, t) => p.setTargetAtTime(v, c.currentTime, t);
  return {
    contexto: c,
    get ligado() { return ligado; },
    get volume() { return grave.g.gain.value + sopro.g.gain.value; },
    /** `principal` é o motor do manche; `lateral`, os jatos de subir, descer e frear. De 0 a 1. */
    empurrar(principal, lateral) {
      const p = ligado ? principal : 0, l = ligado ? lateral : 0;
      ate(grave.g.gain, p * 0.9 + l * 0.35, p + l ? 0.05 : 0.16);
      ate(sopro.g.gain, p * 0.16 + l * 0.42, p + l ? 0.03 : 0.1);
      ate(grave.f.frequency, 180 + p * 220, 0.12);
    },
    ligar(sim) { ligado = sim; if (sim) c.resume(); else this.empurrar(0, 0); },
    acordar() { c.resume(); },
    dormir() { this.empurrar(0, 0); setTimeout(() => { if (grave.g.gain.value < 0.02) c.suspend(); }, 700); },
  };
}
