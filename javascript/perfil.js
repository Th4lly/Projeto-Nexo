/* MENU DE NAVEGAÇÃO */

const botaoMenu = document.querySelector(".botao-menu");
const menuMobile = document.querySelector("#menu-mobile");

if (botaoMenu && menuMobile) {
    botaoMenu.addEventListener("click", () => {
        const menuEstaAberto =
            botaoMenu.getAttribute("aria-expanded") === "true";

        botaoMenu.setAttribute("aria-expanded", String(!menuEstaAberto));
        menuMobile.hidden = menuEstaAberto;
    });
}


/*  ELEMENTOS DO PERFIL E DO MODAL */

const modalEditarPerfil = document.getElementById("modal-editar-perfil");
const botaoEditarPerfil = document.querySelector(".botao-editar-perfil");
const botaoFecharModal = document.querySelector(".botao-fechar-modal");
const botaoCancelar = document.querySelector(".botao-cancelar");

const formularioEditarPerfil = document.getElementById("form-editar-perfil");


/* ELEMENTOS DA FOTO */

const fotoPerfilInput = document.getElementById("foto-perfil-input");
const previewFoto = document.querySelector(".preview-foto");
const fotoPerfilAtual = document.querySelector(".foto-perfil");


/* ABRIR E FECHAR O MODAL */

if (modalEditarPerfil && botaoEditarPerfil) {
    botaoEditarPerfil.addEventListener("click", () => {

        if (previewFoto && fotoPerfilAtual && fotoPerfilInput) {
            previewFoto.src = fotoPerfilAtual.src;
            fotoPerfilInput.value = "";
        }

        modalEditarPerfil.showModal();
    });
}

if (botaoFecharModal) {
    botaoFecharModal.addEventListener("click", () => {
        modalEditarPerfil.close();
    });
}

if (botaoCancelar) {
    botaoCancelar.addEventListener("click", () => {
        modalEditarPerfil.close();
    });
}


/* SELECIONAR E VALIDAR A FOTO */

if (fotoPerfilInput && previewFoto) {

    fotoPerfilInput.addEventListener("change", () => {

        const arquivoSelecionado = fotoPerfilInput.files[0];

        if (!arquivoSelecionado) {
            return;
        }

        // Verificar se o arquivo é uma imagem

        if (!arquivoSelecionado.type.startsWith("image/")) {
            alert("Por favor, selecione um arquivo de imagem.");
            fotoPerfilInput.value = "";
            return;
        }

        // Limitar o tamanho a 5 MB

        if (arquivoSelecionado.size > 5 * 1024 * 1024) {
            alert("A imagem deve ter no máximo 5 MB.");
            fotoPerfilInput.value = "";
            return;
        }

        // Criar a prévia da imagem

        const leitor = new FileReader();

        leitor.onload = (evento) => {
            previewFoto.src = evento.target.result;
        };

        leitor.readAsDataURL(arquivoSelecionado);
    });
}


/* SALVAR ALTERAÇÕES DO PERFIL */

if (formularioEditarPerfil) {

    formularioEditarPerfil.addEventListener("submit", (evento) => {

        evento.preventDefault();

        // Capturar informações pessoais

        const nomeCompleto = document.getElementById("nome-completo").value;
        const idade = document.getElementById("idade").value;
        const biografia = document.getElementById("biografia").value;

        // Capturar interesses

        const interessesSelecionados = document.querySelectorAll(
            'input[name="interesses"]:checked'
        );

        const interesses = Array.from(interessesSelecionados).map(
            (interesse) => interesse.value
        );

        // Capturar categoria favorita

        const categoriaFavorita =
            document.getElementById("categoria-favorita").value;

        // Capturar localização

        const estado = document.getElementById("estado").value;
        const cidade = document.getElementById("cidade").value;


        // Atualizar nome

        document.getElementById("nome-usuario").textContent = nomeCompleto;

        // Atualizar idade

        document.getElementById("detalhes-usuario").textContent =
            `Ele/dele - ${idade} anos`;

        // Atualizar biografia

        document.getElementById("biografia-usuario").textContent = biografia;


        // Atualizar interesses

        const listaTemas = document.getElementById("lista-temas");

        if (listaTemas) {
            listaTemas.innerHTML = "";

            interesses.forEach((interesse) => {
                const novoTema = document.createElement("li");
                novoTema.textContent = interesse;
                listaTemas.appendChild(novoTema);
            });
        }


        // Atualizar categoria

        document.getElementById("categoria-usuario").textContent =
            categoriaFavorita
                ? `Categoria favorita: ${categoriaFavorita}`
                : "";


        // Atualizar localização

        document.getElementById("localizacao-usuario").textContent =
            cidade && estado ? `${cidade} - ${estado}` : "";


        // Atualizar foto do perfil

        if (
            fotoPerfilInput &&
            fotoPerfilAtual &&
            previewFoto &&
            fotoPerfilInput.files.length > 0
        ) {
            fotoPerfilAtual.src = previewFoto.src;
        }


        // Fechar modal

        modalEditarPerfil.close();

    });
}