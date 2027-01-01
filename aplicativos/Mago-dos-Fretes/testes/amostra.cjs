// A tela de amostra em várias larguras. node testes/amostra.cjs [pasta das capturas]
const {chromium}=require("playwright"),http=require("http"),fs=require("fs"),path=require("path"),assert=require("assert/strict");
const raiz=path.join(__dirname,".."),fotos=process.argv[2],tipos={".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".svg":"image/svg+xml",".woff2":"font/woff2"};
const srv=http.createServer((q,r)=>fs.readFile(path.join(raiz,path.normalize(q.url.split("?")[0])),(e,d)=>{r.writeHead(e?404:200,{"content-type":tipos[path.extname(q.url)]||"text/plain"});r.end(d||"")}));
(async()=>{
  await new Promise(r=>srv.listen(0,r));const u=`http://localhost:${srv.address().port}/amostra.html`,b=await chromium.launch();
  await Promise.all([[320,568],[390,664],[430,780]].map(async([w,h])=>{
    const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:w===320?"reduce":"no-preference"}),p=await c.newPage(),erros=[];p.setDefaultTimeout(5000);
    p.on("pageerror",e=>erros.push(e.message));p.on("response",r=>r.status()>399&&erros.push(r.status()+r.url()));
    await p.goto(u);await p.locator(".bilhete").waitFor();await p.evaluate(()=>document.fonts.ready);
    const foto=n=>fotos&&p.screenshot({path:path.join(fotos,`a${w}-${n}.png`)}),confere=async q=>{const r=await p.evaluate(()=>({passa:document.documentElement.scrollWidth-innerWidth,corta:[...document.querySelectorAll(".maquina,dd,.rotulo,h1,h2")].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent+" "+e.scrollWidth+">"+e.clientWidth),pequeno:[...document.querySelectorAll("button")].filter(e=>e.offsetParent&&(e.offsetHeight<44||e.offsetWidth<44)).length}));assert.ok(r.passa<=0,w+q+" passa "+r.passa);assert.deepEqual(r.corta,[],w+q);assert.equal(r.pequeno,0)};
    await confere("1");await foto(1);await p.tap("#depois");await p.tap("#depois");await p.waitForTimeout(320);assert.match(await p.textContent("#conta"),/3 de 3/);assert.ok(await p.isDisabled("#depois"));await confere("3");await foto(2);
    await p.tap("#antes");await p.tap("#antes");await p.waitForTimeout(320);
    for(let n=1;n<5;n++){await p.evaluate(()=>{const a=document.getElementById("acao");a.click();a.click()});if(n===1){await p.waitForTimeout(190);await foto("bate")}await p.locator(`.feita[data-passo="${n}"]`).waitFor();await p.waitForFunction(()=>!document.getElementById("acao").disabled);assert.equal(await p.locator(".feita").count(),n+1)}
    await p.waitForTimeout(450);assert.equal(await p.locator(".carimbo").count(),0);await confere("fim");await foto("fim");if(fotos)await p.screenshot({path:path.join(fotos,`a${w}-inteira.png`),fullPage:true});
    await p.tap("#acao");assert.match(await p.textContent("#conta"),/1 de 3/);assert.deepEqual(erros,[]);console.log("ok  "+w);
  }));await b.close();srv.close();
})().catch(e=>{console.error("FALHOU",e.message);process.exit(1)});
