import {VEICULOS,MOTORISTAS,ONDAS,conferir,publicar,repetir,decidir,retirar,onda,minimo,lerKm,lerValor,dinheiro,dia} from "./regras.js";
import {CIDADES,acharCidade,distancia} from "./cidades.js";
import {ler,mudar,aoMudar,lembrar,lembrado} from "./dados.js";
import {$,esc,linha,motivo,falta,dataCurta,avisar,conectado,preparar,aoTocar} from "./comum.js";
import {canhotoDePapel,carimbar} from "./papel.js";
const form=$("publicar"),campos=["origem","destino","km","data","carga","veiculo","valor"],abas=["fretes","novo","minimos"];
const nome=id=>MOTORISTAS.find(m=>m.id===id)?.nome||"";
const rascunho=()=>Object.fromEntries(campos.map(c=>[c,form[c].value]));
let aberto=null,batendo=false,abertas=new Set(["decidir","procura"]);

function ver(aba){aberto=null;for(const a of abas){$(a).hidden=a!==aba;$("aba-"+a).setAttribute("aria-pressed",a===aba)}$("detalhe").hidden=true;if(aba==="fretes")lista();scrollTo(0,0)}
for(const a of abas)$("aba-"+a).onclick=()=>ver(a);

const relogio=o=>` · ${o.proxima?"chama mais":"abre para todos"} em <span data-ate="${o.ate}">${falta(o.ate)}</span>`;
function situacao(f){
  if(f.passo===1)return `<b>${esc(nome(f.motorista))}</b> aceitou. ${motivo(f.aceite)}.`;
  if(f.passo>1)return [,,`${nome(f.motorista)} vai carregar ${dataCurta(f.data)}`,`${nome(f.motorista)} está na estrada`,`${nome(f.motorista)} entregou`][f.passo];
  if(f.data<dia())return "A data passou. Repita com outra data ou retire.";
  const o=onda(f);return o.n<2?`Chamando ${o.chamados.length}${relogio(o)}`:f.fila.length?"Aberto para todos":"Aberto para todos. Ninguém disponível chega no dia";
}
const limpa=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const DECIDE='<button class="acao" type="button" data-acao="aprovar">Aprovar motorista</button><button class="leve" type="button" data-acao="recusar">Recusar</button>';
function lista(){
  if(batendo)return;
  const l=ler().fretes,busca=limpa($("busca").value.trim()),decide=l.filter(f=>f.passo===1).length;
  $("conta").textContent=decide?`(${decide})`:"";$("aba-fretes").setAttribute("aria-label",decide?`Fretes, ${decide} para decidir`:"Fretes");
  if(aberto&&!detalhe(l.find(f=>f.id===aberto)))aberto=null;
  $("fretes").hidden=!!aberto||$("aba-fretes").getAttribute("aria-pressed")!=="true";$("detalhe").hidden=!aberto;
  const achados=l.filter(f=>!busca||limpa([f.origem,f.destino,f.carga,VEICULOS[f.veiculo],nome(f.motorista),f.id].join(" ")).includes(busca));
  const grupos=[["decidir","Para decidir",f=>f.passo===1],["procura","Procurando motorista",f=>f.passo===0],["anda","Em andamento",f=>f.passo===2||f.passo===3],["fim","Entregues",f=>f.passo===4]];
  $("lista").innerHTML=grupos.map(([k,t,e])=>{
    const g=achados.filter(e).sort((a,b)=>(onda(a).n===2)-(onda(b).n===2)||(a.data<b.data?-1:a.data>b.data?1:b.id-a.id));
    return g.length?`<details data-grupo="${k}"${busca||abertas.has(k)?" open":""}><summary>${t} <span>${g.length}</span></summary>${g.map(f=>linha(f,{nota:situacao(f),botoes:k==="decidir"?DECIDE:""})).join("")}</details>`:"";
  }).join("")||`<p class="vazio">${busca?"Nada com esse nome. Procure por cidade, carga, veículo ou motorista.":"Nenhum frete ainda. Toque em <b>Publicar</b> para criar o primeiro."}</p>`;
}
$("lista").addEventListener("toggle",e=>{const k=e.target.dataset?.grupo;if(!k||$("busca").value)return;abertas[e.target.open?"add":"delete"](k)},true);
$("busca").oninput=lista;

// O frete inteiro: canhoto, quem foi chamado e por quê.
function detalhe(f){
  if(!f)return false;
  const o=onda(f),n=f.passo===0?o.chamados.length:0;$("detalhe").dataset.id=f.id;
  $("frete").innerHTML=canhotoDePapel(f,"Motorista recebe");$("situacao").innerHTML=situacao(f);
  $("fila").innerHTML=n?`<h2>${o.n===2?"Mais indicados":"Chamados agora"}</h2><ol>${f.fila.slice(0,Math.min(n,ONDAS[1])).map(x=>`<li><b>${esc(nome(x.id))}</b>${f.passou.includes(x.id)?'<i>Agora não</i>':""}<span>${motivo(x)}</span></li>`).join("")}</ol>${o.n<2?"<p>Na demonstração, cada onda dura 1 minuto. No aplicativo, 5.</p>":""}`:"";
  $("botoes").innerHTML=(f.passo===1?DECIDE:"")+`<button class="borda" type="button" data-acao="repetir">Repetir este frete</button>`+(f.passo===0?'<button class="leve" type="button" data-acao="retirar">Retirar frete</button>':"");
  return true;
}
function abrir(id){aberto=id;lista();scrollTo(0,0);$("voltar").focus({preventScroll:true})}
$("voltar").onclick=()=>{aberto=null;lista()};

