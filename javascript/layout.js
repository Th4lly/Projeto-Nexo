// NEXO — cabeçalho e rodapé iguais aos da Home em todas as páginas internas.
// Para mudar um link do menu, mude apenas aqui.
(function () {
    const montar = () => {
        const atual = location.pathname.split("/").pop() || "index.html";
        const links = [["biblioteca.html", "Biblioteca"], ["forum.html", "Comunidade"], ["profissionais.html", "Profissionais"], ["doacoes.html", "Doações"], ["../index.html#nexo-agenda", "Agenda"], ["perfil.html", "Perfil"]];
        const menu = links.map(([h, n]) => `<a href="${h}"${h === atual ? ' aria-current="page"' : ""}>${n}</a>`).join("");
        const u = window.Nexo && Nexo.usuario();
        const foto = u?.foto && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u.foto) ? u.foto : null;

        const acoes = u
            ? `<a class="nx-avatar" href="perfil.html" aria-label="Meu perfil">${foto ? `<img src="${foto}" alt="">` : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/></svg>`}</a>`
            : `<a class="nx-btn nx-btn-outline" href="login.html">Entrar</a><a class="nx-btn nx-btn-primary" href="cadastro.html">Criar conta <span aria-hidden="true">↗</span></a>`;
        const celular = u
            ? `<a class="nx-so-celular" href="perfil.html">Meu perfil</a>`
            : `<a class="nx-so-celular" href="login.html">Entrar</a><a class="nx-so-celular" href="cadastro.html">Criar conta</a>`;

        document.body.insertAdjacentHTML("afterbegin", `
<a class="nx-skip" href="#nx-main">Pular para o conteúdo</a>
<header class="nx-header" id="nxHeader"><div class="nx-container nx-nav">
  <a class="nx-brand" href="../index.html" aria-label="Nexo - início"><span class="nx-brand-mark"><img src="../img/logo_nexo.png" alt=""></span>Nexo</a>
  <button class="nx-toggle" id="nxToggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="nxLinks">☰</button>
  <nav class="nx-links" id="nxLinks" aria-label="Navegação principal"><a href="../index.html">Início</a>${menu}${celular}</nav>
  <div class="nx-actions">${acoes}</div>
</div></header>`);

        document.body.insertAdjacentHTML("beforeend", `
<footer class="nx-footer"><div class="nx-container">
  <div class="nx-footer-inner">
    <nav class="nx-footer-links" aria-label="Links do rodapé"><a href="biblioteca.html">Biblioteca</a><a href="forum.html">Comunidade</a><a href="profissionais.html">Profissionais</a><a href="doacoes.html">Doações</a><a href="../index.html#nexo-agenda">Agenda</a><a href="perfil.html">Perfil</a><a href="configuracoes.html">Configurações</a><a href="login.html">Login</a></nav>
    <p>© 2026 Nexo.</p>
  </div>
  <p class="nx-disclaimer">Conteúdo educativo: não substitui consulta, diagnóstico ou orientação de profissionais de saúde. No Brasil, o SUS oferece testagem, prevenção e tratamento.</p>
</div></footer>`);

        const main = document.querySelector("main.main-content") || document.querySelector("main");
        if (main) { main.id = main.id || "nx-main"; if (main.id !== "nx-main") document.querySelector(".nx-skip").href = "#" + main.id; main.tabIndex = -1; }

        const header = document.getElementById("nxHeader"), nav = document.getElementById("nxLinks"), btn = document.getElementById("nxToggle");
        const fechar = () => { nav.classList.remove("aberto"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", "Abrir menu"); btn.textContent = "☰"; };
        btn.addEventListener("click", () => {
            const abrir = !nav.classList.contains("aberto");
            nav.classList.toggle("aberto", abrir);
            btn.setAttribute("aria-expanded", String(abrir));
            btn.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
            btn.textContent = abrir ? "✕" : "☰";
        });
        document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("aberto")) { fechar(); btn.focus(); } });
        nav.addEventListener("click", (e) => { if (e.target.closest("a")) fechar(); });
        addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 8), { passive: true });
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", montar) : montar();
})();
