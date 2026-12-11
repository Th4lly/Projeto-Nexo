/* ============================================================
         FÓRUM NEXO — JavaScript puro, sem backend.
         Tudo fica salvo no localStorage do navegador de quem visita:
         posts, curtidas, salvos, autoras seguidas e o apelido.
         ============================================================ */

      var CHAVE_POSTS = "nexo-forum-posts-v1";
      var CHAVE_ESTADO = "nexo-forum-estado-v1";
      var HORA = 60 * 60 * 1000;

      /* ---------- Posts de exemplo (só entram na primeira visita) ---------- */
      function postsExemplo() {
        var agora = Date.now();
        return [
          {
            id: "ex1", author: "Duda Sem Tabu", category: "Saúde Sexual",
            title: "Primeira vez no ginecologista: o que eu queria ter sabido antes",
            body: "Fui pela primeira vez aos 19 anos morrendo de vergonha, achando que ia ser julgada. Não foi nada disso: a médica explicou cada passo, perguntou se eu estava confortável e disse que eu podia parar quando quisesse. Se você está adiando por medo, vai tranquila — cuidar disso também é liberdade.",
            createdAt: agora - 5 * HORA, likes: 128,
            comments: [
              { author: "Lua Serena", text: "Obrigada por compartilhar! Eu adio há dois anos e esse post me deu coragem de marcar.", createdAt: agora - 4 * HORA },
              { author: "Bia Cuida", text: "Também achei que seria constrangedor e foi super tranquilo. Vale muito a pena.", createdAt: agora - 3 * HORA }
            ]
          },
          {
            id: "ex2", author: "Lua Serena", category: "Saúde Mental",
            title: "Como vocês lidam com a ansiedade antes das provas?",
            body: "Na semana de provas meu coração dispara, eu não consigo dormir e fico revisando a matéria na cabeça sem parar. O que tem me ajudado é escrever tudo que estou sentindo num caderno antes de deitar e largar o celular uma hora antes. Alguém tem mais alguma dica que funcione de verdade?",
            createdAt: agora - 8 * HORA, likes: 96,
            comments: [
              { author: "Flor do Dia", text: "Respiração 4-4-4 me salva: inspira em 4, segura em 4, solta em 4. Repito umas cinco vezes.", createdAt: agora - 6 * HORA },
              { author: "Duda Sem Tabu", text: "Comigo funciona estudar em blocos de 25 minutos e caminhar um pouco entre eles. Você não está sozinha nisso!", createdAt: agora - 5 * HORA }
            ]
          },
          {
            id: "ex3", author: "Bia Cuida", category: "Higiene",
            title: "Rotina simples de cuidados com a pele que finalmente funcionou pra mim",
            body: "Depois de gastar com um monte de produto, voltei pro básico: sabonete suave de manhã e à noite, hidratante e protetor solar todo dia. Em dois meses minha pele melhorou mais do que em um ano de rotina complicada. Menos é mais, de verdade. E vocês, são do time rotina simples ou elaborada?",
            createdAt: agora - 14 * HORA, likes: 84,
            comments: [
              { author: "Girassol Livre", text: "Time simples também! O protetor solar foi o que mais fez diferença pra mim.", createdAt: agora - 10 * HORA }
            ]
          },
          {
            id: "ex4", author: "Flor do Dia", category: "Bem-estar",
            title: "Pequenos hábitos da manhã que mudaram o meu dia",
            body: "Comecei com três coisinhas: um copo de água ao acordar, cinco minutos de alongamento e abrir a janela pra pegar sol. Parece bobo, mas meu humor e minha energia mudaram demais em poucas semanas. Autocuidado não precisa ser caro nem demorado — é constância no pequeno.",
            createdAt: agora - 26 * HORA, likes: 73,
            comments: [
              { author: "Lua Serena", text: "O solzinho da manhã é real oficial, meu sono até regulou melhor.", createdAt: agora - 20 * HORA }
            ]
          },
          {
            id: "ex5", author: "Girassol Livre", category: "Saúde Mental",
            title: "Vocês também sentem culpa por descansar?",
            body: "Quando tiro um domingo só pra mim, sem estudar nem produzir nada, fico com a sensação de que estou 'perdendo tempo'. Estou tentando entender que descansar também é parte do cuidado, não recompensa. Como vocês lidam com essa culpa?",
            createdAt: agora - 32 * HORA, likes: 67,
            comments: [
              { author: "Flor do Dia", text: "Sinto demais. Comecei a colocar o descanso na agenda como compromisso — ajuda a levar a sério.", createdAt: agora - 28 * HORA }
            ]
          },
          {
            id: "ex6", author: "Anônima Corajosa", category: "Higiene",
            title: "Dúvida sobre coletor menstrual: dói pra colocar?",
            body: "Uso absorvente desde sempre e estou pensando em testar o coletor, mas tenho medo de doer ou vazar na escola. Quem já usa pode contar como foram as primeiras vezes? Pergunto aqui porque em casa esse assunto ainda é meio tabu.",
            createdAt: agora - 40 * HORA, likes: 58,
            comments: [
              { author: "Bia Cuida", text: "As duas primeiras vezes foram estranhas, depois peguei o jeito. Não dói quando está bem colocado — se doer, é porque ficou torto.", createdAt: agora - 36 * HORA },
              { author: "Duda Sem Tabu", text: "Testa num fim de semana em casa, sem pressa. E lembra: aqui não existe pergunta boba, pode perguntar tudo!", createdAt: agora - 35 * HORA }
            ]
          },
          {
            id: "ex7", author: "Lua Serena", category: "Bem-estar",
            title: "O que me ajudou a dormir melhor sem remédio",
            body: "Eu demorava mais de uma hora pra pegar no sono. O que funcionou: horário fixo pra deitar (até no fim de semana), chá morno, luz baixa depois das 21h e nada de rede social na cama. Não foi de um dia pro outro, mas hoje durmo em uns 15 minutos. Sono também é autocuidado!",
            createdAt: agora - 50 * HORA, likes: 45,
            comments: []
          }
        ];
      }

      /* ---------- Estado ---------- */
      var posts = carregarPosts();
      var estado = carregarEstado();
      var abaAtual = "populares";
      var categoriaAtual = "Todas";
      var termoBusca = "";
      var comentariosAbertos = {};

      function carregarPosts() {
        try {
          var salvo = localStorage.getItem(CHAVE_POSTS);
          if (salvo) return JSON.parse(salvo);
        } catch (e) {}
        return postsExemplo();
      }
      function carregarEstado() {
        try {
          var salvo = localStorage.getItem(CHAVE_ESTADO);
          if (salvo) return JSON.parse(salvo);
        } catch (e) {}
        return { apelido: "", curtidos: [], salvos: [], seguindo: [] };
      }
      function salvarTudo() {
        try {
          localStorage.setItem(CHAVE_POSTS, JSON.stringify(posts));
          localStorage.setItem(CHAVE_ESTADO, JSON.stringify(estado));
        } catch (e) {}
      }

      /* ---------- Utilidades ---------- */
      function esc(texto) {
        return String(texto == null ? "" : texto)
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
      }
      var CORES = ["#2E6B45", "#652C4E", "#7C4DA0", "#33567F", "#B4651F", "#A03A5C", "#3E7A6E"];
      function corDoApelido(nome) {
        var soma = 0;
        for (var i = 0; i < nome.length; i++) soma += nome.charCodeAt(i);
        return CORES[soma % CORES.length];
      }
      function iniciais(nome) {
        var partes = nome.trim().split(/\s+/);
        var ini = partes[0].charAt(0);
        if (partes.length > 1) ini += partes[partes.length - 1].charAt(0);
        return ini.toUpperCase();
      }
      function tempoRelativo(ts) {
        var diff = Date.now() - ts;
        var min = Math.floor(diff / 60000);
        if (min < 1) return "agora mesmo";
        if (min < 60) return "há " + min + " min";
        var h = Math.floor(min / 60);
        if (h < 24) return "há " + h + (h === 1 ? " hora" : " horas");
        var d = Math.floor(h / 24);
        if (d < 30) return "há " + d + (d === 1 ? " dia" : " dias");
        return new Date(ts).toLocaleDateString("pt-BR");
      }
      function mostrarToast(msg) {
        var t = document.getElementById("toast");
        t.textContent = msg;
        t.classList.add("show");
        clearTimeout(mostrarToast._timer);
        mostrarToast._timer = setTimeout(function () { t.classList.remove("show"); }, 2600);
      }
      function estaEm(lista, valor) { return lista.indexOf(valor) !== -1; }

      /* ---------- Ícones SVG ---------- */
      var ICO_CORACAO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M12 20.7C6.4 17 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7.1-9 10.8Z"/></svg>';
      var ICO_CORACAO_CHEIO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.7C6.4 17 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7.1-9 10.8Z"/></svg>';
      var ICO_COMENT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8c-1.2 0-2.4-.3-3.4-.7L4 20l.8-3.3A8 8 0 1 1 21 12Z"/></svg>';
      var ICO_SALVAR = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.2L5 21V4a1 1 0 0 1 1-1Z"/></svg>';
      var ICO_SALVAR_CHEIO = '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.2L5 21V4a1 1 0 0 1 1-1Z"/></svg>';

      /* ---------- Filtros e ordenação ---------- */
      function postsFiltrados() {
        var lista = posts.slice();

        if (abaAtual === "meus") {
          lista = lista.filter(function (p) { return estado.apelido && p.author === estado.apelido; });
        } else if (abaAtual === "seguindo") {
          lista = lista.filter(function (p) { return estaEm(estado.seguindo, p.author); });
        } else if (abaAtual === "salvos") {
          lista = lista.filter(function (p) { return estaEm(estado.salvos, p.id); });
        }
        if (categoriaAtual !== "Todas") {
          lista = lista.filter(function (p) { return p.category === categoriaAtual; });
        }
        if (termoBusca) {
          var t = termoBusca.toLowerCase();
          lista = lista.filter(function (p) {
            return (p.title + " " + p.body + " " + p.author + " " + p.category).toLowerCase().indexOf(t) !== -1;
          });
        }
        if (abaAtual === "populares") {
          lista.sort(function (a, b) { return (b.likes + b.comments.length * 3) - (a.likes + a.comments.length * 3); });
        } else {
          lista.sort(function (a, b) { return b.createdAt - a.createdAt; });
        }
        return lista;
      }

      var VAZIOS = {
        populares: ["Nada por aqui ainda", "Nenhum post combina com essa busca ou categoria. Tente limpar os filtros — ou seja a primeira a publicar!"],
        recentes: ["Nada por aqui ainda", "Nenhum post combina com essa busca ou categoria. Tente limpar os filtros — ou seja a primeira a publicar!"],
        meus: ["Você ainda não publicou", "Quando você criar um post com seu apelido, ele aparece aqui. Que tal começar agora, no formulário acima?"],
        seguindo: ["Você ainda não segue ninguém", "Toque em “Seguir” no post de uma autora que você gosta e os próximos posts dela aparecem aqui."],
        salvos: ["Nenhum post salvo", "Toque no marcador de um post para guardá-lo aqui e reler quando quiser."]
      };

      /* ---------- Renderização ---------- */
      function render() {
        renderCabecalhoUsuario();
        renderContadores();
        renderSugestoes();
        var feed = document.getElementById("feed");
        var lista = postsFiltrados();

        if (!lista.length) {
          var v = VAZIOS[abaAtual] || VAZIOS.recentes;
          feed.innerHTML = '<div class="card empty"><h3>' + esc(v[0]) + '</h3><p>' + esc(v[1]) + "</p></div>";
          return;
        }
        feed.innerHTML = lista.map(htmlPost).join("");
      }

      function htmlPost(p) {
        var curtido = estaEm(estado.curtidos, p.id);
        var salvoPost = estaEm(estado.salvos, p.id);
        var seguindo = estaEm(estado.seguindo, p.author);
        var meu = estado.apelido && p.author === estado.apelido;
        var aberto = !!comentariosAbertos[p.id];

        var comentarios = p.comments.map(function (c) {
          return '<div class="comment">' +
            '<span class="av" style="background:' + corDoApelido(c.author) + '">' + esc(iniciais(c.author)) + "</span>" +
            "<div><span class=\"c-name\">" + esc(c.author) + '</span><span class="c-time">' + esc(tempoRelativo(c.createdAt)) + "</span>" +
            '<div class="c-text">' + esc(c.text) + "</div></div></div>";
        }).join("");

        return '<article class="card post" data-cat="' + esc(p.category) + '">' +
          '<div class="post-head">' +
            '<span class="av" style="background:' + corDoApelido(p.author) + '">' + esc(iniciais(p.author)) + "</span>" +
            '<div class="post-who"><div class="name">' + esc(p.author) + (meu ? '<span class="mine-tag">você</span>' : "") + "</div>" +
            '<div class="meta">' + esc(tempoRelativo(p.createdAt)) + "</div></div>" +
            (meu ? "" : '<button type="button" class="btn-follow' + (seguindo ? " following" : "") + '" data-acao="seguir" data-autora="' + esc(p.author) + '">' + (seguindo ? "Seguindo" : "Seguir") + "</button>") +
          "</div>" +
          '<span class="cat-tag" data-cat="' + esc(p.category) + '">' + esc(p.category) + "</span>" +
          "<h3>" + esc(p.title) + "</h3>" +
          '<p class="body">' + esc(p.body) + "</p>" +
          '<div class="post-actions">' +
            '<button type="button" class="act' + (curtido ? " liked" : "") + '" data-acao="curtir" data-id="' + p.id + '" aria-pressed="' + curtido + '">' + (curtido ? ICO_CORACAO_CHEIO : ICO_CORACAO) + '<span class="n">' + p.likes + "</span> Curtir</button>" +
            '<button type="button" class="act" data-acao="comentar" data-id="' + p.id + '" aria-expanded="' + aberto + '">' + ICO_COMENT + '<span class="n">' + p.comments.length + "</span> Comentar</button>" +
            '<button type="button" class="act' + (salvoPost ? " saved" : "") + '" data-acao="salvar" data-id="' + p.id + '" aria-pressed="' + salvoPost + '">' + (salvoPost ? ICO_SALVAR_CHEIO : ICO_SALVAR) + (salvoPost ? "Salvo" : "Salvar") + "</button>" +
          "</div>" +
          '<div class="comments' + (aberto ? " open" : "") + '" id="comentarios-' + p.id + '">' +
            (p.comments.length ? comentarios : '<p class="no-comments">Ainda não há comentários. Seja a primeira a responder — com carinho, sempre.</p>') +
            '<form class="comment-form" data-form-comentario="' + p.id + '">' +
              '<input type="text" maxlength="500" placeholder="Escreva um comentário…" aria-label="Escrever comentário" autocomplete="off" />' +
              '<button type="submit">Enviar</button>' +
            "</form>" +
          "</div>" +
        "</article>";
      }

      function renderCabecalhoUsuario() {
        var nome = estado.apelido || "Visitante";
        document.getElementById("meName").textContent = nome;
        var av = document.getElementById("meAvatar");
        av.textContent = estado.apelido ? iniciais(estado.apelido) : "?";
        av.style.background = estado.apelido ? corDoApelido(estado.apelido) : "#7C4DA0";
        var avMobile = document.getElementById("meAvatarMobile");
        if (avMobile) {
          avMobile.textContent = av.textContent;
          avMobile.style.background = av.style.background;
        }
        var campo = document.getElementById("apelido");
        if (document.activeElement !== campo && campo.value !== estado.apelido) campo.value = estado.apelido || "";
      }

      function renderContadores() {
        document.getElementById("countMeus").textContent = estado.apelido
          ? posts.filter(function (p) { return p.author === estado.apelido; }).length : 0;
        document.getElementById("countSeguindo").textContent = estado.seguindo.length;
        document.getElementById("countSalvos").textContent = estado.salvos.length;
      }

      function renderSugestoes() {
        var autoras = {};
        posts.forEach(function (p) {
          if (!autoras[p.author]) autoras[p.author] = { nome: p.author, categoria: p.category, total: 0 };
          autoras[p.author].total++;
        });
        var lista = Object.keys(autoras).map(function (k) { return autoras[k]; })
          .filter(function (a) { return a.nome !== estado.apelido; })
          .sort(function (a, b) { return b.total - a.total; })
          .slice(0, 4);

        document.getElementById("sugestoes").innerHTML = lista.map(function (a) {
          var seguindo = estaEm(estado.seguindo, a.nome);
          return '<div class="suggest">' +
            '<span class="av" style="background:' + corDoApelido(a.nome) + '">' + esc(iniciais(a.nome)) + "</span>" +
            '<div style="min-width:0"><div class="s-name">' + esc(a.nome) + '</div><div class="s-cat">posta sobre ' + esc(a.categoria) + "</div></div>" +
            '<button type="button" class="btn-follow' + (seguindo ? " following" : "") + '" data-acao="seguir" data-autora="' + esc(a.nome) + '">' + (seguindo ? "Seguindo" : "Seguir") + "</button>" +
          "</div>";
        }).join("") || '<p>Nenhuma autora por aqui ainda.</p>';
      }

      /* ---------- Ações ---------- */
      function alternar(lista, valor) {
        var i = lista.indexOf(valor);
        if (i === -1) lista.push(valor); else lista.splice(i, 1);
        return i === -1;
      }
      function acharPost(id) {
        for (var i = 0; i < posts.length; i++) if (posts[i].id === id) return posts[i];
        return null;
      }
      function pedirApelido() {
        mostrarToast("Escolha um apelido no formulário de novo post para participar.");
        document.getElementById("novo-post").scrollIntoView({ behavior: "smooth", block: "start" });
        document.getElementById("apelido").focus({ preventScroll: true });
      }

      document.getElementById("feed").addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-acao]");
        if (!btn) return;
        var acao = btn.getAttribute("data-acao");

        if (acao === "seguir") {
          var autora = btn.getAttribute("data-autora");
          var agoraSegue = alternar(estado.seguindo, autora);
          salvarTudo(); render();
          mostrarToast(agoraSegue ? "Você agora segue " + autora + "." : "Você deixou de seguir " + autora + ".");
          return;
        }

        var post = acharPost(btn.getAttribute("data-id"));
        if (!post) return;

        if (acao === "curtir") {
          var curtiu = alternar(estado.curtidos, post.id);
          post.likes += curtiu ? 1 : -1;
          if (post.likes < 0) post.likes = 0;
          salvarTudo(); render();
        } else if (acao === "salvar") {
          var salvou = alternar(estado.salvos, post.id);
          salvarTudo(); render();
          mostrarToast(salvou ? "Post salvo na aba Salvos." : "Post removido dos salvos.");
        } else if (acao === "comentar") {
          comentariosAbertos[post.id] = !comentariosAbertos[post.id];
          render();
          if (comentariosAbertos[post.id]) {
            var caixa = document.querySelector('#comentarios-' + post.id + " input");
            if (caixa) caixa.focus();
          }
        }
      });

      document.getElementById("sugestoes").addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-acao='seguir']");
        if (!btn) return;
        var autora = btn.getAttribute("data-autora");
        var agoraSegue = alternar(estado.seguindo, autora);
        salvarTudo(); render();
        mostrarToast(agoraSegue ? "Você agora segue " + autora + "." : "Você deixou de seguir " + autora + ".");
      });

      document.getElementById("feed").addEventListener("submit", function (ev) {
        var form = ev.target.closest("[data-form-comentario]");
        if (!form) return;
        ev.preventDefault();
        if (!estado.apelido) { pedirApelido(); return; }
        var input = form.querySelector("input");
        var texto = input.value.trim();
        if (!texto) return;
        var post = acharPost(form.getAttribute("data-form-comentario"));
        if (!post) return;
        post.comments.push({ author: estado.apelido, text: texto, createdAt: Date.now() });
        salvarTudo(); render();
        mostrarToast("Comentário publicado. Obrigada por participar!");
      });

      /* ---------- Novo post ---------- */
      document.getElementById("formPost").addEventListener("submit", function (ev) {
        ev.preventDefault();
        var apelido = document.getElementById("apelido").value.trim();
        var titulo = document.getElementById("tituloPost").value.trim();
        var texto = document.getElementById("textoPost").value.trim();
        var categoria = document.getElementById("categoria").value;
        var erro = document.getElementById("formErro");

        var msg = "";
        if (!apelido) msg = "Escolha um apelido para assinar seu post — pode ser qualquer nome que te represente.";
        else if (titulo.length < 5) msg = "Dê um título um pouquinho maior pro seu post (mínimo de 5 caracteres).";
        else if (texto.length < 10) msg = "Conte um pouco mais no texto do post (mínimo de 10 caracteres) para a comunidade entender você.";
        if (msg) { erro.textContent = msg; erro.classList.add("show"); return; }
        erro.classList.remove("show");

        estado.apelido = apelido;
        posts.unshift({
          id: "p" + Date.now().toString(36),
          author: apelido, category: categoria, title: titulo, body: texto,
          createdAt: Date.now(), likes: 0, comments: []
        });
        salvarTudo();

        document.getElementById("tituloPost").value = "";
        document.getElementById("textoPost").value = "";
        abaAtual = "recentes"; categoriaAtual = "Todas"; termoBusca = "";
        document.getElementById("busca").value = "";
        sincronizarFiltros();
        render();
        mostrarToast("Post publicado! Ele já aparece na aba Recentes e em Meus posts.");
        document.getElementById("feed").scrollIntoView({ behavior: "smooth", block: "start" });
      });

      /* ---------- Abas, categorias e busca ---------- */
      function sincronizarFiltros() {
        document.querySelectorAll(".tab").forEach(function (t) {
          var ativa = t.getAttribute("data-tab") === abaAtual;
          t.classList.toggle("active", ativa);
          t.setAttribute("aria-selected", ativa ? "true" : "false");
        });
        document.querySelectorAll(".cat-chip").forEach(function (c) {
          c.classList.toggle("active", c.getAttribute("data-cat") === categoriaAtual);
        });
      }
      document.querySelectorAll(".tab").forEach(function (t) {
        t.addEventListener("click", function () {
          abaAtual = t.getAttribute("data-tab");
          sincronizarFiltros(); render();
        });
      });
      document.querySelectorAll(".cat-chip").forEach(function (c) {
        c.addEventListener("click", function () {
          categoriaAtual = c.getAttribute("data-cat");
          sincronizarFiltros(); render();
        });
      });
      document.getElementById("busca").addEventListener("input", function (ev) {
        termoBusca = ev.target.value.trim();
        render();
      });
      /* A busca é um <form> (padrão da Biblioteca): impedir o envio recarregar a página */
      document.querySelector(".search-form").addEventListener("submit", function (ev) {
        ev.preventDefault();
      });

      document.getElementById("fabNovo").addEventListener("click", function () {
        document.getElementById("novo-post").scrollIntoView({ behavior: "smooth", block: "start" });
        document.getElementById("apelido").focus({ preventScroll: true });
      });

      /* ---------- Início ---------- */
      salvarTudo();
      sincronizarFiltros();
      render();
