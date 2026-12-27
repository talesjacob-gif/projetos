// A busca é opcional e usa o servidor quando o editor é aberto pela Central. Nenhuma credencial vai para o navegador.
const repositorio = 'talesjacob-gif/projetos'
const formatos = /\.(png|jpe?g|webp|gif|avif|svg|(projeto|personagem)\.json)$/i

const api = 'https://api.github.com/repos/' + repositorio
export async function listarArquivos(signal, pr = '') {
  let revisao = 'main'
  if (pr && !/^[1-9]\d{0,8}$/.test(pr)) throw Error('Informe o número do PR.')
  if (document.querySelector('meta[name=central]')) {
    const local = await fetch('/api/editor/' + (pr || 'main'), { signal })
    if (!local.ok) throw Error('Atualize a Central e confira o acesso ao repositório.')
    const { sha, itens } = await local.json()
    return {
      versao: (pr ? 'PR #' + pr : 'projetos · main') + ' · ' + sha.slice(0, 7),
      itens: itens.map(caminho => ({
        nome: caminho.split('/').at(-1), caminho, projeto: /\.json$/i.test(caminho),
        url: '/api/material/' + sha + '/' + caminho.split('/').map(encodeURIComponent).join('/'),
      })).sort((a, b) => Number(b.projeto) - Number(a.projeto) || a.caminho.localeCompare(b.caminho, 'pt-BR')),
    }
  }
  if (pr) {
    const resp = await fetch(api + '/pulls/' + pr, { signal, credentials: 'omit', cache: 'no-store' })
    if (!resp.ok) throw Error('Não foi possível consultar o PR. Confira o número e a conexão.')
    const { head } = await resp.json()
    if (head?.repo?.full_name !== repositorio || !/^[0-9a-f]{40}$/.test(head.sha))
      throw Error('Escolha um PR do próprio repositório de projetos.')
    revisao = head.sha
  }
  const resposta = await fetch(api + '/git/trees/' + revisao + '?recursive=1', {
    signal,
    credentials: 'omit',
  })
  if (!resposta.ok) throw Error('Não foi possível consultar o GitHub. Tente novamente mais tarde.')
  const { tree, sha, truncated } = await resposta.json()
  if (truncated) throw Error('O GitHub devolveu uma lista incompleta. Abra o arquivo pelo aparelho.')
  if (!Array.isArray(tree) || !/^[0-9a-f]{40}$/.test(sha)) throw Error('Resposta inesperada do GitHub.')
  const itens = tree
    .filter(
      ({ path, type, size, mode }) =>
        type === 'blob' &&
        mode !== '120000' &&
        size > 0 &&
        size <= 100e6 &&
        /^(jogos|personagens|ferramentas\/estudio-personagens)\//.test(path) &&
        !path.split('/').includes('..') &&
        formatos.test(path) &&
        (!pr || /\.projeto\.json$/i.test(path)),
    )
    .map(({ path }) => ({
      caminho: path,
      nome: path.split('/').at(-1),
      projeto: /\.json$/i.test(path),
      // Fixe a revisão para que a lista e o arquivo lido sejam consistentes.
      url:
        'https://raw.githubusercontent.com/' +
        repositorio +
        '/' +
        (pr ? revisao : sha) +
        '/' +
        path.split('/').map(encodeURIComponent).join('/'),
    }))
    .sort((a, b) => Number(b.projeto) - Number(a.projeto) || a.caminho.localeCompare(b.caminho, 'pt-BR'))
  return { itens, versao: pr ? 'PR #' + pr + ' · ' + revisao.slice(0, 7) : 'projetos · main' }
}
export async function lerArquivo(item, signal) {
  const resposta = await fetch(item.url, { signal, credentials: 'same-origin' })
  if (!resposta.ok) throw Error('Não foi possível buscar o arquivo. Atualize a lista.')
  const blob = await resposta.blob()
  if (!blob.size || blob.size > 100e6)
    throw Error('Escolha um arquivo de até 100 MB que não esteja vazio.')
  return new File([blob], item.nome, { type: blob.type })
}
