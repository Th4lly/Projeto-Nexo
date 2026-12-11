// =========================================
// NEXO | HOME
// Menu mobile, carrossel de destaques, busca e destaque do menu
// =========================================

(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Cabeçalho: sombra ao rolar ----------

    var header = document.getElementById('header');

    function atualizarCabecalho() {
        header.classList.toggle('scrolled', window.scrollY > 8);
    }

    window.addEventListener('scroll', atualizarCabecalho, { passive: true });
    atualizarCabecalho();

    // ---------- Menu mobile ----------

    var menuButton = document.getElementById('menuToggle');
    var navLinks = document.getElementById('navLinks');

    function definirMenu(aberto) {
        navLinks.classList.toggle('open', aberto);
        menuButton.setAttribute('aria-expanded', String(aberto));
        menuButton.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
        menuButton.textContent = aberto ? '×' : '☰';
    }

    menuButton.addEventListener('click', function () {
        definirMenu(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            definirMenu(false);
        });
    });

    // fecha com Esc ou ao clicar fora
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) {
            definirMenu(false);
            menuButton.focus();
        }
    });

    document.addEventListener('click', function (e) {
        if (
            navLinks.classList.contains('open') &&
            !navLinks.contains(e.target) &&
            !menuButton.contains(e.target)
        ) {
            definirMenu(false);
        }
    });

    // ---------- Menu: destaca a seção visível ----------

    var linksDoMenu = navLinks.querySelectorAll('a[href^="#"]');

    if ('IntersectionObserver' in window) {
        var observador = new IntersectionObserver(
            function (entradas) {
                entradas.forEach(function (entrada) {
                    if (!entrada.isIntersecting) return;

                    linksDoMenu.forEach(function (link) {
                        if (link.getAttribute('href') === '#' + entrada.target.id) {
                            link.setAttribute('aria-current', 'true');
                        } else {
                            link.removeAttribute('aria-current');
                        }
                    });
                });
            },
            { rootMargin: '-45% 0px -50% 0px' }
        );

        linksDoMenu.forEach(function (link) {
            var secao = document.querySelector(link.getAttribute('href'));
            if (secao) observador.observe(secao);
        });
    }

    // ---------- Busca ----------

    var form = document.getElementById('searchForm');
    var campo = document.getElementById('barraPesquisa');
    var dica = document.getElementById('searchHint');

    form.addEventListener('submit', function (e) {
        if (campo.value.trim() === '') {
            e.preventDefault();
            dica.textContent = 'Digite algo para buscar.';
            campo.focus();
        }
    });

    campo.addEventListener('input', function () {
        dica.textContent = '';
    });

    // ---------- Profissionais: horários e agendamento (simulado) ----------

    var modalPro = document.getElementById('proModal');
    var modalNome = document.getElementById('proModalName');
    var modalEsp = document.getElementById('proModalSpecialty');
    var modalHora = document.getElementById('proModalTime');
    var cartaoAtual = null;
    var horarioAtual = '';

    // se a foto não carregar, mostra as iniciais
    document.querySelectorAll('.pro-avatar').forEach(function (avatar) {
        var img = avatar.querySelector('img');
        if (!img) return;

        function mostrarIniciais() {
            img.remove();
            avatar.textContent = avatar.dataset.initials || '';
        }

        img.addEventListener('error', mostrarIniciais);
        if (img.complete && img.naturalWidth === 0) mostrarIniciais();
    });

    document.querySelectorAll('.pro-card').forEach(function (card) {
        var botoes = card.querySelectorAll('.schedule-button');
        var feedback = card.querySelector('.pro-feedback');
        var agendar = card.querySelector('.appointment-button');

        function limparFeedback() {
            feedback.textContent = '';
            feedback.classList.remove('success');
        }

        botoes.forEach(function (botao) {
            botao.addEventListener('click', function () {
                var estavaMarcado = botao.getAttribute('aria-pressed') === 'true';

                botoes.forEach(function (b) {
                    b.setAttribute('aria-pressed', 'false');
                });

                botao.setAttribute('aria-pressed', estavaMarcado ? 'false' : 'true');
                limparFeedback();
            });
        });

        agendar.addEventListener('click', function () {
            var marcado = card.querySelector('.schedule-button[aria-pressed="true"]');

            if (!marcado) {
                feedback.classList.remove('success');
                feedback.textContent = 'Escolha um horário antes de agendar.';
                return;
            }

            cartaoAtual = card;
            horarioAtual = marcado.textContent.trim();

            modalNome.textContent = agendar.dataset.professional;
            modalEsp.textContent = agendar.dataset.specialty;
            modalHora.textContent = horarioAtual;
            modalPro.showModal();
        });
    });

    document.getElementById('proCancel').addEventListener('click', function () {
        modalPro.close();
    });

    modalPro.addEventListener('click', function (e) {
        if (e.target === modalPro) modalPro.close();
    });

    document.getElementById('proConfirm').addEventListener('click', function () {
        var feedback = cartaoAtual.querySelector('.pro-feedback');
        feedback.classList.add('success');
        feedback.textContent =
            'Consulta agendada com ' + modalNome.textContent + ' (' + horarioAtual + ').';
        modalPro.close();
    });

    // ---------- Doações: valores e barra de progresso ----------

    var moeda = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0
    });

    var campanhas = document.querySelectorAll('.campaign-card');

    campanhas.forEach(function (card) {
        var meta = Number(card.dataset.meta);
        var arrecadado = Number(card.dataset.arrecadado);
        var porcentagem = meta > 0 ? Math.min(100, Math.round((arrecadado / meta) * 100)) : 0;

        card.querySelector('.campaign-value').textContent =
            moeda.format(arrecadado) + ' de ' + moeda.format(meta);
        card.querySelector('.campaign-percent').textContent = porcentagem + '%';

        var barra = card.querySelector('.progress-bar');
        barra.setAttribute('aria-valuemin', '0');
        barra.setAttribute('aria-valuemax', '100');
        barra.setAttribute('aria-valuenow', String(porcentagem));

        card.dataset.porcentagem = String(porcentagem);
    });

    function preencherBarra(card) {
        card.querySelector('.progress-fill').style.width = card.dataset.porcentagem + '%';
    }

    // a barra enche quando o card aparece na tela
    if ('IntersectionObserver' in window) {
        var observadorBarras = new IntersectionObserver(
            function (entradas, obs) {
                entradas.forEach(function (entrada) {
                    if (entrada.isIntersecting) {
                        preencherBarra(entrada.target);
                        obs.unobserve(entrada.target);
                    }
                });
            },
            { threshold: 0.4 }
        );

        campanhas.forEach(function (card) {
            observadorBarras.observe(card);
        });
    } else {
        campanhas.forEach(preencherBarra);
    }

})();
