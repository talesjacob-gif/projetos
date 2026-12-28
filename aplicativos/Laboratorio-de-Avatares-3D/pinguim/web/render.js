// Renderização local WebGL 2. A pele e os fios recebem os mesmos pesos.
import { pintar } from './plumagem.js'
const quad = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 gl_Position=vec4(uv,0.,1.);
}`
function programa(gl, vs, fs) {
  const pr = gl.createProgram()
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(pr, sh)
  }
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr))
  const loc = {}
  return [pr, (k) => loc[k] ?? (loc[k] = gl.getUniformLocation(pr, k))]
}
// Amostragem baricêntrica estável. Cada raiz usa as influências interpoladas do triângulo.
function penugem(data, idx, count, rand) {
  const a = new Uint8Array(data),
    p = new Float32Array(data),
    n = new Int8Array(data)
  const area = new Float32Array(idx.length / 3)
  let total = 0
  for (let j = 0; j < idx.length; j += 3) {
    const k = idx[j] * 7,
      b = idx[j + 1] * 7,
      c = idx[j + 2] * 7,
      tag = a[k * 4 + 15]
    const x = p[b] - p[k],
      y = p[b + 1] - p[k + 1],
      z = p[b + 2] - p[k + 2],
      u = p[c] - p[k],
      v = p[c + 1] - p[k + 1],
      w = p[c + 2] - p[k + 2]
    if (tag < 4)
      total +=
        Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u) *
        (tag === 1 ? 2.06 : tag === 3 ? 2.7 : 1)
    area[j / 3] = total
  }
  const hair = new ArrayBuffer(count * 32),
    raw = new Uint8Array(hair),
    normal = new Int8Array(hair),
    out = new Float32Array(hair)
  const weights = new Float32Array(25)
  for (let i = 0; i < count; i++) {
    let start = 0,
      end = area.length - 1,
      f = rand() * total
    while (start < end) {
      const mid = (start + end) >> 1
      if (area[mid] < f) start = mid + 1
      else end = mid
    }
    let u = rand(),
      v = rand()
    if (u + v > 1) {
      u = 1 - u
      v = 1 - v
    }
    let w = 1 - u - v,
      k = idx[start * 3] * 28,
      b = idx[start * 3 + 1] * 28,
      c = idx[start * 3 + 2] * 28,
      o = i * 32
    for (let h = 0; h < 3; h++) {
      out[i * 8 + h] = w * p[k / 4 + h] + u * p[b / 4 + h] + v * p[c / 4 + h]
      normal[o + 12 + h] = w * n[k + 12 + h] + u * n[b + 12 + h] + v * n[c + 12 + h]
      raw[o + 16 + h] = w * a[k + 16 + h] + u * a[b + 16 + h] + v * a[c + 16 + h]
    }
    raw[o + 15] = a[k + 15]
    weights.fill(0)
    for (let h = 0; h < 4; h++) {
      weights[a[k + 20 + h]] += w * a[k + 24 + h]
      weights[a[b + 20 + h]] += u * a[b + 24 + h]
      weights[a[c + 20 + h]] += v * a[c + 24 + h]
      raw[o + 28 + h] = 256 * rand()
    }
    let sum = 0,
      num = 0
    for (let h = 0; h < 25 && num < 4; h++)
      if (weights[h] > 0.5) {
        raw[o + 20 + num] = h
        sum += raw[o + 24 + num] = Math.round(weights[h])
        num++
      }
    raw[o + 24] += 255 - sum
  }
  return hair
}
export function prepararPlumagem(vet, tri, maxFios) {
  let seed = 22351
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const fios = penugem(vet, tri, maxFios, rand)
  pintar(vet, false)
  pintar(fios, true)
  const ruido = Uint8Array.from({ length: 65536 }, () => 256 * rand())
  return { fios, ruido }
}
export function renderizador(canvas, malha, vs, fs, fundo) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  })
  if (!gl) throw Error('WebGL 2 indisponível')
  const [skin, U] = programa(gl, vs, fs),
    [floor, F] = programa(gl, quad, fundo)
  const [nv, ni] = new Uint32Array(malha, 0, 2),
    vet = malha.slice(8, 8 + nv * 28),
    tri = new Uint16Array(malha, 8 + nv * 28)
  function vao(data, div) {
    if (div) {
      const roots = new Uint8Array(data),
        stream = new Uint8Array(roots.length * 3)
      for (let i = 0; i < roots.length; i += 32) {
        const segment = roots.subarray(i, i + 32)
        for (let j = 0; j < 3; j++) stream.set(segment, 3 * i + 32 * j)
      }
      data = stream
    }
    const obj = gl.createVertexArray()
    gl.bindVertexArray(obj)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    const layout = [
      [3, gl.FLOAT, false, 0],
      [4, gl.BYTE, false, 12],
      [4, gl.UNSIGNED_BYTE, true, 16],
      [4, gl.UNSIGNED_BYTE, false, 20],
      [4, gl.UNSIGNED_BYTE, true, 24],
    ]
    if (div) layout.push([4, gl.UNSIGNED_BYTE, true, 28])
    layout.forEach(([size, type, norm, offset], i) => {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, size, type, norm, div ? 32 : 28, offset)
      gl.vertexAttribDivisor(i, 0)
    })
    return obj
  }
  const maxFios = 94000
  const { fios, ruido } = prepararPlumagem(vet, tri, maxFios)
  const mesh = vao(vet, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tri, gl.STATIC_DRAW)
  const fur = vao(fios, 1)
  gl.bindVertexArray(null)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, ruido)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  return (model, area, quality, elevacao = 0.1) => {
    const { width: w, height: h } = canvas
    const ang = (model.angle * Math.PI) / 180,
      c = Math.cos(ang),
      s = Math.sin(ang),
      el = elevacao,
      co = Math.cos(el),
      si = Math.sin(el)
    const view = [c, s * co, s * si, -s, c * co, c * si, 0, -si, co]
    const [sx, sy, cy, cx = 0] = area,
      lens = [sx, sy, cx, cy - 2.684 * sy]
    gl.viewport(0, 0, w, h)
    gl.disable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.bindVertexArray(null)
    gl.useProgram(floor)
    gl.uniformMatrix3fv(F('vista'), false, view)
    gl.uniform4fv(F('lente'), lens)
    gl.uniform3fv(F('pataA'), model.feet[0])
    gl.uniform3fv(F('pataB'), model.feet[1])
    gl.uniform3f(F('ventre'), model.pose.Bacia[12], 0, model.height)
    gl.uniform2f(F('marcha'), model.g.dist % 136, model.g.speed)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.DEPTH_TEST)
    gl.useProgram(skin)
    gl.uniformMatrix3fv(U('vista'), false, view)
    gl.uniform4fv(U('lente'), lens)
    gl.uniformMatrix4fv(U('ossos[0]'), false, model.mats)
    gl.uniform2fv(U('olhar'), model.look)
    gl.uniform4fv(U('feicoes'), model.feicoes)
    gl.uniform4fv(U('detalhes'), model.detalhes)
    gl.uniform4fv(U('efeitos'), model.efeitos)
    gl.uniform4fv(U('rosto'), model.rosto)
    gl.uniform4fv(U('expressao'), model.expressaoOlhos)
    gl.uniform4fv(U('palpebras'), model.palpebras)
    gl.uniform1i(U('fio'), 0)
    gl.bindVertexArray(mesh)
    gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0)
    gl.uniform1i(U('fio'), 1)
    gl.uniform1f(U('espessura'), Math.max(0.0052, 1.52 / (sx * w)))
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    gl.bindVertexArray(fur)
    gl.drawArrays(gl.TRIANGLES, 0, 3 * Math.round(maxFios * quality))
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)
  }
}
