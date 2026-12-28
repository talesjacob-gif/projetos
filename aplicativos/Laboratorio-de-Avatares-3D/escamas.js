// Escamas em espaço local para manter o relevo preso à pele durante o piscar.
export function acabamento(objeto,versao) {
  // A pele usa o mesmo material em partes distintas. A máscara do
  // supercílio só deve atuar na cabeça e nas coordenadas do rosto.
  const v8=versao==='v8'||versao==='v9'||versao==='v91'
  const comRecorte=versao==='v7'||v8
  const escalaAtual=versao==='v6'||comRecorte
  const arredondadas=versao==='v5'||escalaAtual
  const comArcos=versao==='v43'||versao==='v44'||arredondadas
  const rosto=comArcos ? objeto.getObjectByName('Rosto') : null
  if(rosto && !rosto.material.userData.relevo)rosto.material=rosto.material.clone()
  objeto.traverse(parte=>{
    const m=parte.material
    if (!m || m.userData.relevo) return
    // As fontes direcionais da tela criavam um terceiro ponto branco na esclera.
    // Dispersar essa luz preserva os dois reflexos modelados a partir da V4.2.
    if ((versao==='v42'||comArcos) && m.name.startsWith('Olhos')) {
      m.roughness=.42
      m.clearcoatRoughness=.36
      m.clearcoat=.06
      m.specularIntensity=comRecorte ? .24 : .38
    }
    if (!m.name.startsWith('Escamas')) return
    m.userData.relevo=true
    const v4=versao==='v4'
    const fina=m.name.includes('pequenas')
    m.roughness=comRecorte ? (fina ? .48 : .495) : arredondadas ? (fina ? .57 : .46) : v4 ? .5 : .43
    if(comRecorte && !fina)m.specularIntensity=.34
    const arcos=parte===rosto
    const coroa=arcos && (versao==='v44'||arredondadas)
    const chave=coroa ? 'coroa' : arcos ? 'arcos' : v4 ? 'v4' : 'v3'
    m.customProgramCacheKey=()=>arredondadas ? chave+'-'+versao : chave
    m.onBeforeCompile = programa => {
      programa.uniforms.densidade = {value:arredondadas ? (fina ? 60 : escalaAtual ? 41 : 40) : v4 ? (fina ? 56 : 42) : (fina ? 52 : 37)}
      programa.uniforms.relevo = {value:arredondadas ? (fina ? .048 : escalaAtual ? .107 : .096) : v4 ? .064 : versao==='v44' ? (fina ? .07 : .103) : .14}
      // Atenuar o contraste das células menores que dois pixels na tela.
      programa.uniforms.limiteEscama = {value:arredondadas ? 1.08 : v4 ? .72 : 1.35}
      programa.vertexShader='varying vec3 repouso;\n'+programa.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nrepouso=position;')
      programa.fragmentShader=`
        uniform float densidade, relevo, limiteEscama;
        varying vec3 repouso;
        vec3 pontoCelula(vec3 a) {
          vec3 p=fract(a*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yzx+33.33);
          return fract((p.xxy+p.yxx)*p.zyx);
        }
        float alturaPele(vec3 p) {
          ${arredondadas ? 'p+=.23*sin(1.4*p.yzx+.7*sin(p.zxy));' : ''}
          vec3 base=floor(p),f=fract(p)-.5;
          float d=5.,e=5.;
          for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) for(int k=-1;k<=1;k++){
            vec3 a=vec3(float(i),float(j),float(k));
            vec3 b=a-f+.76*(pontoCelula(a+base)-.5);
            float r=dot(b,b);
            e=min(e,max(r,d));d=min(d,r);
          }
          ${arredondadas ? `
          // O centro arredondado de cada escama se une ao da vizinha
          // com a mesma transição suave usada no material do Blender.
          float vizinha=max(.26-(sqrt(e)-sqrt(d)),0.);
          float distancia=sqrt(d)-vizinha*vizinha/(4.*.26);
          return 1.-smoothstep(.22,.67,distancia);` : `
          return smoothstep(.0,.22,sqrt(e)-sqrt(d))*.46+.54*(1.-smoothstep(.08,.9,d));`}
        }
      ` + programa.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 grade=repouso*densidade;
        ${arcos && v8 ? `
        // Mesma direção das escamas do nariz que o atributo Fluxo no Blender.
        vec3 ponte=repouso*250.;
        vec2 q=(ponte.xy-vec2(12.,98.))/vec2(81.,106.);
        float faixa=exp(-dot(q,q))*smoothstep(140.,191.,ponte.z)*smoothstep(-12.,34.,ponte.y);
        vec2 fluxo=vec2(.39*(ponte.y-96.)-.14*ponte.x,.18*(ponte.x-5.)+.08*(ponte.y-85.));
        grade.xy+=fluxo*(densidade/250.)*faixa;
        ${versao==='v91' ? `
        // Reflexo difuso na encosta da ponte, preservando o brilho do lábio.
        vec2 encosta=vec2((ponte.x-14.-.29*ponte.y)/26.,(ponte.y-62.)/94.);
        float fosco=exp(-dot(encosta,encosta))*smoothstep(155.,227.,ponte.z);
        roughnessFactor+=.19*fosco;` : ''}` : ''}
        float pele=alturaPele(grade);
        vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition);
        vec3 aP=cross(py,normal), bP=cross(normal,px);
        float detP=dot(px,aP);
        float pesoP=1.-smoothstep(.31*limiteEscama,limiteEscama,length(fwidth(grade)));
        ${arcos ? `
        // A exportação glTF converte (x,y,z) do Blender em (x,z,-y).
        vec3 local=repouso*250.;
        float raio=length(vec2(abs(local.x)-124.,(local.y-80.)*.89));
        float d=(raio-93.)/39.;
        float mascara=exp(-d*d)*smoothstep(25.,102.,local.y)*smoothstep(73.,145.,local.z);
        ${coroa ? `
        float eixo=(local.x+20.-local.z*.17)/75.;
        float topo=smoothstep(164.,254.,local.y)*exp(-eixo*eixo);
        ${arredondadas ? `
        float linha=${v8 ? '(local.y+19.)/23.' : comRecorte ? '(local.y+22.)/21.' : '(local.y+19.)/14.'};
        float labios=exp(-linha*linha)*smoothstep(125.,196.,local.z);
        float queixo=1.-smoothstep(-78.,-29.,local.y);
        mascara=${v8 ? 'max(max(.88*mascara,.19*topo),max(labios,.72*queixo))' : comRecorte ? 'max(max(.76*mascara,.135*topo),max(.96*labios,.63*queixo))' : 'max(max(.78*mascara,.53*topo),max(.97*labios,.79*queixo))'};` : 'mascara=max(mascara,.70*topo);'}` : ''}
        pesoP*=1.-.71*mascara;` : ''}
        vec3 deslocP=dFdx(pele)*aP+dFdy(pele)*bP;
        normal=normalize(normal-pesoP*relevo/densidade*sign(detP)*deslocP/max(abs(detP),1e-10));
        diffuseColor.rgb*=mix(1.,${arredondadas ? '.93+.12*pele' : '.86+.22*pele'},pesoP);
      `)
    }
  })
}
