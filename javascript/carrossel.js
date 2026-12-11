
/* ========================================
   CARROSSEL AUTOMÁTICO NEXO
======================================== */

const slides = document.querySelectorAll(".carrossel-slide");

const indicadores = document.querySelectorAll(
    ".indicador-carrossel"
);

const carrossel = document.querySelector(".carrossel");

let imagemAtual = 0;

let intervaloCarrossel = null;

const tempoTroca = 5000;
const pauseButton = document.getElementById("nxCarouselPause");
let manualPause = false;

const movimentoReduzido = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


/* MOSTRAR IMAGEM SELECIONADA */

function mostrarImagem(indice) {

    slides.forEach((slide, i) => {

        const ativo = i === indice;

        slide.classList.toggle("ativo", ativo);

        slide.setAttribute(
            "aria-hidden",
            String(!ativo)
        );

        slide.tabIndex = ativo ? 0 : -1;

    });


    indicadores.forEach((indicador, i) => {

        const ativo = i === indice;

        indicador.classList.toggle("ativo", ativo);

        indicador.setAttribute(
            "aria-pressed",
            String(ativo)
        );

    });

    imagemAtual = indice;

}


/* AVANÇAR IMAGEM */

function proximaImagem() {

    const proxima = (imagemAtual + 1) % slides.length;

    mostrarImagem(proxima);

}


/* INICIAR TROCA AUTOMÁTICA */

function iniciarCarrossel() {

    clearInterval(intervaloCarrossel);

    intervaloCarrossel = null;

    if (manualPause || carrossel.matches(":hover") || carrossel.contains(document.activeElement) || document.hidden || document.documentElement.classList.contains("a11y-reduce-motion") || movimentoReduzido.matches) {
        return;
    }

    intervaloCarrossel = setInterval(
        proximaImagem,
        tempoTroca
    );

}


/* PAUSAR TROCA AUTOMÁTICA */

function pausarCarrossel() {

    clearInterval(intervaloCarrossel);

    intervaloCarrossel = null;

}


/* CLIQUE NOS INDICADORES */

indicadores.forEach((indicador, indice) => {

    indicador.addEventListener("click", () => {

        pausarCarrossel();

        mostrarImagem(indice);

        iniciarCarrossel();

    });

});


/* PAUSAR AO PASSAR O MOUSE */

carrossel.addEventListener("mouseenter", pausarCarrossel);

carrossel.addEventListener("mouseleave", iniciarCarrossel);


/* PAUSAR AO NAVEGAR COM TECLADO */

carrossel.addEventListener("focusin", pausarCarrossel);

carrossel.addEventListener("focusout", (e) => { if (!carrossel.contains(e.relatedTarget)) { setTimeout(iniciarCarrossel, 0); } });


/* RESPEITAR A PREFERÊNCIA DE MOVIMENTO */

movimentoReduzido.addEventListener("change", () => {

    if (movimentoReduzido.matches) {

        pausarCarrossel();

    } else {

        iniciarCarrossel();

    }

});


/* INICIALIZAÇÃO */

if (
    slides.length > 0 &&
    indicadores.length === slides.length
) {

    mostrarImagem(0);

    iniciarCarrossel();

}

pauseButton?.addEventListener("click",()=>{manualPause=!manualPause;pauseButton.setAttribute("aria-pressed",String(manualPause));pauseButton.textContent=manualPause?"Retomar carrossel":"Pausar carrossel";manualPause?pausarCarrossel():iniciarCarrossel();});
document.addEventListener("visibilitychange",()=>document.hidden?pausarCarrossel():iniciarCarrossel());
carrossel.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();mostrarImagem((imagemAtual+(e.key==="ArrowRight"?1:slides.length-1))%slides.length);slides[imagemAtual].focus();}});