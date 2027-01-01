// node --test aplicativos/Mago-dos-Fretes/testes/regras.test.mjs
import test from "node:test";import assert from "node:assert/strict";
import {inicial,lerValor,lerKm,minimo,conferir,publicar,aceitar,decidir,avancar,retirar,abertosPara,MOTORISTAS,MINIMOS,dia} from "../src/regras.js";
const [joao,ana,maria]=MOTORISTAS,bom={origem:"A/SP",destino:"B/GO",km:"700",data:dia(2),carga:"Milho",veiculo:"carreta5",valor:"4.200,00"};
test("valor e distância escritos do jeito brasileiro",()=>{
  for(const [s,v] of [["4200",420000],["4.200",420000],["4.200,50",420050],["4200.5",420050],["R$ 4.200,00",420000],["",null],["abc",null],["-5",null],["4,200.00",null]])assert.equal(lerValor(s),v,s);
  assert.equal(lerKm("1.200"),1200);assert.equal(lerKm("0"),null);assert.equal(lerKm("12,5"),null);
});
test("mínimo: 700 km de carreta de 5 eixos a R$ 6,00 dá R$ 4.200,00",()=>{
  assert.equal(minimo(700,"carreta5",MINIMOS),420000);assert.deepEqual(conferir(bom,MINIMOS),{});
  assert.match(conferir({...bom,valor:"4.199,99"},MINIMOS).valor,/Abaixo do mínimo/);
  const e=inicial();assert.throws(()=>publicar(e,{...bom,valor:"100"}));assert.equal(e.fretes.length,3);
});
test("campo vazio e dia passado dizem o que fazer",()=>{assert.equal(Object.keys(conferir({},MINIMOS)).length,7);assert.match(conferir({...bom,data:dia(-1)},MINIMOS).data,/já passou/)});
test("só o primeiro motorista fica com o frete",()=>{
  const e=inicial();aceitar(e,1,joao);assert.throws(()=>aceitar(e,1,ana),/aceitou primeiro/);assert.equal(e.fretes[0].motorista,"joao");
  aceitar(e,1,joao);assert.equal(e.fretes[0].passo,1);assert.equal(abertosPara(e,ana).length,0);assert.throws(()=>aceitar(e,2,maria));
});
test("recusado volta para os outros, mas não para quem foi recusado",()=>{
  const e=inicial();aceitar(e,1,joao);decidir(e,1,false);assert.equal(abertosPara(e,joao).length,0);assert.equal(abertosPara(e,ana).length,1);assert.throws(()=>aceitar(e,1,joao));aceitar(e,1,ana);
});
test("carimbos na ordem, e só de quem ficou com o frete",()=>{
  const e=inicial();aceitar(e,1,joao);assert.throws(()=>avancar(e,1,joao,3));decidir(e,1,true);assert.throws(()=>decidir(e,1,false));
  assert.throws(()=>avancar(e,1,ana,3));assert.throws(()=>avancar(e,1,joao,4));avancar(e,1,joao,3);assert.throws(()=>avancar(e,1,joao,3));avancar(e,1,joao,4);assert.throws(()=>retirar(e,1));retirar(e,2);assert.equal(e.fretes.length,2);
});
