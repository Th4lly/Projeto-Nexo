
/* ========================================
   1. ELEMENTOS DA AGENDA
======================================== */

const agendaPrev = document.getElementById("agendaPrev");
const agendaNext = document.getElementById("agendaNext");

const agendaMonth = document.getElementById("agendaMonth");
const agendaDays = document.getElementById("agendaDays");

const agendaUpcoming = document.getElementById("agendaUpcoming");
const agendaSelectedEvents = document.getElementById("agendaSelectedEvents");
const agendaSelectedDate = document.getElementById("agendaSelectedDate");

const agendaForm = document.getElementById("agendaForm");
const agendaTitle = document.getElementById("agendaTitle");
const agendaTime = document.getElementById("agendaTime");
const agendaDescription = document.getElementById("agendaDescription");

const agendaSave = document.getElementById("agendaSave");
const agendaUpdate = document.getElementById("agendaUpdate");


/* ========================================
   2. ESTADO DA AGENDA
======================================== */

const hoje = new Date();

let mesAtual = hoje.getMonth();
let anoAtual = hoje.getFullYear();

let dataSelecionada = criarDataISO(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate()
);

let eventoEmEdicao = null;

const STORAGE_KEY = "nexo-agenda-eventos:" + encodeURIComponent(window.Nexo?.usuario()?.email || "visitante");


/* ========================================
   3. FUNÇÕES DE DATA
======================================== */

function criarDataISO(ano, mes, dia) {
    return [
        ano,
        String(mes + 1).padStart(2, "0"),
        String(dia).padStart(2, "0")
    ].join("-");
}


function converterData(data) {
    const [ano, mes, dia] = data.split("-").map(Number);

    return new Date(ano, mes - 1, dia);
}


function formatarData(data) {
    return converterData(data).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}


function dataDeHoje() {
    return criarDataISO(
        hoje.getFullYear(),
        hoje.getMonth(),
        hoje.getDate()
    );
}


/* ========================================
   4. ARMAZENAMENTO
======================================== */

function carregarEventos() {
    try {
        const dados = localStorage.getItem(STORAGE_KEY);

        if (!dados) {
            return [];
        }

        const eventos = JSON.parse(dados);

        return Array.isArray(eventos) ? eventos : [];

    } catch (erro) {
        console.error("Erro ao carregar eventos:", erro);
        return [];
    }
}


let eventos = carregarEventos();


function salvarArmazenamento() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(eventos)
        );

        return true;

    } catch (erro) {
        console.error("Erro ao salvar eventos:", erro);

        alert(
            "Não foi possível salvar o evento. Verifique o armazenamento do navegador."
        );

        return false;
    }
}


/* ========================================
   5. RENDERIZAR CALENDÁRIO
======================================== */

function renderizarCalendario() {

    agendaDays.replaceChildren();

    const primeiroDia = new Date(
        anoAtual,
        mesAtual,
        1
    );

    const ultimoDia = new Date(
        anoAtual,
        mesAtual + 1,
        0
    );

    const quantidadeDias = ultimoDia.getDate();
    const diaSemanaInicial = primeiroDia.getDay();

    const diasAnteriores = diaSemanaInicial;

    const totalCelulas = 42;

    agendaMonth.textContent = primeiroDia.toLocaleDateString(
        "pt-BR",
        {
            month: "long",
            year: "numeric"
        }
    );


    for (let i = 0; i < totalCelulas; i++) {

        const dia = i - diasAnteriores + 1;

        const data = new Date(
            anoAtual,
            mesAtual,
            dia
        );

        const dataISO = criarDataISO(
            data.getFullYear(),
            data.getMonth(),
            data.getDate()
        );

        const botao = document.createElement("button");

        botao.type = "button";
        botao.classList.add("agenda-day");

        botao.textContent = data.getDate();

        botao.dataset.date = dataISO;

        botao.setAttribute(
            "aria-label",
            formatarData(dataISO)
        );


        if (data.getMonth() !== mesAtual) {
            botao.classList.add("other-month");
        }


        if (dataISO === dataDeHoje()) {
            botao.classList.add("today");
            botao.setAttribute("aria-current", "date");
        }


        if (dataISO === dataSelecionada) {
            botao.classList.add("selected");
            botao.setAttribute("aria-pressed", "true");
        } else {
            botao.setAttribute("aria-pressed", "false");
        }


        const possuiEvento = eventos.some(
            evento => evento.date === dataISO
        );

        if (possuiEvento) {
            botao.classList.add("has-event");
            botao.setAttribute(
                "aria-label",
                `${formatarData(dataISO)}. Possui evento.`
            );
        }


        botao.addEventListener("click", () => {

            dataSelecionada = dataISO;

            mesAtual = data.getMonth();
            anoAtual = data.getFullYear();

            eventoEmEdicao = null;

            limparFormulario();
            atualizarDataSelecionada();

            renderizarTudo();

        });


        agendaDays.appendChild(botao);

    }

}


