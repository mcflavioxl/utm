// As abas PROPOSTAS, SORTEAR, ESTÉTICAS, SCRIPT e EXPORTAR.
import { h, campo, selecao, faixa, botao, secao, aviso, toast, copia, baixa, capacidade } from './ui.js';
import { EDICOES } from '../dados/edicoes.js';
import { renderEdicao } from '../motor/compositor.js';
import { ESTETICAS_NOMES, estiloAleatorio, sorteia } from '../motor/sorteio.js';
import { OBRA_ID } from '../dados/obra.js';
import { PADRAO, OPCOES, PRESETS } from '../est/custom.js';
import { rng } from '../motor/semente.js';
import { validar, resumo } from '../motor/validador.js';
import { clone, normaliza, conserta, apagaSalva, guardaEstilo, apagaEstilo } from './estado.js';
import { ESTETICAS_DESC, DESC_EDICAO, AJUDA_INICIO, COMO_DOBRAR, DICA_TESTE } from './textos.js';
import { promptMestre, lerJSON } from './prompt.js';
import * as EXP from './exportar.js';

const quando = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const nomeEst = (n) => ESTETICAS_NOMES[n] || n;
const VERSAO_DA_UTM = { micrografia: 15, sismograma: 16, ladrilho: 17, arcanos: 18, sequenciador: 19, biosseguranca: 20, sondagem: 21, bula: 22, sessao: 23, caderno: 24, cianotipia: 25, boletim: 26, carta: 27, cartilha: 28, tabela: 29, tawantinsuyu: 30 };
// obra com poucas edições: a estética que ela ainda não usou mostra o exemplo do UTM
const VERSAO_DA = OBRA_ID === 'utm' ? VERSAO_DA_UTM : { ...VERSAO_DA_UTM, ...Object.fromEntries(EDICOES.map((e) => [e.estetica, e.versao])) };

// botão de dois cliques para o que apaga
function botaoConfirma(texto, acao, o = {}) {
  let t = 0; const b = botao(texto, () => {
    if (!t) { b.textContent = 'CERTEZA?'; b.classList.add('perigo'); t = setTimeout(() => { t = 0; b.textContent = texto; b.classList.remove('perigo'); }, 3000); return; }
    clearTimeout(t); t = 0; acao();
  }, { pequeno: true, ...o }); return b;
}
const foto = (src, alt, cls = '') => h('img', { src, alt, class: cls, loading: 'lazy', onerror: (e) => e.target.remove() });
const tag = (nivel) => h('span', { class: 'tag ' + nivel }, nivel === 'erro' ? 'ERRO' : nivel === 'aviso' ? 'AVISO' : 'OK');
export const listaValidacao = (itens) => h('ul', { class: 'valida-lista' }, itens.map((i) => h('li', {}, tag(i.nivel), h('span', {}, i.msg))));

// ═══════════════════════════════════════════════════ PROPOSTAS
export function abaPropostas(ctx) {
  const { estado } = ctx;
  const cartas = EDICOES.map((e) => h('article', { class: 'carta' },
    h('div', { class: 'carta-img' }, foto(`propostas/v${e.versao}_frente.jpg`, `Folha da versão ${e.versao}, estética ${e.nome}`, 'f'), foto(`propostas/v${e.versao}_poster.jpg`, `Pôster da versão ${e.versao}`, 'p')),
    h('h3', {}, h('span', { class: 'ver' }, 'V' + e.versao), ' ', e.nome),
    h('p', {}, DESC_EDICAO[e.versao] || ''),
    h('div', { class: 'linha' }, botao('ABRIR', () => ctx.abre(e), { primario: true, pequeno: true }), botao('EDITAR', () => ctx.abre(e, 'editor'), { pequeno: true }))));
  const salvas = estado.salvas.length ? h('div', { class: 'salvas' }, estado.salvas.map((s) => h('div', { class: 'salva' },
    h('div', { class: 'salva-info' }, h('strong', {}, s.nome), h('small', {}, `${quando(s.quando)} · V${s.ed.versao} · ${nomeEst(s.ed.estetica)}${s.auto ? ' · guardada sozinha' : ''}`)),
    h('div', { class: 'linha' }, botao('ABRIR', () => ctx.abre(s.ed), { pequeno: true }), botaoConfirma('APAGAR', () => { apagaSalva(s.id); ctx.refaz(); }))))) : h('p', { class: 'dica' }, 'Nada guardado ainda. O botão SALVAR, no topo, guarda a edição atual neste aparelho.');
  return h('div', { class: 'aba' }, h('p', { class: 'intro' }, AJUDA_INICIO),
    h('p', { class: 'dica' }, 'Abra uma proposta, mexa no EDITOR e, para uma nova tiragem, troque o número da versão (ele vai nos QRs).'), h('div', { class: 'cartas' }, cartas),
    secao('GUARDADAS NESTE APARELHO', salvas, { lembra: ctx.lembra, aberta: estado.salvas.length > 0 }));
}

