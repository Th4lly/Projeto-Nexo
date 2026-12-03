const $ = (id) => document.getElementById(id);
const avisar = (texto) => { $("status").textContent = texto; };
const form = $("editForm");

function mostrar() {
  const usuario = Nexo.usuario();
  aplicarConta();
  desenharAvatar($("photo"), usuario);
  $("userName").textContent = usuario.nome;

  const partes = [];
  const pronomes = { "ele/dele": "Ele/dele", "ela/dela": "Ela/dela", "elu/delu": "Elu/delu" };
  if (pronomes[usuario.pronome]) partes.push(pronomes[usuario.pronome]);
  const { dia, mes, ano } = usuario.nascimento || {};
  if (dia && mes && ano) {
    const hoje = new Date();
    let idade = hoje.getFullYear() - ano;
    if (hoje.getMonth() + 1 < mes || (hoje.getMonth() + 1 === mes && hoje.getDate() < dia)) idade--;
    if (idade >= 0) partes.push(`${idade} anos`);
  }
  $("userInfo").textContent = partes.join(" - ");
  $("removePhoto").hidden = !usuario.foto;

  $("themes").replaceChildren(...(usuario.temas?.length ? usuario.temas : ["Escolha em Editar perfil"]).map(tema => {
    const pill = document.createElement("span");
    pill.className = "pill";
    pill.textContent = tema;
    return pill;
  }));

  // Personalização só para quem assina o Nexo+ (a foto é livre)
  $("customization").disabled = !usuario.plus;
  $("plusText").textContent = usuario.plus
    ? "Nexo+ ativo. Escolha a cor e o avatar."
    : "Assine o Nexo+ para mudar cores e avatar. Colocar foto é gratuito. Assinatura simulada, sem cobrança.";
  $("plusBtn").textContent = usuario.plus ? "Cancelar Nexo+" : "Assinar Nexo+ (teste)";
  document.querySelectorAll("[data-tema]").forEach(b =>
    b.setAttribute("aria-pressed", String(usuario.plus && b.dataset.tema === (usuario.tema || "verde"))));
  document.querySelectorAll("[data-avatar]").forEach(b =>
    b.setAttribute("aria-pressed", String(usuario.plus && b.dataset.avatar === (usuario.avatar || ""))));
}

$("plusBtn").addEventListener("click", () => {
  Nexo.atualizar({ plus: !Nexo.usuario().plus });
  mostrar();
});
document.querySelectorAll("[data-tema]").forEach(b => b.addEventListener("click", () => {
  Nexo.atualizar({ tema: b.dataset.tema });
  mostrar();
}));
document.querySelectorAll("[data-avatar]").forEach(b => b.addEventListener("click", () => {
  Nexo.atualizar({ avatar: b.dataset.avatar });
  mostrar();
  if (Nexo.usuario().foto) avisar("Remova a foto para ver o avatar desenhado.");
}));

// Foto: recorta em quadrado e reduz, para caber no navegador
$("photoInput").addEventListener("change", async (e) => {
  const arquivo = e.target.files[0];
  e.target.value = "";
  if (!arquivo) return;
  try {
    const imagem = await createImageBitmap(arquivo);
    const lado = Math.min(imagem.width, imagem.height);
    const tela = document.createElement("canvas");
    tela.width = tela.height = 256;
    tela.getContext("2d").drawImage(imagem,
      (imagem.width - lado) / 2, (imagem.height - lado) / 2, lado, lado, 0, 0, 256, 256);
    Nexo.atualizar({ foto: tela.toDataURL("image/jpeg", 0.85) });
    mostrar();
    avisar("Foto atualizada.");
  } catch {
    avisar("Não foi possível usar essa imagem.");
  }
});
$("removePhoto").addEventListener("click", () => {
  Nexo.atualizar({ foto: null });
  mostrar();
});

$("editBtn").addEventListener("click", () => {
  const usuario = Nexo.usuario();
  form.elements.nome.value = usuario.nome;
  form.elements.pronome.value = usuario.pronome || "nao-informar";
  form.querySelectorAll('[name="temas"]').forEach(c => { c.checked = usuario.temas?.includes(c.value); });
  $("editDialog").showModal();
});
$("editCancel").addEventListener("click", () => $("editDialog").close());
form.addEventListener("submit", (e) => {
  e.preventDefault();
  Nexo.atualizar({
    nome: form.elements.nome.value.trim() || Nexo.usuario().nome,
    pronome: form.elements.pronome.value,
    temas: [...form.querySelectorAll('[name="temas"]:checked')].map(c => c.value)
  });
  $("editDialog").close();
  mostrar();
});

["texto", "contraste", "voz"].forEach(nome => {
  $(nome).checked = Acessibilidade.ligado(nome);
  $(nome).addEventListener("change", () => Acessibilidade.definir(nome, $(nome).checked));
});
$("notifyBtn").addEventListener("click", () => avisar("Notificações: em breve."));
$("privacyBtn").addEventListener("click", () =>
  alert("Nesta versão de testes, seus dados e sua foto ficam só neste navegador. Senha e CPF não são salvos."));
$("logoutBtn").addEventListener("click", () => {
  Nexo.sair();
  location.href = "login.html";
});
$("deleteBtn").addEventListener("click", () => {
  if (!confirm("Excluir sua conta deste navegador?")) return;
  Nexo.excluir();
  location.href = "cadastro.html";
});

mostrar();
