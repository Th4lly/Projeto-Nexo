// NEXO — conta simulada (localStorage). Usada por login, cadastro, perfil e configurações.
(function () {
    const CHAVE = "nexo-usuario";
    const dentroDePages = location.pathname.includes("/pages/");
    const irPara = (pagina) => { location.href = (dentroDePages ? "" : "pages/") + pagina; };
    const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };
    const gravar = (u) => { try { localStorage.setItem(CHAVE, JSON.stringify(u)); } catch { /* armazenamento indisponível */ } };

    window.Nexo = {
        usuario: ler,
        // Com dados: registra a sessão. Sem dados: manda para o login.
        entrar(dados) {
            if (!dados) return irPara("login.html");
            const atual = ler() || {};
            const email = dados.email || atual.email || "";
            gravar({ ...atual, ...dados, email, nome: dados.nome || atual.nome || (email.split("@")[0] || "Usuário") });
        },
        atualizar(dados) { const u = ler(); if (u) gravar({ ...u, ...dados }); return ler(); },
        sair() { try { localStorage.removeItem(CHAVE); } catch { } location.href = dentroDePages ? "../index.html" : "index.html"; },
        excluir() { this.sair(); }
    };
})();
