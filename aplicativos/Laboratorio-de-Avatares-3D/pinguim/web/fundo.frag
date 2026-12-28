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
 vec3 bg=mix(vec3(.001,.14,.145),vec3(.009,.26,.26),blob((uv-vec2(.14,-.03))*vec2(.84,.99)));
 bg+=vec3(.003,.048,.054)*smoothstep(-.19,.62,-p.y);
 bg*=1.-.33*smoothstep(-.31,1.7,uv.y);
 bg+=vec3(.0,.045,.049)*smoothstep(-.12,.749,-p.y);
 // Só projetar as sombras quando o plano do chão está à vista.
 float inclinacao=-vista[2][1];
 vec3 ambiente=bg;
 if(inclinacao>.001){
   // Marcas discretas no plano real tornam visível o apoio sem prender os pés à tela.
   vec2 ground=(transpose(vista)*vec3(p.x,p.y*vista[2][2]/inclinacao,p.y)).xy-vec2(0,marcha.x);
   vec2 cel=fract(ground/vec2(.68,1.36)+.5)-.5;
   float dots=blob(cel*vec2(36.,19.))*blob(p/vec2(2.9,.642));
   bg+=vec3(.17,.28,.25)*dots*marcha.y;
   vec2 base=(vista*vec3(ventre.xy,0.)).xz;
   float h=max(ventre.z,0.);
   float s=.57*blob((p-base+vec2(.63,.031))/vec2(2.19,.118));
   bg*=(1.-s)*(1.-(.94-.73*h)*blob((p-base)/vec2(1.106+h*.57,.15+h*.215)));
   bg*=(1.-sombra(p,pataA))*(1.-sombra(p,pataB));
   bg=mix(ambiente,bg,smoothstep(.001,.10,inclinacao));
 }
 float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 color=vec4(bg+d*.005,1.);
}
