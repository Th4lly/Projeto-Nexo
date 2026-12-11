// Mostra no topo a foto ou o avatar do Perfil (nunca uma letra solta) e aplica o tema do Nexo+.
const AVATARES = {
    silhueta: '<rect width="116" height="116" fill="#E2E8F0"/><circle cx="58" cy="45" r="18" fill="#475569"/><path d="M26 104C26 78 90 78 90 104" fill="#64748B"/>',
    estrela: '<rect width="116" height="116" fill="#FEF9C3"/><polygon points="58,24 67,44 89,47 73,62 77,84 58,73 39,84 43,62 27,47 49,44" fill="#EAB308"/>',
    onda: '<rect width="116" height="116" fill="#DCFCE7"/><path d="M0 64Q29 46 58 64T116 64V116H0Z" fill="#22C55E"/><circle cx="80" cy="36" r="12" fill="#86EFAC"/>'
};
const TEMAS = { lavanda: ["#4a2574", "#8b5cf6"], pessego: ["#9a3412", "#f97316"], ceu: ["#1e40af", "#38bdf8"] };

function desenharAvatar(alvo, usuario) {
    if (usuario?.foto) {
        const img = document.createElement("img");
        img.src = usuario.foto;
        img.alt = "";
        img.style.cssText = "width:100%;height:100%;border-radius:50%;object-fit:cover";
        alvo.replaceChildren(img);
        return;
    }
    const desenho = usuario?.plus && AVATARES[usuario.avatar];
    alvo.innerHTML = desenho
        ? `<svg viewBox="0 0 116 116" width="100%" height="100%" style="border-radius:50%" aria-hidden="true">${desenho}</svg>`
        : '<svg viewBox="0 0 24 24" width="70%" height="70%" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6 8-6s8 2 8 6"/></svg>';
}

function aplicarConta() {
    const usuario = Nexo.usuario();
    const [escuro, claro] = (usuario?.plus && TEMAS[usuario.tema]) || [];
    const estilo = document.documentElement.style;
    if (escuro) { estilo.setProperty("--green", escuro); estilo.setProperty("--green-light", claro); }
    else { estilo.removeProperty("--green"); estilo.removeProperty("--green-light"); }
    document.querySelectorAll(".profile-avatar").forEach(el => desenharAvatar(el, usuario));
}

document.querySelectorAll(".profile-avatar").forEach(el => {
    el.setAttribute("aria-label", "Meu perfil");
    el.style.cursor = "pointer";
    if (el.tagName === "BUTTON") el.addEventListener("click", () => { location.href = "perfil.html"; });
});
aplicarConta();
