// O instante é compartilhado só no arquivo. Edições pertencem a uma trilha.
export function trilha(ciclo, id) {
  return ciclo.poses.filter((k) => k.t === 0 || k.t === 1 || Object.hasOwn(k.ajustes, id))
}

export function intervalo(ciclo, id, pose) {
  const lista = trilha(ciclo, id)
  const i = lista.indexOf(pose)
  return [Math.round(lista[i - 1].t * 100) + 1, Math.round(lista[i + 1].t * 100) - 1]
}

export function removerChave(ciclo, id, pose) {
  delete pose.ajustes[id]
  if (pose.t > 0 && pose.t < 1 && !Object.keys(pose.ajustes).length)
    ciclo.poses.splice(ciclo.poses.indexOf(pose), 1)
}

export function inserirChave(ciclo, id, t, valor) {
  let k = ciclo.poses.find((k) => Math.abs(k.t - t) < 1e-8)
  if (!k) {
    k = { t, ajustes: {} }
    ciclo.poses.push(k)
    ciclo.poses.sort((a, b) => a.t - b.t)
  }
  k.ajustes[id] = valor
  return k
}

export function moverChave(ciclo, id, pose, percentual) {
  const [min, max] = intervalo(ciclo, id, pose)
  if (!Number.isInteger(percentual) || percentual < min || percentual > max) return pose
  const ajuste = pose.ajustes[id]
  removerChave(ciclo, id, pose)
  return inserirChave(ciclo, id, percentual / 100, ajuste)
}
