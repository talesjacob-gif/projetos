shader_type canvas_item;
render_mode unshaded;
#include "pele.gdshaderinc"
uniform sampler2D tinta : source_color,filter_linear;
uniform sampler2D recorte : filter_linear_mipmap,repeat_disable;
uniform sampler2D dedos : source_color,filter_linear;
uniform vec2 ombro;
uniform vec2 cotovelo;
uniform vec2 pulso;
uniform float levantar;
uniform bool esquerda;
varying vec2 local;
void vertex(){ local=VERTEX; }

// Projeção no eixo do osso. Cada segmento mantém a largura ao se dobrar.
vec4 membro(vec2 p,vec2 inicio,vec2 fim,bool superior){
 vec2 eixo=fim-inicio;
 float comprimento=max(length(eixo),1.);
 eixo/=comprimento;
 vec2 q=p-inicio;
 float u=dot(q,eixo);
 float t=clamp(u/comprimento,0.,1.);
 float r=(superior ? 26.+2.*t : 28.+2.5*t)*(esquerda?.94:1.);
 float x=dot(q,vec2(eixo.y,-eixo.x))/r;
 float y=(u-t*comprimento)/r;
 float borda=length(vec2(x,y));
 float a=1.-smoothstep(.935,1.035,borda);
 float s=.19+.62*t+y*.175;
 vec2 uv=superior ? vec2(488.+36.*s,514.+86.*s) : vec2(525.-28.*s,607.+89.*s);
 uv+=vec2(20.,superior ? -7.:6.)*x;
 vec3 cor=texture(tinta,foto(uv)).rgb;
 float luz=clamp(1.02-.14*x*x-.11*smoothstep(.74,1.,borda)+.075*x,.62,1.06);
 if(!superior) luz*=.95+.05*smoothstep(0.,.18,t);
 if(esquerda) luz*=.76+.12*levantar;
 return vec4(cor*luz,a);
}
void fragment(){
 vec2 p=local;
 vec4 alto=membro(p,ombro,cotovelo,true);
 vec4 baixo=membro(p,cotovelo,pulso,false);
 float dobra=smoothstep(-16.,12.,dot(p-cotovelo,normalize(pulso-cotovelo)));
 vec3 c=mix(alto.rgb,baixo.rgb,baixo.a*mix(1.,dobra,alto.a));
 float a=max(alto.a,baixo.a);
 // A palma gira em três dimensões. A projeção encurta os dedos junto ao chão.
 vec2 v=p-pulso;
 float contato=1.-levantar;
 v.x/=1.+(esquerda?.19:.23)*contato;
 v.y-=.0018*contato*v.x*v.x;
 v.y*=1.+contato*(.38+.72*smoothstep(9.,45.,v.y));
 vec2 mao=gira(v,contato*(esquerda ? -1.84 : 1.55));
 vec2 base=esquerda ? vec2(297.,616.) : vec2(480.,590.);
 vec2 q=base+mao;
 vec4 mask=texture(recorte,(q-vec2(225.,490.))/vec2(380.,200.));
 float cobertura=mask.a*(esquerda ? mask.r:mask.b);
 cobertura*=1.-smoothstep(-2.,10.,mao.x*(esquerda?-1.:1.));
 cobertura*=1.-smoothstep(72.,76.,abs(mao.y));
 vec3 pele=texture(dedos,foto(q)).rgb;
 pele*=1.+contato*(esquerda ? .04:.13);
 float junta=1.-a*(1.-smoothstep(8.,28.,length(v)));
 c=mix(c,pele,min(1.,cobertura/max(.001,a))*junta);
 COLOR=vec4(pigmento(c),max(a,cobertura));
}
