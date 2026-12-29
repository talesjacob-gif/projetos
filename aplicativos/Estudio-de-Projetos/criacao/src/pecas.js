// Desenha as peças do jogo com as mesmas contas do código dele, no espaço de 390 × 780.
export const L = 390, A = 780
const CORES = { dourada: ['#ed8a38', '#ffd758'], azul: ['#3566ad', '#86c9ff'], vermelha: ['#a82f2c', '#ff8573'], branca: ['#b9b4a8', '#fffaf0'] }
export const TOM = { manha: null, tarde: [[1, 0.8, 0.62], [1, 0.88, 0.74]], noite: [[0.42, 0.55, 0.72], [0.55, 0.66, 0.85]] }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join()},${a})`
export function tela(l = L, a = A) { return Object.assign(document.createElement('canvas'), { width: l, height: a }) }

// ---------- mosca.gd ----------
const RITMOS = [0.78, 1.02, 1.27, 1.48, 1.75]
export const ritmo = (pontos, v) => (v.velocidade / 100) * RITMOS[v.acelera ? Math.min(pontos, 4) : 0]
export function lugarDaMosca(voo, tempo, pontos) {
  const f = voo + pontos * 2.31
  return { x: 195 + 133 * Math.sin(f), y: 251 + 65 * Math.sin(1.85 * f + 0.71) + 9 * Math.sin(tempo * 4), giro: Math.cos(f) * 0.25 }
}
export function mosca(c, x, y, giro, escala, cor, tempo) {
  const bola = (px, py, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill() }
  c.save(); c.translate(x, y); c.rotate(giro); c.scale(escala, escala)
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 10, -10); c.rotate(s * (0.9 + 0.33 * Math.sin(tempo * 52))); c.scale(0.53, 1)
    bola(0, -8, 15, '#426b63'); bola(0, -8, 13.5, '#f8fff4'); bola(0, -6, 11, '#baebdb'); c.restore()
  }
  const [b, a] = CORES[cor]
  bola(0, 3, 16, '#183b33'); bola(0, 2, 14, b); bola(0, 0, 13, a)
  for (const s of [-1, 1]) { bola(s * 7, 1, 7, '#10252b'); bola(s * 7 - 2, -1, 2.3, '#fff') }
  c.restore()
}

// ---------- jogo.gd · folhagem ----------
function folha(c, x, y, ang, t, cor, alfa) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(t, t); c.beginPath()
  for (const s of [1, -1]) for (let i = 0; i < 14; i++) { const u = s === 1 ? i / 14 : 1 - i / 14; c.lineTo(u * 145, Math.sin(u * Math.PI) * (s * 27 - 8)) }
  c.closePath(); c.fillStyle = css(cor, alfa); c.fill()
  c.beginPath(); c.moveTo(0, 0); c.lineTo(116, -4); c.strokeStyle = 'rgba(229,255,186,.29)'; c.lineWidth = 1.8; c.stroke(); c.restore()
}
export function folhas(c, qual, hora) {
  const m = TOM[hora]?.[0] || [1, 1, 1], t = (cor) => cor.map((v, i) => v * m[i])
  for (const s of [0, 1]) {
    if (qual === 'tras') for (let i = 0; i < 9; i++) { const a = 0.72 + Math.sin(i * 3.92) * 0.58; folha(c, s ? 416 : -30, 65 + i * 68, s ? Math.PI - a : a, 0.38 + 0.19 * Math.cos(4 * i), t(rgb('#285330')), 0.333) }
    else for (let i = 0; i < 6; i++) { const a = -1.53 + i * 0.28, k = i / 7, d = rgb('#114835'), e = rgb('#7da836'); folha(c, s ? 413 : -23, 795 - 18 * i, s ? Math.PI - a : a, 1.34 - 0.13 * i, t(d.map((v, j) => v + (e[j] - v) * k)), 1) }
  }
}

// ---------- clareira.gdshader ----------
const FRAG = `precision highp float;uniform vec2 tam;uniform int hora;uniform float raios;
float brilho(vec2 p,vec2 centro,vec2 raio){vec2 d=(p-centro)/raio;return exp(-dot(d,d));}
void main(){vec2 p=vec2(gl_FragCoord.x/tam.x,1.-gl_FragCoord.y/tam.y);
vec3 c=mix(vec3(.048,.24,.205),vec3(.54,.73,.39),smoothstep(-.03,.48,p.y));
c+=vec3(.55,.41,.35)*brilho(p,vec2(.63,.35),vec2(.48,.34));
float eixo=p.x+p.y*.58;c+=raios*(.06*cos(21.*eixo)+.026*cos(44.*eixo));
for(int i=1;i<=25;i++){float n=float(i)*74.23;vec2 d=(p-vec2(fract(sin(n)*14.),fract(sin(n*6.1)*35.)*.72))*vec2(1.,2.);
c+=vec3(.12,.105,.062)*(1.-smoothstep(.02,.11+.052*cos(n),length(d)));}
c=mix(c,vec3(.16,.36,.18),.67*smoothstep(.51,.86,p.y));
c=mix(c,vec3(.89,.89,.49),brilho(p,vec2(.42,.836),vec2(.63,.077)));
c=mix(c,vec3(.06,.22,.16),smoothstep(.87,1.01,p.y));
c*=1.-.43*brilho(p,vec2(.48,.836),vec2(.32,.018))-.15*brilho(p,vec2(.49,.836),vec2(.37,.041));
if(hora==1)c=c*vec3(1.12,.82,.55)+vec3(.09,.03,.02);
if(hora==2)c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.4)*vec3(.30,.45,.62);
gl_FragColor=vec4(c,1.);}`
let gl, prog
const guardadas = new Map()
// Pinta uma vez para cada combinação e guarda. Um único contexto WebGL para tudo.
export function clareira(hora, raios) {
  const k = hora + raios
  if (guardadas.has(k)) return guardadas.get(k)
  const c = tela(L * 2, A * 2)
  if (!gl) {
    gl = c.getContext && tela(L * 2, A * 2).getContext('webgl', { preserveDrawingBuffer: true })
    if (gl) {
      prog = gl.createProgram()
      for (const [t, f] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(t); gl.shaderSource(s, f); gl.compileShader(s); gl.attachShader(prog, s) }
      gl.linkProgram(prog)
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
        gl.uniform2f(gl.getUniformLocation(prog, 'tam'), L * 2, A * 2)
      } else gl = null
    }
  }
  const x = c.getContext('2d')
  if (gl) {
    gl.uniform1i(gl.getUniformLocation(prog, 'hora'), ['manha', 'tarde', 'noite'].indexOf(hora)); gl.uniform1f(gl.getUniformLocation(prog, 'raios'), raios ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3); x.drawImage(gl.canvas, 0, 0)
  } else { const g = x.createLinearGradient(0, 0, 0, A * 2); g.addColorStop(0, '#0c3d34'); g.addColorStop(0.45, '#d8ec9c'); g.addColorStop(1, '#12382a'); x.fillStyle = g; x.fillRect(0, 0, L * 2, A * 2) }
  guardadas.set(k, c); return c
}

// ---------- Pasqualin ----------
const fotos = {}, NOMES = typeof Image === 'undefined' ? [] : ['desconfiado', 'sorriso', 'curioso'] // sem imagens nos testes do Node
export const carregar = Promise.all(NOMES.map((n) => new Promise((ok) => {
  const i = new Image(); i.onload = i.onerror = ok; i.src = new URL(`../pecas/pasqualin-${n}.webp`, import.meta.url).href; fotos[n] = i
})))
const tingidos = new Map()
export function pasqualin(cara, hora = 'manha') {
  const f = fotos[cara], m = TOM[hora]?.[1]
  if (!f?.naturalWidth) return null
  if (!m) return f
  const k = cara + hora
  if (!tingidos.has(k)) {
    const c = tela(f.naturalWidth, f.naturalHeight), x = c.getContext('2d')
    x.drawImage(f, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = css(m.map((v) => v * 255)); x.fillRect(0, 0, c.width, c.height)
    x.globalCompositeOperation = 'destination-in'; x.drawImage(f, 0, 0); tingidos.set(k, c)
  }
  return tingidos.get(k)
}
export const PALCO = [12, 333, 366, 366]
export function cena(c, v, cara) {
  c.drawImage(clareira(v.hora, v.raios), 0, 0, L, A)
  if (v.folhas_tras) folhas(c, 'tras', v.hora)
  if (v.folhas_chao) folhas(c, 'chao', v.hora)
  const p = cara && pasqualin(cara, v.hora); if (p) c.drawImage(p, ...PALCO)
}
