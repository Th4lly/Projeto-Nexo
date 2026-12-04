
/* DATA DE NASCIMENTO */

const dia = document.getElementById("dia");
const mes = document.getElementById("mes");
const ano = document.getElementById("ano");

const anoAtual = new Date().getFullYear();

// Preenche os anos
for (let i = anoAtual; i >= 1900; i--) {
    ano.add(new Option(i, i));
}

// Atualiza os dias conforme o mês e o ano
function atualizarDias() {
    const diaAnterior = dia.value;

    const totalDias = mes.value
        ? new Date(ano.value || 2000, mes.value, 0).getDate()
        : 31;

    dia.innerHTML = '<option value="" disabled selected>Dia</option>';

    for (let i = 1; i <= totalDias; i++) {
        dia.add(new Option(i, i));
    }

    if (diaAnterior && Number(diaAnterior) <= totalDias) {
        dia.value = diaAnterior;
    }
}

atualizarDias();

mes.addEventListener("change", atualizarDias);
ano.addEventListener("change", atualizarDias);


/* MOSTRAR E OCULTAR SENHA */

const senha = document.getElementById("password");
const botaoSenha = document.querySelector(".toggle-password");

botaoSenha.addEventListener("click", function () {

    if (senha.type === "password") {

        senha.type = "text";

        botaoSenha.innerHTML = '<i class="bi bi-eye-slash"></i>';

        botaoSenha.setAttribute("aria-label", "Ocultar senha");

    } else {

        senha.type = "password";

        botaoSenha.innerHTML = '<i class="bi bi-eye"></i>';

        botaoSenha.setAttribute("aria-label", "Mostrar senha");

    }

});


/* MÁSCARA DO CPF */

const cpf = document.getElementById("cpf");

cpf.addEventListener("input", function () {

    let valor = cpf.value.replace(/\D/g, "").slice(0, 11);

    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    cpf.value = valor;

});


/* VALIDAÇÃO DO FORMULÁRIO */

const formulario = document.getElementById("registerForm");
const nome = document.getElementById("fullName");
const pronome = document.getElementById("pronoun");
const email = document.getElementById("email");
const feedback = document.getElementById("feedback");
const botaoCadastrar = document.querySelector(".submit-button");

let tempoRedirecionamento = null;


// Exibe mensagens de erro ou sucesso

function mostrarFeedback(mensagem, sucesso = false) {

    feedback.textContent = mensagem;

    feedback.style.color = sucesso
        ? "#2f4d2f"
        : "#a12626";

}


// Restaura o botão de cadastro

function restaurarBotao() {

    botaoCadastrar.disabled = false;
    botaoCadastrar.textContent = "Cadastrar";

}


/* CADASTRO DE USUÁRIO */

formulario.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (botaoCadastrar.disabled) return;

    feedback.textContent = "";

    const nomeCadastro = nome.value.trim();
    const emailCadastro = email.value.trim().toLowerCase();

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    // Validação do nome

    if (nomeCadastro.length < 3) {

        mostrarFeedback("Informe seu nome completo.");
        nome.focus();
        return;

    }


    // Validação do pronome

    if (!pronome.value) {

        mostrarFeedback("Selecione seu pronome.");
        pronome.focus();
        return;

    }


    // Validação da data de nascimento

    if (!dia.value || !mes.value || !ano.value) {

        mostrarFeedback("Informe sua data de nascimento.");
        dia.focus();
        return;

    }

    const nascimento = new Date(
        Number(ano.value),
        Number(mes.value) - 1,
        Number(dia.value)
    );

    if (nascimento > new Date()) {

        mostrarFeedback("Informe uma data de nascimento válida.");
        dia.focus();
        return;

    }


    // Validação do CPF

    if (cpf.value.replace(/\D/g, "").length !== 11) {

        mostrarFeedback("Informe os 11 números do CPF.");
        cpf.focus();
        return;

    }


    // Validação do e-mail

    if (!formatoEmail.test(emailCadastro)) {

        mostrarFeedback("Informe um e-mail válido.");
        email.focus();
        return;

    }


    // Validação da senha

    if (senha.value.length < 8) {

        mostrarFeedback(
            "A senha deve possuir pelo menos 8 caracteres."
        );

        senha.focus();
        return;

    }


    /* PROCESSAMENTO DO CADASTRO */

    botaoCadastrar.disabled = true;
    botaoCadastrar.textContent = "Cadastrando...";

    try {

        const resultado = await Nexo.cadastrar({

            nome: nomeCadastro,

            pronome: pronome.value,

            nascimento: {
                dia: Number(dia.value),
                mes: Number(mes.value),
                ano: Number(ano.value)
            },

            email: emailCadastro,

            senha: senha.value

        });


        // Cadastro não realizado

        if (!resultado.sucesso) {

            mostrarFeedback(resultado.mensagem);

            restaurarBotao();

            return;

        }


        // Cadastro realizado

        mostrarFeedback(resultado.mensagem, true);

        botaoCadastrar.textContent = "Redirecionando...";

        tempoRedirecionamento = setTimeout(function () {

            window.location.href = "login.html";

        }, 1500);


    } catch (erro) {

        mostrarFeedback(
            "Não foi possível realizar o cadastro. Tente novamente."
        );

        restaurarBotao();

        console.error(erro);

    }

});


/* CONTROLE DE NAVEGAÇÃO */

// Evita que o botão fique travado ao voltar pelo navegador

window.addEventListener("pageshow", function () {

    restaurarBotao();

    feedback.textContent = "";

    senha.value = "";
    senha.type = "password";

    botaoSenha.innerHTML = '<i class="bi bi-eye"></i>';

    botaoSenha.setAttribute("aria-label", "Mostrar senha");

});

window.addEventListener("pagehide", function () {

    clearTimeout(tempoRedirecionamento);

    senha.value = "";

});
