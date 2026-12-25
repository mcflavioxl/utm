/* ASCII de contorno. A cena 3D é desenhada pequena (4 x 6 pontos por letra); cada letra da tela é escolhida
   comparando a FORMA daquele pedaço (6 regiões) com a forma de cada caractere, e não só o claro e escuro.
   A água, onde não há contorno, é escrita com a letra da música. */
(function () {
'use strict';
const VT = `#version 300 es
in vec2 aQ; void main(){ gl_Position = vec4(aQ * 2. - 1., 0., 1.); }`;
const FM = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uC, uL; uniform vec4 uG[192]; uniform int uN; uniform vec2 uGr; uniform float uT, uZ; out vec4 o;
uniform int uRa[16]; float ha(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
float lu(vec3 c){ return dot(c, vec3(.35, .52, .13)); }
void main(){ vec2 cel = floor(gl_FragCoord.xy), px = 1. / (uGr * vec2(4., 6.)), b = cel * vec2(4., 6.); vec4 s[6]; float v[6]; float mx = 0., mn = 9., ag = 0.; vec3 cor = vec3(0); float pw = 0.;
  for (int i = 0; i < 6; i++){ vec2 p = b + vec2(float(i % 2) * 2. + 1., 5. - float(i / 2) * 2.); s[i] = texture(uC, p * px); v[i] = lu(s[i].rgb); mx = max(mx, v[i]); mn = min(mn, v[i]); ag += s[i].a / 6.; }
  float am = 0.; for (int i = 0; i < 6; i++) am = max(am, s[i].a); bool misto = am > .9 && ag < .97; mx = 0.; mn = 9.; // beira de objeto: o fundo sai da conta e o contorno fica limpo
  for (int i = 0; i < 6; i++){ float k = misto ? smoothstep(.55, .95, s[i].a) : 1.; v[i] *= k; if (misto && k > .5) v[i] = max(v[i], .055); mx = max(mx, v[i]); mn = min(mn, v[i]); float w = pow(v[i], 2.) + 1e-5; cor += s[i].rgb * w; pw += w; }
  cor /= pw; float viz = 0.; float vz = 0.; for (int k = 0; k < 4; k++){ vec2 d = k == 0 ? vec2(4., 0.) : k == 1 ? vec2(-4., 0.) : k == 2 ? vec2(0., 6.) : vec2(0., -6.); vec4 q = texture(uC, (b + vec2(2., 3.) + d) * px); vz = max(vz, lu(q.rgb) * (am > .9 ? step(.9, q.a) : 1.)); viz = max(viz, q.a); }
  float halo = am < .9 && viz > .9 ? .38 : 1.; cor *= halo; mx *= halo; mn *= halo;
  int m = 0; float lin = uGr.y - 1. - cel.y;
  if (am < .9 && ag > .3 && mx - mn < .10 + mx * .25) { // água sem contorno: letra da faixa
    if (mx > .012) { int k = int(mod(cel.x + lin * 61. + floor(uT) , float(textureSize(uL, 0).x))); m = int(texelFetch(uL, ivec2(k, 0), 0).r * 255. + .5); } }
  else if (am < .9 && mx - mn < .06 + mx * .2 || am > .9 && !misto && mx - mn < mx * .13) { float q = clamp(pow(mx, .72) * 1.15 + (ha(cel) - .5) * .10, 0., .999); m = uRa[int(q * 16.)]; } // liso: rampa de densidade
  else { float topo = max(mx, vz * .8); float al = clamp(pow(mx, .62) * 1.18, 0., 1.), mel = 1e9; for (int i = 0; i < 6; i++) v[i] = pow(clamp(v[i] / max(topo, 1e-3), 0., 1.), 1.75) * al;
    for (int g = 0; g < uN; g++){ vec3 a = uG[g * 2].xyz, c = uG[g * 2 + 1].xyz; vec3 e = a - vec3(v[0], v[1], v[2]), f = c - vec3(v[3], v[4], v[5]); float d = dot(e, e) + dot(f, f); if (d < mel){ mel = d; m = g; } } }
  float br = lu(cor); cor *= (br > 0. ? pow(br, .8) / br : 1.) * 1.12; o = vec4(min(cor, 1.), float(m) / 255.); }`;
const FF = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uM, uA; uniform ivec2 uCel; uniform int uCols, uRows; out vec4 o;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), c = p / uCel, r = p - c * uCel; vec4 m = texelFetch(uM, c, 0); int g = int(m.a * 255. + .5); float t = texelFetch(uA, ivec2(g * uCel.x + r.x, uCel.y - 1 - r.y), 0).r; vec3 f = vec3(.040,.036,.034) + m.rgb * .27; o = vec4(mix(f, min(m.rgb * 1.32 + .03, 1.), t), 1.); }`;
window.ASCII = function (cv, verso) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'aQ'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  const LET = []; for (let i = 32; i < 127; i++) LET.push(String.fromCharCode(i)); // 95 caracteres do teclado
  const rampa = new Int32Array([...' ..-:;=+*icoahk#'].slice(0, 16).map(c => Math.max(0, LET.indexOf(c)))); const E = { gl, prog, cols: 0, rows: 0 }; let pm, pf, tri, fb, tc, rb, fm, tm, atlas, letra, forma = null;
  const tex = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
  E.prepara = () => { pm = prog(VT, FM); pf = prog(VT, FF); tri = gl.createVertexArray(); gl.bindVertexArray(tri); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); atlas = tex(gl.NEAREST); letra = tex(gl.NEAREST);
    const s = verso.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = Math.max(0, LET.indexOf(s[i])); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, a.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, a); fb = gl.createFramebuffer(); fm = gl.createFramebuffer(); };
  E.mede = (cw, ch, cols, rows) => { // cw x ch = tamanho da letra em pontos físicos: nada é esticado
    E.cw = cw; E.ch = ch; E.cols = cols; E.rows = rows; const c = document.createElement('canvas'); c.width = cw * LET.length; c.height = ch; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, ch); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${ch * .98}px "Plex", "IBM Plex Mono", ui-monospace, Menlo, monospace`; LET.forEach((l, i) => { x.save(); x.beginPath(); x.rect(i * cw, 0, cw, ch); x.clip(); x.fillText(l, i * cw + cw / 2, ch * .53); x.restore(); });
    const d = x.getImageData(0, 0, c.width, ch).data, r = new Uint8Array(c.width * ch); for (let i = 0; i < r.length; i++) r[i] = Math.min(255, Math.pow(d[i * 4] / 255, .8) * 255); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, c.width, ch, 0, gl.RED, gl.UNSIGNED_BYTE, r);
    const V = LET.map((_, i) => { const v = [0, 0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0, 0]; for (let y = 0; y < ch; y++) for (let k = 0; k < cw; k++) { const q = Math.min(2, Math.floor(y / ch * 3)) * 2 + (k < cw / 2 ? 0 : 1); v[q] += r[y * c.width + i * cw + k] / 255; n[q]++; } return v.map((a, k) => a / n[k]); }), mx = Math.max(...V.flat()); forma = new Float32Array(LET.length * 8); V.forEach((v, i) => { for (let k = 0; k < 3; k++) { forma[i * 8 + k] = v[k] / mx; forma[i * 8 + 4 + k] = v[k + 3] / mx; } });
    const W = cols * 4, H = rows * 6; tc = tc || tex(gl.LINEAR); gl.bindTexture(gl.TEXTURE_2D, tc); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); rb = rb || gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tc, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    tm = tm || tex(gl.NEAREST); gl.bindTexture(gl.TEXTURE_2D, tm); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fm); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tm, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); };
  E.perde = () => { tc = rb = tm = null; };
  E.abre = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, E.cols * 4, E.rows * 6); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };
  E.escreve = t => { gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(tri); gl.bindFramebuffer(gl.FRAMEBUFFER, fm); gl.viewport(0, 0, E.cols, E.rows); gl.useProgram(pm.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tc); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, letra); gl.uniform1i(pm.u.uC, 0); gl.uniform1i(pm.u.uL, 1); gl.uniform4fv(pm.u.uG, forma); gl.uniform1i(pm.u.uN, LET.length); gl.uniform1iv(pm.u.uRa, rampa); gl.uniform2f(pm.u.uGr, E.cols, E.rows); gl.uniform1f(pm.u.uT, t); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pf.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tm); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(pf.u.uM, 0); gl.uniform1i(pf.u.uA, 1); gl.uniform2i(pf.u.uCel, E.cw, E.ch); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  try { E.prepara(); } catch (e) { console.warn(e.message); return null; } return E;
};
})();
