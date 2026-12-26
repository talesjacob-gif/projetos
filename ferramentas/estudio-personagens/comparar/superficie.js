import { imagem } from '../motor.js'
import { eixo } from './movimento.js'

const vertice = `#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 ponto;
layout(location=1) in vec2 mapa;
layout(location=2) in float luz;
uniform int parte;
uniform vec4 tronco; // respiração, compressão, salto, pés
uniform vec4 cabeca; // inclinação, rotação, mergulho, deslocamento
uniform float tufo;
out vec2 uv;
out vec3 local;
out float brilho;

mat2 giro(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

void main(){
  uv = mapa / vec2(750.,800.);
  local = ponto;
  vec3 p = ponto;
  float peito = 1.-smoothstep(490.,755.,parte==2 ? 400. : p.y);
  float foco = parte == 0 ? 1.-smoothstep(300.,457.,p.y) : 0.;
  float ar = tronco.x;
  float choque = tronco.y;
  if (parte == 0){
    // Pesos contínuos do alto da cabeça ao peito. A máscara, a plumagem
    // e a base do pescoço compartilham os vértices da mesma superfície.
    vec3 q = p-vec3(384.,303.,27.);

    float peso = 1.-smoothstep(58.,139.,length(q.xy));
    q.xy += cabeca.yz*foco*(30.+33.*peso);
    q.xy = giro(cabeca.x*foco)*q.xy;
    p = q+vec3(384.,303.,27.);
    p.y += foco*cabeca.w;
    p.x += foco*cabeca.y*36.;
    float penacho = 1.-smoothstep(143.,182.,mapa.y);
    p.xy += vec2(tufo*29.,tufo*6.)*penacho;
  } else if (parte == 1) {
    float lado = sign(p.x-370.);
    vec2 tornozelo = vec2(lado<0.?299.:433.,716.);
    p.xy = tornozelo + giro(-lado*.27*tronco.w)*(p.xy-tornozelo);
    p.y -= 4.*tronco.w;
    p.x += lado*10.*tronco.w;
  }
  if(parte!=1){
    float caixa = peito*(1.-.91*foco);
    p.x = 374.+(p.x-374.)*(1.+(.016*ar+.53*choque)*caixa);
    p.z *= 1.+(.024*ar+.32*choque)*caixa;
    p.y += -4.2*ar*peito+choque*clamp(746.-(parte==2?400.:p.y),0.,387.);
  }
  p.y -= tronco.z;
  brilho = luz;
  gl_Position = vec4((p.xy/vec2(750.,800.)-.5)*vec2(2.,-2.),-p.z/512.,1.);
}`

