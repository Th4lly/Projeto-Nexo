if (Nexo.usuario()) {
const $ = (id) => document.getElementById(id);
const avisar = (texto) => { $("status").textContent = texto; };
const form = $("editForm");

function mostrar() {
    const usuario = Nexo.usuario();
    aplicarConta();
    desenharAvatar($("photo"), usuario);
    document.querySelectorAll(".nx-avatar").forEach(el=>desenharAvatar(el,usuario));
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


}

// Foto: recorta em quadrado e reduz, para caber no navegador
$("photoInput").addEventListener("change", async (e) => {
    const arquivo = e.target.files[0];
    e.target.value = "";
    if (!arquivo) return;
    if (!/^image\/(jpeg|png|webp)$/.test(arquivo.type) || arquivo.size > 10000000) { avisar("Escolha uma imagem JPG, PNG ou WebP de até 10 MB."); return; }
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
}

if(window.NexoProAtivo?.()){try{const p=JSON.parse(localStorage.getItem("nexo-config"))||{};if(p["pro.selo"]!==false){const b=document.createElement("span");b.className="nx-pro-badge";b.textContent="PRO";document.getElementById("userName")?.after(b);}}catch{}}