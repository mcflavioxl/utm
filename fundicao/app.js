// FUNDIÇÃO.EXE — interface
import * as T from './motor/tipo.js';
import * as K from './motor/compositor.js';
import { imageData, PAPEL_BRANCO, PAPEL_CREME } from './motor/folha.js';
import { png, pdf, zip, reduz } from './motor/exporta.js';
import { geraFrase, temasDe } from './dados/gerador.js';
import { TEMAS } from './dados/frases.js';
import { rng, sementeNova } from './motor/semente.js';

const $ = (id) => document.getElementById(id);
const CHAVE = 'fundicao-exe-v1';
const quadro = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0)));
const movel = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));

const TIPOS = { todos: 'todas', figura: 'figuras', multidao: 'multidão', vulcao: 'vulcões', ceu: 'céu', micro: 'microscópio', instrumento: 'objetos', diagrama: 'diagramas', flor: 'flores', paisagem: 'paisagens', ruina: 'ruínas' };

// ---------- estado ----------
const E = Object.assign({
  prop: null, fixas: [], rod: { ...K.RODAPE_PADRAO }, papel: 'branco', folha: 'A4', versao: 'cor', vista: 'cor', formato: 'cartaz',
  filtroFonte: 'todas', filtroTema: null, filtroTipo: 'todos', slot: 0,
}, ler());
function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
function salva() {
  try {
    const { prop, fixas, rod, papel, folha, versao, filtroFonte, formato } = E;
    const p = prop ? { ...prop, artes: prop.artes.map((id) => (id && id.startsWith('imp-') ? null : id)) } : null;
    localStorage.setItem(CHAVE, JSON.stringify({ prop: p, fixas: fixas.map((id) => (id && id.startsWith('imp-') ? null : id)), rod, papel, folha, versao, filtroFonte, formato }));
  } catch (e) { /* armazenamento indisponível: segue sem lembrar */ }
}
const papelRGB = () => (E.papel === 'creme' ? PAPEL_CREME : PAPEL_BRANCO);
const estiloAtual = () => K.estiloPorId(E.prop.estilo);
const paletaAtual = () => K.paletaPorId(E.prop && E.prop.paleta);
const familiaAtual = () => paletaAtual().familia;
const formatoAtual = () => K.formatoPorId(E.formato);
const ehRede = () => !!formatoAtual().px;

// ---------- desenho da prévia ----------
let geracao = 0;
async function previa() {
  const meu = ++geracao;
  $('fundindo').hidden = false;
  await quadro();
  const cv = $('tela');
  const larg = Math.min(560, (cv.getBoundingClientRect().width || 420)) * Math.min(2, window.devicePixelRatio || 1);
  const dpi = Math.max(40, Math.min(115, larg / (210 / 25.4)));
  try {
    const f = await K.desenha(E.prop, { dpi, pb: E.vista === 'pb', rod: E.rod, formato: E.formato });
    if (meu !== geracao) return;
    const comp = f.compoe(E.vista === 'pb' ? { papel: papelRGB() } : K.opcoesCompor(paletaAtual(), papelRGB()));
    cv.width = comp.w; cv.height = comp.h;
    cv.getContext('2d').putImageData(imageData(comp), 0, 0);
  } catch (e) {
    console.error(e);
    $('legenda').textContent = 'Não consegui desenhar: ' + e.message;
  }
  if (meu === geracao) $('fundindo').hidden = true;
  legenda(); marcaAtuais(); salva();
}

function origemFrase(fr) {
  if (fr.faixa && K.FAIXAS[fr.faixa]) { const f = K.FAIXAS[fr.faixa]; return `verso da faixa ${f.n} · ${f.nome}`; }
  return fr.gerada ? 'frase gerada' : 'frase nova (não é letra do EP)';
}
function legenda() {
  const est = estiloAtual();
  let artes = E.prop.artes.filter(Boolean).map((id) => K.metaDe(id)).filter(Boolean);
  // Esqueleto: só entra gravura onde a foto tinha imagem
  if (est.id === 'molde') { const L = K.moldeAtual() && K.moldeAtual().layout; artes = artes.slice(0, L ? Math.min(2, L.imagens.length) : artes.length); }
  const cred = artes.map((m) => `${m.titulo || m.obra} (${m.autor}, ${m.ano})`).join(' + ');
  const pal = paletaAtual();
  const fm = formatoAtual();
  $('legenda').innerHTML = `<b>${est.nome}</b>${pal.id !== 'magma' ? ' · paleta ' + pal.nome : ''}${fm.px ? ' · ' + fm.nome.toLowerCase() + ' ' + fm.px.join(' × ') : ''} · ${origemFrase(E.prop.frase)}${cred ? ' · ' + esc(cred) : ''}`;
}
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- trocas ----------
function nova({ frase, estilo, semente, manterArtes = false } = {}) {
  const est = estilo || E.prop?.estilo;
  const papeis = K.estiloPorId(est || 'fundicao').papeis.length;
  const fixas = E.fixas.slice(0, papeis);
  const artes = manterArtes && E.prop && E.prop.estilo === est ? E.prop.artes.slice() : fixas;
  E.prop = K.proposta({ frase: frase || E.prop?.frase, estilo: est, artes, semente: semente || sementeNova(), paleta: E.prop?.paleta });
  $('txFrase').value = E.prop.frase.t;
  notaFrase();
  previa(); desenhaSlots();
}
function sortearTudo() {
  E.fixas = [];
  const r = rng(sementeNova());
  const lista = frasesFiltradas();
  const fr = r.de(lista.length ? lista : K.FRASES);
  const fam = E.prop ? familiaAtual() : 'magma';
  const estilo = fam === 'molde' ? K.estiloDoMolde(r) : undefined;
  E.prop = K.proposta({ frase: fr, estilo, semente: sementeNova(), paleta: K.sorteiaPaleta(fam, E.prop && E.prop.paleta) });
  $('txFrase').value = E.prop.frase.t; notaFrase();
  previa(); desenhaSlots(); desenhaCores();
}
function notaFrase() {
  const fr = E.prop.frase;
  $('notaFrase').textContent = fr.faixa ? `Verso do EP: ${origemFrase(fr).replace('verso da ', '')}. O cabeçalho mostra a faixa e o BPM.`
    : fr.gerada ? 'Frase gerada agora pelo app. Edite à vontade.' : 'Frase nova escrita para cartaz (não é letra do EP).';
}

