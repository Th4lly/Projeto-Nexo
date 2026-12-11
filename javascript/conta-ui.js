
// Avatares personalizados do Nexo+.

const AVATARES = {
  silhueta: '<rect width="116" height="116" fill="#E2E8F0"/><circle cx="58" cy="45" r="18" fill="#475569"/><path d="M26 104C26 78 90 78 90 104" fill="#64748B"/>',

  estrela: '<rect width="116" height="116" fill="#FEF9C3"/><polygon points="58,24 67,44 89,47 73,62 77,84 58,73 39,84 43,62 27,47 49,44" fill="#EAB308"/>',

  onda: '<rect width="116" height="116" fill="#DCFCE7"/><path d="M0 64Q29 46 58 64T116 64V116H0Z" fill="#22C55E"/><circle cx="80" cy="36" r="12" fill="#86EFAC"/>'
};

// Temas personalizados do Nexo+.

const TEMAS = {
  lavanda: ["#4a2574", "#8b5cf6"],
  pessego: ["#9a3412", "#f97316"],
  ceu: ["#1e40af", "#38bdf8"]
};

// Desenha a foto ou o avatar do usuário.

function desenharAvatar(alvo, usuario) {
  if (usuario?.foto) {
    const img = document.createElement("img");

    img.src = usuario.foto;
    img.alt = "";

    img.style.cssText =
      "width:100%;height:100%;border-radius:50%;object-fit:cover";

    alvo.replaceChildren(img);

    return;
  }

  const desenho =
    usuario?.plus && AVATARES[usuario.avatar];

  alvo.innerHTML = desenho
    ? `<svg viewBox="0 0 116 116" width="100%" height="100%" style="border-radius:50%" aria-hidden="true">${desenho}</svg>`
    : '<svg viewBox="0 0 24 24" width="70%" height="70%" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6 8-6s8 2 8 6"/></svg>';
}

// Aplica o tema e os avatares da conta.

function aplicarConta() {
  const usuario = Nexo.usuario();

  const [escuro, claro] =
    (usuario?.plus && TEMAS[usuario.tema]) || [];

  const estilo = document.documentElement.style;

  if (escuro) {
    estilo.setProperty("--green", escuro);
    estilo.setProperty("--green-light", claro);
  } else {
    estilo.removeProperty("--green");
    estilo.removeProperty("--green-light");
  }

  document.querySelectorAll(".profile-avatar").forEach(el => {
    desenharAvatar(el, usuario);
  });
}

// =========================================
// MENU PERSONALIZADO DA CONTA
// =========================================

let menuContaInicializado = false;

function inicializarMenuConta() {
  if (menuContaInicializado) return;

  const avatares = document.querySelectorAll(
    ".desktop-header .profile-avatar, " +
    ".mobile-header .profile-avatar"
  );

  if (!avatares.length) return;

  menuContaInicializado = true;

  const usuario = Nexo.usuario();

  const menus = [];

  // Cria o menu em cada cabeçalho.

  avatares.forEach((avatarOriginal, index) => {

    // Mantém o avatar original para visitantes.

    if (!usuario) {
      avatarOriginal.hidden = false;
      return;
    }

    const accountMenu = document.createElement("div");

    accountMenu.className = "account-menu";

    const dropdownId = `accountDropdown-${index}`;

    accountMenu.innerHTML = `
      <button
        class="account-toggle"
        type="button"
        aria-label="Minha conta"
        aria-expanded="false"
        aria-controls="${dropdownId}"
      >

        <span
          class="account-avatar"
          aria-hidden="true"
        ></span>

        <span class="account-info">

          <span class="account-name"></span>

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
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6"/>
        </svg>

      </button>

      <div
        class="account-dropdown"
        id="${dropdownId}"
        hidden
      >

        <a href="perfil.html">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4"/>
            <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>
          </svg>

          Meu perfil

        </a>

        <a href="../index.html#nexo-agenda">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="2"/>
            <path d="M16 3v4M8 3v4M3 10h18"/>
          </svg>

          Minha agenda

        </a>

        <div class="account-divider"></div>

        <button
          class="account-logout"
          type="button"
        >

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5"/>
            <path d="M15 12H3"/>
            <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>
          </svg>

          Sair da conta

        </button>

      </div>
    `;

    const accountToggle =
      accountMenu.querySelector(".account-toggle");

    const accountDropdown =
      accountMenu.querySelector(".account-dropdown");

    const accountAvatar =
      accountMenu.querySelector(".account-avatar");

    const accountName =
      accountMenu.querySelector(".account-name");

    const sairConta =
      accountMenu.querySelector(".account-logout");

    // Atualiza o nome e o avatar.

    function atualizarMenuConta(conta) {
      const primeiroNome =
        conta.nome.trim().split(/\s+/)[0];

      accountName.textContent =
        `Olá, ${primeiroNome}!`;

      accountToggle.setAttribute(
        "aria-label",
        `Minha conta de ${primeiroNome}`
      );

      desenharAvatar(accountAvatar, conta);
    }

    // Abre ou fecha o menu.

    function definirMenuConta(aberto) {
      accountToggle.setAttribute(
        "aria-expanded",
        String(aberto)
      );

      accountDropdown.hidden = !aberto;
    }

    atualizarMenuConta(usuario);

    // Substitui o avatar somente após preparar o menu.

    avatarOriginal.replaceWith(accountMenu);

    menus.push({
      elemento: accountMenu,
      botao: accountToggle,
      atualizar: atualizarMenuConta,
      definir: definirMenuConta
    });

    // Abre ou fecha ao clicar.

    accountToggle.addEventListener("click", () => {
      const aberto =
        accountToggle.getAttribute("aria-expanded") === "true";

      menus.forEach(menu => {
        menu.definir(false);
      });

      definirMenuConta(!aberto);
    });

    // Fecha ao selecionar uma opção.

    accountDropdown.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        definirMenuConta(false);
      });
    });

    // Encerra a sessão.

    sairConta.addEventListener("click", () => {
      Nexo.sair();

      window.location.replace("../index.html");
    });
  });

  // Fecha os menus ao clicar fora.

  document.addEventListener("click", event => {
    menus.forEach(menu => {
      if (!menu.elemento.contains(event.target)) {
        menu.definir(false);
      }
    });
  });

  // Fecha os menus com a tecla Escape.

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;

    menus.forEach(menu => {
      const aberto =
        menu.botao.getAttribute("aria-expanded") === "true";

      if (aberto) {
        menu.definir(false);
        menu.botao.focus();
      }
    });
  });

  // Fecha os menus ao redimensionar a tela.

  window.addEventListener("resize", () => {
    menus.forEach(menu => {
      menu.definir(false);
    });
  });

  // Atualiza a conta ao retornar de outra página.

  window.addEventListener("pageshow", () => {
    const usuarioAtual = Nexo.usuario();

    if (usuarioAtual?.id !== usuario?.id) {
      window.location.reload();
      return;
    }

    aplicarConta();

    menus.forEach(menu => {
      if (usuarioAtual) {
        menu.atualizar(usuarioAtual);
      }

      menu.definir(false);
    });
  });
}

// Mantém o comportamento original dos avatares
// nas páginas que ainda não utilizam o novo menu.

document.querySelectorAll(".profile-avatar").forEach(el => {
  el.setAttribute("aria-label", "Meu perfil");

  el.style.cursor = "pointer";

  if (el.tagName === "BUTTON") {
    el.addEventListener("click", () => {
      location.href = "perfil.html";
    });
  }
});

// Inicialização dos avatares e temas.

aplicarConta();
