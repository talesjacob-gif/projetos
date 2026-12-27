#version 300 es
precision highp float;
in vec3 local,n,tinta;
in float altura;
flat in int parte;
uniform vec2 olhar;
uniform sampler2D ruido;
out vec4 rgb;
float sat(float v){return clamp(v,0.,1.);}
float g(float a){return exp(-a*a);}
float g2(vec2 a){return exp(-dot(a,a));}
void main(){
 vec3 N=normalize(n);vec3 camera=vec3(0,-1,0);
 float rim=pow(1.-sat(-N.y),2.);
 float k=sat((dot(N,normalize(vec3(.77,-.58,1.06)))+.26)*.79);
 float side=sat(dot(N,vec3(-.74,.48,.47)));
 float sky=smoothstep(0.,1.,(.04+N.z)*.83);
 vec3 c=tinta*(vec3(.66,.692,.74)*(.56+.44*sky)+vec3(.12,.106,.102)+vec3(.48,.446,.397)*k);
 if(parte<4){
   float glow=side*side*(.32+.68*rim)*(.30+.7*sat(tinta.r*1.28));
   c+=vec3(.414,.435,.476)*glow+vec3(.143,.162,.189)*(rim*(.5+k)*(.35+sky*.65));
   if(parte==1){
     c+=tinta*.122*(1.-.55*k)*smoothstep(.25,.57,tinta.r);
     c*=1.-.32*g2(vec2(local.x/.26,(local.z-4.173)/.123))*sat(-local.y*2.);
   }
   if(parte==0){
     c*=1.-.24*g2(vec2((local.z-3.61)/.21,(local.y+.59)/.69))-.177*g2(vec2((abs(local.x)-1.19)/.27,(local.y+.28)/.41))*g((local.z-2.16)/1.06);
   }
   vec2 uv=vec2(local.x+.91*local.y,local.z+.38*local.y);
   float grain=texture(ruido,uv*vec2(.78,.33)).r-.5;
   float var=texture(ruido,uv*vec2(.19,.083)).r-.5;
   c*=1.+.115*grain+.08*var;
   c+=.018*grain;
   // Comprimir o brilho preserva as pontas brancas contra a luz do ombro.
   vec3 altas=max(c-.82,0.);
   c-=altas*altas/(altas+.18);
   c*=1.-.37*g(altura/.36);
 }else{
   vec3 R=reflect(-camera,N);
   float a=R.z,b=R.x,d=-R.y;
   if(parte==4){
     float s=sign(local.x);
     vec3 rel=local-vec3(s*.484,-.853,4.49);
     vec2 uv=vec2(.891*rel.x+.454*s*rel.y,rel.z+.12*(-.454*s*rel.x+.89*rel.y))/.114;
     vec2 pupil=uv-olhar*.67+vec2(s*.184,.049);
     float radius=length(pupil);
     vec3 iris=mix(vec3(.043,.031,.053),vec3(.37,.222,.122),smoothstep(.47,.73,radius)*(1.-smoothstep(.76,.93,radius))*(.55-.44*uv.y));
     c=mix(iris,vec3(.53,.444,.393),smoothstep(.935,1.11,radius));
     c=mix(c,vec3(.054,.036,.051),smoothstep(.85,1.04,length(uv)));
     c+=vec3(.094,.097,.128)*smoothstep(-.16,.69,a)+vec3(.18,.144,.122)*sat(-a)*sat(d+.55)+vec3(.1,.11,.15)*rim;
     c+=vec3(1.,1.,.96)*(1.-smoothstep(.148,.225,length(vec2(b+.42,a-.56))))*sat(2.*d);
     c+=vec3(.61,.65,.7)*(1.-smoothstep(.056,.11,length(vec2(b-.49,a-.27))))*sat(2.*d);
   }else{
     float spec=g2(vec2((b-.69)/.31,(a-.59)/.22))+.56*g2(vec2((b+.61)/.46,(a-.52)/.34));
     c+=vec3(1.,.98,.985)*((parte==5?.52:.135)*spec+rim*.073);
     c*=.47+.53*smoothstep(0.,.17,altura);
   }
 }
 rgb=vec4(c,1.);
}
