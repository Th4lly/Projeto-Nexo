// NEXO — gerenciamento de contas de demonstração.
// Os dados ficam armazenados somente neste navegador.
// Utilize apenas dados fictícios nesta versão acadêmica.

const Nexo = (() => {

    /* ARMAZENAMENTO */

    const ler = (onde, chave) => {
        try {
            return onde.getItem(chave);
        } catch {
            return null;
        }
    };

    const contas = () => {
        try {
            return JSON.parse(
                ler(localStorage, "nexo-contas")
            ) || [];
        } catch {
            return [];
        }
    };

    const gravar = (lista) => {
        localStorage.setItem(
            "nexo-contas",
            JSON.stringify(lista)
        );
    };


    /* HASH DA SENHA */

    async function gerarHash(senha) {

        const dados = new TextEncoder().encode(senha);

        const hash = await crypto.subtle.digest(
            "SHA-256",
            dados
        );

        return Array.from(new Uint8Array(hash))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

    }


    /* CONTROLE DE SESSÃO */

    const sessao = () => {
        return ler(sessionStorage, "nexo-sessao");
    };

    const usuario = () => {
        return contas().find(c => c.id === sessao()) || null;
    };

    function sair() {

        sessionStorage.removeItem("nexo-sessao");
        localStorage.removeItem("nexo-sessao");

    }


    /* CADASTRO DE USUÁRIO */

    async function cadastrar({
        nome,
        pronome,
        nascimento,
        email,
        senha
    }) {

        nome = nome.trim();
        email = email.trim().toLowerCase();

        const lista = contas();

        if (nome.length < 3) {
            return {
                sucesso: false,
                mensagem: "Informe seu nome completo."
            };
        }

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(email)) {
            return {
                sucesso: false,
                mensagem: "Informe um e-mail válido."
            };
        }

        if (senha.length < 8) {
            return {
                sucesso: false,
                mensagem: "A senha deve possuir pelo menos 8 caracteres."
            };
        }

        const existente = lista.find(
            c => c.email === email
        );

        if (existente) {
            return {
                sucesso: false,
                mensagem: "Este e-mail já está cadastrado."
            };
        }

        const senhaHash = await gerarHash(senha);

        const novoUsuario = {
            id: crypto.randomUUID(),
            nome,
            pronome,
            nascimento,
            email,
            senhaHash,
            temas: [],
            plus: false
        };

        // Confere novamente após gerar o hash.
        const listaAtualizada = contas();

        if (listaAtualizada.some(c => c.email === email)) {
            return {
                sucesso: false,
                mensagem: "Este e-mail já está cadastrado."
            };
        }

        listaAtualizada.push(novoUsuario);

        gravar(listaAtualizada);

        return {
            sucesso: true,
            mensagem: "Cadastro realizado com sucesso!"
        };

    }


    /* LOGIN DE USUÁRIO */

    async function entrar({
        email = "",
        senha = "",
        lembrar = false
    } = {}) {

        email = email.trim().toLowerCase();

        const conta = contas().find(
            c => c.email === email
        );

        if (!conta || !conta.id || !conta.senhaHash) {
            return {
                sucesso: false,
                mensagem: "E-mail ou senha incorretos."
            };
        }

        const senhaHash = await gerarHash(senha);

        if (conta.senhaHash !== senhaHash) {
            return {
                sucesso: false,
                mensagem: "E-mail ou senha incorretos."
            };
        }

        sair();

        sessionStorage.setItem(
            "nexo-sessao",
            conta.id
        );

        if (lembrar) {

            localStorage.setItem(
                "nexo-email-lembrado",
                email
            );

        } else {

            localStorage.removeItem(
                "nexo-email-lembrado"
            );

        }

        return {
            sucesso: true,
            mensagem: "Login realizado com sucesso!"
        };

    }


    /* LEMBRAR E-MAIL */

    function emailLembrado() {

        return ler(
            localStorage,
            "nexo-email-lembrado"
        ) || "";

    }


    /* ATUALIZAÇÃO DO PERFIL */

    function atualizar(mudancas) {

        const id = sessao();

        if (!id) return;

        // Dados de autenticação não são alterados
        // diretamente pela edição do perfil.

        const {
            id: novoId,
            email,
            senhaHash,
            ...dadosPermitidos
        } = mudancas;

        gravar(
            contas().map(c =>
                c.id === id
                    ? { ...c, ...dadosPermitidos }
                    : c
            )
        );

    }


    /* EXCLUSÃO DE CONTA */

    function excluir() {

        const conta = usuario();

        if (!conta) return;

        gravar(
            contas().filter(c => c.id !== conta.id)
        );

        if (emailLembrado() === conta.email) {
            localStorage.removeItem(
                "nexo-email-lembrado"
            );
        }

        sair();

    }


    /* FUNÇÕES DISPONÍVEIS */

    return {
        usuario,
        cadastrar,
        entrar,
        sair,
        atualizar,
        excluir,
        emailLembrado
    };

})();