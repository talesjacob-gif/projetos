import {VEICULOS,MOTORISTAS,conferir,publicar,decidir,retirar,minimo,lerKm,lerValor,dinheiro,dia} from "./regras.js";
import {ler,mudar,aoMudar,lembrar,lembrado} from "./dados.js";
import {$,canhoto,avisar,conectado,preparar,aoTocar} from "./comum.js";
const form=$("publicar"),campos=["origem","destino","km","data","carga","veiculo","valor"],abas=["fretes","novo","minimos"];
const nome=id=>MOTORISTAS.find(m=>m.id===id)?.nome||"";
const rascunho=()=>Object.fromEntries(campos.map(c=>[c,form[c].value]));

function ver(aba){for(const a of abas){$(a).hidden=a!==aba;$("aba-"+a).setAttribute("aria-pressed",a===aba)}scrollTo(0,0)}
for(const a of abas)$("aba-"+a).onclick=()=>ver(a);

function lista(){
  const l=ler().fretes,peso=f=>f.passo===1?0:f.passo===0?1:f.passo<4?2:3,decide=l.filter(f=>f.passo===1).length;
  $("conta").textContent=decide?`(${decide})`:"";$("aba-fretes").setAttribute("aria-label",decide?`Meus fretes, ${decide} para decidir`:"Meus fretes");
  $("lista").innerHTML=[...l].sort((a,b)=>peso(a)-peso(b)||b.id-a.id).map(f=>canhoto(f,{quem:f.motorista?nome(f.motorista):"esperando motorista",
    botoes:f.passo===1?'<button class="cheio" data-acao="aprovar">Aprovar motorista</button><button data-acao="recusar">Recusar</button>':f.passo===0?'<button class="leve" data-acao="retirar">Retirar frete</button>':""})).join("")
    ||'<p class="vazio">Nenhum frete ainda. Toque em <b>Publicar</b> para criar o primeiro.</p>';
}
function dica(){
  const km=lerKm(form.km.value),v=form.veiculo.value;
  $("dica").textContent=km&&VEICULOS[v]?`Mínimo para ${km.toLocaleString("pt-BR")} km: ${dinheiro(minimo(km,v,ler().minimos))}`:"O mínimo aparece com a distância e o veículo.";
}
function erros(e){for(const c of campos){const m=$("erro-"+c);m.textContent=e[c]||"";form[c].setAttribute("aria-invalid",!!e[c])}form[campos.find(c=>e[c])]?.focus()}

form.veiculo.innerHTML='<option value="">Escolha</option>'+Object.entries(VEICULOS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");
form.data.min=dia();
const antes=lembrado("rascunho");if(antes)for(const c of campos)form[c].value=antes[c]||"";
form.oninput=e=>{lembrar("rascunho",rascunho());const m=$("erro-"+e.target.name);if(m){m.textContent="";e.target.removeAttribute("aria-invalid")}dica()};
let enviando=false;
form.onsubmit=async e=>{
  e.preventDefault();if(enviando||!conectado())return;
  const r=rascunho(),x=conferir(r,ler().minimos);erros(x);if(Object.keys(x).length)return;
  enviando=true;
  try{const f=await mudar(s=>publicar(s,r));form.reset();lembrar("rascunho",null);dica();lista();ver("fretes");avisar(`Frete nº ${f.id} publicado. Os motoristas de ${VEICULOS[f.veiculo]} já veem.`)}
  catch(y){avisar(y.message,true)}finally{enviando=false}
};
const agir=(acao,diz)=>async id=>{if(!conectado())return;try{const f=await mudar(s=>acao(s,id));avisar(diz(f))}finally{lista()}};
aoTocar($("lista"),{
  aprovar:agir((s,id)=>decidir(s,id,true),f=>`${nome(f.motorista)} aprovado no frete nº ${f.id}.`),
  recusar:id=>confirm("Recusar este motorista? O frete volta para os outros.")&&agir((s,i)=>decidir(s,i,false),f=>`Recusado. O frete nº ${f.id} voltou para a lista.`)(id),
  retirar:id=>confirm("Retirar este frete da lista dos motoristas?")&&agir(retirar,f=>`Frete nº ${f.id} retirado.`)(id)
});
function minimos(){const m=ler().minimos;$("valores").innerHTML=Object.entries(VEICULOS).map(([k,v])=>`<label>${v}<span class="km"><input name="${k}" inputmode="decimal" autocomplete="off" value="${(m[k]/100).toFixed(2).replace(".",",")}"> por km</span></label>`).join("")}
$("tabela").onsubmit=async e=>{
  e.preventDefault();if(!conectado())return;const n={};
  for(const k in VEICULOS){const i=e.target[k];n[k]=lerValor(i.value);if(!n[k]){i.focus();return avisar(`Escreva um valor por km para ${VEICULOS[k]}, como 6,00.`,true)}}
  await mudar(s=>{s.minimos=n});minimos();dica();avisar("Mínimos salvos. Valem para os próximos fretes.");
};
preparar();lista();minimos();dica();ver("fretes");aoMudar(()=>{lista();dica()});
