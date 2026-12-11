// Acessibilidade gratuita em todas as telas, com ou sem conta:
// Libras (VLibras, do Governo Federal), texto maior, alto contraste e leitura em voz alta.
const Acessibilidade = (() => {
    let opcoes = {};
    try { opcoes = JSON.parse(localStorage.getItem("nexo-acessibilidade")) || {}; } catch { }

    const raiz = document.documentElement;
    const naRaiz = !location.pathname.includes("/pages/");
    const estilo = document.createElement("link");
    estilo.rel = "stylesheet";
    estilo.href = (naRaiz ? "" : "../") + "css/acessibilidade.css";
    document.head.append(estilo);

    // Leitura em voz alta: usa a voz do próprio navegador
    const ouvir = document.createElement("button");
    ouvir.type = "button";
    ouvir.className = "ouvir";
    const rotulo = (lendo) => { ouvir.textContent = lendo ? "⏹ Parar leitura" : "🔊 Ouvir página"; };
    rotulo(false);
    ouvir.addEventListener("click", () => {
        if (speechSynthesis.speaking) { speechSynthesis.cancel(); rotulo(false); return; }
        const texto = String(getSelection()).trim() || (document.querySelector("main") || document.body).innerText;
        // Frases curtas evitam que a leitura seja interrompida em textos longos
        const partes = texto.match(/[^.!?\n]+[.!?]*/g) || [];
        partes.forEach((parte, i) => {
            const fala = new SpeechSynthesisUtterance(parte);
            fala.lang = "pt-BR";
            if (i === partes.length - 1) fala.onend = () => rotulo(false);
            speechSynthesis.speak(fala);
        });
        rotulo(true);
    });
    document.body.append(ouvir);
    addEventListener("pagehide", () => window.speechSynthesis?.cancel());

    function aplicar() {
        raiz.style.zoom = opcoes.texto ? "1.15" : "";
        raiz.classList.toggle("alto-contraste", Boolean(opcoes.contraste));
        ouvir.hidden = !(opcoes.voz && "speechSynthesis" in window);
    }

    function definir(nome, valor) {
        opcoes[nome] = valor;
        try { localStorage.setItem("nexo-acessibilidade", JSON.stringify(opcoes)); } catch { }
        if (nome === "voz" && !valor) window.speechSynthesis?.cancel();
        aplicar();
    }

    // VLibras: botão oficial de tradução para Libras (precisa de internet)
    if (!document.querySelector("[vw]")) {
    document.body.insertAdjacentHTML("beforeend",
        '<div vw class="enabled"><div vw-access-button class="active"></div>' +
        '<div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div></div>');
    const script = document.createElement("script");
    script.src = "https://vlibras.gov.br/app/vlibras-plugin.js";
    script.onload = () => {
        new window.VLibras.Widget("https://vlibras.gov.br/app");
        // o widget se monta no evento "load", que aqui pode já ter passado
        if (document.readyState === "complete" && window.onload) window.onload();
    };
    document.body.append(script);
    }

    aplicar();
    return { definir, ligado: (nome) => Boolean(opcoes[nome]) };
})();
