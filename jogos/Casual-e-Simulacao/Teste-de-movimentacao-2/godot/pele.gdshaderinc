// Unidades da prancha de produção.
vec2 foto(vec2 p){
 return (p+vec2(180.,705.))/vec2(1152.,2048.);
}
float sino(float v){return exp(-v*v);}
vec2 gira(vec2 p,float a){
 float c=cos(a),s=sin(a);
 return vec2(c*p.x-s*p.y,s*p.x+c*p.y);
}
float peso(vec2 p,vec2 centro,vec2 raio){
 vec2 v=(p-centro)/raio;
 return exp(-dot(v,v));
}
uniform float rubor;
// Mantém o relevo das escamas durante a passagem pelo amarelo e o coral.
vec3 pigmento(vec3 c){
 float l=dot(c,vec3(.255,.66,.085));
 vec3 fogo=vec3(min(1.,1.19*l+.033),.15*l+.193*l*l,.025+.15*l);
 fogo+=vec3(.03,.53,.41)*smoothstep(.66,.99,l)*(.13+.87*c.b);
 return mix(c,fogo,rubor)+vec3(.52,.04,0.)*rubor*(1.-rubor);
}
