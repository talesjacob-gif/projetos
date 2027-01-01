// Posição aproximada das cidades da demonstração. No aplicativo de verdade, a distância vem de um serviço de rotas.
export const CIDADES={"Aracaju/SE":[-10.91,-37.07],"Bauru/SP":[-22.31,-49.06],"Belém/PA":[-1.46,-48.5],"Belo Horizonte/MG":[-19.92,-43.94],"Brasília/DF":[-15.79,-47.88],"Campinas/SP":[-22.91,-47.06],"Campo Grande/MS":[-20.45,-54.62],"Cascavel/PR":[-24.96,-53.46],"Caxias do Sul/RS":[-29.17,-51.18],"Chapecó/SC":[-27.1,-52.62],"Cuiabá/MT":[-15.6,-56.1],"Curitiba/PR":[-25.43,-49.27],"Feira de Santana/BA":[-12.27,-38.97],"Fortaleza/CE":[-3.72,-38.54],"Franca/SP":[-20.54,-47.4],"Goiânia/GO":[-16.68,-49.25],"Imperatriz/MA":[-5.53,-47.48],"Itajaí/SC":[-26.91,-48.66],"João Pessoa/PB":[-7.12,-34.86],"Joinville/SC":[-26.3,-48.85],"Londrina/PR":[-23.31,-51.16],"Luís Eduardo Magalhães/BA":[-12.1,-45.8],"Maceió/AL":[-9.67,-35.74],"Maringá/PR":[-23.42,-51.93],"Natal/RN":[-5.79,-35.21],"Palmas/TO":[-10.18,-48.33],"Paranaguá/PR":[-25.52,-48.51],"Porto Alegre/RS":[-30.03,-51.23],"Porto Velho/RO":[-8.76,-63.9],"Recife/PE":[-8.05,-34.88],"Ribeirão Preto/SP":[-21.18,-47.81],"Rio Branco/AC":[-9.97,-67.81],"Rio de Janeiro/RJ":[-22.91,-43.2],"Rio Verde/GO":[-17.8,-50.92],"Rondonópolis/MT":[-16.47,-54.64],"Salvador/BA":[-12.97,-38.5],"Santos/SP":[-23.96,-46.33],"São José do Rio Preto/SP":[-20.82,-49.38],"São Luís/MA":[-2.53,-44.3],"São Paulo/SP":[-23.55,-46.63],"Sorriso/MT":[-12.55,-55.72],"Teresina/PI":[-5.09,-42.8],"Uberaba/MG":[-19.75,-47.93],"Uberlândia/MG":[-18.92,-48.28],"Vitória/ES":[-20.32,-40.34],"Vitória da Conquista/BA":[-14.86,-40.84]};
const limpa=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]+/g," ").trim();
const INDICE=Object.fromEntries(Object.keys(CIDADES).flatMap(c=>[[limpa(c),c],[limpa(c.split("/")[0]),c]]));
// Aceita com ou sem acento e com ou sem o estado.
export const acharCidade=s=>INDICE[limpa(s)]||null;
// Linha reta mais 25%, que é mais ou menos o que a estrada acrescenta. Arredonda de 10 em 10.
export function distancia(a,b){
  if(a===b)return 0;const r=Math.PI/180,[x,y]=CIDADES[a],[u,v]=CIDADES[b];
  const h=Math.sin((u-x)*r/2)**2+Math.cos(x*r)*Math.cos(u*r)*Math.sin((v-y)*r/2)**2;
  return Math.round(12742*Math.asin(Math.sqrt(h))*1.25/10)*10;
}
