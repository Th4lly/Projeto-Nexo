const VALOR_DOACAO = 50;

const formatarReal = (valor) =>
  valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });

const calcularPorcentagem = (valor, meta) =>
  Math.min(100, Math.round((valor / meta) * 100));

// anima os números junto com a barra
function contar(card, de, ate, duracao = 900) {
  const meta = Number(card.dataset.meta);
  const valorEl = card.querySelector('.campaign-value');
  const percentEl = card.querySelector('.campaign-percent');
  const inicio = performance.now();

  function passo(agora) {
    const t = Math.min((agora - inicio) / duracao, 1);
    const suave = 1 - Math.pow(1 - t, 3);
    const atual = Math.round(de + (ate - de) * suave);

    valorEl.textContent = `${formatarReal(atual)} de ${formatarReal(meta)}`;
    percentEl.textContent = `${calcularPorcentagem(atual, meta)}%`;

    if (t < 1) requestAnimationFrame(passo);
  }

  requestAnimationFrame(passo);
}

function atualizar(card, de, ate) {
  const meta = Number(card.dataset.meta);
  card.querySelector('.progress-fill').style.width =
    `${calcularPorcentagem(ate, meta)}%`;
  contar(card, de, ate);
  card.dataset.arrecadado = ate;
}

document.querySelectorAll('.campaign-card').forEach((card, i) => {
  const meta = Number(card.dataset.meta);
  const arrecadado = Number(card.dataset.arrecadado);
  const botao = card.querySelector('.donate-button');

  // animação de entrada, um card depois do outro
  card.dataset.arrecadado = 0;
  setTimeout(() => atualizar(card, 0, arrecadado), 150 + i * 120);

  botao.addEventListener('click', () => {
    const atual = Number(card.dataset.arrecadado);
    if (atual >= meta) return;

    const novo = Math.min(meta, atual + VALOR_DOACAO);
    atualizar(card, atual, novo);

    card.classList.remove('recebeu');
    void card.offsetWidth; // reinicia a animação do brilho
    card.classList.add('recebeu');

    if (novo >= meta) {
      botao.textContent = 'Meta atingida 🎉';
      botao.disabled = true;
    }
  });
});


// ========================================
// MENU PERSONALIZADO DA CONTA
// ========================================

(function () {
  'use strict';

  const header = document.querySelector('.desktop-header');

  if (!header) return;

  const avatarOriginal = header.querySelector('.profile-avatar');

  if (!avatarOriginal) return;

  const usuario = Nexo.usuario();

  // Verifica alterações na sessão.

  window.addEventListener('pageshow', function () {
    const usuarioAtual = Nexo.usuario();

    const idAnterior = usuario ? usuario.id : null;
    const idAtual = usuarioAtual ? usuarioAtual.id : null;

    if (idAnterior !== idAtual) {
      window.location.reload();
    }
  });

  // Mantém o avatar original caso não esteja logado.

  if (!usuario) return;

  const accountMenu = document.createElement('div');

  accountMenu.className = 'account-menu';
  accountMenu.id = 'accountMenu';

  accountMenu.innerHTML = `
    <button
      class="account-toggle"
      id="accountToggle"
      type="button"
      aria-label="Minha conta"
      aria-expanded="false"
      aria-controls="accountDropdown">

      <span
        class="account-avatar"
        id="accountAvatar"
        aria-hidden="true">
      </span>

      <span class="account-info">

        <span
          class="account-name"
          id="accountName">
        </span>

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
        aria-hidden="true">

        <path d="m6 9 6 6 6-6"></path>

      </svg>

    </button>

    <div
      class="account-dropdown"
      id="accountDropdown"
      hidden>

      <a href="perfil.html">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true">

          <circle cx="12" cy="8" r="4"></circle>
          <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"></path>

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
          aria-hidden="true">

          <rect x="3" y="5" width="18" height="16" rx="2"></rect>
          <path d="M16 3v4M8 3v4M3 10h18"></path>

        </svg>

        Minha agenda

      </a>

      <div class="account-divider"></div>

      <button
        class="account-logout"
        id="sairConta"
        type="button">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true">

          <path d="M10 17l5-5-5-5"></path>
          <path d="M15 12H3"></path>
          <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"></path>

        </svg>

        Sair da conta

      </button>

    </div>
  `;

  avatarOriginal.replaceWith(accountMenu);

  const accountToggle = document.getElementById('accountToggle');
  const accountDropdown = document.getElementById('accountDropdown');
  const accountAvatar = document.getElementById('accountAvatar');
  const accountName = document.getElementById('accountName');
  const sairConta = document.getElementById('sairConta');

  // Atualiza a saudação e o avatar.

  function atualizarMenuConta(conta) {
    const primeiroNome = conta.nome.trim().split(/\s+/)[0];

    accountName.textContent = `Olá, ${primeiroNome}!`;

    accountToggle.setAttribute(
      'aria-label',
      `Minha conta de ${primeiroNome}`
    );

    desenharAvatar(accountAvatar, conta);
  }

  // Controla a abertura e o fechamento do menu.

  function definirMenuConta(aberto) {
    accountToggle.setAttribute(
      'aria-expanded',
      String(aberto)
    );

    accountDropdown.hidden = !aberto;
  }

  atualizarMenuConta(usuario);

  // Abre e fecha o menu.

  accountToggle.addEventListener('click', function () {
    const aberto =
      accountToggle.getAttribute('aria-expanded') === 'true';

    definirMenuConta(!aberto);
  });

  // Fecha o menu ao clicar fora.

  document.addEventListener('click', function (evento) {
    if (!accountMenu.contains(evento.target)) {
      definirMenuConta(false);
    }
  });

  // Fecha o menu com a tecla Escape.

  document.addEventListener('keydown', function (evento) {
    const aberto =
      accountToggle.getAttribute('aria-expanded') === 'true';

    if (evento.key === 'Escape' && aberto) {
      definirMenuConta(false);
      accountToggle.focus();
    }
  });

  // Fecha o menu ao selecionar uma opção.

  accountDropdown.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      definirMenuConta(false);
    });
  });

  // Encerra a sessão.

  sairConta.addEventListener('click', function () {
    Nexo.sair();

    window.location.replace('../index.html');
  });

  // Atualiza os dados ao retornar para a página.

  window.addEventListener('pageshow', function () {
    const usuarioAtual = Nexo.usuario();

    if (!usuarioAtual || usuarioAtual.id !== usuario.id) {
      return;
    }

    aplicarConta();

    atualizarMenuConta(usuarioAtual);

    definirMenuConta(false);
  });

})();