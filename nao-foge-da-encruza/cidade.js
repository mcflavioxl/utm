/* A cidade: casas em 3D sem biblioteca (WebGL2, um desenho só para todas as casas).
   Uma textura pequena guarda o estado: rastro nas ruas, luz e lata nas quadras. */
(function () {
'use strict';
const { C, sorte } = REGRA, W = C.W, H = C.H;
const COMUM = `#version 300 es
precision highp float; precision highp int;
uniform vec4 uCam; uniform vec4 uCam2; uniform float uH;
vec4 projeta(vec3 p){ float X = p.x - ${(W / 2).toFixed(1)}, Z = p.z - ${(H / 2).toFixed(1)}; float d = uCam.x - Z * uCam2.y - p.y * uCam2.x, v = -Z * uCam2.x + p.y * uCam2.y;
  return vec4((2. * uCam.z / 360. - 1.) * d + 2. * uCam.y * X / 360., (1. - 2. * uCam.w / uH) * d + 2. * uCam.y * v / uH, ((d - 6.) / 24. * 2. - 1.) * d, d); }`;
const VS = COMUM + `
in vec3 aP, aN; in vec4 aA, aB; in vec3 aI; uniform sampler2D uD; uniform float uPulso;
out vec3 vL, vN; out vec4 vI; flat out vec3 vDim;
void main(){ int q = int(aI.y + .5); vec4 D = aI.y < 0. ? vec4(0) : texelFetch(uD, ivec2(q % ${W}, q / ${W}), 0); float luz = D.b;
  float pulo = luz * (1. - luz) * 4.; vec3 dim = vec3(aA.w, aB.x * (1. + luz * .28 + pulo * .7 + luz * uPulso * .05), aB.y);
  vec3 p = vec3(aA.x, aA.y * (1. + luz * .28 + pulo * .7 + luz * uPulso * .05), aA.z) + aP * dim; vL = aP; vN = aN; vDim = dim; vI = vec4(aI.x, luz, aI.z, D.a); gl_Position = projeta(p); }`;
const FS = `#version 300 es
precision highp float; in vec3 vL, vN; in vec4 vI; flat in vec3 vDim; out vec4 cor; uniform float uVeu, uT;
float h(float a){ return fract(sin(a * 91.17) * 4753.31); }
void main(){ float s = vI.x, luz = smoothstep(.15, .75, vI.y); bool topo = vN.y > .5; float leste = abs(vN.x);
  vec3 bas = vec3(.055,.047,.043), pap = vec3(.937,.922,.886), mag = vec3(1.,.353,.122), fun = vec3(.847,.196,.11), amb = vec3(1.,.76,.24), vin = vec3(.43,.10,.07);
  vec3 ac = s < .34 ? mag : s < .6 ? fun : s < .78 ? vec3(1.,.5,.16) : s < .9 ? pap : amb; vec3 ap = mix(vec3(.20,.185,.17), vec3(.37,.345,.315), h(s * 7.));
  vec2 u = topo ? vL.xz * vDim.xz : (leste > .5 ? vec2(vL.z * vDim.z, vL.y * vDim.y) : vec2(vL.x * vDim.x, vL.y * vDim.y)); vec2 t = topo ? vDim.xz : (leste > .5 ? vec2(vDim.z, vDim.y) : vec2(vDim.x, vDim.y));
  vec2 b2 = min(u, t - u); float b = min(b2.x, b2.y); vec3 c;
  if (vI.z > 2.5) { c = topo ? bas : mix(vec3(.10,.09,.082), bas, step(.5, fract(vL.y * 5. + vL.x * 9.))); }
  else if (topo) { c = mix(ap, ac, luz); if (vI.z > .5) c = mix(vec3(.26,.24,.22), pap, luz); else { float li = step(.5, fract((h(s) > .5 ? u.x : u.y) * 14.)); c *= 1. - li * .1; } c = mix(c, bas, step(b, .018)); }
  else { c = mix(ap * .42, mix(vin, fun * .62, h(s * 3.)), luz); if (leste > .5) c *= .72; if (vI.z < .5) { vec2 g = u / vec2(.105, .125); vec2 f = fract(g); float jan = step(.26, f.x) * step(f.x, .74) * step(.3, f.y) * step(f.y, .78) * step(.03, b); float id = h(s * 13. + floor(g.x) * 3.1 + floor(g.y) * 7.7 + leste); c = mix(c, mix(vec3(.30,.28,.25) * step(.9, id), mix(amb, vec3(1.,.95,.8), id) * step(.28, id), luz), jan); } c = mix(c, bas, step(b, .013)); }
  c = mix(c, vec3(dot(c, vec3(.3,.6,.1))) * .8, vI.w * .9); cor = vec4(c * (1. - uVeu), 1.); }`;
const VC = COMUM + `
in vec2 aQ; out vec2 vP; void main(){ vec2 p = mix(vec2(-.42), vec2(${W}.42, ${H}.42), aQ); vP = p; gl_Position = projeta(vec3(p.x, 0., p.y)); }`;
const FC = `#version 300 es
precision highp float; in vec2 vP; out vec4 cor; uniform sampler2D uD; uniform float uVeu, uT, uPulso; uniform vec4 uCab; uniform vec3 uOnda; uniform float uQuente;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4377.5); }
void main(){ vec3 bas = vec3(.055,.047,.043), pap = vec3(.937,.922,.886), mag = vec3(1.,.353,.122), amb = vec3(1.,.76,.24);
  vec2 p = vP, r = floor(p + .5), d = abs(p - r); ivec2 q = ivec2(floor(p)); bool den = p.x > 0. && p.y > 0. && p.x < ${W}. && p.y < ${H}.;
  float rua = min(d.x, d.y); vec4 Q = den ? texelFetch(uD, q, 0) : vec4(0); float luz = smoothstep(.1, .8, Q.b);
  vec3 c = vec3(.085,.075,.069); float px = fwidth(p.x) + fwidth(p.y);
  if (rua > .15) { c = mix(vec3(.13,.12,.11), vec3(.36,.10,.05), luz); if (!den) c = vec3(.07,.062,.057); }
  c = mix(c, mix(vec3(.42,.39,.36), mag, luz), (1. - smoothstep(px * .4, px * .9, abs(rua - .155))) * (den ? 1. : .35));   // meio-fio
  float ao = d.y < d.x ? p.x : p.y; if (rua < .013 && min(max(d.x, d.y), 1.) > .17) c = mix(c, vec3(.46,.43,.40), step(.5, fract(ao * 5.)));   // faixa tracejada
  // rastro
  float ax = 0.; if (d.y < .16 && p.x > 0. && p.x < ${W}.) ax = max(ax, texelFetch(uD, ivec2(floor(p.x), r.y), 0).r * (1. - smoothstep(.05, .05 + px, d.y))); if (d.x < .16 && p.y > 0. && p.y < ${H}.) ax = max(ax, texelFetch(uD, ivec2(r.x, floor(p.y)), 0).g * (1. - smoothstep(.05, .05 + px, d.x)));
  vec2 a = uCab.xy, b = uCab.zw, ba = b - a; float ls = max(dot(ba, ba), 1e-6), hh = clamp(dot(p - a, ba) / ls, 0., 1.); float dc = distance(p, a + ba * hh); ax = max(ax, uQuente * (1. - smoothstep(.05, .05 + px, dc)));
  float br = 0.; if (d.y < .4 && p.x > 0. && p.x < ${W}.) br = max(br, texelFetch(uD, ivec2(floor(p.x), r.y), 0).r * exp(-d.y * d.y * 90.)); if (d.x < .4 && p.y > 0. && p.y < ${H}.) br = max(br, texelFetch(uD, ivec2(r.x, floor(p.y)), 0).g * exp(-d.x * d.x * 90.)); br = max(br, uQuente * exp(-dc * dc * 90.));
  c += mag * br * (.35 + .25 * uPulso); c = mix(c, mix(mag, vec3(1.,.95,.8), .35 + .4 * uPulso), min(ax, 1.));
  float o = distance(p, uOnda.xy) - uOnda.z; c += amb * exp(-o * o * 14.) * max(0., 1. - uOnda.z / 5.) * .7;
  vec2 bd = min(p + .42, vec2(${W}.42, ${H}.42) - p); float bb = min(bd.x, bd.y); c = mix(c, pap, step(bb, .03) * .55); c += (h(floor(gl_FragCoord.xy / 1.5)) - .5) * .035; cor = vec4(c * (1. - uVeu), 1.); }`;
window.CIDADE = function (cv) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const pr = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), u = {}; for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  let casa, chao, vC, vS, inst, tex, nI = 0, sem = 0, perdido = false;
  const at = (p, n, t, s, o, d) => { const l = gl.getAttribLocation(p, n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, t, gl.FLOAT, false, s, o); if (d) gl.vertexAttribDivisor(l, 1); };
  const prepara = () => {
    casa = pr(VS, FS); chao = pr(VC, FC); const v = []; const face = (n, a, b, c, d) => { for (const q of [a, b, c, a, c, d]) v.push(...q, ...n); };
    face([0, 1, 0], [0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]); face([0, 0, 1], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]); face([1, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]); face([-1, 0, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]);
    vC = gl.createVertexArray(); gl.bindVertexArray(vC); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); at(casa.p, 'aP', 3, 24, 0); at(casa.p, 'aN', 3, 24, 12);
    inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); at(casa.p, 'aA', 4, 36, 0, 1); at(casa.p, 'aB', 2, 36, 16, 1); at(casa.p, 'aI', 3, 36, 24, 1);
    vS = gl.createVertexArray(); gl.bindVertexArray(vS); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW); at(chao.p, 'aQ', 2, 8, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
  };
  const ergue = s => { // casas de um bairro: cada quadra é repartida até virar lote
    sem = s; const R = sorte(s * 131 + 7), L = []; const poe = (x, y, z, w, h, d, sd, q, t) => L.push(x, y, z, w, h, d, sd, q, t);
    const corta = (x, z, w, d, n, q) => { if (n && Math.max(w, d) > .27) { const f = .4 + R() * .2; if (w > d) { corta(x, z, w * f, d, n - 1, q); corta(x + w * f, z, w * (1 - f), d, n - 1, q); } else { corta(x, z, w, d * f, n - 1, q); corta(x, z + d * f, w, d * (1 - f), n - 1, q); } return; }
      if (R() < .07) return; const h = .15 + R() * R() * .5, m = .013, sd = R(); poe(x + m, 0, z + m, w - 2 * m, h, d - 2 * m, sd, q, 0); if (R() < .4 && w > .16 && d > .16) { const a = .07 + R() * .03; poe(x + w * (.2 + R() * .3), h, z + d * (.2 + R() * .3), a, .07, a, R(), q, 1); } else if (R() < .3) poe(x + m + w * .1, h, z + m + d * .1, w * .5, .1, d * .6, R(), q, 0); };
    for (let q = 0; q < W * H; q++) corta(q % W + .18, Math.floor(q / W) + .18, .64, .64, 2 + (R() < .35 ? 1 : 0), q);
    poe(-.42, -.75, -.42, W + .84, .74, H + .84, .5, -1, 3); nI = L.length / 9; gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW);
  };
  try { prepara(); } catch (e) { console.warn(e.message); return null; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido = true; }); cv.addEventListener('webglcontextrestored', () => { prepara(); ergue(sem); perdido = false; });
  const D = new Uint8Array(8 * (H + 1) * 4);
  return { ergue, desenha(o) {
    if (perdido) return; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (o.veu >= .995) return; gl.enable(gl.DEPTH_TEST);
    for (let z = 0; z <= H; z++) for (let x = 0; x < 8; x++) { const i = (z * 8 + x) * 4, q = z * W + x; D[i] = (o.rh[z * 8 + x] || 0) * 255; D[i + 1] = (o.rv[z * 8 + x] || 0) * 255; D[i + 2] = x < W && z < H ? o.luz[q] * 255 : 0; D[i + 3] = x < W && z < H && o.lata[q] ? 255 : 0; }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 8, H + 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, D);
    for (const k of [chao, casa]) { gl.useProgram(k.p); const u = k.u; gl.uniform4f(u.uCam, o.cam.D, o.cam.F, o.cam.x, o.cam.y); gl.uniform4f(u.uCam2, o.cam.c, o.cam.s, 0, 0); gl.uniform1f(u.uH, o.H); gl.uniform1i(u.uD, 0); gl.uniform1f(u.uVeu, o.veu); if (u.uPulso) gl.uniform1f(u.uPulso, o.pulso); if (u.uT) gl.uniform1f(u.uT, o.t); if (u.uCab) { gl.uniform4fv(u.uCab, o.cab); gl.uniform3fv(u.uOnda, o.onda); gl.uniform1f(u.uQuente, o.quente); }
      if (k === chao) { gl.bindVertexArray(vS); gl.drawArrays(gl.TRIANGLES, 0, 6); } else { gl.bindVertexArray(vC); gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, nI); } }
  } };
};
})();
