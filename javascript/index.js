// =========================================
// NEXO | HOME
// Menu, carrossel, busca, sessão e agenda
// =========================================

(function () {
    'use strict';

    var reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    // ---------- Controle de sessão ----------

    var usuario = Nexo.usuario();
    var navActions = document.querySelector('.nav-actions');
    var entrarMenu = document.getElementById('entrarMenu');
    var saudacao = document.getElementById('saudacao');

    var accountMenu = null;
    var accountToggle = null;
    var accountDropdown = null;
    var accountAvatar = null;
    var accountName = null;

    // ---------- Menu da conta ----------

    function definirMenuConta(aberto) {
        if (!accountToggle || !accountDropdown) return;

        accountToggle.setAttribute(
            'aria-expanded',
            String(aberto)
        );

        accountDropdown.hidden = !aberto;
    }

    if (usuario) {

        var primeiroNome = usuario.nome.trim().split(/\s+/)[0];

        navActions.innerHTML = `
            <div class="account-menu" id="accountMenu">

                <button
                    class="account-toggle"
                    id="accountToggle"
                    type="button"
                    aria-label="Minha conta"
                    aria-expanded="false"
                    aria-controls="accountDropdown">

                    <span
                        class="account-avatar"
                        id="accountAvatar"
                        aria-hidden="true">
                    </span>

                    <span class="account-info">

                        <span class="account-name" id="accountName"></span>

                        <span class="account-label">
                            Minha conta
                        </span>

                    </span>

                    <svg
                        class="account-chevron"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true">

                        <path d="m6 9 6 6 6-6"></path>

                    </svg>

                </button>

                <div
                    class="account-dropdown"
                    id="accountDropdown"
                    hidden>

                    <a href="pages/perfil.html">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.8"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true">

                            <circle cx="12" cy="8" r="4"></circle>

                            <path d="M4 21v-2a8 8 0 0 1 16 0v2"></path>

                        </svg>

                        Meu perfil

                    </a>

                    <a href="#nexo-agenda">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.8"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true">

                            <rect
                                x="3"
                                y="5"
                                width="18"
                                height="16"
                                rx="2">
                            </rect>

                            <path d="M16 3v4"></path>

                            <path d="M8 3v4"></path>

                            <path d="M3 10h18"></path>

                        </svg>

                        Minha agenda

                    </a>

                    <div class="account-divider"></div>

                    <button
                        class="account-logout"
                        id="sairConta"
                        type="button">

                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.8"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true">

                            <path d="M10 17l5-5-5-5"></path>

                            <path d="M15 12H3"></path>

                            <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"></path>

                        </svg>

                        Sair da conta

                    </button>

                </div>

            </div>
        `;

        accountMenu = document.getElementById('accountMenu');

        accountToggle = document.getElementById('accountToggle');

        accountDropdown = document.getElementById('accountDropdown');

        accountAvatar = document.getElementById('accountAvatar');

        accountName = document.getElementById('accountName');

        // ---------- Personalização da conta ----------

        function atualizarContaHeader(conta) {
            var nome = conta.nome.trim().split(/\s+/)[0];

            accountName.textContent = 'Olá, ' + nome + '!';

            accountToggle.setAttribute(
                'aria-label',
                'Minha conta de ' + nome
            );

            // Reutiliza a função de avatar da equipe

            desenharAvatar(accountAvatar, conta);

            if (saudacao) {
                saudacao.textContent = 'Olá, ' + nome + '!';
            }
        }

        atualizarContaHeader(usuario);

        // Evita duplicidade no menu mobile

        entrarMenu.hidden = true;

        // ---------- Abrir e fechar menu da conta ----------

        accountToggle.addEventListener('click', function () {
            var aberto =
                accountToggle.getAttribute('aria-expanded') === 'true';

            definirMenu(false);

            definirMenuConta(!aberto);
        });

        accountDropdown.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                definirMenuConta(false);
            });
        });

        // Fecha ao clicar fora

        document.addEventListener('click', function (e) {
            if (!accountMenu.contains(e.target)) {
                definirMenuConta(false);
            }
        });

        // Fecha com Esc

        document.addEventListener('keydown', function (e) {
            if (
                e.key === 'Escape' &&
                accountToggle.getAttribute('aria-expanded') === 'true'
            ) {
                definirMenuConta(false);

                accountToggle.focus();
            }
        });

        // ---------- Encerrar sessão ----------

        function sairConta(e) {
            e.preventDefault();

            Nexo.sair();

            window.location.replace('index.html');
        }

        document.getElementById('sairConta')
            .addEventListener('click', sairConta);

        // ---------- Chamada final ----------

        var chamadaFinal = document.querySelector('.cta-box .btn');

        if (chamadaFinal) {
            chamadaFinal.href = 'pages/perfil.html';

            chamadaFinal.textContent = 'Acessar minha conta';
        }

        // Oculta o login no rodapé

        document.querySelectorAll('.footer-links a').forEach(function (link) {
            if (link.getAttribute('href') === 'pages/login.html') {
                link.hidden = true;
            }
        });
    }

    // ---------- Proteção dos links ----------

    function verificarLogin(e) {
        if (!Nexo.usuario()) {
            e.preventDefault();

            abrirModalAcesso();
        }
    }

    document.querySelectorAll('a[href^="pages/"]').forEach(function (link) {
        var destino = link.getAttribute('href');

        if (
            destino !== 'pages/login.html' &&
            destino !== 'pages/cadastro.html'
        ) {
            link.addEventListener('click', verificarLogin);
        }
    });

    document.querySelectorAll('a[href="#nexo-agenda"]').forEach(function (link) {
        link.addEventListener('click', verificarLogin);
    });

    // Atualiza a página ao retornar pelo navegador

    window.addEventListener('pageshow', function () {
        var usuarioAtual = Nexo.usuario();

        if (
            (usuarioAtual ? usuarioAtual.id : null) !==
            (usuario ? usuario.id : null)
        ) {
            window.location.reload();

            return;
        }

        // Atualiza nome e avatar ao retornar do perfil

        if (usuarioAtual && accountAvatar) {
            atualizarContaHeader(usuarioAtual);

            aplicarConta();
        }

        definirMenuConta(false);
    });

    // ---------- Cabeçalho: sombra ao rolar ----------

    var header = document.getElementById('header');

    function atualizarCabecalho() {
        header.classList.toggle('scrolled', window.scrollY > 8);
    }

    window.addEventListener('scroll', atualizarCabecalho, {
        passive: true
    });

    atualizarCabecalho();

    // ---------- Menu mobile ----------

    var menuButton = document.getElementById('menuToggle');
    var navLinks = document.getElementById('navLinks');

    function definirMenu(aberto) {
        navLinks.classList.toggle('open', aberto);

        menuButton.setAttribute('aria-expanded', String(aberto));

        menuButton.setAttribute(
            'aria-label',
            aberto ? 'Fechar menu' : 'Abrir menu'
        );

        menuButton.textContent = aberto ? '×' : '☰';
    }

    menuButton.addEventListener('click', function () {
        definirMenuConta(false);

        definirMenu(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            definirMenu(false);
        });
    });

    // Fecha com Esc ou ao clicar fora

    document.addEventListener('keydown', function (e) {
        if (
            e.key === 'Escape' &&
            navLinks.classList.contains('open')
        ) {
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

    // Fecha o menu mobile ao retornar para o desktop

    window.addEventListener('resize', function () {
        if (window.innerWidth > 950) {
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
                        if (
                            link.getAttribute('href') ===
                            '#' + entrada.target.id
                        ) {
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
            var destino = link.getAttribute('href');

            if (destino === '#') return;

            var secao = document.querySelector(destino);

            if (secao) observador.observe(secao);
        });
    }

    // ---------- Busca ----------

    var form = document.getElementById('searchForm');
    var campo = document.getElementById('barraPesquisa');
    var dica = document.getElementById('searchHint');

    form.addEventListener('submit', function (e) {
        if (!Nexo.usuario()) {
            e.preventDefault();

            abrirModalAcesso();

            return;
        }

        if (campo.value.trim() === '') {
            e.preventDefault();

            dica.textContent = 'Digite algo para buscar.';

            campo.focus();
        }
    });

    campo.addEventListener('input', function () {
        dica.textContent = '';
    });

    // ---------- Profissionais ----------

    // Se a foto não carregar, mostra as iniciais

    document.querySelectorAll('.pro-avatar').forEach(function (avatar) {
        var img = avatar.querySelector('img');

        if (!img) return;

        function mostrarIniciais() {
            img.remove();

            avatar.textContent = avatar.dataset.initials || '';
        }

        img.addEventListener('error', mostrarIniciais);

        if (img.complete && img.naturalWidth === 0) {
            mostrarIniciais();
        }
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

        var porcentagem = meta > 0
            ? Math.min(100, Math.round((arrecadado / meta) * 100))
            : 0;

        card.querySelector('.campaign-value').textContent =
            moeda.format(arrecadado) + ' de ' + moeda.format(meta);

        card.querySelector('.campaign-percent').textContent =
            porcentagem + '%';

        var barra = card.querySelector('.progress-bar');

        barra.setAttribute('aria-valuemin', '0');
        barra.setAttribute('aria-valuemax', '100');
        barra.setAttribute('aria-valuenow', String(porcentagem));

        card.dataset.porcentagem = String(porcentagem);
    });

    function preencherBarra(card) {
        card.querySelector('.progress-fill').style.width =
            card.dataset.porcentagem + '%';
    }

    // A barra enche quando o card aparece na tela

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

    // ---------- Carrossel de destaques ----------

    var carrossel = document.getElementById('carousel');
    var bolinhas = document.querySelectorAll('#carouselDots button');

    var total = bolinhas.length;
    var atual = 0;
    var timer = null;
    var pausado = false;

    function marcarBolinha(indice) {
        bolinhas.forEach(function (bolinha, n) {
            if (n === indice) {
                bolinha.setAttribute('aria-current', 'true');
            } else {
                bolinha.removeAttribute('aria-current');
            }
        });
    }

    function irPara(indice) {
        atual = (indice + total) % total;

        carrossel.scrollTo({
            left: carrossel.clientWidth * atual,
            behavior: reduceMotion ? 'auto' : 'smooth'
        });

        marcarBolinha(atual);
    }

    // Acompanha o arraste com o dedo / rolagem manual

    var aguardando = false;

    carrossel.addEventListener(
        'scroll',
        function () {
            if (aguardando) return;

            aguardando = true;

            window.requestAnimationFrame(function () {
                var indice = Math.round(
                    carrossel.scrollLeft / carrossel.clientWidth
                );

                if (indice !== atual) {
                    atual = indice;

                    marcarBolinha(atual);
                }

                aguardando = false;
            });
        },
        { passive: true }
    );

    bolinhas.forEach(function (bolinha, n) {
        bolinha.addEventListener('click', function () {
            irPara(n);

            reiniciarAutoplay();
        });
    });

    // Setas do teclado quando o carrossel está focado

    carrossel.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
            e.preventDefault();

            irPara(atual + 1);

            reiniciarAutoplay();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();

            irPara(atual - 1);

            reiniciarAutoplay();
        }
    });

    function iniciarAutoplay() {
        if (
            reduceMotion ||
            pausado ||
            document.hidden ||
            document.getElementById('accessModal').open
        ) return;

        clearInterval(timer);

        timer = setInterval(function () {
            irPara(atual + 1);
        }, 5000);
    }

    function pararAutoplay() {
        clearInterval(timer);

        timer = null;
    }

    function reiniciarAutoplay() {
        pararAutoplay();

        iniciarAutoplay();
    }

    // Pausa quando a pessoa está interagindo

    var area = carrossel.closest('.highlights');

    area.addEventListener('mouseenter', function () {
        pausado = true;

        pararAutoplay();
    });

    area.addEventListener('mouseleave', function () {
        pausado = false;

        iniciarAutoplay();
    });

    area.addEventListener('focusin', function () {
        pausado = true;

        pararAutoplay();
    });

    area.addEventListener('focusout', function () {
        pausado = false;

        iniciarAutoplay();
    });

    carrossel.addEventListener(
        'touchstart',
        function () {
            pararAutoplay();
        },
        { passive: true }
    );

    carrossel.addEventListener(
        'touchend',
        function () {
            iniciarAutoplay();
        },
        { passive: true }
    );

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            pararAutoplay();
        } else {
            iniciarAutoplay();
        }
    });

    // Pausa o carrossel enquanto o modal estiver aberto

    document.getElementById('accessModal')
        .addEventListener('accessopen', pararAutoplay);

    document.getElementById('accessModal')
        .addEventListener('close', iniciarAutoplay);

    // Mantém o slide certo se a janela mudar de tamanho

    window.addEventListener('resize', function () {
        carrossel.scrollLeft = carrossel.clientWidth * atual;
    });

    iniciarAutoplay();

})();