// ---------- cor: família e paleta ----------
function desenhaCores() {
  const fam = $('optFamilia'); fam.innerHTML = '';
  for (const fa of K.FAMILIAS) {
    if (fa.id === 'molde' && !K.temMolde()) continue;
    const b = document.createElement('button'); b.textContent = fa.nome.toUpperCase(); b.title = fa.desc;
    b.setAttribute('aria-pressed', String(fa.id === familiaAtual()));
    b.onclick = () => {
      if (fa.id === familiaAtual()) return;
      const paleta = { cyber: 'neon', magma: 'magma', ciano: 'prussia' }[fa.id] || K.sorteiaPaleta(fa.id, null);
      E.prop = { ...E.prop, paleta }; desenhaCores(); previa();
    };
    fam.appendChild(b);
  }
  const box = $('optPaleta'); box.innerHTML = '';
  const lista = K.paletasDa(familiaAtual());
  box.hidden = lista.length < 2 && familiaAtual() !== 'molde';
  for (const p of lista) {
    const a = K.amostra(p, papelRGB());
    const b = document.createElement('button'); b.className = 'paleta';
    b.setAttribute('aria-label', `${p.nome}: ${p.desc}`); b.title = p.desc;
    b.setAttribute('aria-pressed', String(p.id === paletaAtual().id));
    b.innerHTML = `<i style="background: radial-gradient(circle at 36% 50%, ${a.c1} 0 26%, transparent 27%), radial-gradient(circle at 64% 50%, ${a.c2} 0 26%, transparent 27%), ${a.fundo}"></i><span>${esc(p.nome)}</span>`;
    b.onclick = p.id === 'molde' ? () => abreMolde() : () => { E.prop = { ...E.prop, paleta: p.id }; desenhaCores(); previa(); };
    box.appendChild(b);
  }
}

