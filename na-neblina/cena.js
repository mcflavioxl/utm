/* A cena: um rio de mangue na neblina. Tudo é feito de "tubos" (cilindros de ponta redonda) num desenho só,
   mais a água e o céu. Coordenadas: x para a direita, y para cima, z para a frente (a canoa fica em z = 0). */
(function () {
'use strict';
const COMUM = `#version 300 es
precision highp float; precision highp int; uniform vec4 uCam, uCam2, uAmb; uniform vec4 uLuz; uniform vec4 uOn[4]; uniform vec4 uDia;
vec4 projeta(vec3 p){ vec3 q = p - uCam.xyz; float c = uCam2.x, s = uCam2.y, y = q.y * c + q.z * s, z = q.z * c - q.y * s; return vec4(q.x * uCam2.z, y * uCam2.w, (z - .3) / 160. * 2. * z - z, z); }
float h2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }`;
const NEVOA = `
vec3 ceuCor(float el){ vec3 noite = mix(vec3(.105,.115,.112), vec3(.028,.030,.031), clamp(el * 2.2, 0., 1.)), dia = mix(vec3(1.,.70,.34), vec3(.60,.20,.12), clamp(el * 2.4, 0., 1.)); return mix(noite * (1. + uAmb.y * 1.6), dia, uDia.x); }`;
const PAL = `const vec3 PAL[14] = vec3[14](vec3(.93,.90,.82), vec3(.62,.38,.24), vec3(.42,.25,.15), vec3(1.,.36,.10), vec3(.27,.45,.78), vec3(.52,.36,.20), vec3(.44,.45,.43), vec3(.25,.42,.24), vec3(1.,.76,.26), vec3(1.,.97,.88), vec3(.17,.18,.19), vec3(.30,.24,.17), vec3(.95,.74,.20), vec3(.80,.18,.10));`;
const VS = COMUM + `
in vec4 aG; in vec4 aA, aB, aC; out vec3 vN, vP; flat out vec4 vC;
void main(){ vec3 a = aA.xyz, b = aB.xyz, e = b - a; float L = length(e); e = L > 1e-4 ? e / L : vec3(0,1,0); vec3 u = normalize(abs(e.y) < .9 ? cross(e, vec3(0,1,0)) : cross(e, vec3(0,0,1))), w = cross(e, u);
  float r = mix(aA.w, aB.w, aG.z); vec3 n = u * aG.x + w * aG.y + e * aG.w; float rug = aC.w < 0. ? 1. + (h2(vec2(dot(floor(n * 2.3 + 9.), vec3(3.1, 7.7, 1.9)), -aC.w * 97.)) - .5) * .55 : 1.; vec3 o = n * r * rug; if (aC.w > 0.) o.z *= aC.w;
  vec3 p = mix(a, b, aG.z) + o; vP = p; vN = n; vC = aC; gl_Position = projeta(p); }`;
const FS = COMUM + PAL + NEVOA + `
in vec3 vN, vP; flat in vec4 vC; out vec4 o;
void main(){ int k = int(vC.x + .5); vec3 c = PAL[k]; float luz = vC.y, em = vC.z; vec3 N = normalize(vN); if (vC.w < 0.) N = normalize(cross(dFdx(vP), dFdy(vP))); vec3 V = normalize(uCam.xyz - vP); if (dot(N, V) < 0.) N = -N;
  float lua = max(0., dot(N, normalize(vec3(-.55, .8, -.35)))), borda = pow(1. - max(0., dot(N, V)), 2.2); vec3 dl = uLuz.xyz - vP; float ll = max(0., dot(N, normalize(dl))) * uLuz.w / (1. + dot(dl, dl) * .55);
  vec3 q = c * (.13 + lua * .55) * vec3(.88, .96, 1.) + c * vec3(1.,.72,.36) * ll + vec3(.62,.70,.68) * borda * .42 + c * .30 * pow(max(0., dot(N, V)), 1.5); float sol = max(0., dot(N, normalize(vec3(.1, .35, .9)))); q = mix(q, c * (.34 + lua * .3) + vec3(1.,.62,.28) * (borda * .85 + sol * .5), uDia.x);
  float ao = clamp(vP.y * 1.5 + .45, .3, 1.); q *= ao; float faces = .35 + .65 * lua; float vol = .10 + .95 * pow(lua, 1.3) + .25 * max(0., dot(N, normalize(vec3(uCam.x - vP.x, 1.5, -4.)))); vec3 som = mix(vec3(1.,.36,.10), vec3(1.,.78,.34), luz * vol) * (vol + borda * .55); q = mix(q, som * (.16 + c * .82), clamp(luz * 1.15, 0., 1.) * (1. - em) * (1. - uDia.x)); q = mix(q, c, em);
  float d = distance(vP.xz, vec2(uCam.x, 0.)); d = vP.z < 0. ? 0. : d; float f = exp(-pow(d / mix(uAmb.x, 70., uDia.x), 1.7)); f = max(f, max(luz * .97 * smoothstep(80., 30., vP.z), em * exp(-d / 60.))); vec3 fc = ceuCor(max(0., vP.y / 30.)); o = vec4(mix(fc, q, f), 1.); }`;
const VQ = COMUM + `
in vec2 aQ; out vec3 vP; void main(){ vec3 p = vec3(uCam.x + (aQ.x - .5) * 260., 0., mix(-4.8, 150., aQ.y * aQ.y)); vP = p; gl_Position = projeta(p); }`;
const FQ = COMUM + NEVOA + `
in vec3 vP; out vec4 o; uniform float uZ, uT; uniform vec4 uPe[14]; uniform vec4 uRio;
float onda(vec2 p){ float t = uT; return sin(p.y * .9 + t * 1.3 + sin(p.x * .7) * 1.1) * .5 + sin(p.y * 2.1 - p.x * 1.1 + t * 1.9) * .27 + sin(p.x * 2.7 + p.y * 1.3 - t * 1.6) * .2 + (n2(p * vec2(1.6, 3.4) + t * .35) - .5) * .9; }
void main(){ vec2 p = vP.xz + vec2(0., uZ); float d = distance(vP.xz, vec2(uCam.x, 0.)); if (vP.z < 0.) d *= .2; float a = 1. / (1. + d * .05), e = .06 + d * .012; float h = onda(p), hx = onda(p + vec2(e, 0.)) - h, hy = onda(p + vec2(0., e)) - h; vec3 N = normalize(vec3(-hx / e * .22 * a, 1., -hy / e * .22 * a)), V = normalize(uCam.xyz - vP);
  float fr = pow(1. - max(0., dot(N, V)), 3.); vec3 c = mix(vec3(.050,.066,.066), ceuCor(.12) * 1.15, .18 + fr * .75); vec3 L = normalize(vec3(uLuz.x * 0. - uCam.x * .0, 11., 90.) - vec3(vP.x, 0., vP.z)); float sp = pow(max(0., dot(reflect(-L, N), V)), 46.); c += mix(vec3(.75,.80,.74) * (.35 + uAmb.y * 1.4), vec3(1.,.74,.36) * 1.3, uDia.x) * sp * (.35 + .65 * exp(-abs(vP.x - uCam.x) * .12));
  float cr = smoothstep(.62, 1.15, h); c += vec3(.42,.47,.45) * cr * .42 * a * (1. - uDia.x * .6); vec2 q = vec2(vP.x - uRio.x, vP.z); // esteira da canoa
  float es = 0.; if (q.y < 1.7) { float ab = .42 + (1.7 - q.y) * .34; es = exp(-pow(abs(abs(q.x) - ab) * 4.2, 2.)) * .8 * smoothstep(-9., 1., q.y); } c += vec3(.72,.76,.70) * es * (.5 + .5 * n2(p * 5.)); c *= 1. - .62 * exp(-pow(abs(q.x) / .62, 4.) - pow(abs(q.y) / 2.1, 6.));
  float dl = distance(vP.xz, uLuz.xz); c += vec3(1.,.62,.24) * uLuz.w * exp(-dl * .75) * (.10 + max(0., h) * .30);
  float som = 0.; for (int i = 0; i < 14; i++) { vec4 R = uPe[i]; if (R.z <= 0.) continue; float k = distance(vP.xz, R.xy) - R.z; float an = exp(-pow(abs(k - .16 - .1 * sin(uT * 3. + R.x * 5.)) * 6., 2.)) + .5 * exp(-pow(abs(k - .62) * 5., 2.)); c += mix(vec3(.6,.66,.62), vec3(1.,.72,.28), R.w) * an * (.28 + R.w * .8); som = max(som, an * R.w); }
  float g = 0.; for (int i = 0; i < 4; i++) { vec4 R = uOn[i]; if (R.w <= 0.) continue; float k = distance(vP.xz, R.xy) - R.z; g += R.w * (exp(-k * k * 1.6) * 1.15 + .34 * exp(-abs(k + 1.9) * 1.5) + (k < 0. ? .10 * exp(k * .14) : 0.)); } c += vec3(1.,.50,.14) * g * (.55 + .55 * h);
  float f = exp(-pow(d / mix(uAmb.x * 1.25, 80., uDia.x), 1.6)); f = max(f, min(1., max(g * .9, som))); vec3 fc = ceuCor(0.); o = vec4(mix(fc * (.86 + .28 * n2(p * vec2(.16, .1) + uT * .1)), c, f), .5); }`;
const VC = `#version 300 es
in vec2 aQ; out vec2 vQ; void main(){ vQ = aQ; gl_Position = vec4(aQ * 2. - 1., .9999, 1.); }`;
const FC = COMUM + NEVOA + `
in vec2 vQ; out vec4 o; uniform vec4 uFa; uniform float uT, uAsp; uniform vec2 uHz;
void main(){ float x = (vQ.x - .5) * uAsp, y = vQ.y - uHz.x, el = max(0., y); vec3 c = ceuCor(el * 1.2); float ne = n2(vec2(x * 2.6 + uT * .05, y * 7. - uT * .02)) * .6 + n2(vec2(x * 6. - uT * .08, y * 15.)) * .4; c *= mix(.72 + ne * .62, 1., uDia.x * .8);
  vec2 d = vec2(x, vQ.y) - uFa.xy; float r = length(d), an = atan(d.y, abs(d.x)); float lado = sign(uFa.w) * sign(d.x); // facho do farol
  float larg = .045 + .05 * abs(uFa.w), fx = exp(-pow(abs(an - .03) / larg, 2.)) * exp(-r * 1.5) * (lado > 0. ? 1. : .4) * abs(uFa.w) * uFa.z; c += vec3(.95,.86,.62) * fx * (.42 + ne * .5) * (1. - uDia.x * .9); c += vec3(1.,.88,.60) * (exp(-r * 22.) * .7 + exp(-r * 6.) * .12) * uFa.z * (1. - uDia.x * .7);
  if (uDia.x > .01) { float s = distance(vec2(x, vQ.y), vec2(-.10, uHz.x + .035 + uDia.x * .07)); vec3 q = c + vec3(1.,.86,.5) * smoothstep(.075, .068, s) + vec3(1.,.5,.2) * exp(-s * 6.) * .5; // sol e morros com casa acesa
    for (int k = 0; k < 3; k++) { float fk = float(k), w = x * (2.2 - fk * .45) + fk * 3.7; float m = .040 + fk * -.010 + (sin(w * 1.7) * .5 + .5) * .060 + pow(sin(w * .9 + 1.) * .5 + .5, 3.) * .075 + n2(vec2(w * 9., fk)) * .010; if (y < m * 1.0) { vec3 mc = mix(vec3(.80,.40,.22), vec3(.40,.17,.11), fk * .5); mc = mix(vec3(.98,.66,.36), mc, smoothstep(-.012, .05, y)); vec2 g = vec2(x * 40. + floor(y * 58.) * .37, y * 58.); float ca = h2(floor(g) + fk * 7.), dentro = smoothstep(m, m - .012, y); vec2 fg = fract(g); if (k > 0) mc *= 1. + (h2(floor(g) + 3.) - .42) * .55 * dentro * step(.1, fg.x) * step(.12, fg.y); if (ca > .86 && k > 0 && fg.x > .35 && fg.x < .7 && fg.y > .3 && fg.y < .75) mc = vec3(1.,.93,.62); q = mc; } } c = mix(c, q, smoothstep(0., .6, uDia.x)); }
  o = vec4(c, .1); }`;
window.CENA = function (E) {
  const gl = E.gl; let pT, pQ, pC, vT, vQ, vC, inst, nT; const at = (p, n, t, s, o, d) => { const l = gl.getAttribLocation(p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, t, gl.FLOAT, false, s, o); if (d) gl.vertexAttribDivisor(l, 1); };
  const S = 14, prepara = () => { pT = E.prog(VS, FS); pQ = E.prog(VQ, FQ); pC = E.prog(VC, FC); const an = [[-1, 0, 0], [-.78, .62, 0], [-.4, .92, 0], [0, 1, 0], [0, 1, 1], [.4, .92, 1], [.78, .62, 1], [1, 0, 1]], v = []; const pt = (i, j) => { const [s, r, t] = an[j], a = i / S * 6.28318; v.push(Math.cos(a) * r, Math.sin(a) * r, t, s); }; for (let j = 0; j < an.length - 1; j++) for (let i = 0; i < S; i++) { pt(i, j); pt(i + 1, j); pt(i + 1, j + 1); pt(i, j); pt(i + 1, j + 1); pt(i, j + 1); } nT = v.length / 4;
    vT = gl.createVertexArray(); gl.bindVertexArray(vT); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); at(pT.p, 'aG', 4, 16, 0); inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); at(pT.p, 'aA', 4, 48, 0, 1); at(pT.p, 'aB', 4, 48, 16, 1); at(pT.p, 'aC', 4, 48, 32, 1);
    const q = [], K = 60; for (let i = 0; i < K; i++) q.push(0, i / K, 1, i / K, 1, (i + 1) / K, 0, i / K, 1, (i + 1) / K, 0, (i + 1) / K); vQ = gl.createVertexArray(); gl.bindVertexArray(vQ); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.STATIC_DRAW); at(pQ.p, 'aQ', 2, 8, 0); vQ.n = q.length / 2; vC = gl.createVertexArray(); gl.bindVertexArray(vC); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); at(pC.p, 'aQ', 2, 8, 0); gl.bindVertexArray(null); };
  prepara(); const B = new Float32Array(1400 * 12); let n = 0;
  // tubo: ponta a, raio; ponta b, raio; cor da paleta; luz do som; brilho próprio; achata (>0) ou pedra (<0)
  const T = (ax, ay, az, ra, bx, by, bz, rb, cor, luz = 0, em = 0, ac = 0) => { if (n >= 1400) return; const i = n++ * 12; B[i] = ax; B[i + 1] = ay; B[i + 2] = az; B[i + 3] = ra; B[i + 4] = bx; B[i + 5] = by; B[i + 6] = bz; B[i + 7] = rb; B[i + 8] = cor; B[i + 9] = luz; B[i + 10] = em; B[i + 11] = ac; };
  return { T, zera() { n = 0; }, prepara, desenha(o) {
    const c = o.cam; const uni = p => { const u = p.u; if (u.uCam) gl.uniform4f(u.uCam, c.x, c.y, c.z, 0); if (u.uCam2) gl.uniform4f(u.uCam2, Math.cos(c.p), Math.sin(c.p), c.f / c.asp, c.f); if (u.uAmb) gl.uniform4f(u.uAmb, o.vista, o.clarao, 0, 0); if (u.uLuz) gl.uniform4fv(u.uLuz, o.luz); if (u.uOn) gl.uniform4fv(u.uOn, o.ondas); if (u.uDia) gl.uniform4f(u.uDia, o.dia, 0, 0, 0); if (u.uT) gl.uniform1f(u.uT, o.t); if (u.uZ) gl.uniform1f(u.uZ, o.z); if (u.uPe) gl.uniform4fv(u.uPe, o.pedras); if (u.uRio) gl.uniform4f(u.uRio, o.x, 0, 0, 0); if (u.uFa) gl.uniform4fv(u.uFa, o.farol); if (u.uAsp) gl.uniform1f(u.uAsp, c.asp); if (u.uHz) gl.uniform2f(u.uHz, o.hor, 0); };
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(pC.p); uni(pC); gl.bindVertexArray(vC); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(pQ.p); uni(pQ); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLES, 0, vQ.n); gl.useProgram(pT.p); uni(pT); gl.bindVertexArray(vT); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, B.subarray(0, n * 12), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLES, 0, nT, n); gl.bindVertexArray(null); } };
};
})();
