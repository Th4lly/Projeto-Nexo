// NEXO — Artigos: lista com busca/filtro e leitura por #slug (ex.: artigos.html#ist).
(function () {
    
const bibliotecaOriginal = [
    {
        id: 1,
        category: "Higiene",
        title: " Higiene Íntima Diária (Mulheres e Homens)",
        description: "Hábitos simples para manter uma rotina saudável.",
        time: "4 min",
        accent: "#df76c6",
        image: "../img/higieneintima.jpeg",
        source: "Fonte: SPSP - Sociedade de pediatria de São paulo",
        subtitle: "Higiene íntima sem mistério: os cuidados diários para meninos e meninas",
        reference: "Referencia: https://spsp.org.br/cuidados_e_higiene_intima_nas_adolescentes/",
        content: [
            "Durante a adolescência, os hormônios aumentam a produção de suor e oleosidade, exigindo atenção redobrada com a limpeza do corpo para evitar mau cheiro, assaduras e infecções",
            "Para as mulheres, a orientação médica é lavar apenas a parte externa (vulva) com água e sabonete neutro, passar o papel higiênico de frente para trás e preferir calcinhas de algodão.",
            "Para os homens, é essencial puxar o prepúcio no banho para lavar a ponta do pênis e remover o esmegma, além de enxugar bem a região antes de vestir a cueca."
        ]
    },
    {
        id: 2,
        category: "Saúde Sexual",
        title: "Prevenção de Doenças e Vacinação na Juventude",
        description: "Saiba quais sâo os principais tipos de doenças e formas de prevenção.",
        time: "5 min",
        accent: "#fffb00",
        image: "../img/saúdesexual.jpeg",
        source: "Fonte: IFF Fio cruz - Instituto nacional da saúde da mulher, da criança e do adolescente",
        subtitle: "Infecções silenciosas e vacinas: como proteger sua saúde hoje e no futuro?",
        reference: "Referência: https://www.iff.fiocruz.br/index.php/pt/?view=article&id=236:adolescentes-e-saude-sexual-e-reprodutiva&catid=8",
        content: [
            "Muitas infecções transmitidas pelo contato íntimo não causam dor, feridas ou sinais visíveis no início, mas podem gerar inflamações graves e problemas de fertilidade se não forem tratadas.",
            "A prevenção envolve o uso correto do preservativo (masculino ou feminino) e manter a carteira de vacinação atualizada, especialmente contra o HPV e a Hepatite B, que protegem homens e mulheres contra vírus perigosos.",
            "Qualquer sinal de coceira, ardência ou secreção alterada exige avaliação médica com ginecologista ou urologista."
        ]
    },
    {
        id: 3,
        category: "Bem-estar",
        title: " Exames de Rotina e Check-up Médico",
        description: "Um corpo saúdavel funciona melhor.",
        time: "6 min",
        accent: "#9055df",
        image: "../img/examesderotina.jpeg",
        source: "Fonte: Sancet - Medicina Diagnóstica",
        subtitle: " Quando ir ao médico? Os exames de rotina que todo jovem deveria fazer",
        reference: "Referência: https://sancet.com.br/blog/medicina-diagnostica/saude-do-adolescente/",
        content: [
            "Realizar um check-up preventivo entre os 13 e os 20 anos ajuda a identificar falta de vitaminas, alterações hormonais e infecções logo no começo.",
            "Os exames básicos de sangue e urina avaliam taxas de ferro (prevenindo anemia), glicose, colesterol e o funcionamento dos rins e da tireoide.",
            "Além disso, consultas periódicas com o ginecologista para as meninas e com o urologista para os meninos garantem orientação segura sobre o desenvolvimento do corpo."
        ]
    },
    {
        id: 4,
        category: "Saúde Mental",
        title: "Saúde Mental, Ansiedade e Pressão Diária",
        description: "Como começar uma conversa sobre sentimentos.",
        time: "3 min",
        accent: "#64d396",
        image: "../img/saudemental.jpeg",
        source: "Fonte: Pepsic - Periodicos de psicologia",
        subtitle: "Mente acelerada e cobrança constante: como lidar com a ansiedade na juventude?",
        reference: "Referência: https://pepsic.bvsalud.org/scielo.php?script=sci_arttext&pid=S1807-25262018000100004",
        content: [
            "Entre escola, estudos, expectativas familiares e comparação nas redes sociais, é comum sentir que a mente nunca descansa",
            "Pesquisas mostram que o excesso de estímulos digitais e a busca por aprovação constante aumentam o estresse e a ansiedade entre os jovens.",
            "Diminuir o tempo de tela antes de dormir e conversar sem julgamento com familiares, pessoas de confiança ou um psicólogo ajuda a atravessar essa fase com mais equilíbrio."
        ]
    },
    {
        id: 5,
        category: "Higiene",
        title: " Higiene do Corpo, Pele e Qualidade do Sono",
        description: "sugestões para equilibrar descanso e rotina.",
        time: "4 min",
        accent: "#ee7f24",
        image: "../img/higenedocorpo.jpeg",
        source: "Fonte: Instituto federal tocantins",
        subtitle: "Acne, suor e noites mal dormidas: o guia prático para cuidar do corpo",
        reference: "Referência: https://portal.ifto.edu.br/ifto/reitoria/pro-reitorias/proae/assistencia-estudantil/programa-de-assistencia-estudantil/cartilha-higiene-pessoal.pdf",
        content: [
            "Na puberdade, a produção de suor e sebo aumenta naturalmente, exigindo cuidados simples no dia a dia.",
            "Lavar o rosto duas vezes ao dia sem espremer espinhas evita manchas na pele.",
            "Tomar banho diário lavando bem axilas, pés e dobras, além de escovar os dentes e usar fio dental, previne micoses, mau odor e cáries. Somado a isso, dormir de 8 a 10 horas por noite é essencial para a memória, o crescimento e a disposição física.."
        ]
    }
];


    const ARTIGOS = [
        { id: "ist", cat: "IST e prevenção", titulo: "Sexo livre e sem tabus: como se prevenir de ISTs?", resumo: "Camisinha, vacinas, PrEP, PEP e testagem: o que existe e onde encontrar.", capa: "../img/editorial/ist-nova.webp",
          corpo: ["<p>Falar de prevenção não tira a liberdade de ninguém: é o que permite viver a sexualidade com mais segurança. As infecções sexualmente transmissíveis (ISTs) são comuns, muitas vezes não dão sintomas e têm tratamento.</p>",
            "<h2>Formas de se prevenir</h2><ul><li><b>Camisinha externa ou interna:</b> use em todas as relações, do começo ao fim.</li><li><b>Vacinas:</b> HPV e hepatite B previnem infecções importantes.</li><li><b>PrEP e PEP:</b> a PrEP é a prevenção antes da exposição ao HIV; a PEP é o tratamento de emergência, que deve começar em até 72 horas após uma situação de risco.</li><li><b>Testagem regular:</b> faça o teste mesmo sem sintomas.</li></ul>",
            "<h2>Onde procurar ajuda</h2><p>No Brasil, o SUS oferece testes rápidos, preservativos, vacinas e tratamento gratuitos nas unidades de saúde. Você pode ir sozinha ou sozinho e tem direito a atendimento sem julgamentos.</p>"] },
        { id: "sexualidade", cat: "Relacionamentos", titulo: "Você sabe a diferença entre sexualidade e orientação sexual?", resumo: "Entenda os conceitos e por que vale a pena se conhecer.", capa: "../img/editorial/identidade-nova.webp",
          corpo: ["<p><b>Sexualidade</b> é um conjunto amplo: inclui corpo, desejos, afetos, identidade e a forma como cada pessoa vive tudo isso. <b>Orientação sexual</b> é por quem sentimos atração, seja afetiva, seja sexual.</p>",
            "<h2>Não existe pressa</h2><p>Descobertas levam tempo e podem mudar. Não há certo ou errado em se perguntar quem você é; o essencial é ter respeito por você e pelas outras pessoas.</p>",
            "<h2>Respeito e consentimento</h2><p>Qualquer relação saudável tem comunicação e consentimento: um \"sim\" livre, que pode ser retirado a qualquer momento.</p>"] },
        { id: "quem-sou-eu", cat: "Saúde emocional", titulo: "Quem sou eu? 5 perguntas que podem te ajudar a encontrar a resposta", resumo: "Um ponto de partida leve para o autoconhecimento.", capa: "../img/editorial/espelho-novo.webp",
          corpo: ["<p>O autoconhecimento é uma construção diária. Algumas perguntas ajudam a começar:</p>",
            "<ul><li>O que me faz sentir bem de verdade?</li><li>Quais são os meus limites?</li><li>Com quem posso ser eu mesma ou eu mesmo?</li><li>O que eu gostaria que as pessoas soubessem sobre mim?</li><li>Do que eu preciso hoje?</li></ul>",
            "<p>Anote as respostas, volte a elas depois e converse com alguém de confiança. Se a angústia pesar, procure apoio profissional: veja a página de <a href=\"profissionais.html\">profissionais</a>.</p>"] },
        { id: "higiene", cat: "Higiene pessoal", titulo: "Higiene íntima: o que é preciso (e o que não é)", resumo: "Cuidados simples e seguros para o dia a dia.", capa: "../img/editorial/higiene-nova.webp",
          corpo: ["<p>A higiene íntima é simples: lavar a região externa com água e, se preferir, sabonete neutro e sem perfume. Não é preciso usar duchas, perfumes nem produtos \"aromatizados\".</p>",
            "<h2>Hábitos que ajudam</h2><ul><li>Prefira roupas íntimas de algodão e troque diariamente.</li><li>Troque absorventes com frequência.</li><li>Urine após a relação sexual para reduzir o risco de infecção urinária.</li></ul>",
            "<p>Coceira, cheiro forte, corrimento diferente ou dor merecem avaliação de um profissional de saúde.</p>"] },
        { id: "saude-emocional", cat: "Saúde emocional", titulo: "Quando pedir ajuda: cuidando da saúde emocional", resumo: "Reconhecer sinais e saber onde buscar apoio.", capa: "../img/editorial/emocional.webp",
          corpo: ["<p>Sentir tristeza, ansiedade ou cansaço de vez em quando faz parte da vida. Vale buscar ajuda quando esses sentimentos duram semanas, atrapalham o sono, os estudos ou as relações.</p>",
            "<h2>Onde buscar apoio</h2><ul><li>Uma pessoa de confiança da família, da escola ou dos amigos.</li><li>A UBS ou o CAPS da sua cidade, pelo SUS.</li><li>CVV: ligue <a href=\"tel:188\">188</a>, 24 horas, gratuito.</li></ul><p>Em risco imediato, ligue <a href=\"tel:192\">192</a> (SAMU).</p>"] }
    ];
    const capas = ['higiene','vacinas','exames','ansiedade-nova','sono-novo'];
    const categorias = {'Higiene':'Higiene pessoal','Saúde Sexual':'IST e prevenção','Bem-estar':'Prevenção e saúde','Saúde Mental':'Saúde emocional'};
    const safe = t => String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    bibliotecaOriginal.forEach((a,i)=>ARTIGOS.push({id:'biblioteca-'+a.id,cat:categorias[a.category]||a.category,titulo:a.title.trim(),resumo:a.description,capa:'../img/editorial/'+capas[i]+'.webp',corpo:[`<h2>${safe(a.subtitle)}</h2>`,...a.content.map(t=>`<p>${safe(t)}</p>`),`<p>${safe(a.source)}</p><p>${safe(a.reference)}</p>`]}));
    const $ = (s) => document.querySelector(s);
    const lista = $("#listaArtigos"), leitor = $("#leitorArtigo"), grid = $("#artGrid"), status = $("#artStatus"), chips = $("#artChips"), busca = $("#artQ");
    let cat = "Todas";
    const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    ["Todas", ...new Set(ARTIGOS.map((a) => a.cat))].forEach((c) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "art-chip"; b.textContent = c; b.setAttribute("aria-pressed", String(c === cat));
        b.addEventListener("click", () => { cat = c; chips.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); desenhar(); });
        chips.append(b);
    });

    function desenhar() {
        const q = norm(busca.value.trim());
        const r = ARTIGOS.filter((a) => (cat === "Todas" || a.cat === cat) && norm(a.titulo + " " + a.resumo + " " + a.cat).includes(q));
        grid.innerHTML = r.map((a) => `<li><article class="art-card">
            <div class="art-cover">${a.capa ? `<img src="${a.capa}" alt="" loading="lazy">` : `<span aria-hidden="true">${esc(a.cat)}</span>`}</div>
            <div class="art-body"><span class="art-tag">${esc(a.cat)}</span><h2>${esc(a.titulo)}</h2><p>${esc(a.resumo)}</p>
            <a class="art-link" href="#${a.id}">Ler artigo <span aria-hidden="true">→</span></a></div></article></li>`).join("");
        status.hidden = r.length > 0;
        status.textContent = r.length ? "" : "Nenhum artigo encontrado. Tente outra palavra.";
    }

    function rota() {
        const a = ARTIGOS.find((x) => x.id === decodeURIComponent(location.hash.slice(1)));
        lista.hidden = !!a; leitor.hidden = !a;
        if (!a) { document.title = "Nexo | Biblioteca"; return; }
        document.title = "Nexo | " + a.titulo;
        const outros = ARTIGOS.filter((x) => x !== a).slice(0, 2);
        leitor.innerHTML = `<a class="art-voltar" href="biblioteca.html">← Voltar à biblioteca</a>
            ${a.capa ? `<img src="${a.capa}" alt="Capa do artigo: ${esc(a.titulo)}">` : ""}
            <span class="art-tag">${esc(a.cat)}</span><h1 tabindex="-1" id="artTitulo">${esc(a.titulo)}</h1>${a.corpo.join("")}
            <p class="art-aviso">Conteúdo educativo: não substitui consulta, diagnóstico ou orientação de profissionais de saúde.</p>
            <div class="art-outros">${outros.map((o) => `<a class="nx-btn nx-btn-outline" href="#${o.id}">${esc(o.titulo)}</a>`).join("")}
            <a class="nx-btn nx-btn-primary" href="forum.html">Converse na comunidade</a></div>`;
        scrollTo(0, 0); $("#artTitulo").focus({ preventScroll: true });
    }

    $("#artBusca").addEventListener("submit", (e) => { e.preventDefault(); desenhar(); });
    busca.addEventListener("input", desenhar);
    // vem da Home/Biblioteca: artigos.html?q=termo
    busca.value = new URLSearchParams(location.search).get("q") || "";
    addEventListener("hashchange", rota);
    desenhar(); rota();
})();
