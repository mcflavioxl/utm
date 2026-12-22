// Aba EDITOR: tudo que muda o conteúdo de uma edição. Os textos só vêm dos bancos (versos, referências, notas); o que é livre fica marcado.
import { h, campo, selecao, numero, botao, secao } from './ui.js';
import { ACERVO } from '../dados/acervo.js';
import { VERSOS, REFERENCIAS } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { ESTROFES, ESTROFE, estrofeDe } from '../dados/letra.js';
import { SEM_PRESSAO, PIX, PIX_VAZIA, guardaPix } from '../dados/fixos.js';
import { CREDENCIADOS, ESTETICAS_NOMES } from '../motor/sorteio.js';
import { EXCLUSIVAS } from '../motor/exclusivas.js';
import { sementeNova } from '../motor/semente.js';
import { SLOTS, NOME_TRILHA } from './textos.js';
import { escolheGravura, nivelTinta, orientacao } from './seletor.js';

const MA = new Map(ACERVO.map((a) => [a.id, a]));
const OPC_VERSOS = VERSOS.map((v) => [v.id, `${v.id} · ${v.t}`, NOME_TRILHA[v.f] || v.f]);
const EIXO_NOME = { luta: 'luta', militancia: 'militância', literatura: 'literatura', ciencia: 'ciência', som: 'hip-hop' };
const OPC_REFS = REFERENCIAS.filter((r) => r.q).map((r) => [r.a, `${r.a} · ${r.q.length > 62 ? r.q.slice(0, 60) + '…' : r.q}`, EIXO_NOME[r.e] || '']);
const OPC_ESTROFES = [['', 'Automática (pela semente, sem repetir verso da edição)'], ...ESTROFES.map((e) => [e.id, `${e.id} · ${e.l[0]} / ${e.l[1]}…`, NOME_TRILHA[e.f] || e.f])];
const MV = new Map(VERSOS.map((v) => [v.id, v])), MR = new Map(REFERENCIAS.map((r) => [r.a, r]));

// opções com o valor atual garantido (se vier de uma importação com id fora do banco, aparece marcado em vez de trocar por outro sem avisar)
const comAtual = (opcoes, val) => (val && !opcoes.some((o) => o[0] === val) ? [[val, `${val} (fora do banco)`], ...opcoes] : opcoes);

// lista de seleções com subir, descer e remover; arr é alterado no lugar
function lista({ arr, max, min = 0, opcoes, novo, aoMudar, rotuloAdd, extra }) {
  const caixa = h('div', { class: 'lista' });
  arr.forEach((val, i) => {
    caixa.append(h('div', { class: 'item' },
      h('div', { class: 'item-linha' },
        selecao(comAtual(opcoes, val), val, (v) => { arr[i] = v; aoMudar(extra ? true : false); }, { 'aria-label': `Item ${i + 1}` }),
        botao('↑', () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; aoMudar(true); }, { pequeno: true, titulo: 'Subir', desligado: i === 0 }),
        botao('↓', () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; aoMudar(true); }, { pequeno: true, titulo: 'Descer', desligado: i === arr.length - 1 }),
        botao('✕', () => { arr.splice(i, 1); aoMudar(true); }, { pequeno: true, titulo: 'Remover', desligado: arr.length <= min })),
      extra ? extra(val) : null));
  });
  if (arr.length < max) caixa.append(botao(rotuloAdd, () => { const n = novo(); if (n != null) { arr.push(n); aoMudar(true); } }, { pequeno: true }));
  return caixa;
}