// ═══════════════════════════════════════════════════ SORTEAR
let galeriaEl = null;
export function abaSortear(ctx) {
  const { estado } = ctx, pf = estado.prefs;
  const el = { est: pf.sorteioEst || '', ver: pf.sorteioVer || Math.max(20, estado.ed.versao + 1) };
  if (!galeriaEl) galeriaEl = h('div', { class: 'cartas' });
  let rodando = false;
  const status = h('p', { class: 'dica', 'aria-live': 'polite' });
  const sorteiaTudo = async () => {
    if (rodando) return; rodando = true; galeriaEl.replaceChildren(); const s0 = (Date.now() % 90000) + 1000;
    for (let i = 0; i < 6; i++) {
      const ed = normaliza(sorteia({ semente: s0 + i * 7919, estetica: el.est || null, versao: el.ver })), vaz = h('div', { class: 'carta-img vazio' }, 'desenhando…');
      const val = resumo(validar(ed)), carta = h('article', { class: 'carta' }, vaz, h('h3', {}, h('span', { class: 'ver' }, 'V' + ed.versao), ' ', ed.nome), h('p', { class: 'dica' }, `${nomeEst(ed.estetica)}${ed.estetica_poster ? ' · pôster ' + nomeEst(ed.estetica_poster) : ''} · semente ${ed.semente}${val.erros ? ' · TEM ERROS' : ''}`),
        h('div', { class: 'linha' }, botao('ABRIR', () => ctx.abre(ed), { primario: true, pequeno: true }), botao('EDITAR', () => ctx.abre(ed, 'editor'), { pequeno: true })));
      galeriaEl.append(carta); status.textContent = `Desenhando ${i + 1} de 6…`;
      try { const r = await ctx.serial(() => renderEdicao(ed, { pxmm: 44 / 25.4, guias: 'nenhuma' })); r.frente.cv.className = 'mini-folha'; r.frente.cv.setAttribute('role', 'img'); r.frente.cv.setAttribute('aria-label', `Prévia da folha sorteada ${ed.nome}`); vaz.replaceChildren(r.frente.cv); vaz.classList.remove('vazio'); EXP.libera({ poster: r.poster, pgs: r.pgs }); }
      catch (e) { vaz.textContent = 'Não consegui desenhar: ' + e.message; }
    }
    status.textContent = 'Seis propostas novas. Abra a que gostar e ajuste no EDITOR.'; rodando = false;
  };
  const sel = selecao([['', 'Qualquer estética'], ...Object.entries(ESTETICAS_NOMES)], el.est, (v) => { el.est = pf.sorteioEst = v; ctx.grava(); });
  const ver = h('input', { type: 'number', min: 1, max: 99, step: 1, value: el.ver, onchange: (e) => { el.ver = pf.sorteioVer = Math.min(99, Math.max(1, Number(e.target.value) || 20)); e.target.value = el.ver; ctx.grava(); } });
  return h('div', { class: 'aba' },
    h('p', { class: 'intro' }, 'O sorteio monta uma edição inteira com o que já existe nos bancos: gravuras sem repetir, versos da letra, citações e notas conferidas. Nenhum texto novo é inventado.'),
    campo('Estética', sel), campo('Número da versão', ver, 'Cada tiragem pede um número novo (vai nos QRs).'),
    h('div', { class: 'linha' }, botao('SORTEAR 6 PROPOSTAS', sorteiaTudo, { primario: true })), status, galeriaEl);
}

