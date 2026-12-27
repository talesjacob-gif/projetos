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
uniform vec4 feicoes, detalhes;
out vec3 local, n, tinta;
out float altura;
flat out int parte;
void main(){
  ivec4 i=ivec4(id);
  mat4 m=ossos[i.x]*peso.x+ossos[i.y]*peso.y+ossos[i.z]*peso.z+ossos[i.w]*peso.w;
  parte=int(normalTipo.w);
  vec3 q=pos;
  if(parte==5 || parte==10){
    float ponta=smoothstep(1.01,1.4,-pos.y);
    q.x*=1.-.24*feicoes.z;
    q.y-=.036*feicoes.z*ponta;
    q.z-=.18*feicoes.z*abs(pos.x)*(1.-ponta);
  }else if(parte==11){
    float x=(abs(pos.x)-.484)/.135;
    float z=.068*feicoes.y*x-.080*feicoes.y+.026*feicoes.x;
    q.z+=z;
    q.y+=.46*z+.088-.134*feicoes.x;
  }else if(parte==12){
    vec3 centro=vec3(0,-1.62,2.67);
    q=centro+(pos-centro)*detalhes.x;
    q.z-=.32*(1.-detalhes.x);
  }else if(parte==9 && (i.x==9 || i.x==12)){
    float x=(abs(pos.x)-.484)/.115;
    q.z+=.061*detalhes.z*(1.-x*x);
  }
  vec3 p=(m*vec4(q,1)).xyz;
  vec3 N=normalize(normalTipo.xyz);
  local=pos;tinta=cor.rgb;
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
    if(k==2){v+=hair;tinta*=1.+cor.a;}
    else v.xz+=perp*espessura*(k==0?1.:-1.);
  }
  gl_Position=vec4(v.xz*lente.xy+lente.zw,v.y*.1,1.);
}
