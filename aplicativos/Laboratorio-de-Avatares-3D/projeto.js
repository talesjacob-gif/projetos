const repo = 'https://github.com/talesjacob-gif/projetos'
export const projeto = repo+'/tree/ficha/Laboratorio-de-Avatares-3D/aplicativos/Laboratorio-de-Avatares-3D'
export const registro = repo+'/issues/143'
export const origem = caminho => caminho.startsWith('aplicativos/Laboratorio-de-Avatares-3D/') ? projeto+'/'+caminho.split('/').slice(2).join('/') :
  repo+'/'+(/\.[a-z0-9]+$/i.test(caminho) ? 'blob' : 'tree')+'/main/'+caminho
export const guia = repo+'/blob/ficha/Laboratorio-de-Avatares-3D/biblioteca/AVATARES-3D.md'
export const jogo = 'https://rawcdn.githack.com/talesjacob-gif/projetos/c7e2e837eed5da5a6cd447118ce8639b285ad2e8/jogos/Testes/Pasqualin-Caca-a-Mosquinha/index.html'