// ---------- molde de foto: o app lê cores, contraste e textura de uma referência ----------
const CHAVE_MOLDE = 'fundicao-molde-v1';
let moldeEmEdicao = null;
function salvaMolde(m) { try { localStorage.setItem(CHAVE_MOLDE, JSON.stringify(m)); } catch (e) { /* sem espaço: vale só nesta sessão */ } }
function carregaMolde() {
  try { const m = JSON.parse(localStorage.getItem(CHAVE_MOLDE) || 'null'); if (m && m.cores && m.papeis) K.usaMolde(m); } catch (e) { /* molde estragado: ignora */ }
}
function abreMolde() {
  $('veuMolde').hidden = false; $('estadoMolde').textContent = '';
  moldeEmEdicao = K.moldeAtual() ? JSON.parse(JSON.stringify(K.moldeAtual())) : null;
  $('rotArqMolde').textContent = moldeEmEdicao ? 'ESCOLHER OUTRA FOTO' : 'ESCOLHER FOTO';
  mostraMolde();
}
async function leFotoMolde() {
  const arq = $('arqMolde').files[0];
  if (!arq) return;
  $('estadoMolde').textContent = 'Tirando o molde…'; await quadro();
  try {
    const { px, w, h, mini } = await K.pixelsDe(arq, 480);
    const m = K.tiraMolde(px, w, h); m.mini = mini;
    moldeEmEdicao = m;
    $('estadoMolde').textContent = '';
    $('rotArqMolde').textContent = 'ESCOLHER OUTRA FOTO';
    mostraMolde();
  } catch (e) {
    console.error(e);
    $('estadoMolde').textContent = 'Não consegui ler essa foto. Tente outra (JPG ou PNG).';
  }
  $('arqMolde').value = '';
}
function mostraMolde() {
  const m = moldeEmEdicao;
  $('blocoMolde').hidden = !m;
  if (!m) return;
  $('miniMolde').src = m.mini || '';
  const c = K.coresDoMolde(m), css = (v) => `rgb(${v[0]},${v[1]},${v[2]})`;
  const hex = (v) => '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
  const nomes = c.escuro ? { fundo: 'FUNDO', tinta: 'TINTA CLARA', acento: 'DESTAQUE' } : { fundo: 'PAPEL', tinta: 'TINTA', acento: 'DESTAQUE' };
  const box = $('papeisMolde'); box.innerHTML = '';
  for (const papel of ['fundo', 'tinta', 'acento']) {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `${nomes[papel]}: ${hex(c[papel])}. Toque para trocar`);
    b.innerHTML = `<i style="background:${css(c[papel])}"></i><b>${nomes[papel]}</b><span>${hex(c[papel])}</span>`;
    b.onclick = () => { K.trocaPapel(m, papel); mostraMolde(); };
    box.appendChild(b);
  }
  const modo = { tinta: 'tinta sobre o papel, como riso', opaco: 'tinta clara sobre fundo escuro, como serigrafia em papel preto', luz: 'luz de neon no escuro' }[m.modo];
  $('lidosMolde').innerHTML = [...K.leitura(m), modo].map((t) => `<span>${esc(t)}</span>`).join('');
  const est = m.ranking.slice(0, 3).map((e) => K.estiloPorId(e.id).nome);
  $('estMolde').innerHTML = `Estéticas do app mais parecidas com a foto: <b>${est.map(esc).join('</b>, <b>')}</b>.`;
  mostraEstilo(m); desenhaEsqueleto(m);
}
// o nome do estilo de design, em palavras simples
function mostraEstilo(m) {
  const box = $('estiloMolde'), e = m.estilo && m.estilo[0];
  $('btMoldeRepete').hidden = !m.layout;
  if (!e) { box.innerHTML = '<p>Esta foto foi lida numa versão antiga do app. Escolha a foto de novo para ver o estilo e a composição.</p>'; return; }
  const outro = m.estilo[1] && m.estilo[1].nota > e.nota - 0.12 ? m.estilo[1] : null;
  box.innerHTML = `<h3>${esc(e.nome.toUpperCase())}</h3>`
    + (e.outros ? `<p class="outros">também chamado: ${esc(e.outros)}</p>` : '')
    + `<p>${esc(e.desc)}</p>`
    + (e.porque.length ? `<p class="porque">Pistas na foto: ${e.porque.map(esc).join(', ')}.</p>` : '')
    + (outro ? `<p class="segundo">Pode ser também <b>${esc(outro.nome)}</b>: ${esc(outro.desc)}.</p>` : '');
}
// o esqueleto da foto: onde o app achou texto, forma e imagem
function desenhaEsqueleto(m) {
  const cv = $('esqMolde'), L = m.layout;
  cv.parentElement.hidden = !L;
  if (!L) return;
  const W = 400, H = Math.round(W / (L.proporcao || 0.75));
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const desenha = (img) => {
    ctx.clearRect(0, 0, W, H);
    if (img) { ctx.globalAlpha = 0.35; ctx.drawImage(img, 0, 0, W, H); ctx.globalAlpha = 1; }
    for (const f of L.formas) {
      ctx.fillStyle = '#f3e9d7aa'; ctx.beginPath();
      const [x, y, w, h] = f.caixa.map((v, i) => v * (i % 2 ? H : W));
      if (f.tipo === 'circulo') ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
      else if (f.tipo === 'diagonal' && f.centro) {
        const cs = Math.cos(f.ang), sn = Math.sin(f.ang), [cu, cv2] = f.centro, P = (p, q) => [(cu + p * cs - q * sn) * W, (cv2 + (p * sn + q * cs) * (L.proporcao || 0.75)) * H];
        [P(-f.comp / 2, -f.larg / 2), P(f.comp / 2, -f.larg / 2), P(f.comp / 2, f.larg / 2), P(-f.comp / 2, f.larg / 2)].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
      } else if (f.tipo === 'poligono' && f.pontos) f.pontos.forEach(([u, v], i) => (i ? ctx.lineTo(u * W, v * H) : ctx.moveTo(u * W, v * H)));
      else if (f.tipo === 'mancha' && f.mascara) {
        const { w: mw, h: mh, bits } = f.mascara;
        for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) if (bits[j * mw + i] === '1') ctx.rect(x + (i * w) / mw, y + (j * h) / mh, w / mw + 0.5, h / mh + 0.5);
      } else ctx.rect(x, y, w, h);
      ctx.fill();
    }
    ctx.setLineDash([6, 4]); ctx.strokeStyle = '#7fd3ff'; ctx.lineWidth = 2;
    for (const im of L.imagens) { const [x, y, w, h] = im.caixa; ctx.strokeRect(x * W, y * H, w * W, h * H); }
    ctx.setLineDash([]); ctx.strokeStyle = '#ff5a1f'; ctx.fillStyle = '#ff5a1f33';
    for (const t of L.textos) {
      ctx.save();
      if (t.ang !== undefined && t.centro) {
        ctx.translate(t.centro[0] * W, t.centro[1] * H); ctx.rotate(Math.atan2(Math.sin(t.ang) * H * (L.proporcao || 0.75), Math.cos(t.ang) * W) );
        ctx.fillRect(-t.comp * W / 2, -t.alt * H / 2, t.comp * W, t.alt * H); ctx.strokeRect(-t.comp * W / 2, -t.alt * H / 2, t.comp * W, t.alt * H);
      } else {
        const [x, y, w, h] = t.caixa;
        ctx.fillRect(x * W, y * H, w * W, h * H); ctx.strokeRect(x * W, y * H, w * W, h * H);
        // uma risca por linha de texto
        ctx.beginPath();
        for (let k = 0; k < t.linhas; k++) { const yy = (y + ((k + 0.5) / t.linhas) * h) * H; ctx.moveTo(x * W + 3, yy); ctx.lineTo((x + w) * W - 3, yy); }
        ctx.stroke();
      }
      ctx.restore();
    }
  };
  desenha(null);
  if (m.mini) { const img = new Image(); img.onload = () => desenha(img); img.src = m.mini; }
  const n = (k, um, varios) => (k === 0 ? 'nenhum' : k === 1 ? um : `${k} ${varios}`);
  $('esqTextos').textContent = n(L.textos.length, '1 bloco', 'blocos') + (L.textos.some((t) => t.vazado) ? ', com letra vazada' : '') + (L.textos.some((t) => t.ang !== undefined) ? ', com linha inclinada' : '');
  $('esqFormas').textContent = n(L.formas.length, '1 forma', 'formas');
  $('esqImagens').textContent = n(L.imagens.length, '1 área', 'áreas') + (L.imagens.length ? ' (no cartaz entra uma gravura do acervo)' : '');
}
function aplicaMolde(depois) {
  const m = moldeEmEdicao; if (!m) return;
  K.usaMolde(m); salvaMolde(m);
  E.prop = { ...E.prop, paleta: 'molde' };
  $('veuMolde').hidden = true;
  desenhaCores(); desenhaEstilos();
  if (depois === 'propostas') propostas();
  else if (depois === 'repete') { E.fixas = []; nova({ estilo: 'molde' }); }
  else previa();
}

