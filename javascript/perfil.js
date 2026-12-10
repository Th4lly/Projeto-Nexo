/* CONTROLE DE SESSÃO */

(function () {

  if (!Nexo.usuario()) {
    window.location.replace("login.html");
    return;
  }

  // Verifica a sessão ao voltar pelo navegador
  window.addEventListener("pageshow", () => {
    if (!Nexo.usuario()) {
      window.location.replace("login.html");
    }
  });


  /* ELEMENTOS DO PERFIL */

  const $ = (id) => document.getElementById(id);

  const avisar = (texto) => {
    $("status").textContent = texto;
  };

  const form = $("editForm");


  /* EXIBIÇÃO DO PERFIL */

  function mostrar() {

    const usuario = Nexo.usuario();

    if (!usuario) {
      window.location.replace("login.html");
      return;
    }

    aplicarConta();

    desenharAvatar($("photo"), usuario);

    $("userName").textContent = usuario.nome;

    const partes = [];

    const pronomes = {
      "ele/dele": "Ele/dele",
      "ela/dela": "Ela/dela",
      "elu/delu": "Elu/delu"
    };

    if (pronomes[usuario.pronome]) {
      partes.push(pronomes[usuario.pronome]);
    }

    const { dia, mes, ano } = usuario.nascimento || {};

    if (dia && mes && ano) {

      const hoje = new Date();

      let idade = hoje.getFullYear() - ano;

      if (
        hoje.getMonth() + 1 < mes ||
        (
          hoje.getMonth() + 1 === mes &&
          hoje.getDate() < dia
        )
      ) {
        idade--;
      }

      if (idade >= 0) {
        partes.push(`${idade} anos`);
      }

    }

    $("userInfo").textContent = partes.join(" - ");

    $("removePhoto").hidden = !usuario.foto;

    $("themes").replaceChildren(
      ...(usuario.temas?.length
        ? usuario.temas
        : ["Escolha em Editar perfil"]
      ).map(tema => {

        const pill = document.createElement("span");

        pill.className = "pill";

        pill.textContent = tema;

        return pill;

      })
    );


    /* PERSONALIZAÇÃO NEXO+ */

    // Personalização só para quem assina o Nexo+
    // A foto continua sendo gratuita

    $("customization").disabled = !usuario.plus;

    $("plusText").textContent = usuario.plus
      ? "Nexo+ ativo. Escolha a cor e o avatar."
      : "Assine o Nexo+ para mudar cores e avatar. Colocar foto é gratuito. Assinatura simulada, sem cobrança.";

    $("plusBtn").textContent = usuario.plus
      ? "Cancelar Nexo+"
      : "Assinar Nexo+ (teste)";

    document.querySelectorAll("[data-tema]").forEach(b =>

      b.setAttribute(
        "aria-pressed",
        String(
          usuario.plus &&
          b.dataset.tema === (usuario.tema || "verde")
        )
      )

    );

    document.querySelectorAll("[data-avatar]").forEach(b =>

      b.setAttribute(
        "aria-pressed",
        String(
          usuario.plus &&
          b.dataset.avatar === (usuario.avatar || "")
        )
      )

    );

  }


  /* ASSINATURA NEXO+ */

  $("plusBtn").addEventListener("click", () => {

    Nexo.atualizar({
      plus: !Nexo.usuario().plus
    });

    mostrar();

  });


  /* PERSONALIZAÇÃO DE TEMAS */

  document.querySelectorAll("[data-tema]").forEach(b =>

    b.addEventListener("click", () => {

      Nexo.atualizar({
        tema: b.dataset.tema
      });

      mostrar();

    })

  );


  /* PERSONALIZAÇÃO DE AVATARES */

  document.querySelectorAll("[data-avatar]").forEach(b =>

    b.addEventListener("click", () => {

      Nexo.atualizar({
        avatar: b.dataset.avatar
      });

      mostrar();

      if (Nexo.usuario().foto) {
        avisar("Remova a foto para ver o avatar desenhado.");
      }

    })

  );


  /* FOTO DO PERFIL */

  // Foto: recorta em quadrado e reduz,
  // para caber no navegador

  $("photoInput").addEventListener("change", async (e) => {

    const arquivo = e.target.files[0];

    e.target.value = "";

    if (!arquivo) return;

    try {

      const imagem = await createImageBitmap(arquivo);

      const lado = Math.min(
        imagem.width,
        imagem.height
      );

      const tela = document.createElement("canvas");

      tela.width = tela.height = 256;

      tela.getContext("2d").drawImage(
        imagem,
        (imagem.width - lado) / 2,
        (imagem.height - lado) / 2,
        lado,
        lado,
        0,
        0,
        256,
        256
      );

      Nexo.atualizar({
        foto: tela.toDataURL("image/jpeg", 0.85)
      });

      mostrar();

      avisar("Foto atualizada.");

    } catch {

      avisar("Não foi possível usar essa imagem.");

    }

  });


  /* REMOVER FOTO */

  $("removePhoto").addEventListener("click", () => {

    Nexo.atualizar({
      foto: null
    });

    mostrar();

  });


  /* EDITAR PERFIL */

  $("editBtn").addEventListener("click", () => {

    const usuario = Nexo.usuario();

    form.elements.nome.value = usuario.nome;

    form.elements.pronome.value =
      usuario.pronome || "nao-informar";

    form.querySelectorAll('[name="temas"]').forEach(c => {

      c.checked = usuario.temas?.includes(c.value);

    });

    $("editDialog").showModal();

  });


  /* CANCELAR EDIÇÃO */

  $("editCancel").addEventListener("click", () => {

    $("editDialog").close();

  });


  /* SALVAR ALTERAÇÕES */

  form.addEventListener("submit", (e) => {

    e.preventDefault();

    Nexo.atualizar({

      nome:
        form.elements.nome.value.trim() ||
        Nexo.usuario().nome,

      pronome: form.elements.pronome.value,

      temas: [
        ...form.querySelectorAll('[name="temas"]:checked')
      ].map(c => c.value)

    });

    $("editDialog").close();

    mostrar();

  });


  /* ACESSIBILIDADE */

  ["texto", "contraste", "voz"].forEach(nome => {

    $(nome).checked = Acessibilidade.ligado(nome);

    $(nome).addEventListener("change", () => {

      Acessibilidade.definir(nome, $(nome).checked);

    });

  });


  /* NOTIFICAÇÕES */

  $("notifyBtn").addEventListener("click", () => {

    avisar("Notificações: em breve.");

  });


  /* PRIVACIDADE */

  $("privacyBtn").addEventListener("click", () => {

    alert(
      "Nesta versão acadêmica de demonstração, " +
      "seus dados e sua foto ficam armazenados somente " +
      "neste navegador. A senha é armazenada em formato " +
      "de hash, e o CPF não é armazenado. " +
      "Utilize apenas dados fictícios."
    );

  });


  /* SAIR DA CONTA */

  $("logoutBtn").addEventListener("click", () => {

    Nexo.sair();

    window.location.replace("login.html");

  });


  /* EXCLUIR CONTA */

  $("deleteBtn").addEventListener("click", () => {

    if (!confirm("Excluir sua conta deste navegador?")) {
      return;
    }

    Nexo.excluir();

    window.location.replace("cadastro.html");

  });


  /* INICIALIZAÇÃO */

  mostrar();

})();
