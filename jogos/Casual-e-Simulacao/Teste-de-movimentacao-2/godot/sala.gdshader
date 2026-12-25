shader_type canvas_item;
render_mode unshaded;
#include "pele.gdshaderinc"
uniform float tempo;
uniform float sentar;
uniform float inchar;
uniform vec2 maos;
varying vec2 local;

void vertex(){local=VERTEX;}
void fragment(){
 vec2 p=local;
 vec3 c=texture(TEXTURE,foto(p)).rgb;
 // Reconstitui a parede e o piso que ficam visíveis ao levantar as patas.
 if(p.x>5. && p.x<795. && p.y>-35. && p.y<863.){
   float lado=smoothstep(8.,789.,p.x);
   float y=p.y+22.*sino((p.x-371.)/355.)*smoothstep(505.,626.,p.y);
   vec3 a=texture(TEXTURE,foto(vec2(63.+.075*p.x,y))).rgb;
   vec3 b=texture(TEXTURE,foto(vec2(778.+.045*p.x,y))).rgb;
   vec3 fundo=mix(a,b,lado);
   float placa=smoothstep(5.,118.,p.x)*(1.-smoothstep(759.,795.,p.x))
              *smoothstep(-35.,42.,p.y)*(1.-smoothstep(769.,863.,p.y));
   c=mix(c,fundo,placa);
 }
 if(p.y>603. && p.y<898.){
 float chao=smoothstep(603.,658.,p.y);
 float sombra=.095*peso(p,vec2(243.,735.),vec2(372.,60.))+
   .207*peso(p,vec2(402.,703.),vec2(241.,36.));
 sombra+=.49*peso(p,vec2(406.,718.),vec2(113.,12.))*sentar;
 sombra+=.22*peso(p,vec2(352.,727.),vec2(143.,25.))*sentar;
 sombra+=.13*inchar*peso(p,vec2(384.,712.),vec2(170.,27.));
 sombra+=.32*peso(p,vec2(618.,712.),vec2(74.,13.))+.32*peso(p,vec2(374.-82.*sentar,691.+16.*sentar),vec2(61.,11.));
 sombra+=(1.-smoothstep(0.,.44,maos.x))*(.34*peso(p,vec2(253.,717.),vec2(80.,13.))+
      .43*peso(p,vec2(251.,719.),vec2(25.,5.))+.31*peso(p,vec2(198.,723.),vec2(25.,6.))+
      .33*peso(p,vec2(305.,708.),vec2(29.,5.)));
 sombra+=(1.-smoothstep(0.,.44,maos.y))*(.34*peso(p,vec2(466.,740.),vec2(81.,12.))+
      .49*peso(p,vec2(472.,747.),vec2(23.,6.))+.34*peso(p,vec2(413.,737.),vec2(27.,6.))+
      .42*peso(p,vec2(517.,744.),vec2(21.,6.)));
 c*=vec3(1.)-sombra*chao*vec3(.95,.98,1.07);
 }
 if(p.y<45.){
 float luz=1.-smoothstep(-495.,45.,p.y);
 float raio=sino((p.x+.49*p.y-217.+18.*sin(tempo*.54))/105.);
 c=mix(c,vec3(1.,.933,.64),(.22*raio+.14)*luz);
 }
 float borda=smoothstep(.7,1.47,length((p-vec2(400.,365.))/vec2(578.,1024.)));
 COLOR=vec4(c*(1.-vec3(.16,.09,.08)*borda),1.);
}