// ═══════════════════════════════════════════════════ ESTÉTICAS
const ROT = { ret: 'retângulo', arco: 'arco', circ: 'círculo', rr: 'cantos redondos', octo: 'octógono', losango: 'losango', esq: 'à esquerda', centro: 'centralizado', cheia: 'faixa preta cheia', linha: 'só uma linha', nenhuma: 'nenhuma', nenhum: 'nenhum', simples: 'simples', dupla: 'dupla', arredondada: 'arredondada', tracejada: 'tracejada', estrelas: 'estrelas', passos: 'passos', pontos: 'pontos', linhas: 'linhas', cantos: 'cantos', bayer: 'pixel (Bayer)', grao: 'grão', xerox: 'xerox', limiar: 'preto e branco duro' };
const opc = (k) => OPCOES[k].map((v) => [v, ROT[v] || v]);

// garante que o alvo (páginas ou pôster) usa o estilo próprio e devolve o objeto de estilo atual
function garante(ed, alvo) {
  if (alvo === 'estilo') { ed.estetica = 'custom'; ed.estilo = { ...PADRAO, ...(ed.estilo || {}) }; return ed.estilo; }
  if (ed.estetica === 'custom') delete ed.estetica_poster; else ed.estetica_poster = 'custom';
  ed.estilo_poster = { ...PADRAO, ...(ed.estilo_poster || ed.estilo || {}) }; return ed.estilo_poster;
}
const estiloAtual = (ed, alvo) => (alvo === 'estilo' ? (ed.estetica === 'custom' ? ed.estilo : null) : ((ed.estetica_poster || ed.estetica) === 'custom' ? (ed.estilo_poster || ed.estilo) : null));