/* ========================================
   6. DATA SELECIONADA
======================================== */

function atualizarDataSelecionada() {

    agendaSelectedDate.textContent = formatarData(
        dataSelecionada
    );

}


/* ========================================
   7. CRIAR CARD DE EVENTO
======================================== */

function criarCardEvento(evento, mostrarData = false) {

    const card = document.createElement("article");

    card.classList.add("agenda-card");


    const titulo = document.createElement("h4");

    titulo.textContent = evento.title;


    const horario = document.createElement("p");

    horario.textContent = evento.time
        ? `Horário: ${evento.time}`
        : "Horário não informado";


    card.appendChild(titulo);


    if (mostrarData) {

        const data = document.createElement("p");

        data.classList.add("agenda-card-date");

        data.textContent = formatarData(evento.date);

        card.appendChild(data);

    }


    card.appendChild(horario);


    if (evento.description) {

        const descricao = document.createElement("p");

        descricao.textContent = evento.description;

        card.appendChild(descricao);

    }


    const botaoEditar = document.createElement("button");

    botaoEditar.type = "button";
    botaoEditar.classList.add("agenda-edit");

    botaoEditar.textContent = "Editar";

    botaoEditar.setAttribute(
        "aria-label",
        `Editar evento ${evento.title}`
    );

    botaoEditar.addEventListener("click", () => {

        editarEvento(evento.id);

    });


    const botaoExcluir = document.createElement("button");

    botaoExcluir.type = "button";
    botaoExcluir.classList.add("agenda-delete");

    botaoExcluir.textContent = "Excluir";

    botaoExcluir.setAttribute(
        "aria-label",
        `Excluir evento ${evento.title}`
    );

    botaoExcluir.addEventListener("click", () => {

        excluirEvento(evento.id);

    });


    card.appendChild(botaoEditar);
    card.appendChild(botaoExcluir);

    return card;

}


/* ========================================
   8. EVENTOS DO DIA SELECIONADO
======================================== */

function renderizarEventosSelecionados() {

    agendaSelectedEvents.replaceChildren();

    const eventosDoDia = eventos.filter(
        evento => evento.date === dataSelecionada
    );


    if (eventosDoDia.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.classList.add("agenda-empty");

        mensagem.textContent = "Nenhum evento nesta data.";

        agendaSelectedEvents.appendChild(mensagem);

        return;
    }


    eventosDoDia.forEach(evento => {

        const card = criarCardEvento(evento);

        agendaSelectedEvents.appendChild(card);

    });

}


/* ========================================
   9. PRÓXIMOS EVENTOS
======================================== */

function renderizarProximosEventos() {

    agendaUpcoming.replaceChildren();

    const hojeISO = dataDeHoje();

    const proximos = eventos
        .filter(evento => evento.date >= hojeISO)
        .sort((a, b) => {

            const dataA = `${a.date} ${a.time || "00:00"}`;
            const dataB = `${b.date} ${b.time || "00:00"}`;

            return dataA.localeCompare(dataB);

        })
        .slice(0, 5);


    if (proximos.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.classList.add("agenda-empty");

        mensagem.textContent = "Não há próximos eventos.";

        agendaUpcoming.appendChild(mensagem);

        return;
    }


    proximos.forEach(evento => {

        const card = criarCardEvento(evento, true);

        agendaUpcoming.appendChild(card);

    });

}