export function montaEditor(ctx) {
  const { estado, muda, lembra } = ctx, ed = estado.ed, S = (t, f, o = {}) => secao(t, f, { lembra, ...o });
  const refaz = (r) => muda({ refaz: r !== false }), nomeP = ed.estetica_poster || ed.estetica;
  const todosVersos = () => new Set([...ed.p2, ed.p4.destaque, ...ed.p4.v, ...ed.poster.v].filter(Boolean));
  const versoLivre = () => { const u = todosVersos(); return (VERSOS.find((v) => !u.has(v.id)) || VERSOS[0]).id; };
  const citLivre = () => (REFERENCIAS.find((r) => !ed.p5.cit.includes(r.a)) || REFERENCIAS[0]).a;
  const emUso = () => new Set(Object.values(ed.g).flat().filter(Boolean));
  const fraseVerso = (id) => { const v = MV.get(id); return v ? h('small', { class: 'dica verso' }, `Faixa ${NOME_TRILHA[v.f] || v.f}`) : null; };

  // ── IDENTIDADE
  const identidade = S('IDENTIDADE', [
    campo('Nome da edição', h('input', { type: 'text', value: ed.nome, maxLength: 40, oninput: (e) => { ed.nome = e.target.value.trim() || 'Sem nome'; muda({ leve: true }); } }), 'Vai no nome dos arquivos exportados.'),
    campo('Número da versão', numero(ed.versao, { min: 1, max: 99 }, (v) => { ed.versao = v; refaz(false); }), 'Entra nos QRs como utm_campaign=zine-vNN, para saber de qual zine veio cada acesso. Use um número novo a cada tiragem.'),
    campo('Semente', h('div', { class: 'linha' }, numero(ed.semente, { min: 1, max: 4294967295 }, (v) => { ed.semente = v; refaz(false); }), botao('NOVA', () => { ed.semente = sementeNova(); refaz(); }, { pequeno: true, titulo: 'Sortear outra semente' })), 'Muda o acaso da composição (ruído, rasgos, posições) sem trocar o conteúdo.'),
  ]);

  // ── ESTÉTICA (resumo; a troca fica na aba ESTÉTICAS)
  const estetica = S('ESTÉTICA', [
    h('p', { class: 'resumo' }, h('strong', {}, 'Páginas: '), ESTETICAS_NOMES[ed.estetica] || ed.estetica, ' · ', h('strong', {}, 'Pôster: '), ESTETICAS_NOMES[nomeP] || nomeP),
    botao('TROCAR NA ABA ESTÉTICAS', () => ctx.vaiAba('esteticas'), { pequeno: true }),
  ]);

  // ── GRAVURAS
  const grav = (rot, dica, get, set, titulo) => {
    const id = get(), m = MA.get(id);
    const abre = () => escolheGravura({ titulo: `Gravura · ${rot}`, atual: id, emUso: emUso(), base: ctx.base, dica: dica ? `Esta posição pede gravura ${dica}. As outras também funcionam, com corte.` : '', aoEscolher: (novo) => { set(novo); refaz(); } });
    return h('div', { class: 'grav' },
      h('button', { type: 'button', class: 'grav-img', title: 'Trocar gravura', 'aria-label': `Trocar a gravura de ${rot}`, onclick: abre }, id ? h('img', { src: `${ctx.base}mini/${id}.jpg`, alt: m ? m.titulo : '' }) : h('span', {}, 'vazio')),
      h('div', { class: 'grav-info' }, h('strong', {}, rot), h('span', {}, m ? m.titulo : id ? `${id} (fora do acervo)` : '(escolha uma gravura)'),
        m ? h('small', {}, `${m.obra}, ${m.ano} · ${m.autor}`) : null, m ? h('small', { class: 'dica' }, `${orientacao(m)} · tinta ${nivelTinta(m.tinta)}`) : null, botao('TROCAR', abre, { pequeno: true })));
  };
  // nas estéticas exclusivas, capa e pôster são desenho em código: não têm gravura para trocar
  const capaDesenho = !!EXCLUSIVAS[ed.estetica], posterDesenho = !!EXCLUSIVAS[nomeP];
  const itensG = SLOTS.filter(([k]) => !(capaDesenho && k === 'capa')).map(([k, rot, dica]) => grav(rot, dica, () => ed.g[k], (v) => { ed.g[k] = v; }));
  const nPoster = posterDesenho ? 0 : nomeP === 'arcanos' ? 4 : 1;
  for (let i = 0; i < nPoster; i++) itensG.push(grav(nPoster > 1 ? `Pôster · carta ${['I', 'II', 'III', 'IV'][i]}` : 'Pôster', nPoster > 1 ? 'vertical' : 'horizontal e leve', () => ed.g.poster[i], (v) => { ed.g.poster[i] = v; }));
  const gravuras = S('GRAVURAS', [h('p', { class: 'dica' }, 'Todas de domínio público, com crédito (obra, ano, autor) impresso na página. Uma gravura só pode aparecer uma vez no zine.'), capaDesenho || posterDesenho ? h('p', { class: 'dica' }, capaDesenho && posterDesenho ? 'Nesta estética, a capa e o pôster são desenho, sem gravura.' : capaDesenho ? 'Nesta estética, a capa é desenho, sem gravura.' : 'Neste pôster não entra gravura: é desenho.') : null, itensG]);

  // ── VERSOS
  const versos = S('VERSOS', [
    h('p', { class: 'dica' }, 'Só versos da letra, no texto exato do banco. Cada verso aparece uma vez no zine.'),
    campo('Página 2 · versos (até 6)', lista({ arr: ed.p2, max: 6, min: 1, opcoes: OPC_VERSOS, novo: versoLivre, aoMudar: refaz, rotuloAdd: '+ VERSO', extra: fraseVerso })),
    campo('Página 2 · estrofe da letra', selecao(OPC_ESTROFES, ed.estrofe || '', (v) => { if (v) ed.estrofe = v; else delete ed.estrofe; refaz(false); }),
      `Versos seguidos da letra, na ordem e com as correções. Agora: ${(() => { const e = estrofeDe(ed); return e.l.join(' / '); })()}`),
    campo('Página 4 · verso de destaque (vira título)', selecao(comAtual(OPC_VERSOS, ed.p4.destaque), ed.p4.destaque, (v) => { ed.p4.destaque = v; refaz(false); }), 'Funciona melhor com verso curto, até uns 26 caracteres.'),
    campo('Página 4 · versos (até 4)', lista({ arr: ed.p4.v, max: 4, opcoes: OPC_VERSOS, novo: versoLivre, aoMudar: refaz, rotuloAdd: '+ VERSO' })),
    campo('Pôster · versos', lista({ arr: ed.poster.v, max: 3, opcoes: OPC_VERSOS, novo: versoLivre, aoMudar: refaz, rotuloAdd: '+ VERSO' }), nomeP === 'arcanos' ? 'No pôster de Arcanos as quatro cartas levam as frases fixas; estes versos não aparecem lá.' : 'Entram sob a gravura do pôster.'),
  ], { aberta: false, chave: 'VERSOS' });

  // ── CITAÇÕES E CRÉDITOS
  const citacao = (a) => { const r = MR.get(a); return r ? h('small', { class: 'dica verso' }, `“${r.q}” · ${r.f}`) : null; };
  const nomes = [...new Set([...CREDENCIADOS, ...ed.p5.cred])];
  const livre = h('input', { type: 'text', placeholder: 'Outro nome (texto livre)', maxLength: 28, 'aria-label': 'Outro nome para o Também' });
  const adiciona = () => { const n = livre.value.trim().toUpperCase(); if (!n) return; if (!ed.p5.cred.includes(n)) ed.p5.cred.push(n); livre.value = ''; refaz(); };
  livre.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); adiciona(); } });
  const citacoes = S('CITAÇÕES E CRÉDITOS', [
    campo('Página 5 · autores citados (até 6)', lista({ arr: ed.p5.cit, max: 6, opcoes: OPC_REFS, novo: citLivre, aoMudar: refaz, rotuloAdd: '+ CITAÇÃO', extra: citacao }), 'O trecho vem do banco de referências, sem edição.'),
    campo('Página 5 · "Também:" (referências do rap)', h('div', { class: 'chips' }, nomes.map((n) => h('button', { type: 'button', class: 'chip' + (ed.p5.cred.includes(n) ? ' on' : ''), 'aria-pressed': String(ed.p5.cred.includes(n)), onclick: () => { const i = ed.p5.cred.indexOf(n); if (i >= 0) ed.p5.cred.splice(i, 1); else ed.p5.cred.push(n); refaz(); } }, n, CREDENCIADOS.includes(n) ? '' : ' · livre'))),
      'Nomes já aprovados nas edições anteriores. Um nome livre entra como você escrever; o app avisa para conferir.'),
    h('div', { class: 'linha' }, livre, botao('ADICIONAR', adiciona, { pequeno: true })),
  ], { aberta: false, chave: 'CITAÇÕES' });

  // ── NOTA DE CIÊNCIA
  const n = NOTAS[ed.nota];
  const nota = S('NOTA DA PÁGINA 3', [
    campo('Nota', selecao(Object.entries(NOTAS).map(([id, x]) => [id, x.titulo]), ed.nota, (v) => { ed.nota = v; refaz(); })),
    n ? h('blockquote', { class: 'nota' }, h('p', {}, n.texto), h('small', {}, 'Fonte: ' + n.fonte)) : null,
  ], { aberta: false, chave: 'NOTA' });

  // ── PIX POÉTICO
  const previa = h('p', { class: 'pix-previa' }, SEM_PRESSAO(ed.p8.fim || '…'));
  const pixIn = (i, rot) => campo(rot, h('input', { type: 'text', value: ed.p8.pix[i], maxLength: 24, oninput: (e) => { ed.p8.pix[i] = e.target.value.trim(); muda(); } }));
  const pix = S('PIX POÉTICO · PÁGINA 8', [
    h('p', { class: 'dica' }, `Fixos: "${PIX.banner} · ${PIX.arroba}" e a chave Pix (${PIX.tipo.toLowerCase()}) ${PIX.chave}. O que muda é o nome de cada valor e a palavra final.`),
    campo('Chave Pix (celular)', h('input', { type: 'tel', value: PIX.chave === PIX_VAZIA ? '' : PIX.chave, placeholder: '(DDD) 00000-0000', maxLength: 16, onchange: (e) => { if (guardaPix(e.target.value)) location.reload(); } }), 'Fica guardada só neste aparelho e sai impressa na página 8. Ao confirmar, o app recarrega.'),
    pixIn(0, 'R$ 1'), pixIn(1, 'R$ 2'), pixIn(2, 'R$ 5'),
    campo('Palavra final de "Isso também é …"', h('input', { type: 'text', value: ed.p8.fim, maxLength: 24, oninput: (e) => { ed.p8.fim = e.target.value.trim(); previa.textContent = SEM_PRESSAO(ed.p8.fim || '…'); muda(); } }), 'Até 3 palavras. Texto livre: confira o sentido (as edições anteriores usaram "ayni" e "um selo").'),
    previa,
  ], { aberta: false, chave: 'PIX' });

  // ── DETALHES: enchimento dos vazios, anel do pôster e bloco Faça seu cartaz
  const sn = (v) => (v ? 'sim' : 'nao');
  const detalhes = S('DETALHES · VAZIOS, ANEL E CARTAZ', [
    h('p', { class: 'dica' }, 'Os espaços em branco das páginas recebem desenhos em traço (séries de emblemas, motivos da estética) e alguns versos do banco, sem repetir nenhum. O pôster ganha um anel com moldura, emblemas e a ficha do EP.'),
    campo('Enchimento dos espaços vazios', selecao([['cheio', 'cheio (padrão)'], ['medio', 'médio'], ['leve', 'leve (menos tinta)'], ['nenhum', 'nenhum']], ed.enche || 'cheio', (v) => { if (v === 'cheio') delete ed.enche; else ed.enche = v; refaz(); }), 'Mais enchimento = mais tinta na impressão. O painel de checagem mostra a tinta da folha e do pôster.'),
    campo('Anel de detalhes no pôster', selecao([['sim', 'ligado (padrão)'], ['nao', 'desligado: pôster em tamanho cheio']], sn(ed.anel !== false), (v) => { if (v === 'sim') delete ed.anel; else ed.anel = false; refaz(); }), 'Encolhe o pôster uns 12% e usa a borda para frisos, emblemas e a ficha: faixas e andamento, os oito jogos e as referências da edição.'),
    campo('Bloco "Faça seu cartaz" (QR do FUNDIÇÃO.EXE)', selecao([['sim', 'ligado (padrão)'], ['nao', 'desligado']], sn(ed.cartaz !== false), (v) => { if (v === 'sim') delete ed.cartaz; else ed.cartaz = false; refaz(); }), 'Ligado, a zine tem 13 QRs (8 jogos, entrada, 3 canais e o gerador de cartazes). Desligado, são 12.'),
  ], { aberta: false, chave: 'DETALHES' });

  return h('div', { class: 'editor' }, identidade, estetica, gravuras, versos, citacoes, nota, pix, detalhes);
}
