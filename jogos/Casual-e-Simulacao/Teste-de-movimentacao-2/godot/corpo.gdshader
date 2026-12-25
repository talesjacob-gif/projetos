shader_type canvas_item;
render_mode unshaded;
#include "pele.gdshaderinc"
uniform sampler2D recorte : filter_linear_mipmap;
uniform sampler2D tronco : source_color,filter_linear;
uniform int parte;
uniform float sentar;
uniform float inchar;
uniform float pulso;
uniform vec2 peito;
uniform vec2 cauda;
uniform vec2 mao_e;
uniform vec2 mao_d;
varying vec2 local;

void vertex(){
 vec2 p=VERTEX;
 local=p;
 vec2 d=vec2(0.);
 if(parte==0 || parte==3){
   // Base fixa. O joelho absorve a descida da barriga.
   float joelho=1.-smoothstep(574.,680.,p.y);
   d+=vec2((p.x-469.)*.10,27.)*inchar*joelho;
   d.y+=sentar*21.*joelho;
   if(parte==3) d+=vec2(-82.,16.)*sentar;
 }else if(parte==1){
   // Uma única transformação rígida para toda a espiral.
   vec2 braco=p-vec2(675.,516.);
   vec2 centro=vec2(-5.*sentar+15.*inchar,66.*sentar+10.*inchar);
   d=(gira(braco,cauda.x)-braco+centro+vec2(-cauda.y*.22,cauda.y))*smoothstep(568.,628.,p.x);
   d.y+=sentar*15.*smoothstep(536.,611.,p.y);
 }else{
   d=vec2(peito.x*(p.x-432.)*.013,peito.y)*.76;
   d+=vec2(-.062*(p.x-422.),92.)*sentar*smoothstep(306.,625.,p.y);
   d+=vec2(.134*(p.x-420.),56.*smoothstep(310.,645.,p.y))*inchar;
   d.y-=pulso*6.;
 }
 VERTEX+=d;
}

void fragment(){
 vec2 p=local;
 float a=texture(recorte,p/vec2(800.,820.)).a;
 vec3 c=texture(TEXTURE,foto(p)).rgb;
 if(parte==3){
   c=mix(c,texture(TEXTURE,foto(vec2(p.x,655.))).rgb,1.-smoothstep(616.,653.,p.y));
 }
 if(parte==1){
   // No vão da espiral só a pele permanece.
   if(p.y<494. && p.x>610.) a*=smoothstep(.124,.25,c.g-c.b);
 }else if(parte==2){
   // Onde o rosto encobria o dorso, prolonga a textura da peça de tronco.
   vec2 costas=vec2(462.,176.)+(p-vec2(515.,270.))*vec2(.69,.82);
   vec3 pele=texture(tronco,costas/vec2(692.,720.)).rgb;
   float nuca=(1.-smoothstep(582.,610.,p.x))*(1.-smoothstep(390.,445.,p.y));
   c=mix(c,pele*vec3(.91,.94,.84),nuca);
   // Completa o trecho do peito encoberto pelo braço na pose de repouso.
   vec3 peito_novo=texture(tronco,(vec2(224.,414.)+(p-vec2(432.,535.))*.79)/vec2(692.,720.)).rgb;
   float area=smoothstep(411.,473.,p.x)*(1.-smoothstep(534.,587.,p.x))*smoothstep(419.,512.,p.y);
   area=max(area,smoothstep(507.,591.,p.y)*(1.-smoothstep(526.,571.,p.x)));
   c=mix(c,peito_novo*vec3(.97,1.,.82),area);
   float coxa=peso(p,vec2(615.,599.),vec2(42.,82.));
   c=mix(c,pele,0.76*coxa);
   c*=1.-.24*smoothstep(571.,636.,p.y)-.22*sino((p.x-288.)/85.);
   c*=1.-.23*peso(p,vec2(368.,487.+inchar*89.),vec2(196.,80.));
   vec2 q=p+vec2(-.062*(p.x-422.),92.)*sentar*smoothstep(306.,625.,p.y);
   c*=1.-.26*peso(q,mao_e+vec2(14.,12.),vec2(58.,37.))-.22*peso(q,mao_d+vec2(-34.,16.),vec2(68.,32.));
 }
 COLOR=vec4(pigmento(c),a);
}
