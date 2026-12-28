const repo = 'https://github.com/talesjacob-gif/projetos'
export const projeto = repo+'/tree/ficha/Laboratorio-de-Avatares-3D/aplicativos/Laboratorio-de-Avatares-3D'
export const registro = repo+'/issues/143'
export const origem = caminho => caminho.startsWith('aplicativos/Laboratorio-de-Avatares-3D/') ? projeto+'/'+caminho.split('/').slice(2).join('/') :
  repo+'/'+(/\.[a-z0-9]+$/i.test(caminho) ? 'blob' : 'tree')+'/main/'+caminho
