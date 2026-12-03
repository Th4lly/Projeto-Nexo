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

    // acompanha o arraste com o dedo / rolagem manual
    var aguardando = false;

    carrossel.addEventListener(
        'scroll',
        function () {
            if (aguardando) return;
            aguardando = true;

            window.requestAnimationFrame(function () {
                var indice = Math.round(carrossel.scrollLeft / carrossel.clientWidth);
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

    // setas do teclado quando o carrossel está focado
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
        if (reduceMotion || pausado || document.hidden) return;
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

    // pausa quando a pessoa está interagindo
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

    // mantém o slide certo se a janela mudar de tamanho
    window.addEventListener('resize', function () {
        carrossel.scrollLeft = carrossel.clientWidth * atual;
    });

    iniciarAutoplay();
})();

//calêndario
document.addEventListener("DOMContentLoaded",()=>{

let currentDate = new Date();

let selectedDate = null;

let editingId = null;

let events =
JSON.parse(
localStorage.getItem("nexoAgenda")
) || [];

const calendar =
document.getElementById("agendaDays");

const monthText =
document.getElementById("agendaMonth");

function saveStorage(){

    localStorage.setItem(
        "nexoAgenda",
        JSON.stringify(events)
    );

}

function renderCalendar(){

    calendar.innerHTML = "";

    const year =
    currentDate.getFullYear();

    const month =
    currentDate.getMonth();

    const names = [
        "Janeiro","Fevereiro","Março",
        "Abril","Maio","Junho",
        "Julho","Agosto","Setembro",
        "Outubro","Novembro","Dezembro"
    ];

    monthText.textContent =
    `${names[month]} ${year}`;

    const firstDay =
    new Date(year,month,1).getDay();

    const lastDay =
    new Date(year,month+1,0).getDate();

    for(let i=0;i<firstDay;i++){

        const blank =
        document.createElement("div");

        calendar.appendChild(blank);

    }

    for(let day=1; day<=lastDay; day++){

        const element =
        document.createElement("div");

        element.classList.add(
            "agenda-day"
        );

        element.textContent = day;

        const date =
        `${year}-${month+1}-${day}`;

        if(
            events.some(
                e=>e.date===date
            )
        ){
            element.classList.add(
                "has-event"
            );
        }

        const today =
        new Date();

        if(
            day===today.getDate() &&
            month===today.getMonth() &&
            year===today.getFullYear()
        ){
            element.classList.add(
                "today"
            );
        }

        element.onclick = ()=>{

            document
            .querySelectorAll(
                ".agenda-day"
            )
            .forEach(d=>
                d.classList.remove(
                    "selected"
                ));

            element.classList.add(
                "selected"
            );

            selectedDate = date;

            document
            .getElementById(
                "agendaSelectedDate"
            ).textContent =
            date;

            renderSelectedEvents();
        };

        calendar.appendChild(element);
    }
}

function renderSelectedEvents(){

    const container =
    document.getElementById(
        "agendaSelectedEvents"
    );

    container.innerHTML = "";

    const list =
    events.filter(
        e=>e.date===selectedDate
    );

    if(!list.length){

        container.innerHTML =
        "Nenhum evento nessa data.";

        return;
    }

    list.forEach(event=>{

        container.innerHTML += `

        <div class="agenda-card">

            <strong>${event.title}</strong>

            <p>${event.time}</p>

            <small>${event.description}</small>

            <br>

            <button
            class="agenda-edit"
            onclick="editarEvento(${event.id})">

            Editar

            </button>

            <button
            class="agenda-delete"
            onclick="deletarEvento(${event.id})">

            Excluir

            </button>

        </div>

        `;
    });
}

function renderUpcoming(){

    const container =
    document.getElementById(
        "agendaUpcoming"
    );

    container.innerHTML="";

    events
    .sort((a,b)=>
        new Date(a.date) -
        new Date(b.date)
    )
    .slice(0,5)
    .forEach(event=>{

        container.innerHTML+=`

        <div class="agenda-card">

            <strong>${event.title}</strong>

            <p>${event.date}</p>

            <small>${event.time}</small>

        </div>

        `;
    });

}

window.editarEvento = function(id){

    const event =
    events.find(
        e=>e.id===id
    );

    editingId = id;

    document.getElementById(
        "agendaTitle"
    ).value =
    event.title;

    document.getElementById(
        "agendaTime"
    ).value =
    event.time;

    document.getElementById(
        "agendaDescription"
    ).value =
    event.description;
}

window.deletarEvento = function(id){

    if(!confirm(
        "Deseja excluir?"
    )) return;

    events =
    events.filter(
        e=>e.id!==id
    );

    saveStorage();

    renderCalendar();
    renderSelectedEvents();
    renderUpcoming();
}

document.getElementById(
"agendaSave"
)
.addEventListener("click",()=>{

    if(!selectedDate) return;

    events.push({

        id:Date.now(),

        title:
        document.getElementById(
        "agendaTitle"
        ).value,

        time:
        document.getElementById(
        "agendaTime"
        ).value,

        description:
        document.getElementById(
        "agendaDescription"
        ).value,

        date:selectedDate

    });

    saveStorage();

    renderCalendar();
    renderSelectedEvents();
    renderUpcoming();

});

document.getElementById(
"agendaUpdate"
)
.addEventListener("click",()=>{

    if(!editingId) return;

    const event =
    events.find(
        e=>e.id===editingId
    );

    event.title =
    document.getElementById(
    "agendaTitle"
    ).value;

    event.time =
    document.getElementById(
    "agendaTime"
    ).value;

    event.description =
    document.getElementById(
    "agendaDescription"
    ).value;

    saveStorage();

    renderSelectedEvents();

    renderUpcoming();

});

document
.getElementById("agendaPrev")
.onclick=()=>{

currentDate.setMonth(
currentDate.getMonth()-1
);

renderCalendar();

};

document
.getElementById("agendaNext")
.onclick=()=>{

currentDate.setMonth(
currentDate.getMonth()+1
);

renderCalendar();

};

renderCalendar();

renderUpcoming();

});