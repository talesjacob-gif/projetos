// Monta a lista toda vez que o aplicativo abre: publicados do site e pedidos abertos.
const SITE="https://talesjacob-gif.github.io/projetos/",CHAVE_LISTA="painel-estudio-lista";
async function arquivo(caminho){
  const r=await fetch(SITE+caminho,{cache:"no-store"});if(!r.ok)throw new Error("Não abriu "+caminho);return r.json();
}
async function publicados(){
  const [jogos,apps]=await Promise.all([arquivo("catalogo.json"),arquivo("aplicativos.json")]);
  const nomes=await Promise.all(jogos.map(([c,n])=>arquivo(`jogos/${c}/${n}/vitrine.json`).then(v=>v.nome,()=>n.replaceAll("-"," "))));
  return [...jogos.map(([c,n],i)=>({nome:nomes[i],pasta:n,tipo:"Jogo",etapa:4,link:`${SITE}jogos/${c}/${n}/`})),
    ...apps.map(a=>({nome:a.nome,pasta:a.pasta,tipo:"Aplicativo",etapa:a.prototipo?null:4,link:`${SITE}aplicativos/${a.pasta}/`}))];
}
// O repositório é público: só entram pedidos do dono e de colaboradores.
async function pedidos(){
  const todos=[];
  for(let pagina=1;;pagina++){const lote=await gh(`issues?state=open&per_page=100&page=${pagina}`);todos.push(...lote);if(lote.length<100)break}
  return todos.filter(i=>!i.pull_request&&["OWNER","MEMBER","COLLABORATOR"].includes(i.author_association)&&!i.title.startsWith("Infraestrutura")).map(i=>{
    const corpo=i.body||"",marcada=corpo.match(/Etapa atual:\s*\**\s*(Planejamento inicial|Pré-produção|Produção|Qualidade)/)?.[1];
    return {nome:i.title.replaceAll("-"," "),pasta:i.title,tipo:/### Categoria\s+Aplicativos/.test(corpo)?"Aplicativo":"Jogo",
      etapa:marcada?ETAPAS.indexOf(marcada):0,issue:i.html_url};
  });
}
// Pedido aberto vale mais que o publicado de mesmo nome.
async function buscarLista(){
  const [prontos,abertos]=await Promise.all([publicados(),pedidos()]);
  const chave=x=>x.tipo+":"+x.pasta.toLowerCase();
  const lista=abertos.map(a=>({...a,link:prontos.find(x=>chave(x)===chave(a))?.link}));
  lista.push(...prontos.filter(x=>!abertos.some(a=>chave(a)===chave(x))));
  return {data:new Date().toISOString(),projetos:lista};
}