// ---------- formato: cartaz, post, story, quadrado ----------
function desenhaFormatos() {
  const box = $('optFormato'); box.innerHTML = '';
  for (const fm of K.FORMATOS) {
    const b = document.createElement('button'); b.dataset.v = fm.id; b.title = fm.desc;
    b.setAttribute('aria-pressed', String(fm.id === E.formato));
    b.setAttribute('aria-label', `${fm.nome}: ${fm.desc}`);
    b.innerHTML = `<i style="width:${(20 * 210 / fm.H).toFixed(1)}px"></i><span>${fm.nome.toUpperCase()}</span>`;
    b.onclick = () => { if (E.formato === fm.id) return; E.formato = fm.id; desenhaFormatos(); aplicaFormato(); previa(); };
    box.appendChild(b);
  }
}
function aplicaFormato() {
  const fm = formatoAtual(), el = $('folha');
  el.style.aspectRatio = `210 / ${fm.H}`; el.dataset.formato = fm.id;
}

// ---------- frases ----------
function frasesFiltradas() {
  return K.FRASES.filter((f) => (E.filtroFonte === 'ep' ? f.faixa : E.filtroFonte === 'nova' ? !f.faixa : true)
    && (!E.filtroTema || f.temas.includes(E.filtroTema)));
}
function desenhaFrases() {
  const ul = $('listaFrases'); ul.innerHTML = '';
  const atual = E.prop && E.prop.frase.t;
  for (const f of frasesFiltradas()) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="t">${esc(f.t.replace(/ \/ /g, ' / '))}</span><span class="s ${f.faixa ? 'ep' : ''}">${f.faixa ? 'faixa ' + K.FAIXAS[f.faixa].n : 'nova'}</span>`;
    if (f.t === atual) li.setAttribute('aria-current', 'true');
    li.onclick = () => { nova({ frase: f }); document.querySelectorAll('#listaFrases li').forEach((x) => x.removeAttribute('aria-current')); li.setAttribute('aria-current', 'true'); };
    ul.appendChild(li);
  }
}
function montaFiltros() {
  const ft = $('filtroTema'); ft.innerHTML = '';
  const todos = document.createElement('button'); todos.textContent = 'todos os temas'; todos.dataset.t = '';
  ft.appendChild(todos);
  for (const [k, v] of Object.entries(TEMAS)) { const b = document.createElement('button'); b.textContent = v; b.dataset.t = k; ft.appendChild(b); }
  const marca = () => {
    ft.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.t || null) === E.filtroTema)));
    $('filtroFonte').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === E.filtroFonte)));
  };
  ft.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; E.filtroTema = b.dataset.t || null; marca(); desenhaFrases(); };
  $('filtroFonte').onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; E.filtroFonte = b.dataset.f; marca(); desenhaFrases(); };
  marca();
}
function fraseDoTexto() {
  const bruto = $('txFrase').value.replace(/\n+/g, ' / ').replace(/\s*\/\s*/g, ' / ').replace(/\s+/g, ' ').trim().replace(/^\/|\/$/g, '').trim();
  if (!bruto) return null;
  const igual = K.FRASES.find((f) => f.t.toLowerCase() === bruto.toLowerCase());
  return igual || { t: bruto, faixa: null, temas: temasDe(bruto), editada: true };
}

// ---------- estéticas ----------
function desenhaEstilos() {
  const d = $('listaEstilos'); d.innerHTML = '';
  for (const e of K.ESTILOS) {
    if (e.id === 'molde' && !K.temLayout()) continue;   // só aparece quando há uma foto de molde lida com a composição
    const b = document.createElement('button'); b.className = 'estilo'; b.dataset.id = e.id;
    b.innerHTML = `<b>${e.nome.toUpperCase()}</b><span>${e.desc}</span>`;
    b.onclick = () => { E.fixas = []; nova({ estilo: e.id }); };
    d.appendChild(b);
  }
}
function marcaAtuais() {
  if (!E.prop) return;
  document.querySelectorAll('.estilo').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === E.prop.estilo)));
  document.querySelectorAll('.peca').forEach((b) => b.setAttribute('aria-pressed', String(E.prop.artes.includes(b.dataset.id))));
}

// ---------- gravuras ----------
function desenhaSlots() {
  const est = estiloAtual(), d = $('slots'); d.innerHTML = '';
  if (E.slot >= est.papeis.length) E.slot = 0;
  est.papeis.forEach((p, i) => {
    const id = E.prop.artes[i], m = id && K.metaDe(id);
    const s = document.createElement('div'); s.className = 'slot' + (i === E.slot ? ' ativo' : '');
    const nome = i === 0 ? 'Gravura principal' : 'Segunda gravura (magma)';
    s.innerHTML = `${m ? `<img alt="" src="${K.urlMini(id)}">` : '<img alt="">'}
      <div class="q"><b>${nome}${E.fixas[i] ? ' · escolhida' : ' · automática'}</b>${m ? esc(`${m.titulo || m.obra} — ${m.autor}, ${m.ano}`) : 'sem gravura'}</div>
      <div>${i === E.slot ? '' : '<button data-a="ativa">trocar</button>'}${E.fixas[i] ? '<button data-a="auto">automática</button>' : ''}${p.opcional && id ? '<button data-a="tira">tirar</button>' : ''}</div>`;
    s.onclick = (ev) => {
      const a = ev.target.closest('button')?.dataset.a;
      if (a === 'auto') { E.fixas[i] = null; nova({ manterArtes: false, semente: E.prop.semente }); }
      else if (a === 'tira') { E.prop.artes[i] = null; E.fixas[i] = null; previa(); desenhaSlots(); }
      else { E.slot = i; desenhaSlots(); }
    };
    d.appendChild(s);
  });
}
function montaAcervo() {
  const ft = $('filtroTipo'); ft.innerHTML = '';
  for (const [k, v] of Object.entries(TIPOS)) { const b = document.createElement('button'); b.textContent = v; b.dataset.t = k; ft.appendChild(b); }
  const marca = () => ft.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === E.filtroTipo)));
  ft.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; E.filtroTipo = b.dataset.t; marca(); desenhaAcervo(); };
  marca(); desenhaAcervo();
}
function desenhaAcervo() {
  const d = $('acervo'); d.innerHTML = '';
  for (const m of K.todasArtes().filter((m) => E.filtroTipo === 'todos' || m.tipo === E.filtroTipo)) {
    const b = document.createElement('button'); b.className = 'peca'; b.dataset.id = m.id;
    b.title = `${m.titulo} — ${m.autor}, ${m.obra}, ${m.ano}`;
    b.innerHTML = `<img loading="lazy" alt="" src="${K.urlMini(m.id)}"><span>${esc(m.autor.split(' ').slice(-1)[0])}, ${esc(String(m.ano))}</span>`;
    b.onclick = () => {
      E.fixas[E.slot] = m.id;
      const artes = E.prop.artes.slice(); artes[E.slot] = m.id;
      E.prop = { ...E.prop, artes };
      previa(); desenhaSlots();
    };
    d.appendChild(b);
  }
  marcaAtuais();
}
async function importar() {
  const arq = $('arqImagem').files[0];
  if (!arq) { alert('Escolha uma imagem primeiro.'); return; }
  const url = URL.createObjectURL(arq);
  const im = new Image(); im.src = url; await im.decode();
  const c = document.createElement('canvas'), s = Math.min(1, 160 / Math.max(im.width, im.height));
  c.width = Math.max(1, im.width * s); c.height = Math.max(1, im.height * s);
  const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data; let soma = 0, tinta = 0;
  for (let i = 0; i < d.length; i += 4) { const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255; soma += l; if (l < 0.5) tinta++; }
  const n = d.length / 4, media = soma / n, tipo = $('inTipo').value;
  const meta = K.registraImportada({ id: 'imp-' + Date.now(), autor: $('inAutor').value.trim(), obra: $('inObra').value.trim(), ano: $('inAno').value.trim(), tipo, url, w: im.width, h: im.height, fundo: media < 0.42 ? 'escuro' : 'claro' });
  meta.tinta = tinta / n; meta.media = media;
  E.fixas[E.slot] = meta.id;
  const artes = E.prop.artes.slice(); artes[E.slot] = meta.id; E.prop = { ...E.prop, artes };
  desenhaAcervo(); desenhaSlots(); previa();
}

// ---------- propostas ----------
async function propostas() {
  $('veuPropostas').hidden = false;
  const g = $('gradePropostas'); g.innerHTML = '';
  const fr = E.prop.frase;
  const lista = K.propostas(6, { frase: fr, familia: familiaAtual() });
  $('notaPropostas').textContent = familiaAtual() === 'molde' ? 'Na pegada da sua foto: as estéticas mais parecidas com ela aparecem mais. Toque na que quiser levar.' : 'Toque na que quiser levar.';
  for (const p of lista) {
    const b = document.createElement('button'); b.className = 'prop'; b.style.aspectRatio = `210 / ${formatoAtual().H}`;
    const cv = document.createElement('canvas'); b.appendChild(cv);
    const pp = K.paletaPorId(p.paleta);
    const sp = document.createElement('span'); sp.textContent = K.estiloPorId(p.estilo).nome.toUpperCase() + (pp.id !== 'magma' ? ' · ' + pp.nome.toUpperCase() : ''); b.appendChild(sp);
    b.onclick = () => { E.fixas = []; E.prop = p; $('veuPropostas').hidden = true; previa(); desenhaSlots(); desenhaCores(); };
    g.appendChild(b);
  }
  const botoes = [...g.children];
  for (let i = 0; i < lista.length; i++) {
    if ($('veuPropostas').hidden) return;
    await quadro();
    try {
      const f = await K.desenha(lista[i], { dpi: 42, rod: E.rod, formato: E.formato });
      const comp = f.compoe(K.opcoesCompor(K.paletaPorId(lista[i].paleta), papelRGB()));
      const cv = botoes[i].querySelector('canvas'); cv.width = comp.w; cv.height = comp.h;
      cv.getContext('2d').putImageData(imageData(comp), 0, 0);
    } catch (e) { console.error(e); }
  }
}

// ---------- baixar ----------
function baixaArquivo(blob, nome) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function estado(msg, erro = false) { const e = $('estado'); e.textContent = msg; e.classList.toggle('erro', erro); }
async function exporta(tipo) {
  const bts = ['btPNG', 'btPDF', 'btZip'].map($); bts.forEach((b) => (b.disabled = true));
  const versoes = E.versao === 'ambas' ? [false, true] : [E.versao === 'pb'];
  const fm = formatoAtual(), rede = !!fm.px;
  const a3 = !rede && E.folha === 'A3';
  const dpi = a3 && movel ? 260 : 300;
  const arquivos = [];
  try {
    const pal = paletaAtual();
    for (const pb of versoes) {
      const cor = pb ? 'pb' : pal.id === 'magma' ? 'cor' : pal.id;
      const soRaster = !pb && (pal.luz || pal.ciano || pal.opaco);   // neon e cianotipia: o PDF leva a imagem inteira
      const opc = pb ? { papel: papelRGB() } : K.opcoesCompor(pal, papelRGB());
      if (rede) {
        // rede: desenha no dobro e reduz (letra e retícula sem serrilhado), no tamanho exato em pixels
        estado(`Fundindo o ${fm.nome.toLowerCase()} ${pb ? 'P&B' : 'em cor'} (${fm.px.join(' × ')} px)…`); await quadro();
        const f = await K.desenha(E.prop, { pxmm: 2 * fm.px[0] / 210, pb, rod: E.rod, formato: fm.id });
        estado('Gravando o PNG…'); await quadro();
        arquivos.push([K.nomeArquivo(E.prop, `${fm.id}-${cor}`) + '.png', png(reduz(f.compoe(opc), 2), 72, E.prop.frase.t)]);
        continue;
      }
      const sufixo = `${E.folha}-${cor}`;
      estado(`Fundindo ${E.folha} ${pb ? 'P&B' : 'em cor'} em ${dpi} dpi…`); await quadro();
      const f = await K.desenha(E.prop, { dpi, escala: a3 ? Math.SQRT2 : 1, pb, rod: E.rod });
      const nome = K.nomeArquivo(E.prop, sufixo);
      if (tipo === 'png' || tipo === 'zip') {
        estado('Gravando o PNG…'); await quadro();
        arquivos.push([nome + '.png', png(f.compoe(opc), dpi, E.prop.frase.t)]);
      }
      if (tipo === 'pdf' || tipo === 'zip') {
        estado('Montando o PDF…'); await quadro();
        const opcPdf = pb ? { papel: PAPEL_BRANCO } : K.opcoesCompor(pal, PAPEL_BRANCO);
        arquivos.push([nome + '.pdf', pdf(f.compoe({ ...opcPdf, vetor: !!soRaster }), soRaster ? [] : f.vet, { folha: E.folha, pb, titulo: E.prop.frase.t.replace(/ \/ /g, ' '), ...(pb || soRaster ? {} : { tinta: opcPdf.tinta, acento: opcPdf.acento }) })]);
      }
    }
    const nomeZip = K.nomeArquivo(E.prop, rede ? fm.id : E.folha) + '.zip';
    if (tipo === 'zip') { estado('Juntando no ZIP…'); await quadro(); baixaArquivo(await zip(arquivos), nomeZip); }
    else for (const [n, b] of arquivos) { baixaArquivo(b, n); await new Promise((ok) => setTimeout(ok, 400)); }
    const mb = arquivos.reduce((s, [, b]) => s + b.size, 0) / 1048576;
    estado(`Pronto: ${arquivos.length} arquivo${arquivos.length > 1 ? 's' : ''} (${mb.toFixed(1)} MB).`);
  } catch (e) {
    console.error(e);
    estado('Não deu para gerar: ' + e.message + (a3 ? ' Tente o A4, que pede menos memória.' : ''), true);
  }
  bts.forEach((b) => (b.disabled = false));
}

// legenda pronta para o post: o verso, a chamada com o link e os créditos das gravuras (que na imagem ficam miúdos)
function textoLegenda() {
  const r = E.rod, partes = [E.prop.frase.t.split(/\s*\/\s*/).join('\n')];
  const art = E.prop.artes.filter(Boolean).map((id) => K.metaDe(id)).filter(Boolean);
  const vistos = new Set(), cred = [];
  for (const m of art) { const k = m.autor + m.obra + m.ano; if (vistos.has(k)) continue; vistos.add(k); cred.push([m.autor, m.obra, m.ano].filter(Boolean).join(', ')); }
  const linhas = [];
  if (r.chamada) linhas.push(r.url ? `${r.chamada} → ${r.url}` : r.chamada);
  if (r.linha) linhas.push(r.linha);
  if (cred.length) linhas.push((art.some((m) => m.importada) ? 'Arte: ' : 'Gravuras em domínio público: ') + cred.join(' · '));
  if (r.assinatura) linhas.push(r.assinatura);
  if (linhas.length) partes.push(linhas.join('\n'));
  return partes.join('\n\n');
}
async function copiaLegenda() {
  const t = textoLegenda();
  try { await navigator.clipboard.writeText(t); estado('Legenda copiada. É só colar no post.'); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); estado('Legenda copiada. É só colar no post.'); } catch (e2) { estado('Não consegui copiar. Segure no texto abaixo para copiar.', true); }
    ta.remove();
  }
  $('previaLegenda').textContent = t; $('previaLegenda').hidden = false;
}

// ---------- abas, véus, ajustes ----------
function ligaAbas() {
  document.querySelectorAll('.abas button').forEach((b) => b.onclick = () => {
    document.querySelectorAll('.abas button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    document.querySelectorAll('.aba').forEach((a) => (a.hidden = a.id !== 'aba-' + b.dataset.aba));
    if (b.dataset.aba === 'arte') desenhaSlots();
  });
  document.querySelectorAll('.veu').forEach((v) => v.addEventListener('click', (ev) => { if (ev.target === v || ev.target.closest('[data-fecha]')) v.hidden = true; }));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') document.querySelectorAll('.veu').forEach((v) => (v.hidden = true)); });
}
function ligaOpcoes(id, chave, depois) {
  const el = $(id);
  const marca = () => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v || b.dataset.p) === E[chave])));
  el.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; E[chave] = b.dataset.v || b.dataset.p; marca(); salva(); depois && depois(); };
  marca();
}
function ajustes() {
  const campos = { inChamada: 'chamada', inLinha: 'linha', inAss: 'assinatura', inUrl: 'url' };
  const preenche = () => { for (const [id, k] of Object.entries(campos)) $(id).value = E.rod[k] || ''; };
  preenche();
  $('btSalvaRod').onclick = () => { for (const [id, k] of Object.entries(campos)) E.rod[k] = $(id).value.trim(); salva(); previa(); };
  $('btResetRod').onclick = () => { E.rod = { ...K.RODAPE_PADRAO }; preenche(); salva(); previa(); };
}

// ---------- começo ----------
async function inicia() {
  ligaAbas();
  $('btSortear').onclick = sortearTudo;
  $('btVariar').onclick = () => nova({ semente: sementeNova() });
  $('btPropostas').onclick = propostas;
  $('btMaisPropostas').onclick = propostas;
  $('btBaixar').onclick = () => { $('veuBaixar').hidden = false; estado(''); $('previaLegenda').hidden = true; notaBaixar(); };
  $('btPNG').onclick = () => exporta('png');
  $('btPDF').onclick = () => exporta('pdf');
  $('btZip').onclick = () => exporta('zip');
  $('btLegenda').onclick = copiaLegenda;
  $('btMolde').onclick = abreMolde;
  $('arqMolde').onchange = leFotoMolde;
  $('btMoldePropostas').onclick = () => aplicaMolde('propostas');
  $('btMoldeRepete').onclick = () => aplicaMolde('repete');
  $('btMoldeCores').onclick = () => aplicaMolde('cores');
  $('btAplicaFrase').onclick = () => { const f = fraseDoTexto(); if (f) nova({ frase: f }); };
  $('btDoBanco').onclick = () => { const l = frasesFiltradas(); nova({ frase: rng(sementeNova()).de(l.length ? l : K.FRASES) }); desenhaFrases(); };
  $('btGerar').onclick = () => nova({ frase: geraFrase(rng(sementeNova())) });
  $('btImportar').onclick = importar;
  $('btVistaCor').onclick = () => { E.vista = 'cor'; marcaVista(); previa(); };
  $('btVistaPB').onclick = () => { E.vista = 'pb'; marcaVista(); previa(); };
  ligaOpcoes('filtroPapel', 'papel', () => { previa(); desenhaCores(); });
  ligaOpcoes('optFolha', 'folha', notaBaixar);
  ligaOpcoes('optVersao', 'versao');
  ajustes();
  carregaMolde();
  try { await T.carregaFontes('fontes/'); } catch (e) { $('legenda').textContent = 'Não carreguei as fontes. Confira a conexão e recarregue.'; return; }
  montaFiltros(); desenhaEstilos(); montaAcervo();
  if (!K.FORMATOS.some((f) => f.id === E.formato)) E.formato = 'cartaz';
  desenhaFormatos(); aplicaFormato();
  if (!E.prop || !E.prop.frase || !K.ESTILOS.some((e) => e.id === E.prop.estilo)) E.prop = K.proposta({});
  E.prop.artes = (E.prop.artes || []).map((id) => (id && K.metaDe(id) ? id : null));
  if (E.prop.artes.every((a) => !a)) E.prop = K.proposta({ frase: E.prop.frase, estilo: E.prop.estilo, semente: E.prop.semente, paleta: E.prop.paleta });
  E.prop.paleta = K.paletaPorId(E.prop.paleta).id;
  $('txFrase').value = E.prop.frase.t; notaFrase();
  desenhaFrases(); desenhaSlots(); marcaVista(); desenhaCores();
  await previa();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
function notaBaixar() {
  const pal = paletaAtual(), fm = formatoAtual(), rede = !!fm.px, partes = [];
  // o que muda entre cartaz e rede
  $('blocoFolha').hidden = rede; $('btPDF').hidden = rede; $('btLegenda').hidden = !rede;
  $('notaRede').hidden = !rede;
  if (rede) $('notaRede').innerHTML = `<b>${fm.nome}</b> · ${fm.desc}`;
  $('btPNG').textContent = rede ? `PNG ${fm.px.join(' × ')}` : 'PNG 300 DPI';
  $('btZip').textContent = rede ? 'PNG EM ZIP' : 'PNG + PDF (ZIP)';
  if (rede) {
    partes.push('Sai no tamanho exato da rede, desenhado no dobro e reduzido para a letra não serrilhar.');
    if (fm.id === 'story') partes.push('No story o cartaz fica no meio e as faixas de cima e de baixo ficam livres para o nome do perfil e a caixa de resposta.');
    partes.push('Os créditos ficam miúdos na imagem: use COPIAR LEGENDA e cole no texto do post.');
  } else {
    if (E.folha === 'A3') partes.push(`O A3 é o mesmo desenho ampliado${movel ? '; no celular sai em 260 dpi para caber na memória' : ''}.`);
    if (pal.luz) partes.push('O cyberpunk tem fundo escuro: ótimo para tela, post e gráfica, mas gasta muita tinta na impressora de casa. Para imprimir em casa, use o P&B.');
    else if (pal.opaco) partes.push('O molde da sua foto tem fundo escuro com tinta clara por cima, como serigrafia em papel preto. Na impressora de casa isso vira muita tinta; para imprimir em casa, use o P&B.');
    else if (pal.ciano && pal.ciano.modo !== 'positivo') partes.push('A cianotipia negativa cobre a folha de azul: linda na tela e na gráfica, mas gasta muita tinta em casa. Para imprimir em casa, use a Positiva ou o P&B.');
    else if (pal.papel) partes.push(`A paleta ${pal.nome} imita papel colorido; dá para imprimir assim ou só com as tintas num papel dessa cor.`);
  }
  partes.push('No P&B o destaque vira hachura preta, em papel branco.');
  $('notaBaixar').textContent = partes.join(' ');
}
function marcaVista() { $('btVistaCor').setAttribute('aria-pressed', String(E.vista !== 'pb')); $('btVistaPB').setAttribute('aria-pressed', String(E.vista === 'pb')); }

window.FUNDICAO = { E, K, previa };
inicia();