// =========================================
// MODAL DE ACESSO
// Login e cadastro
// =========================================

const accessModal = document.getElementById('accessModal');

const accessClose = document.getElementById('accessClose');

const accessContinue = document.getElementById('accessContinue');

// ---------- Abrir modal ----------

function abrirModalAcesso() {
    if (accessModal.open) return;

    accessModal.showModal();

    accessModal.dispatchEvent(new Event('accessopen'));
}

// ---------- Fechar modal ----------

function fecharModalAcesso() {
    if (accessModal.open) {
        accessModal.close();
    }
}

// Fecha pelo X

accessClose.addEventListener('click', fecharModalAcesso);

// Fecha pelo botão Continuar navegando

accessContinue.addEventListener('click', fecharModalAcesso);

// Fecha ao clicar fora do modal

accessModal.addEventListener('click', function (e) {
    if (e.target === accessModal) {
        fecharModalAcesso();
    }
});

// A tecla Esc fecha o modal naturalmente
// pelo comportamento padrão do elemento dialog.

// =========================================
// AGENDA NEXO
// Eventos pessoais e consultas agendadas
// =========================================

document.addEventListener('DOMContentLoaded', () => {

    let currentDate = new Date();

    currentDate.setDate(1);

    let selectedDate = null;

    let editingId = null;

    const calendar = document.getElementById('agendaDays');

    const monthText = document.getElementById('agendaMonth');

    const titleInput = document.getElementById('agendaTitle');

    const timeInput = document.getElementById('agendaTime');

    const descriptionInput = document.getElementById('agendaDescription');

    const saveButton = document.getElementById('agendaSave');

    const updateButton = document.getElementById('agendaUpdate');

    const selectedDateText = document.getElementById('agendaSelectedDate');

    const agendaForm = document.querySelector('.agenda-form');

    const feedback = document.createElement('p');

    feedback.className = 'agenda-feedback';

    feedback.setAttribute('role', 'status');

    agendaForm.appendChild(feedback);

    // ---------- Controle de acesso ----------

    function verificarLogin() {
        if (!Nexo.usuario()) {
            abrirModalAcesso();

            return false;
        }

        return true;
    }

    // ---------- Eventos do usuário ----------

    function getEvents() {
        const usuario = Nexo.usuario();

        if (!usuario) return [];

        return Array.isArray(usuario.eventos)
            ? usuario.eventos
            : [];
    }

    function getConsultas() {
        const usuario = Nexo.usuario();

        if (!usuario) return [];

        const consultas = Array.isArray(usuario.consultas)
            ? usuario.consultas
            : [];

        return consultas.map(consulta => ({
            id: consulta.id,
            title: 'Consulta com ' + consulta.profissional,
            time: consulta.horario,
            date: consulta.data,
            description: consulta.especialidade,
            tipo: 'consulta'
        }));
    }

    function getAllEvents() {
        return [...getEvents(), ...getConsultas()];
    }

    function saveStorage(events) {
        Nexo.atualizar({
            eventos: events
        });
    }

    // ---------- Formatação de datas ----------

    function formatDate(date) {
        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, '0');

        const day = String(
            date.getDate()
        ).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    function displayDate(date) {
        const partes = date.split('-');

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    // ---------- Calendário ----------

    function renderCalendar() {
        calendar.innerHTML = '';

        const year = currentDate.getFullYear();

        const month = currentDate.getMonth();

        const names = [
            'Janeiro', 'Fevereiro', 'Março',
            'Abril', 'Maio', 'Junho',
            'Julho', 'Agosto', 'Setembro',
            'Outubro', 'Novembro', 'Dezembro'
        ];

        monthText.textContent = `${names[month]} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();

        const lastDay = new Date(year, month + 1, 0).getDate();

        const events = getAllEvents();

        const today = formatDate(new Date());

        for (let i = 0; i < firstDay; i++) {
            const blank = document.createElement('div');

            calendar.appendChild(blank);
        }

        for (let day = 1; day <= lastDay; day++) {
            const element = document.createElement('button');

            element.type = 'button';

            element.classList.add('agenda-day');

            element.textContent = day;

            const date = formatDate(
                new Date(year, month, day)
            );

            element.setAttribute(
                'aria-label',
                displayDate(date)
            );

            if (events.some(event => event.date === date)) {
                element.classList.add('has-event');
            }

            if (date === today) {
                element.classList.add('today');
            }

            if (date === selectedDate) {
                element.classList.add('selected');
            }

            element.onclick = () => {
                if (!verificarLogin()) return;

                selectedDate = date;

                clearForm();

                selectedDateText.textContent = displayDate(date);

                renderCalendar();

                renderSelectedEvents();
            };

            calendar.appendChild(element);
        }
    }

    // ---------- Cards de eventos e consultas ----------

    function createEventCard(event, showActions) {
        const card = document.createElement('div');

        card.className = 'agenda-card';

        const title = document.createElement('strong');

        title.textContent = event.title;

        const date = document.createElement('p');

        date.textContent = displayDate(event.date);

        const time = document.createElement('p');

        time.textContent = event.time;

        const description = document.createElement('small');

        description.textContent = event.description || '';

        card.appendChild(title);

        card.appendChild(date);

        card.appendChild(time);

        card.appendChild(description);

        if (event.tipo === 'consulta') {
            card.classList.add('agenda-consulta');

            const label = document.createElement('p');

            label.className = 'agenda-consulta-label';

            label.textContent = 'Consulta agendada';

            card.appendChild(label);

            if (showActions) {
                const link = document.createElement('a');

                link.href = 'pages/profissionais.html';

                link.className = 'agenda-consulta-link';

                link.textContent = 'Gerenciar consulta';

                link.addEventListener('click', function (e) {
                    if (!verificarLogin()) {
                        e.preventDefault();
                    }
                });

                card.appendChild(link);
            }

        } else if (showActions) {
            const actions = document.createElement('div');

            const editButton = document.createElement('button');

            editButton.type = 'button';

            editButton.className = 'agenda-edit';

            editButton.textContent = 'Editar';

            editButton.onclick = () => editarEvento(event.id);

            const deleteButton = document.createElement('button');

            deleteButton.type = 'button';

            deleteButton.className = 'agenda-delete';

            deleteButton.textContent = 'Excluir';

            deleteButton.onclick = () => deletarEvento(event.id);

            actions.appendChild(editButton);

            actions.appendChild(deleteButton);

            card.appendChild(actions);
        }

        return card;
    }

    // ---------- Eventos da data selecionada ----------

    function renderSelectedEvents() {
        const container = document.getElementById(
            'agendaSelectedEvents'
        );

        container.innerHTML = '';

        if (!Nexo.usuario()) {
            container.textContent =
                'Entre na sua conta para visualizar seus compromissos.';

            return;
        }

        if (!selectedDate) {
            container.textContent = 'Selecione uma data.';

            return;
        }

        const list = getAllEvents()
            .filter(event => event.date === selectedDate)
            .sort((a, b) => a.time.localeCompare(b.time));

        if (!list.length) {
            container.textContent =
                'Nenhum evento ou consulta nessa data.';

            return;
        }

        list.forEach(event => {
            container.appendChild(
                createEventCard(event, true)
            );
        });
    }

    // ---------- Próximos compromissos ----------

    function renderUpcoming() {
        const container = document.getElementById('agendaUpcoming');

        container.innerHTML = '';

        if (!Nexo.usuario()) {
            const message = document.createElement('p');

            message.textContent =
                'Faça login para acompanhar seus eventos e consultas.';

            const button = document.createElement('button');

            button.type = 'button';

            button.className = 'btn btn-primary';

            button.textContent = 'Acessar minha agenda';

            button.addEventListener('click', abrirModalAcesso);

            container.appendChild(message);

            container.appendChild(button);

            return;
        }

        const now = new Date();

        const upcoming = getAllEvents()
            .filter(event => {
                const date = new Date(
                    event.date + 'T' + event.time
                );

                return date >= now;
            })
            .sort((a, b) => {
                return new Date(a.date + 'T' + a.time) -
                    new Date(b.date + 'T' + b.time);
            })
            .slice(0, 5);

        if (!upcoming.length) {
            container.textContent =
                'Você não possui próximos compromissos.';

            return;
        }

        upcoming.forEach(event => {
            container.appendChild(
                createEventCard(event, false)
            );
        });
    }

    // ---------- Limpar formulário ----------

    function clearForm() {
        editingId = null;

        titleInput.value = '';

        timeInput.value = '';

        descriptionInput.value = '';

        feedback.textContent = '';

        saveButton.hidden = false;

        updateButton.hidden = true;
    }

    // ---------- Validação ----------

    function validarEvento() {
        if (!selectedDate) {
            feedback.textContent = 'Selecione uma data no calendário.';

            return false;
        }

        if (!titleInput.value.trim()) {
            feedback.textContent = 'Informe o título do evento.';

            titleInput.focus();

            return false;
        }

        if (!timeInput.value) {
            feedback.textContent = 'Informe o horário do evento.';

            timeInput.focus();

            return false;
        }

        const dataEvento = new Date(
            selectedDate + 'T' + timeInput.value
        );

        if (dataEvento <= new Date()) {
            feedback.textContent =
                'Escolha uma data e um horário futuros.';

            return false;
        }

        return true;
    }

    // ---------- Editar evento ----------

    function editarEvento(id) {
        if (!verificarLogin()) return;

        const event = getEvents().find(
            event => event.id === id
        );

        if (!event) return;

        editingId = id;

        selectedDate = event.date;

        selectedDateText.textContent = displayDate(event.date);

        titleInput.value = event.title;

        timeInput.value = event.time;

        descriptionInput.value = event.description;

        feedback.textContent = '';

        saveButton.hidden = true;

        updateButton.hidden = false;

        agendaForm.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        titleInput.focus();
    }

    // ---------- Excluir evento ----------

    function deletarEvento(id) {
        if (!verificarLogin()) return;

        if (!confirm('Deseja excluir este evento?')) return;

        const events = getEvents().filter(
            event => event.id !== id
        );

        saveStorage(events);

        clearForm();

        renderCalendar();

        renderSelectedEvents();

        renderUpcoming();

        feedback.textContent = 'Evento excluído com sucesso!';
    }

    // ---------- Criar evento ----------

    saveButton.addEventListener('click', () => {
        if (!verificarLogin()) return;

        if (!validarEvento()) return;

        const events = getEvents();

        events.push({
            id: Date.now(),
            title: titleInput.value.trim(),
            time: timeInput.value,
            description: descriptionInput.value.trim(),
            date: selectedDate,
            tipo: 'evento'
        });

        saveStorage(events);

        clearForm();

        renderCalendar();

        renderSelectedEvents();

        renderUpcoming();

        feedback.textContent = 'Evento criado com sucesso!';
    });

    // ---------- Atualizar evento ----------

    updateButton.addEventListener('click', () => {
        if (!verificarLogin()) return;

        if (!editingId) return;

        if (!validarEvento()) return;

        const events = getEvents();

        const event = events.find(
            event => event.id === editingId
        );

        if (!event) return;

        event.title = titleInput.value.trim();

        event.time = timeInput.value;

        event.description = descriptionInput.value.trim();

        event.date = selectedDate;

        saveStorage(events);

        clearForm();

        renderCalendar();

        renderSelectedEvents();

        renderUpcoming();

        feedback.textContent = 'Evento atualizado com sucesso!';
    });

    // ---------- Navegação entre meses ----------

    document.getElementById('agendaPrev').onclick = () => {
        if (!verificarLogin()) return;

        currentDate.setMonth(
            currentDate.getMonth() - 1
        );

        renderCalendar();
    };

    document.getElementById('agendaNext').onclick = () => {
        if (!verificarLogin()) return;

        currentDate.setMonth(
            currentDate.getMonth() + 1
        );

        renderCalendar();
    };

    // ---------- Proteção dos campos da agenda ----------

    [titleInput, timeInput, descriptionInput].forEach(input => {

        // Impede o preenchimento enquanto estiver deslogado

        input.readOnly = !Nexo.usuario();

        input.addEventListener('click', () => {
            verificarLogin();
        });

        // Permite abrir o modal pelo teclado

        input.addEventListener('keydown', e => {
            if (
                !Nexo.usuario() &&
                (e.key === 'Enter' || e.key === ' ')
            ) {
                e.preventDefault();

                abrirModalAcesso();
            }
        });

    });

    // ---------- Inicialização ----------

    clearForm();

    renderCalendar();

    renderSelectedEvents();

    renderUpcoming();

    // Atualiza os compromissos ao retornar para a Home

    window.addEventListener('pageshow', () => {
        renderCalendar();

        renderSelectedEvents();

        renderUpcoming();
    });

});