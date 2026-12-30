// Grava e lê o planejamento num comentário na issue de cada projeto.
// A chave só é aceita no endereço do Estúdio; em outros, o aplicativo só lê.
const API="https://api.github.com/repos/talesjacob-gif/projetos/",MARCA="<!-- painel -->",CHAVE_GH="painel-estudio-chave";
const SEGURO=["talesjacob-gif.github.io","localhost"].includes(location.hostname);
const chaveGH=()=>SEGURO?localStorage.getItem(CHAVE_GH)||"":"";
const numeroIssue=p=>(p.issue||"").match(/\/issues\/(\d+)$/)?.[1];

async function gh(caminho,metodo,corpo){
  const cab={Accept:"application/vnd.github+json"};if(chaveGH())cab.Authorization="Bearer "+chaveGH();
  const r=await fetch(API+caminho,{method:metodo||"GET",headers:cab,cache:"no-store",body:corpo&&JSON.stringify(corpo)});
  if(!r.ok)throw new Error(r.status===401?"A chave não foi aceita.":r.status===403||r.status===404?"O GitHub recusou: confira a permissão da chave ou espere um pouco.":"O GitHub respondeu com erro "+r.status+".");
  return r.json();
}
// O repositório é público: só vale o comentário escrito pelo dono.
async function registro(p){
  for(let pagina=1;;pagina++){
    const lote=await gh(`issues/${numeroIssue(p)}/comments?per_page=100&page=${pagina}`);
    const achado=lote.find(c=>c.author_association==="OWNER"&&(c.body||"").startsWith(MARCA));
    if(achado||lote.length<100)return achado;
  }
}
const codificar=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
const decodificar=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))));
function aplicar(p,c){
  const m=c.body.match(/<!-- dados ([A-Za-z0-9+/=]+) -->/);if(!m)return;
  const d=decodificar(m[1]);p.etapa=d.etapa;p.itens=d.itens;p.aprovacoes=d.aprovacoes||[];p.versao=c.updated_at;p.pendente=false;p.enviar=false;
}
// Texto legível para o Tales, o Claude e o Codex. Sem "@", para não acionar automação.
function texto(p){
  const limpo=s=>String(s).replace(/@/g,"@\u200b").replace(/</g,"&lt;").replace(/\s+/g," ").trim();
  const l=[MARCA,"# Planejamento (Painel do Estúdio)","",`**Etapa atual:** ${p.etapa===null?"sem etapa":p.etapa>3?"pronto":ETAPAS[p.etapa]}`];
  for(let e=0;e<4;e++){
    const linhas=[];
    for(const {x,num} of numerar(p.tipo,e))for(const nome of x.itens){
      const d=item(p,e,x.nome,nome);
      if(d.nota.trim()||d.situacao!=="A fazer")linhas.push(`- **${num} ${x.nome}** · ${nome}: _${d.situacao}_${d.nota.trim()?" · "+limpo(d.nota):""}`);
    }
    if(linhas.length)l.push("",`## ${e+1}. ${ETAPAS[e]}`,...linhas);
  }
  if(p.aprovacoes.length)l.push("","## Aprovações",...p.aprovacoes.map(a=>`- ${ETAPAS[a.etapa]}: ${a.data}`));
  l.push("",`<!-- dados ${codificar({etapa:p.etapa,itens:p.itens,aprovacoes:p.aprovacoes})} -->`);
  return l.join("\n");
}
// Não troca os dados do projeto aberto, para não perder o que está sendo escrito.
async function carregar(p,aberto){
  const ocupado=()=>p.pendente||!aberto&&p===atual;
  if(!numeroIssue(p)||ocupado())return false;
  const c=await registro(p);if(!c||c.updated_at===p.versao||ocupado())return false;
  aplicar(p,c);salvarAqui();return true;
}
// sobrepor(): pergunta antes de gravar por cima de uma mudança feita no GitHub.
async function enviar(p,sobrepor){
  if(!chaveGH())throw new Error("Falta a chave do GitHub, na tela inicial.");
  const c=await registro(p);
  if(c&&c.updated_at!==p.versao&&!sobrepor())return false;
  const corpo=texto(p),feito=c?await gh("issues/comments/"+c.id,"PATCH",{body:corpo}):await gh(`issues/${numeroIssue(p)}/comments`,"POST",{body:corpo});
  // O que foi escrito durante o envio continua pendente.
  p.versao=feito.updated_at;p.pendente=texto(p)!==corpo;p.enviar=false;salvarAqui();return true;
}