/* ========================================
   10. RENDERIZAR TODA A AGENDA
======================================== */

function renderizarTudo() {

    renderizarCalendario();

    renderizarEventosSelecionados();

    renderizarProximosEventos();

    atualizarDataSelecionada();

}


/* ========================================
   11. LIMPAR FORMULÁRIO
======================================== */

function limparFormulario() {

    agendaForm.reset();

    eventoEmEdicao = null;

    agendaSave.disabled = false;

    agendaUpdate.disabled = true;

}


/* ========================================
   12. SALVAR EVENTO
======================================== */

agendaForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const titulo = agendaTitle.value.trim();

    const horario = agendaTime.value;

    const descricao = agendaDescription.value.trim();


    if (!titulo) {

        alert("Informe o título do evento.");

        agendaTitle.focus();

        return;
    }


    const novoEvento = {

        id: gerarID(),

        title: titulo,

        date: dataSelecionada,

        time: horario,

        description: descricao

    };


    eventos.push(novoEvento);


    if (!salvarArmazenamento()) {

        eventos.pop();

        return;
    }


    limparFormulario();

    renderizarTudo();

    alert("Evento salvo com sucesso!");

});


/* ========================================
   13. GERAR IDENTIFICADOR
======================================== */

function gerarID() {

    if (window.crypto && window.crypto.randomUUID) {
        return window.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;

}


/* ========================================
   14. EDITAR EVENTO
======================================== */

function editarEvento(id) {

    const evento = eventos.find(
        item => item.id === id
    );

    if (!evento) {
        return;
    }


    eventoEmEdicao = id;

    dataSelecionada = evento.date;

    const data = converterData(evento.date);

    mesAtual = data.getMonth();
    anoAtual = data.getFullYear();


    agendaTitle.value = evento.title;

    agendaTime.value = evento.time;

    agendaDescription.value = evento.description;


    agendaSave.disabled = true;

    agendaUpdate.disabled = false;


    renderizarTudo();

    agendaTitle.focus();

    agendaForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* ========================================
   15. ATUALIZAR EVENTO
======================================== */

agendaUpdate.addEventListener("click", () => {

    if (!eventoEmEdicao) {
        return;
    }


    const titulo = agendaTitle.value.trim();

    if (!titulo) {

        alert("Informe o título do evento.");

        agendaTitle.focus();

        return;
    }


    const indice = eventos.findIndex(
        evento => evento.id === eventoEmEdicao
    );

    if (indice === -1) {
        return;
    }


    const eventoAnterior = { ...eventos[indice] };


    eventos[indice] = {

        ...eventos[indice],

        title: titulo,

        date: dataSelecionada,

        time: agendaTime.value,

        description: agendaDescription.value.trim()

    };


    if (!salvarArmazenamento()) {

        eventos[indice] = eventoAnterior;

        return;
    }


    limparFormulario();

    renderizarTudo();

    alert("Evento atualizado com sucesso!");

});


/* ========================================
   16. EXCLUIR EVENTO
======================================== */

function excluirEvento(id) {

    const confirmar = confirm(
        "Tem certeza de que deseja excluir este evento?"
    );

    if (!confirmar) {
        return;
    }


    const eventosAnteriores = [...eventos];

    eventos = eventos.filter(
        evento => evento.id !== id
    );


    if (!salvarArmazenamento()) {

        eventos = eventosAnteriores;

        return;
    }


    if (eventoEmEdicao === id) {
        limparFormulario();
    }


    renderizarTudo();

}


/* ========================================
   17. NAVEGAÇÃO ENTRE MESES
======================================== */

agendaPrev.addEventListener("click", () => {

    mesAtual--;

    if (mesAtual < 0) {

        mesAtual = 11;

        anoAtual--;

    }

    renderizarTudo();

});


agendaNext.addEventListener("click", () => {

    mesAtual++;

    if (mesAtual > 11) {

        mesAtual = 0;

        anoAtual++;

    }

    renderizarTudo();

});


/* ========================================
   18. INICIALIZAÇÃO
======================================== */

agendaUpdate.disabled = true;

renderizarTudo();
