
/* ========================================
   PREFERÊNCIAS DO USUÁRIO (todas as páginas)
   Carregue no <head>, SEM defer, para as
   preferências valerem antes da página aparecer:
 
   <script src="../javascript/preferencias.js"></script>
======================================== */
 
(function () {
    'use strict';
 
    var CHAVE = 'nexo-config';
    var raiz = document.documentElement;
    var librasAtiva = false;
 
    var classes = {
        'a11y.contraste': 'a11y-contrast',
        'a11y.espacamento': 'a11y-spacing',
        'a11y.fonte': 'a11y-font',
        'a11y.links': 'a11y-links',
        'a11y.movimento': 'a11y-reduce-motion',
        'a11y.foco': 'a11y-focus'
    };
 
    function ler() {
        try {
            return JSON.parse(localStorage.getItem(CHAVE)) || {};
        } catch (e) {
            return {};
        }
    }
 
    // VLibras: tradutor oficial do governo para Libras
    function ativarLibras() {
        if (librasAtiva || document.querySelector("[vw]")) return;
 
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', ativarLibras);
            return;
        }
 
        librasAtiva = true;
 
        var caixa = document.createElement('div');
        caixa.setAttribute('vw', '');
        caixa.className = 'enabled';
        caixa.innerHTML =
            '<div vw-access-button class="active"></div>' +
            '<div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
        document.body.appendChild(caixa);
 
        var script = document.createElement('script');
        script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
        script.onload = function () {
            new window.VLibras.Widget('https://vlibras.gov.br/app');
        };
        document.body.appendChild(script);
    }
 
    function trialActive(){try{const u=JSON.parse(localStorage.getItem('nexo-usuario'));const t=JSON.parse(localStorage.getItem('nexo-pro:'+encodeURIComponent(u?.email||'')));return !!u && !!t && !t.cancelled && Date.now()<t.end;}catch{return false;}}
    window.NexoProAtivo=trialActive;
    function aplicar(p) {
        Object.keys(classes).forEach(function (chave) {
            raiz.classList.toggle(classes[chave], !!p[chave]);
        });
 
        raiz.classList.toggle('a11y-text-lg', p['a11y.texto'] === 'lg');
        raiz.classList.toggle('a11y-text-xl', p['a11y.texto'] === 'xl');
 
        // Tema de cor só vale para assinantes PRO
        if (trialActive() && p['pro.tema'] && p['pro.tema'] !== 'padrao') {
            raiz.setAttribute('data-tema', p['pro.tema']);
        } else {
            raiz.removeAttribute('data-tema');
        }
 
        if (p['a11y.libras']) ativarLibras();
    }
 
    window.NexoPrefs = { aplicar: aplicar, ler: ler, chave: CHAVE };
 
    aplicar(ler());
})();
 
