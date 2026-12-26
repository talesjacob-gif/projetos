// A busca é opcional e só lê arquivos públicos. Nenhuma credencial vai para o navegador.
const repositorio = 'talesjacob-gif/projetos'
const formatos = /\.(png|jpe?g|webp|gif|avif|svg|(projeto|personagem)\.json)$/i

export async function listarArquivos(signal) {
  const resposta = await fetch(
    'https://api.github.com/repos/' + repositorio + '/git/trees/main?recursive=1',
    { signal, credentials: 'omit' },
  )
  if (!resposta.ok) throw Error('Não foi possível consultar o GitHub. Tente novamente mais tarde.')
  const { tree, sha, truncated } = await resposta.json()
  if (truncated) throw Error('O GitHub devolveu uma lista incompleta. Abra o arquivo pelo aparelho.')
  if (!Array.isArray(tree) || !/^[0-9a-f]{40}$/.test(sha)) throw Error('Resposta inesperada do GitHub.')
  return tree
    .filter(
      ({ path, type, size, mode }) =>
        type === 'blob' &&
        mode !== '120000' &&
        size > 0 &&
        size <= 100e6 &&
        /^(jogos|personagens|ferramentas\/estudio-personagens)\//.test(path) &&
        !path.split('/').includes('..') &&
        formatos.test(path),
    )
    .map(({ path }) => ({
      caminho: path,
      nome: path.split('/').at(-1),
      projeto: /\.json$/i.test(path),
      // Use a mesma revisão da listagem mesmo se a main mudar durante a escolha.
      url:
        'https://raw.githubusercontent.com/' +
        repositorio +
        '/' +
        sha +
        '/' +
        path.split('/').map(encodeURIComponent).join('/'),
    }))
    .sort((a, b) => Number(b.projeto) - Number(a.projeto) || a.caminho.localeCompare(b.caminho, 'pt-BR'))
}
export async function lerArquivo(item, signal) {
  const resposta = await fetch(item.url, { signal, credentials: 'omit' })
  if (!resposta.ok) throw Error('Não foi possível buscar o arquivo. Atualize a lista.')
  const blob = await resposta.blob()
  if (!blob.size || blob.size > 100e6)
    throw Error('Escolha um arquivo de até 100 MB que não esteja vazio.')
  return new File([blob], item.nome, { type: blob.type })
}
