// Regras do frete, sem tela e sem armazenamento. Valores em centavos.
// A lista do site da empresa.
export const VEICULOS={fiorino:"Fiorino",van:"Van",vuc:"VUC",tresquartos:"3/4",toco:"Toco",truck:"Truck",sider:"Sider",carreta:"Carreta",refrigerado:"Refrigerado"};
export const PASSOS=["Publicado","Aceito","Aprovado","Carregado","Entregue"];
// Inventados. Não são a tabela da ANTT. Centavos por quilômetro.
export const MINIMOS={fiorino:180,van:220,vuc:280,tresquartos:330,toco:390,truck:450,sider:580,carreta:600,refrigerado:700};
// Pessoas inventadas, para experimentar cada veículo.
export const MOTORISTAS=[{id:"joao",nome:"João Teste",veiculo:"carreta"},{id:"ana",nome:"Ana Modelo",veiculo:"carreta"},{id:"maria",nome:"Maria Exemplo",veiculo:"truck"},{id:"pedro",nome:"Pedro Ensaio",veiculo:"refrigerado"}];

export const dia=(soma=0,de=new Date())=>{const d=new Date(de.getFullYear(),de.getMonth(),de.getDate()+soma);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,"0")).join("-")};
export const inicial=()=>({minimos:{...MINIMOS},proximo:4,fretes:[
  {id:1,origem:"Ribeirão Preto/SP",destino:"Goiânia/GO",km:700,carga:"Açúcar ensacado",veiculo:"carreta",valor:520000,data:dia(3),passo:0,recusados:[]},
  {id:2,origem:"Uberlândia/MG",destino:"Santos/SP",km:600,carga:"Carne congelada",veiculo:"refrigerado",valor:560000,data:dia(4),passo:0,recusados:[]},
  {id:3,origem:"Franca/SP",destino:"Curitiba/PR",km:650,carga:"Calçados",veiculo:"truck",valor:340000,data:dia(6),passo:0,recusados:[]}]});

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
  if(!r.origem?.trim())e.origem="Diga de onde sai a carga.";
  if(!r.destino?.trim())e.destino="Diga para onde vai a carga.";
  if(!km)e.km="Escreva a distância em números, como 700.";
  if(!/^\d{4}-\d\d-\d\d$/.test(r.data||""))e.data="Escolha o dia de carregar.";else if(r.data<hoje)e.data="Esse dia já passou.";
  if(!r.carga?.trim())e.carga="Diga o que vai ser levado.";
  if(!VEICULOS[r.veiculo])e.veiculo="Escolha o veículo.";
  if(!valor)e.valor="Escreva o valor, como 4.200,00.";
  else if(km&&VEICULOS[r.veiculo]&&valor<minimo(km,r.veiculo,minimos))e.valor=`Abaixo do mínimo de ${dinheiro(minimo(km,r.veiculo,minimos))} para essa distância e esse veículo.`;
  return e;
}
export function publicar(estado,r,hoje){
  if(Object.keys(conferir(r,estado.minimos,hoje)).length)throw new Error("Confira os campos marcados.");
  const f={id:estado.proximo++,origem:r.origem.trim(),destino:r.destino.trim(),km:lerKm(r.km),carga:r.carga.trim(),veiculo:r.veiculo,valor:lerValor(r.valor),data:r.data,passo:0,recusados:[]};
  estado.fretes.push(f);return f;
}
const achar=(estado,id)=>estado.fretes.find(f=>f.id===id)||(()=>{throw new Error("Este frete não está mais disponível.")})();
// O primeiro que aceita fica com o frete. Quem chega depois recebe o motivo.
export function aceitar(estado,id,motorista){
  const f=achar(estado,id);
  if(f.motorista===motorista.id)return f;
  if(f.passo!==0)throw new Error("Outro motorista aceitou primeiro. Veja os outros fretes.");
  if(f.veiculo!==motorista.veiculo||f.recusados.includes(motorista.id))throw new Error("Este frete não está aberto para você.");
  f.passo=1;f.motorista=motorista.id;return f;
}
export function decidir(estado,id,sim){
  const f=achar(estado,id);if(f.passo!==1)throw new Error("Este frete já mudou. Confira a situação.");
  if(sim)f.passo=2;else{f.recusados.push(f.motorista);delete f.motorista;f.passo=0}
  return f;
}
// Carregado e Entregue são do motorista que ficou com o frete.
export function avancar(estado,id,motorista,passo){
  const f=achar(estado,id);if(f.motorista!==motorista.id||f.passo!==passo-1||passo<3||passo>4)throw new Error("Este frete já mudou. Confira a situação.");
  f.passo=passo;return f;
}
export function retirar(estado,id){
  const f=achar(estado,id);if(f.passo!==0)throw new Error("Um motorista já aceitou. Recuse antes de retirar.");
  estado.fretes=estado.fretes.filter(x=>x!==f);return f;
}
export const abertosPara=(estado,m,hoje=dia())=>estado.fretes.filter(f=>f.passo===0&&f.veiculo===m.veiculo&&!f.recusados.includes(m.id)&&f.data>=hoje).sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:a.id-b.id);
