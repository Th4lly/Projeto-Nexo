// NEXO — monta o topo e os menus em todas as telas internas.
// Para mudar um link do menu, mude apenas aqui.
(function () {
    const ler = (chave) => { try { return localStorage.getItem(chave); } catch { return null; } };

    const root = document.documentElement;
    root.dataset.theme = ler("nexo-theme") || "verde";
    root.dataset.a11y = ler("nexo-a11y") || "false";

    const paginas = [
        ["home", "Início", "../index.html", '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>'],
        ["biblioteca", "Biblioteca", "biblioteca.html", '<path d="M4 19.5A2.5 2.5 0 0 1 6.500 17H20"/><path d="M6.500 2H20v20H6.500A2.5 2.5 0 0 1 4 19.500v-15A2.5 2.5 0 0 1 6.500 2z"/>'],
        ["profissionais", "Profissionais", "profissionais.html", '<path d="M5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 12 0V4a2 2 0 0 0-2-2h-1"/><path d="M8 15v1a6 6 0 0 0 12 0v-4"/><circle cx="20" cy="10" r="2"/>'],
        ["doacoes", "Doações", "doacoes.html", '<path d="M20.8 4.600a5.500 5.500 0 0 0-7.800 0L12 5.700l-1-1.100a5.500 5.500 0 0 0-7.800 7.800L12 21.200l8.800-8.800a5.500 5.500 0 0 0 0-7.800z"/>'],
        ["perfil", "Perfil", "perfil.html", '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>']
    ];

    const { page, title } = document.body.dataset;
    const links = paginas.map(([id, nome, href, icone]) =>
        `<a href="${href}"${id === page ? ' aria-current="page"' : ""}><svg class="nx-icon" viewBox="0 0 24 24" aria-hidden="true">${icone}</svg><span>${nome}</span></a>`
    ).join("");

    document.body.insertAdjacentHTML("afterbegin", `
    <header class="nx-top">
      <button type="button" class="nx-back" aria-label="Voltar">←</button>
      <span class="nx-title">${title}</span>
      <a class="nx-brand" href="../index.html"><span>Nexo</span><img src="../img/logo_nexo.png" alt=""></a>
      <a class="nx-avatar" href="perfil.html" aria-label="Meu perfil">M</a>
    </header>
    <nav class="nx-side" aria-label="Menu principal"><p>Menu</p>${links}</nav>
  `);
    document.body.insertAdjacentHTML("beforeend",
        `<nav class="nx-bottom" aria-label="Navegação inferior">${links}</nav>`);

    // Avatar do topo: inicial de quem entrou, ou convite para entrar
    const usuario = Nexo.usuario();
    const avatar = document.querySelector(".nx-avatar");
    avatar.textContent = usuario ? usuario.nome[0].toUpperCase() : "?";
    if (!usuario) { avatar.href = "login.html"; avatar.setAttribute("aria-label", "Entrar"); }

    if (usuario?.foto) {
        const img = document.createElement("img");
        img.src = usuario.foto;
        img.alt = "";
        avatar.replaceChildren(img);
    }

    document.querySelector(".nx-back").addEventListener("click", () => {
        if (history.length > 1) history.back();
        else location.href = "../index.html";
    });
})();
