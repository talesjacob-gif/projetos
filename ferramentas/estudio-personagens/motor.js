// Coordenadas da prancheta em pixels. As poses armazenam [x,y,graus,%,curva].
export const neutra = [0, 0, 0, 100, 0]
const limite = (n) => Math.max(0, Math.min(1, n))
export async function imagem(src) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

export function validar(p) {
  const numero = (n) => Number.isFinite(n) && Math.abs(n) <= 10000
  const lista = (a, n) => Array.isArray(a) && a.length === n && a.every(numero)
  const png = (s) => typeof s === 'string' && s.startsWith('data:image/png;base64,')
  const falha = () => {
    throw Error('Arquivo inválido ou incompatível com a versão 1.')
  }
  if (
    p?.versao !== 1 ||
    typeof p.nome !== 'string' ||
    !p.movimentos ||
    !['respirar', 'olhar', 'piscar', 'toque'].every((k) => typeof p.movimentos[k] === 'boolean') ||
    ![p.intensidade, p.elasticidade, p.alcance].every(numero) ||
    !Array.isArray(p.partes) ||
    p.partes.length > 24 ||
    !p.imagens ||
    (p.referencia && !png(p.referencia))
  )
    falha()
  const ids = new Set()
  for (const b of p.partes) {
    if (
      typeof b.id !== 'string' ||
      !/^[a-z][a-z0-9_-]{0,50}$/i.test(b.id) ||
      b.id in Object.prototype ||
      ids.has(b.id) ||
      typeof b.nome !== 'string' ||
      !['corpo', 'cabeca', 'olho', 'cauda', 'livre'].includes(b.papel) ||
      typeof b.pai !== 'string' ||
      typeof b.ativa !== 'boolean' ||
      (b.inclinacao !== undefined && !numero(b.inclinacao)) ||
      ![b.x, b.y, b.atraso, b.dx, b.dy, b.angulo, b.escala, b.dobra].every(numero) ||
      (b.area ? !lista(b.area, 4) || !b.pai : !png(p.imagens[b.id]))
    )
      falha()
    ids.add(b.id)
  }
  for (const id of Object.keys(p.imagens)) if (!ids.has(id) || !png(p.imagens[id])) falha()
  for (const b of p.partes) ancestrais(p, b)
  if (!Array.isArray(p.ciclos) || p.ciclos.length !== 2) falha()
  for (const c of p.ciclos) {
    if (
      !numero(c.duracao) ||
      c.duracao < 0.3 ||
      c.duracao > 20 ||
      typeof c.nome !== 'string' ||
      !Array.isArray(c.poses) ||
      c.poses[0]?.t !== 0 ||
      c.poses.at(-1)?.t !== 1
    )
      falha()
    c.poses.forEach((k, i) => {
      if (
        !k.ajustes ||
        typeof k.ajustes !== 'object' ||
        Array.isArray(k.ajustes) ||
        !numero(k.t) ||
        (i && k.t <= c.poses[i - 1].t)
      )
        falha()
      for (const [id, v] of Object.entries(k.ajustes)) if (!ids.has(id) || !lista(v, 5)) falha()
    })
  }
  return p
}

export function ancestrais(p, b) {
  const caminho = [b]
  while (b.pai) {
    b = p.partes.find((a) => a.id === b.pai)
    if (!b || caminho.includes(b)) throw Error('Vínculo entre peças inválido.')
    caminho.push(b)
  }
  return caminho
}

// Cada pintura tem sua malha. Regiões atuam antes das transformações dos pais.
export function influencias(p, b) {
  const juntas = p.partes.filter((a) => a.area && ancestrais(p, a).find((v) => !v.area) === b)
  juntas.sort((a, c) => ancestrais(p, c).length - ancestrais(p, a).length)
  return [...juntas, ...ancestrais(p, b)]
}

export function interpolar(c, id, t, elasticidade) {
  const j = c.poses.findIndex((k) => k.t >= limite(t))
  const a = c.poses[Math.max(0, j - 1)],
    b = c.poses[j]
  const x = a.ajustes[id] || neutra,
    y = b.ajustes[id] || neutra
  const f = a === b ? 0 : limite((t - a.t) / (b.t - a.t))
  const w = f * f * (3 - 2 * f) + elasticidade * 0.004 * Math.sin(Math.PI * f) ** 2
  return x.map((v, i) => v + w * (y[i] - v))
}

export function transformar(p, b, estado) {
  const { tempo, toque, olhar, estatico } = estado
  const [idle, reacao] = p.ciclos
  const atraso = b.atraso / 1000
  const fase = ((((tempo - atraso) / idle.duracao) % 1) + 1) % 1
  const a = interpolar(idle, b.id, fase, p.elasticidade)
  // O atraso mantém os dois extremos no mesmo instante para todas as partes.
  const t = limite(toque / reacao.duracao)
  const k = interpolar(
    reacao,
    b.id,
    Math.max(0, t - Math.min(0.9, atraso / reacao.duracao) * 4 * t * (1 - t)),
    p.elasticidade,
  )
  const v = a.map((n, i) => (estatico ? neutra[i] : n + (toque >= 0 ? k[i] - neutra[i] : 0)))
  let dx = b.dx + v[0],
    dy = b.dy + v[1],
    ang = b.angulo + v[2]
  let sx = (b.escala * v[3]) / 10000,
    sy = sx,
    ox = 0,
    oy = 0,
    piscar = 0
  const onda = Math.sin(fase * 2 * Math.PI)
  const ar = !estatico && p.movimentos.respirar ? p.intensidade * 0.00032 * onda : 0
  if (b.papel === 'corpo') {
    sy *= 1 + ar
    sx *= 1 - ar * 0.45
  }
  if (!estatico && b.papel === 'cauda') ang += 4 * onda
  if (!estatico && b.papel === 'olho') {
    if (p.movimentos.olhar) {
      ox = olhar[0] * p.alcance * 0.22
      oy = olhar[1] * p.alcance * 0.13
    }
    if (p.movimentos.piscar) piscar = 1 * Math.exp(-((((fase - 0.67) * idle.duracao) / 0.075) ** 2))
  }
  const rad = (ang * Math.PI) / 180
  return [
    [b.x, b.y, dx, dy],
    [Math.cos(rad), Math.sin(rad), sx, sy],
    b.area || [0, 0, 0, 0],
    [b.dobra + v[4], ox, oy, piscar],
  ]
}

