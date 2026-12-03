// NEXO — contas de DEMONSTRAÇÃO, guardadas só neste navegador.
// A entrada é livre: nada é conferido, e senha e CPF nunca são salvos.
const Nexo = (() => {
  const VISITANTE = "visitante@nexo";
  const ler = (onde, chave) => { try { return onde.getItem(chave); } catch { return null; } };
  const contas = () => { try { return JSON.parse(ler(localStorage, "nexo-contas")) || []; } catch { return []; } };
  const gravar = (lista) => localStorage.setItem("nexo-contas", JSON.stringify(lista));
  const sessao = () => ler(sessionStorage, "nexo-sessao") || ler(localStorage, "nexo-sessao");
  const usuario = () => contas().find(c => c.email === sessao()) || null;

  function sair() {
    sessionStorage.removeItem("nexo-sessao");
    localStorage.removeItem("nexo-sessao");
  }

  // Entra com o e-mail informado (ou como visitante) e cria o perfil se não existir
  function entrar({ email = "", lembrar = false, ...dados } = {}) {
    email = email.trim().toLowerCase() || VISITANTE;
    const preenchidos = Object.fromEntries(Object.entries(dados).filter(([, v]) => v));
    const lista = contas();
    const atual = lista.find(c => c.email === email);
    if (atual) Object.assign(atual, preenchidos);
    else lista.push({
      email,
      nome: email === VISITANTE ? "Visitante" : email.split("@")[0],
      temas: [], plus: false, ...preenchidos
    });
    gravar(lista);
    sair();
    (lembrar ? localStorage : sessionStorage).setItem("nexo-sessao", email);
  }

  function atualizar(mudancas) {
    gravar(contas().map(c => c.email === sessao() ? { ...c, ...mudancas } : c));
  }

  function excluir() {
    gravar(contas().filter(c => c.email !== sessao()));
    sair();
  }

  return { usuario, entrar, sair, atualizar, excluir };
})();
