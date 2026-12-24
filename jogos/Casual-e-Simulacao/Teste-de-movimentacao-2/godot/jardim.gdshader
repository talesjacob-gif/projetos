shader_type canvas_item;
render_mode unshaded;
uniform float time;
uniform float opacity;
uniform float blur;
void fragment() {
 vec2 p = UV;
 p.x+=.014*sin(time*.61+UV.x*8.)*p.y;
 p.y+=.012*sin(time*.9+UV.x*11.)*p.y;
 vec4 c=textureLod(TEXTURE,p,blur);
 COLOR=vec4(c.rgb,c.a*opacity);
}