function dica(){
  const km=lerKm(form.km.value),v=form.veiculo.value;
  $("dica").textContent=km&&VEICULOS[v]?`Mínimo para ${km.toLocaleString("pt-BR")} km: ${dinheiro(minimo(km,v,ler().minimos))}`:"O mínimo aparece com a distância e o veículo.";
}
function erros(e){for(const c of campos){const m=$("erro-"+c);m.textContent=e[c]||"";form[c].setAttribute("aria-invalid",!!e[c])}form[campos.find(c=>e[c])]?.focus()}
const preencher=r=>{for(const c of campos)form[c].value=r?.[c]||""};
form.veiculo.innerHTML='<option value="">Escolha</option>'+Object.entries(VEICULOS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");
$("cidades").innerHTML=Object.keys(CIDADES).map(c=>`<option value="${c}">`).join("");
form.data.min=dia();preencher(lembrado("rascunho"));
// A distância entra sozinha com as duas cidades. Quem escreve por cima fica com a sua.
let kmDela=form.km.value;
form.oninput=e=>{
  const o=acharCidade(form.origem.value),d=acharCidade(form.destino.value);
  if(/origem|destino/.test(e.target.name)&&o&&d&&o!==d&&(!form.km.value||form.km.value===kmDela)){kmDela=form.km.value=distancia(o,d).toLocaleString("pt-BR");$("erro-km").textContent="";form.km.removeAttribute("aria-invalid")}
  lembrar("rascunho",rascunho());const m=$("erro-"+e.target.name);if(m){m.textContent="";e.target.removeAttribute("aria-invalid")}dica();
};
function usar(r,foco){preencher(r);kmDela=form.km.value;lembrar("rascunho",rascunho());erros({});dica();ver("novo");form[foco]?.focus()}
$("exemplo").onclick=()=>usar({origem:"Ribeirão Preto/SP",destino:"Goiânia/GO",km:distancia("Ribeirão Preto/SP","Goiânia/GO").toLocaleString("pt-BR"),data:dia(2),carga:"Açúcar ensacado",veiculo:"carreta",valor:"5.200,00"});
let enviando=false;
form.onsubmit=async e=>{
  e.preventDefault();if(enviando||!conectado())return;
  const r=rascunho(),x=conferir(r,ler().minimos);erros(x);if(Object.keys(x).length)return;
  enviando=true;
  try{const f=await mudar(s=>publicar(s,r));form.reset();kmDela="";lembrar("rascunho",null);dica();ver("fretes");abrir(f.id);
    avisar(f.fila.length?`Frete nº ${f.id} publicado. Chamando ${onda(f).chamados.length===1?"o mais indicado":`os ${onda(f).chamados.length} mais indicados`}.`:`Frete nº ${f.id} publicado e aberto para todos. Ninguém disponível chega no dia.`)}
  catch(y){avisar(y.message,true)}finally{enviando=false}
};
const agir=(acao,diz)=>async id=>{if(!conectado())return;try{const f=await mudar(s=>acao(s,id));avisar(diz(f))}finally{lista()}};
const acoes={
  abrir,
  aprovar:async id=>{
    if(!conectado())return;
    try{const f=await mudar(s=>decidir(s,id,true));if(aberto===id){batendo=true;await carimbar($("frete").firstElementChild,2);await new Promise(r=>setTimeout(r,400))}avisar(`${nome(f.motorista)} aprovado no frete nº ${f.id}.`)}finally{batendo=false;abertas.add("anda");lista()}
  },
  recusar:id=>confirm("Recusar este motorista? O frete volta a chamar os outros.")&&agir((s,i)=>decidir(s,i,false),f=>`Recusado. O frete nº ${f.id} está chamando outros motoristas.`)(id),
  retirar:id=>confirm("Retirar este frete da lista dos motoristas?")&&agir(retirar,f=>`Frete nº ${f.id} retirado.`)(id),
  repetir:id=>{
    const r=rascunho(),escrito=campos.some(c=>r[c]);if(escrito&&!confirm("Trocar o que já estava escrito em Publicar por este frete?"))return;
    usar(repetir(ler().fretes.find(f=>f.id===id)),"data");avisar("Frete copiado. Falta só a data.");
  }
};
aoTocar($("lista"),acoes);aoTocar($("detalhe"),acoes);
function minimos(){const m=ler().minimos;$("valores").innerHTML=Object.entries(VEICULOS).map(([k,v])=>`<label>${v}<span class="porkm"><input name="${k}" inputmode="decimal" autocomplete="off" value="${(m[k]/100).toFixed(2).replace(".",",")}"> por km</span></label>`).join("")}
$("tabela").onsubmit=async e=>{
  e.preventDefault();if(!conectado())return;const n={};
  for(const k in VEICULOS){const i=e.target[k];n[k]=lerValor(i.value);if(!n[k]){i.focus();return avisar(`Escreva um valor por km para ${VEICULOS[k]}, como 6,00.`,true)}}
  await mudar(s=>{s.minimos=n});minimos();dica();avisar("Mínimos salvos. Valem para os próximos fretes.");
};
preparar();minimos();dica();ver("fretes");aoMudar(()=>{lista();dica()});
// O tempo corre na tela; quando uma onda vira, redesenha.
setInterval(()=>{let virou=false;for(const e of document.querySelectorAll("[data-ate]")){const t=+e.dataset.ate;if(t<=Date.now())virou=true;else e.textContent=falta(t)}if(virou)lista()},1000);
