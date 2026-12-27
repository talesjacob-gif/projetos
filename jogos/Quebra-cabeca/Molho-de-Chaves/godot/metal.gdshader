shader_type spatial;
render_mode unshaded, cull_disabled;
uniform vec4 metal : source_color;
uniform bool chave = false;
uniform float luz = 0.;
void fragment(){
	vec3 n = normalize(NORMAL);
	vec3 r = reflect(vec3(0.,0.,-1.),n);
	float l = dot(n,normalize(vec3(-0.55,0.8,0.65)));
	float a = dot(r,normalize(vec3(-0.55,0.8,0.65)));
	float b = dot(r,normalize(vec3(0.85,-0.18,0.5)));
	float faixa = exp(-32.*pow(abs(r.y+0.12*r.x-0.48),2.));
	float borda = pow(max(0.,1.-abs(n.z)),3.);
	vec3 cor = metal.rgb*(.28+.42*max(0.,l)+.33*n.z+.19*r.y+.31*faixa);
	cor += vec3(1.,.87,.66)*(.7*pow(max(0.,a),16.)+.34*faixa+.22*pow(max(0.,b),9.)+.33*borda);
	if (chave) {
		// Reflexo comprido na haste e sombra gravada pelo Blender.
		float reflexo = exp(-35. * pow(abs(r.x + .36), 2.));
		cor += metal.rgb * .15 + vec3(.62, .49, .27) * reflexo * max(n.z, 0.);
		cor *= mix(.52, 1., COLOR.r);
	}
	ALBEDO = cor + luz*vec3(.47,.35,.15);
}
