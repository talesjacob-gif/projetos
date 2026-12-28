// Encaixa um retângulo do aplicativo exatamente na tela desenhada em perspectiva.
export function matriz(w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3
  const d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, e = y1 - y0 + g * y1, f = y3 - y0 + k * y3
  return `matrix3d(${[a / w, e / w, 0, g / w, b / h, f / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => +v.toFixed(8)).join()})`
}
const TAB = [0.62, 0.42]
export const MEDIDA = {
  planejamento: { principal: [1.36, 0.95] }, gamedesign: { principal: [1.9, 1.08] },
  programacao: { principal: [1.3, 0.8], esquerda: [0.98, 0.74], direita: [0.98, 0.74] },
  arte: { principal: [1.5, 1.12], tablet: TAB }, personagens: { principal: [1.7, 1], tablet: TAB }, cenarios: { principal: [1.7, 1], tablet: TAB },
  narrativa: { principal: [1.6, 1] }, mesa: { principal: [1.3, 0.8] }, audio: { principal: [1.36, 0.78] },
  interface: { principal: [0.84, 1.6], segunda: [0.84, 1.6], tablet: [0.66, 0.44] }, testes: { principal: [2.7, 1.5] },
  distribuicao: { principal: [0.8, 0.8], segunda: [0.8, 0.8], terceira: [0.8, 0.8], tablet: [0.7, 0.44] },
}