function fragmento(pintar) {
  return `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
in vec3 local;
in float brilho;
uniform int parte;
uniform vec4 cabeca;
uniform vec3 juntas[6];
uniform vec2 levantar;
uniform sampler2D arte;
uniform sampler2D interior;
uniform vec4 boca;
uniform float perfil[20];
uniform vec3 expressao;
uniform vec2 amostras[4];
uniform int n_olhos;
uniform vec4 olhos[4];
uniform vec4 olhares[4];
out vec4 cor;
${pintar}

// A borda da pálpebra acompanha a inclinação do olho e some na penugem.
vec4 rosto(){
  for(int i=0; i<2; i++){
    vec4 o=olhos[i], g=olhares[i];
    vec2 q=(local.xy-o.xy)/o.zw;
    q.y+=q.x*g.w;
    float raio=length(q);
    if(raio<1.29){
      float peso=1.-smoothstep(.26,1.05,raio);
      vec4 olho=texture(arte,uv-g.xy*peso/vec2(750.,800.));
      float arco=.14-.23*q.x*q.x;
      float d=q.y-arco;
      float h=sqrt(max(0.,1.-q.x*q.x));
      float dist=abs(d)-(h-sign(d)*arco)*(1.-g.z);
      vec2 pele=amostras[i]+vec2(4.*q.x, 2.2-1.4*q.y);
      vec4 tom=texture(arte,pele/vec2(750.,800.));
      tom.rgb *= .98-.065*raio-.62*exp(-abs(dist)*19.)*h;
      float borda=smoothstep(-.064,.065,dist)*(1.-smoothstep(.86,1.27,raio));
      return mix(olho,tom,borda*smoothstep(.001,.32,g.z));
    }
  }
  return pintar(uv);
}

float sombra(vec3 a,vec3 b) {
  vec2 r = local.xy-a.xy-vec2(-6.,10.);
  vec2 ab = b.xy-a.xy;
  float t = clamp(dot(r,ab)/max(dot(ab,ab),1.),0.,1.);
  float d = length(r-t*ab);
  float z = mix(a.z,b.z,t)-local.z;
  return (1.-smoothstep(17.,58.+.085*max(0.,z),d))*(1.-smoothstep(90.,300.,z));
}
void main(){
  vec4 tinta = parte==0 ? rosto() : texture(arte,uv);
  if(tinta.a<.008)discard;
  float valor = brilho;
  if(parte==0) {
    float oclusao=0.;
    for(int i=0;i<2;i++){
      int j=i*3;
      float d=max(sombra(juntas[j],juntas[j+1]),sombra(juntas[j+1],juntas[j+2]));
      oclusao=max(oclusao,d*levantar[i]);
    }
    valor *= 1.-.27*oclusao;
    // Sob a asa, prolongar a textura do peito até o flanco.
    float y = local.y;
    float lado = sign(local.x-374.);
    float borda = lado<0. ? 113.+.272*(y-380.) : 131.+.157*(y-380.);
    float margem = borda-abs(local.x-374.);
    float flanco = (1.-smoothstep(7.,57.,margem))*smoothstep(369.,451.,y)*(1.-smoothstep(562.,643.,y));
    vec4 pelo = texture(arte, uv-vec2(lado*(.092-.00048*margem),.014));
    tinta.rgb=mix(tinta.rgb,pelo.rgb*tinta.a*(.92+.21*(1.-smoothstep(-2.,14.,margem))),flanco);

  } else if(parte==2) {
    // Transição de penugem na inserção, sem uma tampa rígida no ombro.
    float base=smoothstep(370.,453.,800.*uv.y);
    float penugem=texture(arte,uv+vec2(.011,0.)).a*texture(arte,uv-vec2(.011,0.)).a;
    float levantarAsa=levantar[uv.x<.5?0:1];
    float borda=mix(.36,.94,base);
    tinta *= mix(.44,1.,base)*mix(borda,1.,penugem)*smoothstep(348.,385.,uv.y*800.);
    // A luz escura pintada na axila diminui quando o braço se afasta.
    float escuro=1.-smoothstep(.25,.62,tinta.r/max(.001,tinta.a));
    tinta.rgb+=.135*tinta.a*escuro*levantarAsa;

  }
  cor = vec4(tinta.rgb*valor,tinta.a);
}`
}

function programa(gl, pintar) {
  const prog = gl.createProgram()
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, vertice],
    [gl.FRAGMENT_SHADER, fragmento(pintar)],
  ]) {
    const s = gl.createShader(tipo)
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(prog, s)
    gl.deleteShader(s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  return (nome) => gl.getUniformLocation(prog, nome)
}

function textura(gl, img) {
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  for (const eixo of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, eixo, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  return tex
}

export async function preparar(p) {
  const partes = ['corpo', 'cabeca', 'tufo', 'olhoe', 'olhod', 'esq', 'dir', 'pe', 'pd']
  const imagens = Object.fromEntries(
    await Promise.all(partes.map(async (id) => [id, await imagem(p.imagens[id])])),
  )
  const boca = p.partes.find((b) => b.boca).boca
  const interior = await imagem(boca.imagem)
  const fonte = await (await fetch('../integracao/malha.gdshader')).text()
  const pintar = fonte.slice(fonte.indexOf('vec4 pintar('), fonte.indexOf('void fragment()'))
  const tecidos = [['corpo', 'cabeca', 'tufo', 'olhoe', 'olhod'], ['pe'], ['pd'], ['esq'], ['dir']].map(
    (ids) => {
      const tela = document.createElement('canvas')
      tela.width = 750
      tela.height = 800
      const ctx = tela.getContext('2d')
      for (const id of ids) ctx.drawImage(imagens[id], 0, 0)
      const pixels = ctx.getImageData(0, 0, 750, 800).data
      const linhas = []
      // Perfis da silhueta medidos na própria arte em coordenadas de repouso.
      for (let y = 0; y < 800; y += 2) {
        let min = 750,
          max = -1
        for (let x = 0; x < 750; x++)
          if (pixels[4 * (y * 750 + x) + 3] > 34) {
            min = Math.min(min, x)
            max = x
          }
        if (max > min) linhas.push({ y, centro: (min + max + 1) / 2, raio: (max - min + 1) / 2 + 4 })
      }
      return { tela, linhas }
    },
  )
  return { tecidos, boca, interior, pintar, olhos: p.partes.filter((b) => b.papel === 'olho') }
}

function geometria(gl, tecido, parte) {
  const { linhas, tela } = tecido
  const asa = parte === 2
  const n = parte === 0 ? 72 : 24
  const colunas = n
  const dados = new Float32Array(linhas.length * (colunas + 1) * 6)
  const indices = []
  const perfis = []
  for (const [j, { y, centro, raio }] of linhas.entries()) {
    const base = j * (colunas + 1)
    const frente = []
    for (let k = 0; k <= colunas; k++) {
      const u = (2 * k) / n - 1
      const x = centro + raio * u
      const z = 0
      const i = (base + k) * 6
      dados.set([x, y, z, x, y, 1], i)
      if (asa) frente.push({ i, x, z, u })
      if (j && k) {
        const l = base + k,
          r = l - colunas - 1
        indices.push(r - 1, r, l, l, l - 1, r - 1)
      }
    }
    if (asa) perfis.push({ s: (y - 400) / 221, frente })
  }
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, dados, asa ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW)
  for (const [loc, tam, inicio] of [
    [0, 3, 0],
    [1, 2, 3],
    [2, 1, 5],
  ]) {
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, tam, gl.FLOAT, false, 24, inicio * 4)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW)
  const tex = textura(gl, tela)
  return (mov) => {
    gl.bindVertexArray(vao)
    if (asa) {
      dobrar(perfis, dados, mov)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dados)
    }
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
  }
}

