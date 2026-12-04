
/* ELEMENTOS DO FORMULÁRIO */

const formulario = document.getElementById("loginForm");
const email = document.getElementById("email");
const senha = document.getElementById("password");
const lembrar = document.getElementById("remember");
const feedback = document.getElementById("feedback");

const botaoSenha = document.querySelector(".toggle-password");
const botaoEntrar = formulario.querySelector('button[type="submit"]');

const esqueceuSenha = document.getElementById("forgotPassword");

let tempoRedirecionamento = null;


/* LEMBRAR E-MAIL */

function carregarEmailLembrado() {

    const emailSalvo = Nexo.emailLembrado();

    if (emailSalvo) {

        email.value = emailSalvo;
        lembrar.checked = true;

    } else {

        lembrar.checked = false;

    }

}

carregarEmailLembrado();


/* MOSTRAR E OCULTAR SENHA */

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


/* FEEDBACK DO FORMULÁRIO */

function mostrarFeedback(mensagem, sucesso = false) {

    feedback.textContent = mensagem;

    feedback.style.color = sucesso
        ? "#2f4d2f"
        : "#a12626";

}


/* RESTAURAR BOTÃO */

function restaurarBotao() {

    botaoEntrar.disabled = false;
    botaoEntrar.textContent = "Entrar";

}


/* VALIDAÇÃO DO LOGIN */

formulario.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (botaoEntrar.disabled) return;

    feedback.textContent = "";

    const emailLogin = email.value.trim().toLowerCase();

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    // Validação do e-mail

    if (!formatoEmail.test(emailLogin)) {

        mostrarFeedback("Informe um e-mail válido.");

        email.focus();

        return;

    }


    // Validação da senha

    if (!senha.value) {

        mostrarFeedback("Informe sua senha.");

        senha.focus();

        return;

    }


    /* PROCESSAMENTO DO LOGIN */

    botaoEntrar.disabled = true;
    botaoEntrar.textContent = "Entrando...";

    try {

        const resultado = await Nexo.entrar({

            email: emailLogin,

            senha: senha.value,

            lembrar: lembrar.checked

        });


        // Credenciais incorretas

        if (!resultado.sucesso) {

            mostrarFeedback(resultado.mensagem);

            restaurarBotao();

            senha.focus();

            return;

        }


        // Login realizado com sucesso

        mostrarFeedback(resultado.mensagem, true);

        botaoEntrar.textContent = "Redirecionando...";

        senha.value = "";

        tempoRedirecionamento = setTimeout(function () {

            window.location.replace("../index.html");

        }, 1500);


    } catch (erro) {

        mostrarFeedback(
            "Não foi possível realizar o login. Tente novamente."
        );

        restaurarBotao();

        console.error(erro);

    }

});


/* RECUPERAÇÃO DE SENHA */

esqueceuSenha.addEventListener("click", function (event) {

    event.preventDefault();

    mostrarFeedback(
        "A recuperação de senha ainda não está disponível nesta versão."
    );

});


/* LIMPAR FEEDBACK AO DIGITAR */

email.addEventListener("input", function () {

    feedback.textContent = "";

});

senha.addEventListener("input", function () {

    feedback.textContent = "";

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

    carregarEmailLembrado();

});

window.addEventListener("pagehide", function () {

    clearTimeout(tempoRedirecionamento);

    senha.value = "";

});
