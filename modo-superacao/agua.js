/* A água: um rio gravado em linhas, como xilogravura. As linhas são as linhas de corrente:
   elas se apertam na brecha, contornam o rejeito e se dividem na grade. Ler a água é ler a fase. */
(function () {
'use strict';
const MAXO = 7;
const FS = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes; uniform float uS, uB, uPL, uPPB, uPulso, uFluxo;
uniform vec4 uSw; uniform vec4 uAnel;
uniform float uK[${MAXO}]; uniform vec4 uP[${MAXO}]; uniform vec4 uQ[${MAXO}];
float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float vao(float x, float a, float z){ return clamp((x - a) / max(z - a, 1.), 0., 1.); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uS;
  float x = p.x, y = p.y;
  float rio = uB + (uPL - y) / uPPB;              // que batida da faixa este pedaço de rio é
  float ry = rio * uPPB;
  float rasgo = rio + (n(vec2(x * .05, 3.)) - .5) * .5 + (n(vec2(x * .31, 9.)) - .5) * .12;
  float claro = 1. - step(46., rasgo) + step(78.5, rasgo) - step(94., rasgo) + step(158., rasgo) - step(190., rasgo);
  // corrente
  float sx = x;
  vec2 d = vec2(x - uSw.x, y - uPL); d /= vec2(uSw.y + 8., uSw.z + 8.);
  float q = dot(d, d); sx = mix(sx, uSw.x + (sx - uSw.x) * (1. - min(1., 1. / max(q, 1e-3))), uSw.w);
  float da = distance(vec2(x, y), vec2(uAnel.x, uPL)) - uAnel.y; sx += uAnel.z * 16. * exp(-da * da / 300.) * sign(x - uAnel.x);
  for (int i = 0; i < ${MAXO}; i++){
    float k = uK[i]; if (k < .5) continue; vec4 P = uP[i], Q = uQ[i]; float dy = y - P.x;
    if (k < 1.5){ float w = exp(-dy * dy / 3400.); if (abs(dy) < 17.) w = 1.;
      float u = vao(x, P.y, P.z); if (Q.w > 1.5) u += vao(x, P.w, Q.x); if (Q.w > 2.5) u += vao(x, Q.y, Q.z);
      sx = mix(sx, u / Q.w * 360., w); }
    else if (k < 2.5){ float w = exp(-dy * dy / 1500.); float c = floor(x / 45.), f = x / 45. - c; sx = mix(sx, (c + smoothstep(.16, .84, f)) * 45., w); }
    else if (k < 3.5){ vec2 e = vec2(x - P.y, dy) / (P.z + 4.); float r2 = dot(e, e); sx = P.y + (sx - P.y) * (1. - min(1., 1. / max(r2, 1e-3))); }
  }
  float g0 = 23. / 360. / uS;
  float v = sx / 360. * 23. + (n(vec2(x * .011, ry * .0065)) - .5) * 2.6 + (n(vec2(x * .03 + 40., ry * .017)) - .5) * .5;
  float g = max(fwidth(v), 1e-5);
  float dist = abs(fract(v) - .5) / g / uS;
  float veia = n(vec2(floor(v) * 7.3, (ry + uFluxo) * .021)) * .7 + n(vec2(floor(v) * 3.1 + 50., (ry + uFluxo) * .06)) * .3;
  float esp = mix(-.6, 2.5, smoothstep(.25, .85, veia)) + uPulso * .55;
  float linha = smoothstep(esp + .55, esp - .55, dist) * smoothstep(.06, .3, g / g0);
  vec3 basalto = vec3(.055, .047, .043), papel = vec3(.937, .922, .886);
  vec3 fundo = mix(basalto, papel, claro), tinta = mix(papel, basalto, claro);
  float forca = mix(.50, .62, claro) + uPulso * .1;
  vec3 c = mix(fundo, tinta, linha * forca);
  // margens talhadas
  float mg = 5. + 7. * n(vec2(ry * .06, x < 180. ? 1. : 8.)) + 3. * n(vec2(ry * .3, 4.));
  float beira = min(x, 360. - x);
  c = mix(c, tinta, smoothstep(mg + .6, mg - .6, beira));
  // grão de xerox
  c += (h(floor(gl_FragCoord.xy / 1.5) + floor(uB * 4.)) - .5) * .05;
  gl_FragColor = vec4(c, 1.);
}`;
window.AGUA = function (cv) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  let U, pr;
  const prepara = () => {
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const k of ['uRes', 'uS', 'uB', 'uPL', 'uPPB', 'uPulso', 'uFluxo', 'uSw', 'uAnel', 'uK', 'uP', 'uQ']) U[k] = gl.getUniformLocation(pr, k);
  };
  try { prepara(); } catch (e) { console.warn(e.message); return null; }
  let perdido = false;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido = true; });
  cv.addEventListener('webglcontextrestored', () => { prepara(); perdido = false; });
  const K = new Float32Array(MAXO), P = new Float32Array(MAXO * 4), Q = new Float32Array(MAXO * 4);
  return function desenha(o) {
    if (perdido) return;
    gl.viewport(0, 0, cv.width, cv.height);
    K.fill(0); P.fill(0); Q.fill(0);
    o.obj.slice(0, MAXO).forEach((e, i) => { K[i] = e.k; P.set(e.p, i * 4); if (e.q) Q.set(e.q, i * 4); });
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uS, cv.width / 360); gl.uniform1f(U.uB, o.b); gl.uniform1f(U.uPL, o.pl); gl.uniform1f(U.uPPB, o.ppb);
    gl.uniform1f(U.uPulso, o.pulso); gl.uniform1f(U.uFluxo, o.b * o.ppb * .4); gl.uniform4fv(U.uSw, o.sw); gl.uniform4fv(U.uAnel, o.anel);
    gl.uniform1fv(U.uK, K); gl.uniform4fv(U.uP, P); gl.uniform4fv(U.uQ, Q); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
};
})();
