// node --test aplicativos/Mago-dos-Fretes/testes/regras.test.mjs
import test from "node:test";import assert from "node:assert/strict";
import {acharCidade,distancia} from "../src/cidades.js";
import {inicial,lerValor,lerKm,minimo,conferir,publicar,repetir,aceitar,decidir,avancar,retirar,abertosPara,tocando,passar,disponivel,onda,livre,MOTORISTAS,MINIMOS,DURA,dia} from "../src/regras.js";
const T=new Date(2027,0,4,9).getTime(),H=dia(0,T),quem=id=>MOTORISTAS.find(m=>m.id===id),joao=quem("joao"),ana=quem("ana"),carlos=quem("carlos"),maria=quem("maria"),rui=quem("rui");
const bom={origem:"Ribeirão Preto/SP",destino:"Goiânia/GO",km:"700",data:dia(2,T),carga:"Milho",veiculo:"carreta",valor:"4.200,00"};
const vazio=()=>({...inicial(T),fretes:[]}),novo=(e,m={})=>publicar(e,{...bom,...m},H,T),ids=f=>f.fila.map(x=>x.id);
test("valor e distância escritos do jeito brasileiro",()=>{
  for(const [s,v] of [["4200",420000],["4.200",420000],["4.200,50",420050],["4200.5",420050],["R$ 4.200,00",420000],["",null],["abc",null],["-5",null],["4,200.00",null]])assert.equal(lerValor(s),v,s);
  assert.equal(lerKm("1.200"),1200);assert.equal(lerKm("0"),null);assert.equal(lerKm("12,5"),null);
});
test("cidade com ou sem acento e estado; distância parecida com a da estrada",()=>{
  assert.equal(acharCidade("ribeirao preto"),"Ribeirão Preto/SP");assert.equal(acharCidade("Vitória"),"Vitória/ES");assert.equal(acharCidade("Lugar Nenhum"),null);
  const d=distancia("Ribeirão Preto/SP","Goiânia/GO");assert.ok(d>550&&d<750,d);assert.equal(distancia("Santos/SP","Santos/SP"),0);
});
test("mínimo: 700 km de carreta a R$ 6,00 dá R$ 4.200,00",()=>{
  assert.equal(minimo(700,"carreta",MINIMOS),420000);assert.deepEqual(conferir(bom,MINIMOS,H),{});
  assert.match(conferir({...bom,valor:"4.199,99"},MINIMOS,H).valor,/Abaixo do mínimo/);
  const e=vazio();assert.throws(()=>novo(e,{valor:"100"}));assert.equal(e.fretes.length,0);
});
test("campo vazio, dia passado e cidade errada dizem o que fazer",()=>{
  assert.equal(Object.keys(conferir({},MINIMOS,H)).length,7);assert.match(conferir({...bom,data:dia(-1,T)},MINIMOS,H).data,/já passou/);assert.ok(conferir({...bom,origem:"Xis"},MINIMOS,H).origem);assert.ok(conferir({...bom,destino:"ribeirao preto"},MINIMOS,H).destino);
});
test("indica primeiro quem fica vazio mais perto da coleta",()=>{
  const e=vazio(),f=novo(e);assert.deepEqual(ids(f).slice(0,3),["ana","joao","carlos"]);assert.equal(f.fila[0].km,0);assert.ok(f.fila[0].quando>T);assert.ok(!ids(f).includes("maria"));
});
test("quem não chega no dia ou não está disponível fica de fora",()=>{
  const e=vazio();assert.ok(!ids(novo(e,{data:H})).includes("otto"));disponivel(e,ana,false);assert.ok(!ids(novo(e)).includes("ana"));disponivel(e,ana,true);assert.ok(ids(novo(e)).includes("ana"));
});
test("ondas: 3 primeiros, depois mais, depois todos",()=>{
  const e=vazio(),f=novo(e),v=(m,t)=>abertosPara(e,m,T+t).length;
  assert.equal(onda(f,T).chamados.length,3);assert.equal(v(joao,0),1);assert.equal(v(rui,0),0);assert.throws(()=>aceitar(e,f.id,rui,T),/não está aberto/);
  assert.equal(v(rui,DURA),1);assert.equal(onda(f,T+DURA).n,1);assert.equal(tocando(e,joao,T+DURA).length,0);assert.equal(tocando(e,rui,T+DURA).length,1);assert.equal(v(joao,DURA),1);
  assert.equal(onda(f,T+2*DURA).n,2);assert.equal(tocando(e,rui,T+2*DURA).length,0);assert.equal(v(rui,2*DURA),1);assert.equal(v(maria,2*DURA),0);
});
test("agora não: para de tocar e, se todos passarem, chama os próximos na hora",()=>{
  const e=vazio(),f=novo(e);passar(e,f.id,ana,T);assert.equal(tocando(e,ana,T).length,0);assert.equal(abertosPara(e,ana,T).length,1);assert.equal(tocando(e,rui,T).length,0);
  passar(e,f.id,joao,T);passar(e,f.id,carlos,T);assert.equal(onda(f,T).n,1);assert.equal(tocando(e,rui,T).length,1);
});
test("só o primeiro motorista fica com o frete",()=>{
  const e=vazio(),f=novo(e);aceitar(e,f.id,joao,T);assert.throws(()=>aceitar(e,f.id,ana,T),/aceitou primeiro/);aceitar(e,f.id,joao,T);assert.equal(f.passo,1);assert.equal(f.motorista,"joao");assert.equal(abertosPara(e,ana,T).length,0);
});
test("recusado: chama de novo, sem quem foi recusado",()=>{
  const e=vazio(),f=novo(e);aceitar(e,f.id,joao,T);decidir(e,f.id,false,T+5);assert.ok(!ids(f).includes("joao"));assert.equal(tocando(e,ana,T+5).length,1);assert.throws(()=>aceitar(e,f.id,joao,T+5));aceitar(e,f.id,ana,T+5);
});
test("frete em andamento muda onde o motorista fica vazio: é o frete de volta",()=>{
  const e=vazio(),f=novo(e);aceitar(e,f.id,joao,T);assert.equal(livre(e,joao,T).cidade,"Goiânia/GO");
  const volta=novo(e,{origem:"Goiânia/GO",destino:"Santos/SP",km:"1.000",valor:"7.000",data:dia(5,T)});assert.ok(ids(volta).slice(0,3).includes("joao"));assert.ok(!ids(novo(e)).includes("joao"));
});
test("carimbos na ordem, e só de quem ficou com o frete",()=>{
  const e=vazio(),{id}=novo(e);aceitar(e,id,joao,T);assert.throws(()=>avancar(e,id,joao,3));decidir(e,id,true);assert.throws(()=>decidir(e,id,false));
  assert.throws(()=>avancar(e,id,ana,3));assert.throws(()=>avancar(e,id,joao,4));avancar(e,id,joao,3);assert.throws(()=>avancar(e,id,joao,3));avancar(e,id,joao,4);assert.throws(()=>retirar(e,id));assert.equal(livre(e,joao,T).cidade,"Goiânia/GO");
  const g=novo(e);retirar(e,g.id);assert.equal(e.fretes.length,1);
});
test("repetir frete só pede a data",()=>{
  const e=vazio(),r=repetir(novo(e));assert.deepEqual(Object.keys(conferir(r,MINIMOS,H)),["data"]);assert.deepEqual(conferir({...r,data:H},MINIMOS,H),{});
});
test("fretes do começo respeitam o mínimo e as cidades",()=>{const e=inicial(T);assert.equal(e.fretes.length,16);for(const f of e.fretes)assert.ok(f.valor>=minimo(f.km,f.veiculo,MINIMOS)&&acharCidade(f.origem)&&acharCidade(f.destino));assert.ok(abertosPara(e,joao,T).length>=5)});
