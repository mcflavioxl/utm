/* Contador de partidas · GoatCounter (sem cookies, não identifica ninguém)
   Para ligar: escreva o código da sua conta GoatCounter entre as aspas.
   Ex.: se o painel é flvxl.goatcounter.com, o código é 'flvxl'. */
(function () {
  var CODIGO = 'flvxl';
  if (!CODIGO) return;
  var partes = location.pathname.split('/').filter(Boolean);
  var jogo = partes.length > 1 ? partes[partes.length - 1].replace(/\.html$/, '') : 'entrada';
  if (jogo === 'index' || jogo === 'utm') jogo = 'entrada';
  // conta a página sem a parte "?..." do endereço; a campanha (zine) vem do utm_campaign
  window.goatcounter = { path: function () { return location.pathname; } };
  var s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + CODIGO + '.goatcounter.com/count');
  document.head.appendChild(s);
  var ja = {};
  function marco(nome) {
    if (ja[nome]) return; ja[nome] = 1;
    var t = 0, envia = function () {
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: jogo + '/' + nome, title: jogo + ' · ' + nome, event: true });
      else if (t++ < 20) setTimeout(envia, 500);
    };
    envia();
  }
  function observa() {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        var el = m.target;
        if (el.classList && (el.classList.contains('screen') || el.classList.contains('ov')) && el.classList.contains('on') && el.id) marco('tela-' + el.id);
      });
    }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }
  if (document.body) observa(); else document.addEventListener('DOMContentLoaded', observa);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button, a');
    if (!b) return;
    if (b.id === 'shareBtn' || b.id === 'bSave') marco('card');
    if (b.id === 'startBtn' || b.id === 'bStart' || b.id === 'bPlay') marco('inicio');
    if (/instagram\.com/.test(b.getAttribute('href') || '')) marco('instagram');
  }, true);
})();
