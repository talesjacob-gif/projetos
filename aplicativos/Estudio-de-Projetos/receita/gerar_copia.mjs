// Gera dados/copia.json, a cópia de partida que abre antes da leitura ao vivo.
// Uso, na raiz do repositório: node aplicativos/Estudio-de-Projetos/receita/gerar_copia.mjs
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { lerGitHub } from '../src/leitura.js'
import { REPO } from '../src/setores.js'
const buscar = async (c) => JSON.parse(execFileSync('gh', ['api', `repos/${REPO}/${c}`], { maxBuffer: 1 << 28 }))
const fichas = {}
const { arquivos } = (await lerGitHub(buscar, {})).main
for (const [p] of arquivos) if (/^jogos\/[^/]+\/[^/]+\/vitrine\.json$/.test(p) && existsSync(p)) {
  const { nome, frase, capa } = JSON.parse(readFileSync(p)), pasta = p.replace('/vitrine.json', '')
  fichas[pasta] = { nome, frase, capa: pasta + '/' + capa }
}
for (const a of JSON.parse(readFileSync('aplicativos.json'))) fichas['aplicativos/' + a.pasta] = { nome: a.nome, frase: a.frase, capa: 'capas/' + a.capa }
// Pasta que o _config.yml deixa fora do site público abre pela cópia do GitHub.
for (const [, p] of readFileSync('_config.yml', 'utf8').matchAll(/^\s+-\s+(\S+)/gm)) if (/^(jogos|aplicativos|ferramentas)\//.test(p)) fichas[p] = { ...fichas[p], foraDoSite: true }
const dados = await lerGitHub(buscar, fichas)
writeFileSync(new URL('../dados/copia.json', import.meta.url), JSON.stringify(dados))
console.log(dados.lido, dados.main.arquivos.length, 'arquivos,', dados.prs.length, 'pull requests,', dados.issues.length, 'issues')