export function abaEsteticas(ctx) {
  const { estado, muda } = ctx, ed = estado.ed, pf = estado.prefs, nomeP = ed.estetica_poster || ed.estetica;
  const opcoes = Object.entries(ESTETICAS_NOMES);
  const troca = (alvo, nome) => {
    if (alvo === 'paginas') { ed.estetica = nome; if (nome === 'custom') ed.estilo = { ...PADRAO, ...(ed.estilo || {}) }; }
    else { if (nome === ed.estetica) delete ed.estetica_poster; else ed.estetica_poster = nome; if (nome === 'custom') ed.estilo_poster = { ...PADRAO, ...(ed.estilo_poster || ed.estilo || {}) }; }
    conserta(ed); ctx.ajustaPoster(); muda({ refaz: true });
  };
  const topo = h('div', { class: 'duplo' }, campo('Estética das páginas', selecao(opcoes, ed.estetica, (v) => troca('paginas', v))), campo('Estética do pôster', selecao(opcoes, nomeP, (v) => troca('poster', v))));
  const cartas = Object.entries(ESTETICAS_DESC).filter(([k]) => k !== 'custom').map(([k, d]) => h('article', { class: 'carta' + (ed.estetica === k ? ' atual' : '') },
    h('div', { class: 'carta-img' }, foto(`propostas/v${VERSAO_DA[k]}_frente.jpg`, `Exemplo da estética ${d.nome}`, 'f')),
    h('h3', {}, d.nome, h('small', {}, ' · ' + d.lema)), h('p', {}, d.texto),
    h('div', { class: 'linha' }, botao('NAS PÁGINAS', () => troca('paginas', k), { pequeno: true, primario: ed.estetica !== k }), botao('NO PÔSTER', () => troca('poster', k), { pequeno: true }))));

  // ── construtor do estilo próprio
  const alvo = pf.alvoEstilo === 'estilo_poster' ? 'estilo_poster' : 'estilo', ativo = estiloAtual(ed, alvo);
  const aplica = (k, v) => { const e = garante(ed, alvo); e[k] = v; conserta(ed); muda(); };
  const S = ativo || { ...PADRAO, ...(alvo === 'estilo_poster' ? ed.estilo || {} : {}) };
  const sel = (k, rot, dica) => campo(rot, selecao(opc(k), S[k], (v) => aplica(k, v)), dica);
  const fx = (k, rot, lim, fmt, dica) => campo(rot, faixa(S[k], lim, (v) => aplica(k, v), fmt), dica);
  const caixa = h('input', { type: 'checkbox', checked: !!S.caixa, onchange: (e) => aplica('caixa', e.target.checked ? 1 : 0) });
  const nomeEstilo = h('input', { type: 'text', maxLength: 30, placeholder: 'Nome para guardar este estilo', 'aria-label': 'Nome do estilo' });
  const alvoSel = h('div', { class: 'seg', role: 'group', 'aria-label': 'Aplicar o estilo a' }, [['estilo', 'PÁGINAS'], ['estilo_poster', 'PÔSTER']].map(([v, t]) => h('button', { type: 'button', class: v === alvo ? 'on' : '', 'aria-pressed': String(v === alvo), onclick: () => { pf.alvoEstilo = v; ctx.grava(); ctx.refaz(); } }, t)));
  const presets = h('div', { class: 'presets' }, Object.entries(PRESETS).map(([nome, est], i) => h('button', { type: 'button', class: 'preset', onclick: () => { const e = garante(ed, alvo); Object.assign(e, { ...PADRAO, ...est }); conserta(ed); muda({ refaz: true }); } }, foto(`propostas/estilo_${i}.jpg`, ''), h('span', {}, nome))));
  const biblioteca = estado.estilos.length ? h('div', { class: 'salvas' }, estado.estilos.map((x) => h('div', { class: 'salva' }, h('div', { class: 'salva-info' }, h('strong', {}, x.nome), h('small', {}, `${x.estilo.titulo} · ${ROT[x.estilo.tratamento] || x.estilo.tratamento} · moldura ${ROT[x.estilo.moldura] || x.estilo.moldura}`)),
    h('div', { class: 'linha' }, botao('APLICAR', () => { const e = garante(ed, alvo); Object.assign(e, { ...PADRAO, ...clone(x.estilo) }); conserta(ed); muda({ refaz: true }); }, { pequeno: true }), botaoConfirma('APAGAR', () => { apagaEstilo(x.id); ctx.refaz(); }))))) : h('p', { class: 'dica' }, 'Nenhum estilo guardado.');
  const construtor = h('div', { class: 'construtor' },
    h('div', { class: 'linha entre' }, h('strong', {}, 'Aplicar o estilo a:'), alvoSel),
    ativo ? null : aviso('O alvo escolhido ainda não usa o estilo próprio. Mexer em qualquer controle, ou num modelo, liga o estilo próprio nele.'),
    h('h4', {}, 'Modelos prontos'), presets,
    h('div', { class: 'linha' }, botao('SORTEAR ESTILO', () => { const e = garante(ed, alvo); Object.assign(e, estiloAleatorio(rng((Date.now() % 4294967295) + 1))); conserta(ed); muda({ refaz: true }); }, { pequeno: true }), botao('VOLTAR AO PADRÃO', () => { const e = garante(ed, alvo); Object.assign(e, PADRAO); conserta(ed); muda({ refaz: true }); }, { pequeno: true })),
    h('h4', {}, 'Letras'), sel('titulo', 'Fonte dos títulos'), sel('texto', 'Fonte do texto corrido'), sel('mono', 'Fonte das legendas'),
    h('label', { class: 'check' }, caixa, ' Tudo em maiúsculas'), fx('escala', 'Tamanho do texto', { min: 0.8, max: 1.2, step: 0.02 }, (v) => Math.round(v * 100) + '%'),
    h('h4', {}, 'Moldura e títulos'), sel('moldura', 'Moldura'), sel('ornamento', 'Ornamento'), sel('faixa', 'Faixa do título'), sel('alinha', 'Alinhamento'), fx('espessura', 'Espessura dos filetes', { min: 0.2, max: 0.8, step: 0.05 }, (v) => v.toFixed(2) + ' mm'),
    h('h4', {}, 'Gravuras'), sel('tratamento', 'Tratamento da imagem', 'Pontos e linhas imitam retícula; Bayer é pixel; xerox espalha o grão; preto e branco duro vira estêncil.'), sel('mascara', 'Recorte'),
    fx('lpi', 'Densidade da retícula', { min: 24, max: 90, step: 1 }, (v) => v + ' lpi', 'Mais alto, ponto menor. Abaixo de 40 o ponto fica bem visível na impressora doméstica.'),
    fx('pix', 'Tamanho do pixel (Bayer)', { min: 0.3, max: 1.2, step: 0.05 }, (v) => v.toFixed(2) + ' mm'), fx('ganho', 'Quantidade de tinta', { min: 0.5, max: 1, step: 0.01 }, (v) => Math.round(v * 100) + '%', 'Baixe para poupar tinta e evitar que o papel ondule.'),
    h('h4', {}, 'Guardar este estilo'), h('div', { class: 'linha' }, nomeEstilo, botao('GUARDAR', () => { const e = estiloAtual(ed, alvo); if (!e) { toast('Ligue o estilo próprio primeiro.'); return; } guardaEstilo(nomeEstilo.value.trim() || 'Meu estilo', e); toast('Estilo guardado neste aparelho.'); ctx.refaz(); }, { pequeno: true })),
    biblioteca);
  const cu = ESTETICAS_DESC.custom;
  return h('div', { class: 'aba' }, topo, h('div', { class: 'cartas' }, cartas), secao('ESTILO PRÓPRIO · ' + cu.lema.toUpperCase(), [h('p', {}, cu.texto), construtor], { lembra: ctx.lembra, aberta: ed.estetica === 'custom' || nomeP === 'custom', chave: 'ESTILO' }));
}

