#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec4 normalTipo;
layout(location=2) in vec4 cor;
layout(location=3) in vec4 id;
layout(location=4) in vec4 peso;
layout(location=5) in vec4 sorte;
uniform mat4 ossos[25];
uniform mat3 vista;
uniform vec4 lente;
uniform bool fio;
uniform float espessura;
out vec3 local, n, tinta;
out float altura, fibra;
flat out int parte;
void main(){
  ivec4 i=ivec4(id);
  mat4 m=ossos[i.x]*peso.x+ossos[i.y]*peso.y+ossos[i.z]*peso.z+ossos[i.w]*peso.w;
  vec3 p=(m*vec4(pos,1)).xyz;
  parte=int(normalTipo.w);
  vec3 N=normalize(normalTipo.xyz);
  local=pos;tinta=cor.rgb;fibra=0.;
  n=normalize(vista*(mat3(m)*N));altura=p.z;
  vec3 v=vista*p;
  if(fio){
    if(n.y>.34){gl_Position=vec4(2,2,2,1);return;}
    float h=parte==0?.074:parte==1?.032:.017;
    if(parte==1 && pos.y<-.48)h*=mix(.20,1.,smoothstep(.11,.23,length(vec2(abs(pos.x)-.484,pos.z-4.49))));
    vec3 dir=parte==1?vec3(pos.x,-.14,-.43):vec3(.12*sin(15.*pos.z+6.*pos.x),.17,-.95);
    dir+=1.3*(sorte.xyz-.5);
    dir-=N*dot(N,dir);
    vec3 hair=vista*mat3(m)*(.67*N+.7*dir)*h*(.49+1.06*sorte.w);
    vec2 perp=vec2(-hair.z,hair.x)/(length(hair.xz)+.00001);
    int k=gl_VertexID%3;
    if(k==2)v+=hair;
    else v.xz+=perp*espessura*(k==0?1.:-1.);
    fibra=k==2?1.:.003;
    tinta*=.947+.198*(sorte.x+sorte.y-1.)+.149*fibra;
  }
  gl_Position=vec4(v.xz*lente.xy+lente.zw,v.y*.1,1.);
}
