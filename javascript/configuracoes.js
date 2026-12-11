if (Nexo.usuario()) {

/* ========================================
   CONFIGURAÇÕES — NEXO
   Protótipo: as preferências ficam no navegador
   (localStorage). Os trechos marcados com
   "SERVIDOR" são onde entra a chamada real
   à API quando o back-end existir.
======================================== */
 
(function () {
    'use strict';
 
    var CHAVE = 'nexo-config';
 
    function $(seletor, raiz) {
        return (raiz || document).querySelector(seletor);
    }
 
    function $$(seletor, raiz) {
        return Array.prototype.slice.call((raiz || document).querySelectorAll(seletor));
    }
 
    /* ----------------------------------------
       Preferências salvas
    ---------------------------------------- */
 
    var prefs = {};
 
    try {
        prefs = JSON.parse(localStorage.getItem(CHAVE)) || {};
    } catch (e) {
        prefs = {};
    }
 
    function salvar() {
        try {
            localStorage.setItem(CHAVE, JSON.stringify(prefs));
        } catch (e) { /* armazenamento indisponível */ }
    }
 
    function aplicarPreferencias() {
        if (window.NexoPrefs) window.NexoPrefs.aplicar(prefs);
    }
 
 
    /* ----------------------------------------
       Aviso (toast)
    ---------------------------------------- */
 
    var aviso = $('#toast');
    var temporizadorAviso;
 
    function avisar(mensagem) {
        aviso.textContent = '';
 
        window.requestAnimationFrame(function () {
            aviso.textContent = mensagem;
            aviso.classList.add('show');
 
            clearTimeout(temporizadorAviso);
            temporizadorAviso = setTimeout(function () {
                aviso.classList.remove('show');
            }, 5000);
        });
    }
 
 
    /* ----------------------------------------
       Campos ligados às preferências (data-pref)
    ---------------------------------------- */
 
    $$('[data-pref]').forEach(function (campo) {
        var chave = campo.dataset.pref;
 
        if (chave in prefs) {
            if (campo.type === 'checkbox') {
                campo.checked = !!prefs[chave];
            } else if (campo.type === 'radio') {
                campo.checked = prefs[chave] === campo.value;
            } else {
                campo.value = prefs[chave];
            }
        }
 
        campo.addEventListener('change', function () {
            if (campo.type === 'checkbox') {
                prefs[chave] = campo.checked;
            } else if (campo.type === 'radio') {
                if (campo.checked) prefs[chave] = campo.value;
            } else {
                prefs[chave] = campo.value;
            }
 
            salvar();
            aoMudar(chave);
        });
    });
 
    function aoMudar(chave) {
        if (chave.indexOf('a11y.') === 0 || chave === 'pro.tema') {
            aplicarPreferencias();
        }
 
        if (chave === 'a11y.libras' && !prefs[chave]) {
            avisar('Recarregue a página para desligar o tradutor de Libras.');
        }
 
        if (chave === 'notif.geral' || chave === 'notif.silencio') {
            sincronizarNotificacoes();
        }
    }
 
 
    /* ----------------------------------------
       Acessibilidade: restaurar padrões
    ---------------------------------------- */
 
    $('#resetA11y').addEventListener('click', function () {
        Object.keys(prefs).forEach(function (chave) {
            if (chave.indexOf('a11y.') === 0) delete prefs[chave];
        });
 
        $$('[data-pref^="a11y."]').forEach(function (campo) {
            if (campo.type === 'checkbox') campo.checked = false;
            else campo.value = '';
        });
 
        salvar();
        aplicarPreferencias();
        avisar('Acessibilidade restaurada para o padrão.');
    });
 
 
    /* ----------------------------------------
       Notificações
    ---------------------------------------- */
 
    function sincronizarNotificacoes() {
        var ligado = $('#n-geral').checked;
        var silencio = $('#n-silencio').checked;
 
        $$('[data-notif-dep]').forEach(function (campo) {
            campo.disabled = !ligado;
        });
 
        $('#n-inicio').disabled = !(ligado && silencio);
        $('#n-fim').disabled = !(ligado && silencio);
    }
 
 
    /* ----------------------------------------
       Conta: dados pessoais
    ---------------------------------------- */
 
    var formConta = $('#formConta');
    var caixaSenha = $('#confirmBox');
    var senhaAtual = $('#senhaAtual');
    var sensiveis = $$('[data-sensitive]');
 
    var marcadores = {
        email: 'Digite o novo e-mail',
        telefone: '(00) 00000-0000',
        cpf: '000.000.000-00'
    };
 
    var mensagensErro = {
        email: 'Digite um e-mail válido, como nome@exemplo.com.',
        telefone: 'Digite o DDD e o número, como (11) 91234-5678.',
        cpf: 'Digite um CPF válido, com 11 números.'
    };
 
    function digitos(valor) {
        return valor.replace(/\D/g, '');
    }
 
    var mascarar = {
        email: function (v) {
            return v.replace(/^(.).*(@.*)$/, '$1•••$2');
        },
        telefone: function (v) {
            var d = digitos(v);
            return '(' + d.slice(0, 2) + ') •••••-••' + d.slice(-2);
        },
        cpf: function (v) {
            var d = digitos(v);
            return '•••.' + d.slice(3, 6) + '.' + d.slice(6, 9) + '-••';
        }
    };
 
    var formatar = {
        telefone: function (v) {
            var d = digitos(v).slice(0, 11);
 
            if (d.length <= 2) return d;
            if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
            if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
 
            return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
        },
        cpf: function (v) {
            return digitos(v).slice(0, 11)
                .replace(/^(\d{3})(\d)/, '$1.$2')
                .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/\.(\d{3})(\d)/, '.$1-$2');
        }
    };
 
    function cpfValido(valor) {
        var d = digitos(valor);
 
        if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
 
        function digito(qtd) {
            var soma = 0;
 
            for (var i = 0; i < qtd; i++) {
                soma += Number(d[i]) * (qtd + 1 - i);
            }
 
            var resto = (soma * 10) % 11;
 
            return resto === 10 ? 0 : resto;
        }
 
        return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
    }
 
    var validar = {
        email: function (v) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
        },
        telefone: function (v) {
            var d = digitos(v);
 
            return (d.length === 10) || (d.length === 11 && d[2] === '9');
        },
        cpf: cpfValido
    };
 
    function mostrarErro(campo, mensagem) {
        var erro = $('#' + campo.id + '-e');
 
        if (erro) erro.textContent = mensagem;
 
        campo.setAttribute('aria-invalid', 'true');
    }
 
    function limparErros(raiz) {
        $$('.field-error', raiz).forEach(function (erro) {
            erro.textContent = '';
        });
 
        $$('[aria-invalid]', raiz).forEach(function (campo) {
            campo.removeAttribute('aria-invalid');
        });
    }
 
    function botaoEditar(campo) {
        return $('[data-edit="' + campo.id + '"]');
    }
 
    function iniciarEdicao(campo) {
        campo.dataset.original = campo.value;
        campo.dataset.editando = '1';
        campo.readOnly = false;
        campo.value = '';
        campo.placeholder = marcadores[campo.id];
 
        botaoEditar(campo).hidden = true;
        caixaSenha.hidden = false;
 
        campo.focus();
    }
 
    function encerrarEdicao(campo, novoValor) {
        campo.value = novoValor;
        campo.readOnly = true;
        campo.placeholder = '';
 
        delete campo.dataset.editando;
        delete campo.dataset.original;
 
        botaoEditar(campo).hidden = false;
    }
 
    function cancelarEdicoes() {
        sensiveis.forEach(function (campo) {
            if (campo.dataset.editando) {
                encerrarEdicao(campo, campo.dataset.original);
            }
        });
 
        caixaSenha.hidden = true;
        senhaAtual.value = '';
        limparErros(formConta);
    }
 
    $$('[data-edit]').forEach(function (botao) {
        botao.addEventListener('click', function () {
            iniciarEdicao($('#' + botao.dataset.edit));
        });
    });
 
    sensiveis.forEach(function (campo) {
        campo.addEventListener('input', function () {
            if (campo.dataset.editando && formatar[campo.id]) {
                campo.value = formatar[campo.id](campo.value);
            }
        });
    });
 
    $('#cancelarConta').addEventListener('click', cancelarEdicoes);
 
    formConta.addEventListener('submit', function (evento) {
        evento.preventDefault();
        limparErros(formConta);
 
        var editando = sensiveis.filter(function (campo) {
            return campo.dataset.editando;
        });
 
        var valido = true;
 
        editando.forEach(function (campo) {
            if (!validar[campo.id](campo.value.trim())) {
                mostrarErro(campo, mensagensErro[campo.id]);
                valido = false;
            }
        });
 
        if (editando.length && !senhaAtual.value) {
            mostrarErro(senhaAtual, 'Digite sua senha atual para confirmar.');
            valido = false;
        }
 
        if (!valido) {
            var primeiro = $('[aria-invalid="true"]', formConta);
            if (primeiro) primeiro.focus();
            return;
        }
 
        // SERVIDOR: enviar nome, apelido, nascimento e os dados alterados
        editando.forEach(function (campo) {
            encerrarEdicao(campo, mascarar[campo.id](campo.value.trim()));
        });
 
        caixaSenha.hidden = true;
        senhaAtual.value = '';
 
        avisar('Dados salvos.');
    });
 
 
    /* ----------------------------------------
       Segurança: alterar senha
    ---------------------------------------- */
 
    var botaoSenha = $('#btnSenha');
    var formSenha = $('#formSenha');
 
    function fecharFormSenha() {
        formSenha.hidden = true;
        formSenha.reset();
        limparErros(formSenha);
        botaoSenha.setAttribute('aria-expanded', 'false');
    }
 
    botaoSenha.addEventListener('click', function () {
        var abrir = formSenha.hidden;
 
        formSenha.hidden = !abrir;
        botaoSenha.setAttribute('aria-expanded', String(abrir));
 
        if (abrir) $('#senha-atual').focus();
    });
 
    $('#cancelarSenha').addEventListener('click', function () {
        fecharFormSenha();
        botaoSenha.focus();
    });
 
    formSenha.addEventListener('submit', function (evento) {
        evento.preventDefault();
        limparErros(formSenha);
 
        var atual = $('#senha-atual');
        var nova = $('#senha-nova');
        var conf = $('#senha-conf');
        var valido = true;
 
        if (!atual.value) {
            mostrarErro(atual, 'Digite sua senha atual.');
            valido = false;
        }
 
        if (nova.value.length < 8 || !/[A-Za-z]/.test(nova.value) || !/\d/.test(nova.value)) {
            mostrarErro(nova, 'Use pelo menos 8 caracteres, com letras e números.');
            valido = false;
        } else if (nova.value === atual.value) {
            mostrarErro(nova, 'A nova senha precisa ser diferente da atual.');
            valido = false;
        }
 
        if (conf.value !== nova.value) {
            mostrarErro(conf, 'As senhas não são iguais.');
            valido = false;
        }
 
        if (!valido) {
            var primeiro = $('[aria-invalid="true"]', formSenha);
            if (primeiro) primeiro.focus();
            return;
        }
 
        // SERVIDOR: enviar a senha atual e a nova
        fecharFormSenha();
        botaoSenha.focus();
        avisar('Senha alterada.');
    });
 
 
    /* ----------------------------------------
       Diálogo de confirmação genérico
    ---------------------------------------- */
 
    var dialogoConfirmar = $('#dlgConfirmar');
    var acaoPendente = null;
 
    var acoes = {
        'encerrar-sessoes': function () {
            avisar('Outras sessões encerradas.'); // SERVIDOR
        },
        'limpar-historico': function () {
            avisar('Histórico de leitura apagado.'); // SERVIDOR
        },
        'cancelar-plano': function () {
            definirPro(false);
        },
        'desativar-conta': function () {
            avisar('Conta desativada. Entre novamente para reativá-la.'); // SERVIDOR
        },
        'sair': function () {
            Nexo.sair();
        }
    };
 
    $$('[data-confirm]').forEach(function (botao) {
        botao.addEventListener('click', function () {
            $('#confTitle').textContent = botao.dataset.confirmTitle;
            $('#confText').textContent = botao.dataset.confirm;
 
            var ok = $('#confOk');
 
            ok.textContent = botao.dataset.confirmOk || 'Confirmar';
            ok.className = 'btn ' + (botao.hasAttribute('data-danger') ? 'btn-danger' : 'btn-primary');
 
            acaoPendente = acoes[botao.dataset.action];
 
            dialogoConfirmar.showModal();
        });
    });
 
    dialogoConfirmar.addEventListener('close', function () {
        if (dialogoConfirmar.returnValue === 'ok' && acaoPendente) acaoPendente();
 
        acaoPendente = null;
        dialogoConfirmar.returnValue = '';
    });
 
 
    /* ----------------------------------------
       Privacidade: baixar meus dados
    ---------------------------------------- */
 
    $('#btnBaixar').addEventListener('click', function () {
        // SERVIDOR: registrar o pedido (a LGPD dá até 15 dias para responder)
        avisar('Pedido registrado. Enviaremos a cópia dos seus dados para o seu e-mail.');
    });
 
 
    /* ----------------------------------------
       Pagamentos: cartão e histórico
    ---------------------------------------- */
 
    const trialKey = 'nexo-pro:' + encodeURIComponent(Nexo.usuario().email || '');
    function trial(){try{return JSON.parse(localStorage.getItem(trialKey))||{};}catch{return {};}}
    function renderizarPro(){const t=trial();const ativo=!!t.end && !t.cancelled && Date.now()<t.end;
      prefs['pro.ativo']=ativo;if(!ativo)prefs['pro.tema']='padrao';salvar();
      $('#planBadge').textContent=ativo?'Nexo PRO ativo':'Plano gratuito';$('#planBadge').classList.toggle('badge-pro',ativo);
      $('#btnAssinar').hidden=!!t.end;$('#btnCancelarPlano').hidden=!ativo;$('#temaFieldset').disabled=!ativo;$('#p-selo').disabled=!ativo;$('#lockNote').hidden=ativo;
      $('#planInfo').textContent=ativo?'Teste gratuito até '+new Date(t.end).toLocaleString('pt-BR')+'. Nenhuma cobrança.':t.end?'Seu teste foi encerrado ou expirou.':'Ative seu teste gratuito de 7 dias.';aplicarPreferencias();}
    function definirPro(ativo){const t=trial();if(!ativo){t.cancelled=true;localStorage.setItem(trialKey,JSON.stringify(t));}renderizarPro();avisar(ativo?'Nexo PRO ativado.':'Teste encerrado.');}
    $('#btnAssinar').addEventListener('click',()=>{if(trial().end)return;localStorage.setItem(trialKey,JSON.stringify({end:Date.now()+7*86400000}));definirPro(true);});

    /* ----------------------------------------
       Excluir conta
    ---------------------------------------- */
 
    var dialogoExcluir = $('#dlgExcluir');
    var formExcluir = $('#formExcluir');
    var textoExcluir = $('#x-texto');
    var senhaExcluir = $('#x-senha');
    var botaoExcluirOk = $('#x-ok');
 
    function conferirExclusao() {
        botaoExcluirOk.disabled = !(
            textoExcluir.value.trim().toUpperCase() === 'EXCLUIR' &&
            senhaExcluir.value.length > 0
        );
    }
 
    $('#btnExcluir').addEventListener('click', function () {
        formExcluir.reset();
        conferirExclusao();
        dialogoExcluir.showModal();
    });
 
    $('#excluirCancelar').addEventListener('click', function () {
        dialogoExcluir.close();
    });
 
    textoExcluir.addEventListener('input', conferirExclusao);
    senhaExcluir.addEventListener('input', conferirExclusao);
 
    formExcluir.addEventListener('submit', function (evento) {
        evento.preventDefault();
 
        if (botaoExcluirOk.disabled) return;
 
        // SERVIDOR: validar a senha e abrir o pedido de exclusão da conta
        formExcluir.reset();
        dialogoExcluir.close();
 
        avisar('Pedido de exclusão registrado.');
    });
 
 
    /* ----------------------------------------
       Início
    ---------------------------------------- */
 
    sincronizarNotificacoes();


    renderizarPro();
})();
 

}
