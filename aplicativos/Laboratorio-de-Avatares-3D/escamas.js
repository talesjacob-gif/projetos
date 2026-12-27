// Escamas em espaço local para manter o relevo preso à pele durante o piscar.
export function acabamento(objeto) {
  objeto.traverse(({material:m})=>{
    if (!m || m.userData.relevo || !m.name.startsWith('Escamas')) return
    m.userData.relevo=true
    m.roughness=.43
    m.onBeforeCompile = programa => {
      programa.uniforms.densidade = {value:m.name.includes('pequenas') ? 52 : 37}
      programa.vertexShader='varying vec3 repouso;\n'+programa.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nrepouso=position;')
      programa.fragmentShader=`
        uniform float densidade;
        varying vec3 repouso;
        vec3 pontoCelula(vec3 a) {
          vec3 p=fract(a*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yzx+33.33);
          return fract((p.xxy+p.yxx)*p.zyx);
        }
        float alturaPele(vec3 p) {
          vec3 base=floor(p),f=fract(p)-.5;
          float d=5.,e=5.;
          for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) for(int k=-1;k<=1;k++){
            vec3 a=vec3(float(i),float(j),float(k));
            vec3 b=a-f+.76*(pontoCelula(a+base)-.5);
            float r=dot(b,b);
            e=min(e,max(r,d));d=min(d,r);
          }
          return smoothstep(.0,.22,sqrt(e)-sqrt(d))*.46+.54*(1.-smoothstep(.08,.9,d));
        }
      ` + programa.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 grade=repouso*densidade;
        float pele=alturaPele(grade);
        vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition);
        vec3 aP=cross(py,normal), bP=cross(normal,px);
        float detP=dot(px,aP);
        float pesoP=1.-smoothstep(.42,1.35,length(fwidth(grade)));
        vec3 deslocP=dFdx(pele)*aP+dFdy(pele)*bP;
        normal=normalize(normal-pesoP*.14/densidade*sign(detP)*deslocP/max(abs(detP),1e-10));
        diffuseColor.rgb*=mix(1.,.86+.22*pele,pesoP);
      `)
    }
  })
}
