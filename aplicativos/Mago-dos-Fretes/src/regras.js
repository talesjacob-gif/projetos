// Regras do frete, sem tela e sem armazenamento. Valores em centavos.
import {distancia,acharCidade} from "./cidades.js";
// A lista do site da empresa.
export const VEICULOS={fiorino:"Fiorino",van:"Van",vuc:"VUC",tresquartos:"3/4",toco:"Toco",truck:"Truck",sider:"Sider",carreta:"Carreta",refrigerado:"Refrigerado"};
export const PASSOS=["Publicado","Aceito","Aprovado","Carregado","Entregue"];
// Inventados. Não são a tabela da ANTT. Centavos por quilômetro.
export const MINIMOS={fiorino:180,van:220,vuc:280,tresquartos:330,toco:390,truck:450,sider:580,carreta:600,refrigerado:700};
// Pessoas inventadas. "em" é onde o celular diz que estão; "indo", para onde levam uma carga de fora e em quantas horas ficam vazias.
export const MOTORISTAS=[
  {id:"joao",nome:"João Teste",veiculo:"carreta",em:"Franca/SP",gosta:["GO","MG"],entregas:14},
  {id:"ana",nome:"Ana Modelo",veiculo:"carreta",em:"Bauru/SP",indo:{cidade:"Ribeirão Preto/SP",horas:6},gosta:["GO","MT"],entregas:22},
  {id:"carlos",nome:"Carlos Prova",veiculo:"carreta",em:"Uberaba/MG",gosta:["MG"],entregas:9},
  {id:"lucia",nome:"Lúcia Amostra",veiculo:"carreta",em:"Campinas/SP",gosta:["PR"],entregas:31},
  {id:"nina",nome:"Nina Exemplo",veiculo:"carreta",em:"São Paulo/SP",gosta:["RJ"],entregas:3},
  {id:"rui",nome:"Rui Rascunho",veiculo:"carreta",em:"Goiânia/GO",gosta:["SP"],entregas:17},
  {id:"bia",nome:"Bia Simulada",veiculo:"carreta",em:"Curitiba/PR",gosta:["SC"],entregas:12},
  {id:"davi",nome:"Davi Modelo",veiculo:"carreta",em:"Londrina/PR",gosta:["SP"],entregas:6},
  {id:"otto",nome:"Otto Teste",veiculo:"carreta",em:"Cuiabá/MT",gosta:["PR"],entregas:19},
  {id:"maria",nome:"Maria Exemplo",veiculo:"truck",em:"Franca/SP",gosta:["PR"],entregas:8},
  {id:"sonia",nome:"Sônia Ensaio",veiculo:"truck",em:"Belo Horizonte/MG",gosta:["BA"],entregas:11},
  {id:"beto",nome:"Beto Prova",veiculo:"truck",em:"Campinas/SP",gosta:["MG"],entregas:5},
  {id:"pedro",nome:"Pedro Ensaio",veiculo:"refrigerado",em:"Uberlândia/MG",gosta:["SP"],entregas:10},
  {id:"iara",nome:"Iara Amostra",veiculo:"fiorino",em:"São Paulo/SP",gosta:["SP"],entregas:27}];
// Chamada em ondas: os 3 mais indicados, depois mais 10, depois todos.
// A onda vai durar 5 minutos; na demonstração, 1 minuto.
export const ONDAS=[3,13],DURA=60000,POR_DIA=500,DIA=864e5;

export const dia=(soma=0,de=new Date())=>{const d=new Date(de);d.setDate(d.getDate()+soma);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,"0")).join("-")};
const hora=(data,h)=>new Date(`${data}T${String(h).padStart(2,"0")}:00`).getTime();
// Fretes do começo: um volume parecido com o de um dia, tudo inventado.
export function inicial(agora=Date.now()){
  const e={minimos:{...MINIMOS},fora:[],proximo:1,fretes:[]};
  for(const [origem,destino,carga,veiculo,em,passo=0,motorista] of [
    ["Ribeirão Preto/SP","Goiânia/GO","Açúcar ensacado","carreta",3],["Uberlândia/MG","Santos/SP","Carne congelada","refrigerado",4],["Franca/SP","Curitiba/PR","Calçados","truck",3],
    ["Paranaguá/PR","Ribeirão Preto/SP","Adubo","carreta",4],["São Paulo/SP","Belo Horizonte/MG","Eletrônicos","carreta",2],["Santos/SP","Campo Grande/MS","Peças","carreta",5],
    ["Campinas/SP","Salvador/BA","Papel","carreta",4],["Uberaba/MG","São Paulo/SP","Milho","carreta",3],["Londrina/PR","Cuiabá/MT","Móveis","carreta",6],["São José do Rio Preto/SP","Vitória da Conquista/BA","Borracha","carreta",5],
    ["Belo Horizonte/MG","Vitória/ES","Aço","truck",3],["São Paulo/SP","Campinas/SP","Remédios","fiorino",2],["Joinville/SC","São Paulo/SP","Geladeiras","carreta",2,1,"bia"],["Maringá/PR","Bauru/SP","Farinha","carreta",0,3,"davi"],
    ["Campinas/SP","Uberlândia/MG","Bebidas","truck",1,2,"beto"],["Cascavel/PR","São Paulo/SP","Ração","carreta",-3,4,"lucia"]]){
    const km=distancia(origem,destino);
    e.fretes.push({id:e.proximo++,origem,destino,km,carga,veiculo,valor:Math.ceil(km*MINIMOS[veiculo]*1.12/1e4)*1e4,data:dia(em,agora),passo,recusados:[],passou:[],fila:[],inicio:agora-36e5,...motorista?{motorista}:{}});
  }
  const antes={...e,fretes:[]};
  for(const f of e.fretes)if(f.motorista){const {km,quando}=ajuste(antes,MOTORISTAS.find(m=>m.id===f.motorista),f,agora);f.aceite={km,quando}}else f.fila=indicar(e,f,agora);
  return e;
}

