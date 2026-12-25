shader_type canvas_item;
render_mode unshaded;
uniform float fase;
uniform float recolher;
void fragment(){
 // Asas em perspectiva ao redor das duas articulações torácicas.
 vec2 p=UV*vec2(1536.,1024.);
 float lado=sign(p.x-768.);
 float braco=max(0.,abs(p.x-768.)-156.);
 float asa=smoothstep(310.,384.,p.y)*(1.-smoothstep(503.,586.,p.y))
            *smoothstep(0.,109.,braco);
 asa=max(asa,smoothstep(116.,178.,braco)*smoothstep(245.,310.,p.y)*(1.-smoothstep(620.,664.,p.y)));
 float batida=sin(fase+lado*.12);
 vec2 uv=p;
 uv.x+=lado*braco*asa*(.26+.26*batida+recolher*.64);
 uv.y+=braco*asa*(.14*cos(fase)+recolher*.24);
 vec4 cor=texture(TEXTURE,uv/vec2(1536.,1024.));
 cor.a*=1.-.25*asa;
 cor.a*=1.-smoothstep(751.,767.,abs(uv.x-768.));
 COLOR=cor;
}
