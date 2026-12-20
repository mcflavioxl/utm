// FUNDIÇÃO.EXE · CUNHO — a aba das cartelas de adesivos (A4, papel adesivo para jato de tinta)
import * as T from './motor/tipo.js';
import * as K from './motor/compositor.js';
import * as M from './motor/cunho.js';
import { imageData, PAPEL_BRANCO } from './motor/folha.js';
import { png, pdf } from './motor/exporta.js';
import { temasDe } from './dados/gerador.js';
import { sementeNova } from './motor/semente.js';

const $ = (id) => document.getElementById(id);
const CHAVE = 'fundicao-cunho-v1';
const quadro = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0)));

const S = Object.assign({
  modo: 'cartaz', semente: sementeNova(), cor: true, formas: M.FORMAS.slice(), marcados: null, meus: '', assinatura: 'FLVXL', fonte: 'ep',
}, ler());
function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
function salva() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { /* sem armazenamento: vale só nesta visita */ } }

// ---------- versos ----------
const doEP = () => K.FRASES.filter((f) => f.faixa);
function marcados() { return new Set(S.marcados || doEP().map((f) => f.t)); }
const meus = () => S.meus.split('\n').map((s) => s.trim()).filter(Boolean).map((t) => ({ t, faixa: null, temas: temasDe(t), meu: true }));
function versosDaCartela() { const m = marcados(); return K.FRASES.filter((f) => m.has(f.t)).concat(meus()); }

function desenhaLista() {
  const ul = $('listaCunho'); ul.innerHTML = '';
  const m = marcados();
  const lista = K.FRASES.filter((f) => (S.fonte === 'ep' ? f.faixa : S.fonte === 'nova' ? !f.faixa : true));
  for (const fr of lista) {
    const li = document.createElement('li');
    const on = m.has(fr.t);
    li.setAttribute('role', 'checkbox'); li.setAttribute('aria-checked', String(on)); li.setAttribute('aria-current', String(on));
    li.tabIndex = 0;
    const t = document.createElement('span'); t.className = 't'; t.textContent = fr.t.replace(/\s*\/\s*/g, ' / ');
    const s = document.createElement('span'); s.className = 's' + (fr.faixa ? ' ep' : ''); s.textContent = fr.faixa ? K.FAIXAS[fr.faixa].nome : 'frase nova';
    li.append(t, s);
    const troca = () => {
      const mm = marcados();
      if (mm.has(fr.t)) mm.delete(fr.t); else mm.add(fr.t);
      S.marcados = [...mm]; salva(); desenhaLista(); adia();
    };
    li.onclick = troca;
    li.onkeydown = (ev) => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); troca(); } };
    ul.appendChild(li);
  }
  const n = m.size + meus().length;
  $('contaCunho').textContent = n ? `${n} ${n > 1 ? 'versos marcados' : 'verso marcado'}` : 'nenhum verso marcado';
}

// ---------- prévia ----------
let ger = 0, timer = null;
const adia = () => { clearTimeout(timer); timer = setTimeout(previa, 350); };
const opcoes = () => ({ versos: versosDaCartela(), semente: S.semente, formas: S.formas, assinatura: S.assinatura.trim() });

async function previa() {
  const meu = ++ger;
  $('fundindoCunho').hidden = false;
  await quadro();
  const cv = $('telaCunho');
  const larg = Math.min(560, (cv.getBoundingClientRect().width || 420)) * Math.min(2, window.devicePixelRatio || 1);
  const dpi = Math.max(40, Math.min(115, larg / (210 / 25.4)));
  try {
    const res = await M.cartela(opcoes(), { dpi, pb: !S.cor });
    if (meu !== ger) return;
    const comp = res.f.compoe({ papel: PAPEL_BRANCO });
    cv.width = comp.w; cv.height = comp.h;
    const ctx = cv.getContext('2d');
    ctx.putImageData(imageData(comp), 0, 0);
    M.riscaCortes(ctx, res.cortes, res.f.pxmm);
    legenda(res);
  } catch (e) {
    console.error(e);
    $('legendaCunho').textContent = 'Não consegui cunhar: ' + e.message;
  }
  if (meu === ger) $('fundindoCunho').hidden = true;
  salva();
}

function legenda(res) {
  const n = new Set(res.pecas.map((p) => p.verso.t)).size;
  const partes = M.FORMAS.map((k) => [k, res.pecas.filter((p) => p.forma === k).length]).filter(([, c]) => c)
    .map(([k, c]) => `${c} ${k}${c > 1 ? 's' : ''}`);
  const el = $('legendaCunho'); el.textContent = '';
  const b = document.createElement('b'); b.textContent = `${res.pecas.length} adesivos`;
  el.append(b, ` com ${n} ${n > 1 ? 'versos' : 'verso'}: ${partes.join(', ')}. Semente ${S.semente}.`);
}

// ---------- baixar ----------
function baixaArquivo(blob, nome) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function estado(msg, erro = false) { const e = $('estadoCunho'); e.textContent = msg; e.classList.toggle('erro', erro); }

