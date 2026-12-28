// Capturar no mesmo quadro da renderização. O WebGL libera os pixels logo depois.
export function editarPose(id, tela, renderizar, versao) {
  const copia = document.createElement('canvas')
  copia.width = copia.height = Math.min(tela.width, 1024)
  const ctx = copia.getContext('2d')
  renderizar()
  ctx.drawImage(tela, 0, 0, copia.width, copia.height)
  try {
    sessionStorage.setItem('estudio.pose.' + id, JSON.stringify({
      imagem: copia.toDataURL('image/png'), versao,
    }))
    location.href = 'editor.html?pose=1#' + id
  } catch {
    document.getElementById('dica').textContent = 'Sem espaço para copiar a pose. Abra o editor pelo Acervo.'
  }
}