export const inicial = () => ({ tempo: 0, toque: -1, olhar: [0, 0], estatico: false })

export async function criarMotor(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!gl) throw Error('Ative o WebGL 2 para visualizar a malha.')
  const fonte = await (await fetch(new URL('./integracao/malha.gdshader', import.meta.url))).text()
  const comum = fonte.slice(fonte.indexOf('uniform int'), fonte.indexOf('void vertex()'))
  const programa = gl.createProgram()
  function shader(tipo, codigo) {
    const s = gl.createShader(tipo)
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + codigo)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(programa, s)
  }
  shader(
    gl.VERTEX_SHADER,
    comum +
      `
    layout(location=0) in vec2 ponto;
    out vec2 uv;
    void main(){
      uv = ponto;
      vec2 q = deformar(ponto * vec2(750.,800.));
      gl_Position = vec4((q/vec2(750.,800.)-.5)*vec2(2.,-2.),0.,1.);
    }`,
  )
  shader(
    gl.FRAGMENT_SHADER,
    `
    in vec2 uv;
    uniform sampler2D arte;
    out vec4 cor;
    uniform int n_olhos;
    uniform vec4 olhos[4];
    uniform vec4 olhares[4];
    ${fonte.slice(fonte.indexOf('vec4 pintar('), fonte.indexOf('void fragment()'))}
    void main(){cor = pintar(uv);}`,
  )
  gl.linkProgram(programa)
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programa))
  gl.useProgram(programa)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const uniform = (chave) => gl.getUniformLocation(programa, chave)
  const qtd = uniform('quantidade'),
    olhos = uniform('olhos'),
    olhares = uniform('olhares'),
    n = uniform('n_olhos')
  const campos = ['pivos', 'giros', 'regioes', 'efeitos'].map(uniform)
  const vertices = [],
    indices = []
  for (let y = 0; y <= 100; y++)
    for (let x = 0; x <= 96; x++) {
      vertices.push(x / 96, y / 100)
      const j = y * 97 + x
      if (y < 100 && x < 96) indices.push(j, j + 1, j + 97, j + 97, j + 1, j + 98)
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW)
  let camadas = []
  async function montar(p) {
    validar(p)
    const pinturas = await Promise.all(
      p.partes
        .filter((b) => !b.area)
        .map(async (b) => ({ b, img: await imagem(p.imagens[b.id]), juntas: influencias(p, b) })),
    )
    for (const l of camadas) gl.deleteTexture(l.textura)
    camadas = pinturas.map((l) => {
      const textura = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, textura)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      for (const eixo of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, eixo, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.img)
      return { ...l, textura, p }
    })
  }
  function renderizar(estado) {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    for (const { b, textura, p, juntas } of camadas) {
      if (!b.ativa) continue
      const ativas = juntas.filter((a) => a.ativa)
      const dados = ativas.map((a) => transformar(p, a, estado))
      const pares = ativas.filter((a) => a.papel === 'olho' && a.area).slice(0, 4)
      gl.uniform1i(n, pares.length)
      if (pares.length) {
        gl.uniform4fv(
          olhos,
          pares.flatMap((a) => a.area),
        )
        gl.uniform4fv(
          olhares,
          pares.flatMap((a) => [...dados[ativas.indexOf(a)][3].slice(1), a.inclinacao || 0]),
        )
      }
      gl.uniform1i(qtd, dados.length)
      campos.forEach((loc, i) =>
        gl.uniform4fv(
          loc,
          dados.flatMap((v) => v[i]),
        ),
      )
      gl.bindTexture(gl.TEXTURE_2D, textura)
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    }
  }
  return { montar, renderizar }
}

// Reaproveita o ritmo e as poses sem transportar imagens, estrutura ou nomes.
// A ordem diferencia várias partes com a mesma função, como os dois olhos.
export function transferir(origem, destino, indice) {
  const ciclo = structuredClone(origem.ciclos[indice])
  const mapa = new Map()
  const disponiveis = [...destino.partes]
  for (const a of origem.partes) {
    const b =
      disponiveis.find((v) => v.papel === a.papel && v.nome === a.nome) ||
      (a.papel !== 'livre' && disponiveis.find((v) => v.papel === a.papel))
    if (b) {
      mapa.set(a.id, b.id)
      disponiveis.splice(disponiveis.indexOf(b), 1)
    }
  }
  if (!mapa.size) throw Error('Vincule as funções das peças em Montagem antes de transferir.')
  for (const k of ciclo.poses) {
    const ajustes = {}
    for (const [id, valores] of Object.entries(k.ajustes)) {
      if (mapa.has(id)) ajustes[mapa.get(id)] = valores
    }
    k.ajustes = ajustes
  }
  return { ciclo, partes: mapa.size }
}
