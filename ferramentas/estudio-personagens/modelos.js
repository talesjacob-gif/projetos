import { validar } from './motor.js'

export function projeto(nome = 'Sem título') {
  return {
    versao: 2,
    nome,
    partes: [],
    imagens: {},
    referencia: '',
    movimentos: { balancar: true, respirar: true, piscar: true, olhar: true, toque: true },
    intensidade: 55,
    elasticidade: 32,
    alcance: 80,
    ciclos: [
      {
        nome: 'Repouso',
        duracao: 4,
        poses: [
          { t: 0, ajustes: {} },
          { t: 1, ajustes: {} },
        ],
      },
      {
        nome: 'Toque',
        duracao: 1.2,
        poses: [
          { t: 0, ajustes: {} },
          { t: 1, ajustes: {} },
        ],
      },
    ],
  }
}

export function parte(id, nome, papel, x, y, pai = '', area = null, atraso = 0) {
  return {
    id,
    nome,
    papel,
    x,
    y,
    pai,
    area,
    atraso,
    balanco: 0,
    ativa: true,
    dx: 0,
    dy: 0,
    escala: 100,
    angulo: 0,
    dobra: 0,
  }
}

export function tela() {
  const c = document.createElement('canvas')
  c.width = 750
  c.height = 800
  return c.getContext('2d')
}

// Cada exemplo é o mesmo arquivo editável que o Estúdio sabe abrir e salvar.
export async function exemplo(tipo) {
  const resposta = await fetch(new URL('./personagens/' + tipo + '.projeto.json', import.meta.url))
  if (!resposta.ok) throw Error('Não foi possível carregar o personagem. Recarregue o Estúdio.')
  return validar(await resposta.json())
}