// Onde e quando o motorista fica vazio: depois do frete em andamento, depois da carga de fora ou agora mesmo.
export function livre(e,m,agora=Date.now()){
  const meus=e.fretes.filter(f=>f.motorista===m.id).sort((a,b)=>a.data<b.data?1:-1),anda=meus.find(f=>f.passo>0&&f.passo<4),feito=meus.find(f=>f.passo===4&&f.entregue);
  if(anda)return {cidade:anda.destino,quando:Math.max(agora,hora(anda.data,8))+anda.km/POR_DIA*DIA,rota:true};
  if(feito)return {cidade:feito.destino,quando:agora};
  return m.indo?{cidade:m.indo.cidade,quando:agora+m.indo.horas*36e5,rota:true}:{cidade:m.em,quando:agora};
}
// Quanto roda vazio até a coleta e se chega no dia, contando 500 km por dia, já com o descanso.
export function ajuste(e,m,f,agora=Date.now()){
  const l=livre(e,m,agora),km=distancia(l.cidade,f.origem);
  return {id:m.id,km,quando:l.rota?l.quando:0,chega:l.quando+km/POR_DIA*DIA<=hora(f.data,18),pontos:km-(m.gosta.includes(f.destino.slice(-2))?50:0)-Math.min(m.entregas,20)};
}
// Do mais indicado ao menos. Fica de fora quem não está disponível ou não chega no dia.
export const indicar=(e,f,agora=Date.now())=>MOTORISTAS.filter(m=>m.veiculo===f.veiculo&&!f.recusados.includes(m.id)&&!e.fora.includes(m.id)).map(m=>ajuste(e,m,f,agora)).filter(a=>a.chega).sort((a,b)=>a.pontos-b.pontos).map(({id,km,quando})=>({id,km,quando}));
const chamar=(e,f,agora)=>{f.fila=indicar(e,f,agora);f.passou=[];f.inicio=agora};
// Em que onda o frete está. n=2 é aberto para todos.
export function onda(f,agora=Date.now()){
  const etapas=!f.fila.length?0:f.fila.length<=ONDAS[0]?1:2,n=Math.floor(Math.max(0,agora-f.inicio)/DURA);
  return n>=etapas?{n:2,chamados:f.fila}:{n,chamados:f.fila.slice(0,ONDAS[n]),ate:f.inicio+(n+1)*DURA,proxima:etapas>n+1};
}

