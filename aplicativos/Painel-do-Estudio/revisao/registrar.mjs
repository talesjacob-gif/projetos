// Passa para o Painel o resultado de uma revisão publicada na issue. Quem chama é a automação
// .github/workflows/registrar-revisao.yml, ou a do Claude (claude.yml) depois de um parecer. O formato está em biblioteca/QUALIDADE.md.
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

// As mesmas regras do aplicativo: lidas do próprio index.html, para nunca ficarem diferentes.
const pagina=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const nucleo=pagina.match(/\/\/ <nucleo>[\s\S]*?\/\/ <\/nucleo>/)[0];
export const {ETAPAS,SITUACOES,PARTES,MARCA,item,validas,ler,texto}=new Function(nucleo+"\nreturn {ETAPAS,SITUACOES,PARTES,MARCA,item,validas,ler,texto};")();

export const MARCA_REVISAO="<!-- painel-revisao -->",SO_TALES="Teste no iPhone";
const QUALIDADE=3,PRODUCAO=2;
// Contas de aplicativo que dá para reconhecer no comentário.
const APPS={"chatgpt-codex-connector":"codex","claude":"claude"};
const simples=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[*_`]/g,"").replace(/\s+/g," ").trim();
const erro=m=>{throw new Error(m)};

// Lê o bloco do comentário. Qualquer dúvida para tudo, com o motivo: nada é registrado pela metade.
export function lerRevisao(corpo,tipo){
  const bloco=corpo.slice(corpo.indexOf(MARCA_REVISAO)+MARCA_REVISAO.length);
  const campo=n=>bloco.match(new RegExp(`^\\W*${n}\\W*:\\W*(.+?)[\\s*_]*$`,"im"))?.[1].trim()||erro(`Falta a linha "${n}:".`);
  const revisor=campo("Revisor"),produtor=campo("Produtor"),resultado=simples(campo("Resultado")).replace(/\W+$/,"");
  if(simples(revisor)===simples(produtor))erro("Quem produziu não registra a própria revisão.");
  if(!["passou","reprovado"].includes(resultado))erro('O resultado precisa ser "passou" ou "reprovado".');
  const parte=PARTES[tipo][QUALIDADE][0],itens={};
  for(const linha of bloco.split("\n")){
    if(!linha.trim().startsWith("|"))continue;
    const [nome,situacao,...motivo]=linha.trim().replace(/^\||\|$/g,"").split("|").map(s=>s.trim());
    if(/^[-: ]*$/.test(nome)||simples(nome)==="subetapa")continue;
    const certo=parte.itens.find(i=>simples(i)===simples(nome))||erro(`Não existe a subetapa "${nome}". As da Qualidade são: ${parte.itens.join("; ")}.`);
    if(certo===SO_TALES)continue;
    const s=SITUACOES.find(x=>simples(x)===simples(situacao||""))||erro(`Situação desconhecida em "${certo}": use ${SITUACOES.join(", ")}.`);
    const porque=motivo.join(" | ").trim();if(s==="Reprovado"&&!porque)erro(`Falta o motivo da reprovação em "${certo}".`);
    if(itens[certo])erro(`A subetapa "${certo}" aparece duas vezes.`);
    itens[certo]={situacao:s,motivo:porque};
  }
  const faltam=parte.itens.filter(i=>i!==SO_TALES&&!itens[i]);if(faltam.length)erro(`Faltam subetapas: ${faltam.join("; ")}.`);
  const reprovou=Object.values(itens).some(i=>i.situacao==="Reprovado");
  if(reprovou!==(resultado==="reprovado"))erro(reprovou?'Há subetapa reprovada, mas o resultado não é "reprovado".':'O resultado é "reprovado", mas nenhuma subetapa está reprovada.');
  return {revisor,resultado,parte:parte.nome,itens};
}

// Só mexe na Qualidade e só pode reprovar. Aprovar continua sendo do Tales.
export function registrar(plano,revisao,tipo,data){
  if(plano.etapa!==QUALIDADE)erro(`O projeto está em ${plano.etapa===null?"nenhuma etapa":plano.etapa>3?"pronto":ETAPAS[plano.etapa]}, e não em Qualidade.`);
  const p={...structuredClone(plano),tipo};
  for(const [nome,{situacao,motivo}] of Object.entries(revisao.itens)){
    const d=item(p,QUALIDADE,revisao.parte,nome);
    // Troca o motivo da revisão anterior e mantém o que o Tales escreveu.
    const escrito=d.nota.split("\n").filter(l=>!/^(Revisão \(|Reprovado pelo Codex|O Codex não avaliou$)/.test(l)).join("\n").trim();
    d.situacao=situacao;d.nota=[escrito,motivo&&`Revisão (${revisao.revisor}, ${data}): ${motivo}`].filter(Boolean).join("\n");
  }
  if(revisao.resultado==="reprovado"){
    p.etapa=PRODUCAO;p.aprovacoes=validas(PRODUCAO,p.aprovacoes);p.reprovacoes=[...p.reprovacoes,{etapa:QUALIDADE,data}];
  }
  return p;
}

async function principal(){
  const evento=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8")),{issue,comment}=evento,repo=process.env.GITHUB_REPOSITORY;
  const api=async(caminho,metodo="GET",corpo)=>{
    const r=await fetch(`https://api.github.com/repos/${repo}/${caminho}`,{method:metodo,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+process.env.GH_TOKEN},body:corpo&&JSON.stringify(corpo)});
    if(!r.ok)throw new Error(`O GitHub respondeu com erro ${r.status}.`);return r.json();
  };
  const buscar=async()=>{for(let n=1;;n++){const l=await api(`issues/${issue.number}/comments?per_page=100&page=${n}`),c=l.find(c=>c.author_association==="OWNER"&&(c.body||"").startsWith(MARCA));if(c||l.length<100)return c}};
  // Com REVISAO_ARQUIVO, o parecer é a resposta do Claude na própria automação, que já conferiu quem chamou.
  const arquivo=process.env.REVISAO_ARQUIVO,corpo=arquivo?readFileSync(arquivo,"utf8"):comment.body;
  if(!arquivo&&comment.author_association!=="OWNER"||!corpo.includes(MARCA_REVISAO))return;
  let resposta;
  try{
    const tipo=/### Categoria\s+Aplicativos/.test(issue.body||"")?"Aplicativo":"Jogo",revisao=lerRevisao(corpo,tipo);
    const app=arquivo?"claude":APPS[comment.performed_via_github_app?.slug];
    if(app&&!simples(revisao.revisor).includes(app))erro(`O comentário saiu pelo ${app==="codex"?"Codex":"Claude"}, mas o revisor informado é ${revisao.revisor}.`);
    const c=await buscar()||erro("Este projeto ainda não tem planejamento salvo no Painel.");
    const data=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo"}).format(new Date(comment.created_at)),p=registrar(ler(c),revisao,tipo,data);
    if((await buscar())?.updated_at!==c.updated_at)erro("O Painel mudou enquanto a revisão era registrada. Publique o bloco de novo.");
    await api("issues/comments/"+c.id,"PATCH",{body:texto(p)});
    resposta=revisao.resultado==="reprovado"
      ?`**Revisão registrada no Painel: reprovado.** O projeto voltou para a Produção. O motivo está em cada subetapa da Qualidade.`
      :`**Revisão registrada no Painel: passou.** O projeto continua na Qualidade. Falta o teste no iPhone e a aprovação do Tales.`;
  }catch(e){resposta=`**A revisão não foi registrada no Painel.** ${e.message.replace(/@/g,"@\u200b")}\n\nNada mudou. O formato está em [Qualidade](https://github.com/${repo}/blob/main/biblioteca/QUALIDADE.md#registrar-a-revisão-no-painel).`;process.exitCode=1}
  await api(`issues/${issue.number}/comments`,"POST",{body:resposta});
}
if(process.argv[1]===fileURLToPath(import.meta.url))await principal();