// ═══════════════════════════════════════════════════ SCRIPT
export function abaScript(ctx) {
  const tema = h('textarea', { rows: 3, placeholder: 'Ex.: edição de tremor e batida lenta, Sismograma com gravuras de vulcões e versos de Galactus', 'aria-label': 'Pedido para a IA' });
  const previa = h('textarea', { readOnly: true, rows: 9, class: 'mono', 'aria-label': 'Prompt-mestre' }); const atualiza = () => { previa.value = promptMestre(tema.value); }; tema.addEventListener('input', atualiza); atualiza();
  const entrada = h('textarea', { rows: 8, class: 'mono', placeholder: 'Cole aqui o JSON que a IA devolveu (com ou sem as crases do bloco de código).', 'aria-label': 'JSON devolvido pela IA' });
  const saida = h('div', { class: 'saida', 'aria-live': 'polite' });
  const importa = () => {
    const l = lerJSON(entrada.value); saida.replaceChildren();
    if (l.erro) { saida.append(aviso(l.erro, 'erro')); return; }
    const raw = l.ed, v = validar(raw), n = resumo(v);
    saida.append(listaValidacao(v.filter((x) => x.nivel !== 'ok')));
    if (n.erros) { saida.append(aviso(`${n.erros} problema(s) impedem de abrir. Cole a lista de volta na IA e peça o JSON corrigido.`, 'erro'), botao('COPIAR LISTA DE PROBLEMAS', () => copia('Corrija o JSON. Problemas encontrados pelo DOBRA.EXE:\n' + v.filter((x) => x.nivel === 'erro').map((x) => '- ' + x.msg).join('\n')), { pequeno: true })); return; }
    ctx.abre(raw, 'editor'); toast(n.avisos ? `Importado, com ${n.avisos} aviso(s).` : 'Importado.');
  };
  // dentro do claude.ai: o próprio Claude monta a edição com o prompt-mestre (capacidade sample); o JSON passa pela mesma conferência
  const iaStatus = h('p', { class: 'dica', 'aria-live': 'polite', hidden: true });
  const btIA = botao('MONTAR AQUI COM O CLAUDE', async () => {
    const S = await capacidade('sample'); if (!S) return;
    btIA.disabled = true; iaStatus.hidden = false; iaStatus.textContent = 'O Claude está escolhendo versos, estrofe, citações e gravuras nos bancos do app…';
    try {
      const r = await S(promptMestre(tema.value), { modelTier: 'default', cache: false, onText: ({ text }) => { iaStatus.textContent = 'Recebendo a edição… ' + Math.round((text || '').length / 100) / 10 + ' mil caracteres'; } });
      entrada.value = (r && r.text ? r.text : '').trim(); iaStatus.textContent = 'Resposta recebida. Conferindo com os bancos…'; importa();
    } catch (e) { iaStatus.textContent = e && e.code === 'rate_limited' ? 'Muitos pedidos agora; espere um pouco e tente de novo.' : e && e.code === 'not_granted' ? 'Pedir ao Claude não foi permitido nesta página.' : 'Não deu para montar agora' + (e && e.message ? ': ' + e.message : '.'); }
    finally { btIA.disabled = false; }
  }, { primario: true });
  btIA.hidden = true; capacidade('sample').then((s) => { if (s) btIA.hidden = false; });
  return h('div', { class: 'aba' },
    h('p', { class: 'intro' }, 'Outras IAs (ou você, à mão) podem montar uma edição devolvendo um JSON. O prompt-mestre leva os bancos inteiros: ids dos versos, autores das citações, notas e gravuras. O app confere tudo antes de abrir e recusa o que não está nos bancos.'),
    campo('Pedido (opcional)', tema, 'O que você quer nesta edição. Fica dentro do prompt.'),
    btIA, iaStatus,
    h('div', { class: 'linha' }, botao('COPIAR PROMPT-MESTRE', () => copia(promptMestre(tema.value)), { primario: true }), botao('BAIXAR .TXT', () => baixa(new Blob([promptMestre(tema.value)], { type: 'text/plain;charset=utf-8' }), 'dobra-prompt-mestre.txt'), { pequeno: true })),
    secao('VER O PROMPT', previa, { lembra: ctx.lembra, aberta: false, chave: 'PROMPT' }),
    h('h3', { class: 'sub' }, 'Importar a resposta'), entrada, h('div', { class: 'linha' }, botao('IMPORTAR E CONFERIR', importa, { primario: true }), botao('LIMPAR', () => { entrada.value = ''; saida.replaceChildren(); }, { pequeno: true })), saida,
    h('h3', { class: 'sub' }, 'Do app para fora'), h('div', { class: 'linha' }, botao('COPIAR JSON DA EDIÇÃO ATUAL', () => copia(JSON.stringify(normaliza(ctx.estado.ed), null, 2)), { pequeno: true })));
}

