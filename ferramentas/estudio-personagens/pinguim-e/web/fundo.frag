#version 300 es
precision highp float;
in vec2 uv;
uniform vec4 lente;
uniform mat3 vista;
uniform vec3 pataA,pataB,ventre;
uniform vec2 marcha;
out vec4 color;
float blob(vec2 v){return exp(-dot(v,v));}
float sombra(vec2 p,vec3 pe){
 vec3 q=vista*vec3(pe.xy,0.);
 return blob((p-q.xz)/vec2(.47,.083+.17*pe.z))*(.97-1.61*pe.z);
}
void main(){
 vec2 p=(uv-lente.zw)/lente.xy;
 vec3 bg=mix(vec3(.013,.099,.104),vec3(.058,.341,.327),blob((uv-vec2(.14,-.03))*vec2(.84,.99)));
 bg+=vec3(.021,.041,.032)*smoothstep(-.19,.62,-p.y);
 bg*=1.-.46*smoothstep(.52,1.19,abs(uv.y));
 if(p.y<1.55){
   // Marcas discretas no plano real tornam visível o apoio sem prender os pés à tela.
   vec2 ground=(transpose(vista)*vec3(p.x,p.y*6.9,p.y)).xy-vec2(0,marcha.x);
   vec2 cel=fract(ground/vec2(.68,1.36)+.5)-.5;
   float dots=blob(cel*vec2(36.,19.))*blob(p/vec2(2.9,.642));
   bg+=vec3(.17,.28,.25)*dots*marcha.y;
   vec2 base=(vista*vec3(ventre.xy,0.)).xz;
   float h=max(ventre.z,0.);
   float s=.42*blob((p-base+vec2(.53,.031))/vec2(1.98,.241));
   bg*=(1.-s)*(1.-(.84-.73*h)*blob((p-base)/vec2(1.106+h*.57,.15+h*.215)));
   bg*=(1.-sombra(p,pataA))*(1.-sombra(p,pataB));
 }
 float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 color=vec4(bg+d*.005,1.);
}