function dobrar(perfis, dados, mov) {
  const { cobrir: f, abrir: a, lado } = mov
  const peso = Math.min(1, f * 2.4 + Math.abs(a))
  for (const { s, frente } of perfis) {
    const [x, y, z] = eixo(mov, s, false)
    const [xx, yy] = eixo(mov, s + 0.001, false)
    const angulo = peso * Math.atan2(x - xx, yy - y)
    const c = Math.cos(angulo),
      d = Math.sin(angulo)
    const repouso = lado < 0 ? 263 - 99 * s + 21 * s * s : 486 + 85 * s - 17 * s * s
    for (const p of frente) {
      const { i, u } = p
      const delta = (p.x - repouso) * (1 - 0.055 * f)
      dados[i] = x + delta * c
      dados[i + 1] = y + delta * d
      dados[i + 2] = z + p.z
      dados[i + 5] = 1 - f * (0.064 - 0.013 * lado * u)
    }
  }
}

export function criarModelo(canvas, recursos) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) throw Error('Ative o WebGL 2 para comparar as versões.')
  const { tecidos, boca, olhos, interior, pintar } = recursos
  const loc = programa(gl, pintar)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const [corpo, pe, pd, esq, dir] = tecidos.map((tecido, i) => geometria(gl, tecido, [0, 1, 1, 2, 2][i]))
  gl.activeTexture(gl.TEXTURE1)
  textura(gl, interior)
  gl.activeTexture(gl.TEXTURE0)
  gl.uniform1i(loc('interior'), 1)
  gl.uniform4fv(loc('boca'), boca.area)
  gl.uniform1fv(loc('perfil'), boca.perfil)
  gl.uniform1i(loc('n_olhos'), 0)
  gl.uniform4fv(
    loc('olhos'),
    olhos.flatMap((o) => o.area),
  )
  gl.uniform2fv(
    loc('amostras'),
    olhos.flatMap((o) => o.pele),
  )
  const u = Object.fromEntries(
    'tronco cabeca tufo expressao olhares juntas levantar parte'.split(' ').map((n) => [n, loc(n)]),
  )
  return (m) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(u.tronco, m.ar, m.agachar, m.altura, m.recolher)
    gl.uniform4fv(u.cabeca, m.cabeca)
    gl.uniform1f(u.tufo, m.tufo)
    gl.uniform3f(u.expressao, 0, 0, m.bico)
    gl.uniform4fv(
      u.olhares,
      olhos.flatMap((o) => [m.olhar[0] * 4, m.olhar[1] * 2.7, m.piscar, o.inclinacao]),
    )
    gl.uniform3fv(
      u.juntas,
      m.asas.flatMap((asa) => [0, 0.53, 0.94].flatMap((s) => eixo(asa, s, false))),
    )
    gl.uniform2fv(
      u.levantar,
      m.asas.map((asa) => Math.min(1, 0.22 + asa.cobrir * 3)),
    )
    gl.uniform1i(u.parte, 1)
    pe()
    pd()
    gl.uniform1i(u.parte, 0)
    corpo()
    gl.uniform1i(u.parte, 2)
    esq(m.asas[0])
    dir(m.asas[1])
  }
}