// ═══════════════════════════════════════════════════ EXPORTAR
const LIMITADO = typeof navigator !== 'undefined' && ((navigator.deviceMemory && navigator.deviceMemory < 4) || /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
export function abaExportar(ctx) {
  const { estado } = ctx, pf = estado.prefs, u = ctx.ultimo(); let ocupado = false;
  if (LIMITADO && pf.dpiExporta > 300) pf.dpiExporta = 300;
  const status = h('p', { class: 'dica', 'aria-live': 'polite' });
  const itens = pf.itens || (pf.itens = { pdfFolha: true, pdfLeitura: true, pngFolha: true, pngPaginas: false, extras: true });
  const dpiSel = selecao([[150, '150 dpi · rascunho rápido'], [300, '300 dpi · impressão (recomendado)'], [600, '600 dpi · máximo' + (LIMITADO ? ' (só no computador)' : '')]].filter((o) => !(LIMITADO && o[0] === 600)), pf.dpiExporta, (v) => { pf.dpiExporta = Number(v); ctx.grava(); ctx.refaz(); });
  const fazer = async (tipo) => {
    if (ocupado) return; ocupado = true; const dpi = pf.dpiExporta, ed = normaliza(estado.ed); let r = null;
    try {
      status.textContent = `Desenhando em ${dpi} dpi…`; r = await ctx.renderPara(ed, dpi); const base = EXP.nomeBase(ed);
      if (tipo === 'zip') { const z = await EXP.pacote(ed, r, dpi, itens, (t) => { status.textContent = t; }); baixa(z.blob, z.nome); status.textContent = `Pronto: ${z.nome} (${z.arquivos.length} arquivos).`; }
      else {
        status.textContent = 'Montando o arquivo…'; await new Promise((ok) => setTimeout(ok, 30));
        if (tipo === 'pdf') baixa(EXP.pdfFolha(ed, r), `${base}_FOLHA.pdf`); else if (tipo === 'leitura') baixa(EXP.pdfLeitura(ed, r), `${base}_LEITURA.pdf`);
        else if (tipo === 'frente') baixa(await Promise.resolve(EXP.png(r.frente.cv, dpi, base)), `${base}_frente_${dpi}dpi.png`); else if (tipo === 'poster') baixa(EXP.png(r.poster.cv, dpi, base), `${base}_poster_${dpi}dpi.png`);
        status.textContent = 'Pronto.';
      }
    } catch (e) { console.error(e); status.textContent = 'Não consegui exportar: ' + (e.message || e); }
    finally { EXP.libera(r); ocupado = false; }
  };
  const chk = (k, t) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!itens[k], onchange: (e) => { itens[k] = e.target.checked; ctx.grava(); } }), ' ' + t);
  const pre = u ? h('div', {}, listaValidacao(u.val)) : h('p', { class: 'dica' }, 'Desenhando a prévia para conferir…');
  const qrs = u ? h('ol', { class: 'qrs' }, u.r.qrs.map((q) => h('li', {}, h('strong', {}, EXP.nomeDoQR(q.url)), h('small', { class: 'mono' }, ` ${q.pagina === 'poster' ? 'pôster' : 'p. ' + q.pagina}`), h('br'), h('small', { class: 'mono' }, q.url)))) : null;
  return h('div', { class: 'aba' },
    secao('ANTES DE IMPRIMIR', [pre, h('p', { class: 'dica' }, DICA_TESTE)], { lembra: ctx.lembra, chave: 'PRE' }),
    h('h3', { class: 'sub' }, 'Baixar'), campo('Resolução', dpiSel, LIMITADO ? 'Neste aparelho o limite é 300 dpi (a memória do navegador não comporta mais).' : '300 dpi é o ponto certo para impressora doméstica; 600 dpi gera arquivos enormes.'),
    h('div', { class: 'checks' }, chk('pdfFolha', 'PDF da folha (frente + verso)'), chk('pdfLeitura', 'PDF de leitura (páginas em ordem)'), chk('pngFolha', 'PNG da frente e do pôster'), chk('pngPaginas', 'PNG de cada página (para postar)'), chk('extras', 'Edição (.json), créditos, como dobrar, lista de QRs')),
    h('div', { class: 'linha' }, botao('BAIXAR PACOTE (.ZIP)', () => fazer('zip'), { primario: true })),
    h('div', { class: 'linha' }, botao('PDF DA FOLHA', () => fazer('pdf'), { pequeno: true }), botao('PDF DE LEITURA', () => fazer('leitura'), { pequeno: true }), botao('PNG DA FRENTE', () => fazer('frente'), { pequeno: true }), botao('PNG DO PÔSTER', () => fazer('poster'), { pequeno: true }),
      botao('EDIÇÃO (.JSON)', () => baixa(new Blob([JSON.stringify(normaliza(estado.ed), null, 2) + '\n'], { type: 'application/json' }), `${EXP.nomeBase(estado.ed)}_edicao.json`), { pequeno: true })), status,
    secao('COMO DOBRAR', [h('ol', { class: 'passos' }, COMO_DOBRAR.map((p) => h('li', {}, p)))], { lembra: ctx.lembra, aberta: false, chave: 'DOBRAR' }),
    secao('OS 13 QRs DESTA EDIÇÃO', qrs ? [h('p', { class: 'dica' }, 'Confira cada um com o celular antes da tiragem.'), qrs] : h('p', { class: 'dica' }, 'Aguardando a prévia.'), { lembra: ctx.lembra, aberta: false, chave: 'QRS' }),
    secao('CRÉDITOS DAS GRAVURAS', h('pre', { class: 'creditos' }, EXP.creditosTxt(normaliza(estado.ed))), { lembra: ctx.lembra, aberta: false, chave: 'CRED' }));
}