async function baixa(tipo) {
  const bts = ['btCunhoPDF', 'btCunhoPNG', 'btCunhoSVG'].map($); bts.forEach((b) => (b.disabled = true));
  const nome = `cunho-cartela-${S.semente}-${S.cor ? 'cor' : 'pb'}`;
  try {
    if (tipo === 'svg') {
      const res = await M.cartela(opcoes(), { dpi: 12, pb: !S.cor });
      baixaArquivo(new Blob([M.svgCorte(res.cortes)], { type: 'image/svg+xml' }), `cunho-cartela-${S.semente}-corte.svg`);
      estado('Pronto: o arquivo de corte (SVG, em mm) para plotter ou gráfica.');
    } else {
      estado('Cunhando a cartela em 300 dpi…'); await quadro();
      const res = await M.cartela(opcoes(), { dpi: 300, pb: !S.cor });
      if (tipo === 'pdf') {
        estado('Montando o PDF…'); await quadro();
        const comp = res.f.compoe({ papel: PAPEL_BRANCO, vetor: false });
        baixaArquivo(pdf(comp, M.cortesPDF(res.cortes), { folha: 'A4', pb: !S.cor, titulo: 'CUNHO - cartela de adesivos' }), nome + '.pdf');
      } else {
        estado('Gravando o PNG…'); await quadro();
        const m = res.f.mascara(null, (ctx) => {
          ctx.lineWidth = 0.2;
          for (const c of res.cortes) { ctx.beginPath(); T.desenhaCmds(ctx, c.cmds); ctx.stroke(); }
        });
        res.f.aplica('K', m, { forca: 0.45 });   // no PNG a linha de corte vai na imagem, em cinza
        baixaArquivo(png(res.f.compoe({ papel: PAPEL_BRANCO }), 300, 'CUNHO cartela'), nome + '.png');
      }
      estado('Pronto. Imprima em tamanho real (100%), no papel adesivo.');
    }
  } catch (e) {
    console.error(e);
    estado('Não deu para gerar: ' + e.message, true);
  }
  bts.forEach((b) => (b.disabled = false));
}

// ---------- modo (cartaz ou cunho) ----------
let pronto = false;
async function modo(m) {
  S.modo = m; salva();
  document.querySelectorAll('.modos button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modo === m)));
  $('palcoCartaz').hidden = m === 'cunho';
  $('palcoCunho').hidden = m !== 'cunho';
  if (m !== 'cunho') return;
  if (!pronto) {
    try { await T.carregaFontes('fontes/'); } catch (e) { $('legendaCunho').textContent = 'Não carreguei as fontes. Confira a conexão e recarregue.'; return; }
    pronto = true;
    desenhaLista();
  }
  previa();
}

function marcaOpcoes() {
  $('btCunhoCor').setAttribute('aria-pressed', String(S.cor)); $('btCunhoPB').setAttribute('aria-pressed', String(!S.cor));
  document.querySelectorAll('#formasCunho button').forEach((b) => b.setAttribute('aria-pressed', String(S.formas.includes(b.dataset.f))));
  document.querySelectorAll('#fonteCunho button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === S.fonte)));
}

function liga() {
  document.querySelectorAll('.modos button').forEach((b) => (b.onclick = () => modo(b.dataset.modo)));
  document.querySelectorAll('.abasc button').forEach((b) => (b.onclick = () => {
    document.querySelectorAll('.abasc button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    document.querySelectorAll('.abac').forEach((a) => (a.hidden = a.id !== 'abac-' + b.dataset.aba));
  }));
  $('btCunhoSortear').onclick = () => { S.semente = sementeNova(); previa(); };
  $('btCunhoCor').onclick = () => { S.cor = true; marcaOpcoes(); previa(); };
  $('btCunhoPB').onclick = () => { S.cor = false; marcaOpcoes(); previa(); };
  $('btCunhoPDF').onclick = () => baixa('pdf');
  $('btCunhoPNG').onclick = () => baixa('png');
  $('btCunhoSVG').onclick = () => baixa('svg');
  $('fonteCunho').onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; S.fonte = b.dataset.f; marcaOpcoes(); desenhaLista(); salva(); };
  $('btCunhoTodos').onclick = () => {
    const m = marcados();
    K.FRASES.filter((f) => (S.fonte === 'ep' ? f.faixa : S.fonte === 'nova' ? !f.faixa : true)).forEach((f) => m.add(f.t));
    S.marcados = [...m]; desenhaLista(); adia();
  };
  $('btCunhoNenhum').onclick = () => { S.marcados = []; desenhaLista(); adia(); };
  $('btCunhoMeus').onclick = () => { S.meus = $('txCunho').value; desenhaLista(); previa(); };
  $('formasCunho').onclick = (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    const k = b.dataset.f;
    if (S.formas.includes(k)) { if (S.formas.length > 1) S.formas = S.formas.filter((x) => x !== k); }
    else S.formas = M.FORMAS.filter((x) => x === k || S.formas.includes(x));
    marcaOpcoes(); previa();
  };
  $('btCunhoAss').onclick = () => { S.assinatura = $('inCunhoAss').value; previa(); };
  $('txCunho').value = S.meus;
  $('inCunhoAss').value = S.assinatura;
  marcaOpcoes();
  if (S.modo === 'cunho') modo('cunho');
}

liga();