// "4200", "4.200", "4.200,50" e "4200.50" valem. Devolve centavos ou null.
export function lerValor(escrito){
  let s=String(escrito??"").replace(/R\$|\s/g,"");
  if(/^\d+\.\d{1,2}$/.test(s))s=s.replace(".",",");
  if(!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(s))return null;
  const [reais,centavos=""]=s.replaceAll(".","").split(",");return +reais*100+ +centavos.padEnd(2,"0");
}
export const dinheiro=c=>(c/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
export const minimo=(km,veiculo,minimos)=>km*minimos[veiculo];
export const lerKm=s=>{const n=String(s??"").trim();return /^(\d{1,4}|\d\.\d{3})$/.test(n)&&+n.replace(".","")>0?+n.replace(".",""):null};

// Devolve o que está errado, por campo. Vazio quer dizer que pode publicar.
export function conferir(r,minimos,hoje=dia()){
  const e={},km=lerKm(r.km),valor=lerValor(r.valor);
  for(const [c,vazio] of [["origem","Diga de onde sai a carga."],["destino","Diga para onde vai a carga."]])if(!r[c]?.trim())e[c]=vazio;else if(!acharCidade(r[c]))e[c]="Esta cidade não está na demonstração. Escolha uma da lista.";
  if(!e.origem&&!e.destino&&acharCidade(r.origem)===acharCidade(r.destino))e.destino="É a mesma cidade de onde sai.";
  if(!km)e.km="Escreva a distância em números, como 700.";
  if(!/^\d{4}-\d\d-\d\d$/.test(r.data||""))e.data="Escolha o dia de carregar.";else if(r.data<hoje)e.data="Esse dia já passou.";
  if(!r.carga?.trim())e.carga="Diga o que vai ser levado.";
  if(!VEICULOS[r.veiculo])e.veiculo="Escolha o veículo.";
  if(!valor)e.valor="Escreva o valor, como 4.200,00.";
  else if(km&&VEICULOS[r.veiculo]&&valor<minimo(km,r.veiculo,minimos))e.valor=`Abaixo do mínimo de ${dinheiro(minimo(km,r.veiculo,minimos))} para essa distância e esse veículo.`;
  return e;
}
// Os dados de um frete já publicado, para publicar outro igual. A data fica em branco.
export const repetir=f=>({origem:f.origem,destino:f.destino,km:String(f.km),data:"",carga:f.carga,veiculo:f.veiculo,valor:(f.valor/100).toLocaleString("pt-BR",{minimumFractionDigits:2})});
export function publicar(estado,r,hoje,agora=Date.now()){
  if(Object.keys(conferir(r,estado.minimos,hoje)).length)throw new Error("Confira os campos marcados.");
  const f={id:estado.proximo++,origem:acharCidade(r.origem),destino:acharCidade(r.destino),km:lerKm(r.km),carga:r.carga.trim(),veiculo:r.veiculo,valor:lerValor(r.valor),data:r.data,passo:0,recusados:[]};
  chamar(estado,f,agora);estado.fretes.push(f);return f;
}
const achar=(estado,id)=>estado.fretes.find(f=>f.id===id)||(()=>{throw new Error("Este frete não está mais disponível.")})();
// O primeiro que aceita fica com o frete. Quem chega depois recebe o motivo.
export function aceitar(estado,id,motorista,agora=Date.now()){
  const f=achar(estado,id);
  if(f.motorista===motorista.id)return f;
  if(f.passo!==0)throw new Error("Outro motorista aceitou primeiro. Veja os outros fretes.");
  if(!abertoPara(estado,motorista,f,agora))throw new Error("Este frete não está aberto para você.");
  const {km,quando}=ajuste(estado,motorista,f,agora);f.aceite={km,quando};f.passo=1;f.motorista=motorista.id;return f;
}
export function decidir(estado,id,sim,agora=Date.now()){
  const f=achar(estado,id);if(f.passo!==1)throw new Error("Este frete já mudou. Confira a situação.");
  if(sim)f.passo=2;else{f.recusados.push(f.motorista);delete f.motorista;delete f.aceite;f.passo=0;chamar(estado,f,agora)}
  return f;
}
// Carregado e Entregue são do motorista que ficou com o frete.
export function avancar(estado,id,motorista,passo){
  const f=achar(estado,id);if(f.motorista!==motorista.id||f.passo!==passo-1||passo<3||passo>4)throw new Error("Este frete já mudou. Confira a situação.");
  f.passo=passo;if(passo===4)f.entregue=true;return f;
}
export function retirar(estado,id){
  const f=achar(estado,id);if(f.passo!==0)throw new Error("Um motorista já aceitou. Recuse antes de retirar.");
  estado.fretes=estado.fretes.filter(x=>x!==f);return f;
}
// Chamado vê na hora; os outros veem quando abre para todos. Sempre só quem ainda chega no dia.
export function abertoPara(estado,m,f,agora=Date.now()){
  if(f.passo!==0||f.veiculo!==m.veiculo||f.recusados.includes(m.id)||f.data<dia(0,agora))return false;
  const o=onda(f,agora);return (o.n===2||o.chamados.some(x=>x.id===m.id))&&ajuste(estado,m,f,agora).chega;
}
export const abertosPara=(estado,m,agora=Date.now())=>estado.fretes.filter(f=>abertoPara(estado,m,f,agora)).map(f=>({f,a:ajuste(estado,m,f,agora)})).sort((x,y)=>x.a.pontos-y.a.pontos).map(x=>({...x.f,ajuste:x.a}));
// O que está tocando agora no celular deste motorista, com o fim do tempo dele.
export const tocando=(estado,m,agora=Date.now())=>estado.fora.includes(m.id)?[]:abertosPara(estado,m,agora).flatMap(f=>{
  const o=onda(f,agora),lugar=f.fila.findIndex(x=>x.id===m.id);
  return o.n===2||f.passou.includes(m.id)||lugar<0||(o.n===1&&lugar<ONDAS[0])?[]:[{...f,ate:o.ate}];
});
// "Agora não" para de tocar, sem punição. Se todos da onda passarem, a próxima começa na hora.
export function passar(estado,id,m,agora=Date.now()){
  const f=achar(estado,id);if(f.passo!==0)return f;if(!f.passou.includes(m.id))f.passou.push(m.id);
  const o=onda(f,agora);if(o.n<2&&o.chamados.every(x=>f.passou.includes(x.id)))f.inicio=agora-(o.n+1)*DURA;
  return f;
}
export function disponivel(estado,m,sim){estado.fora=estado.fora.filter(x=>x!==m.id);if(!sim)estado.fora.push(m.id)}
