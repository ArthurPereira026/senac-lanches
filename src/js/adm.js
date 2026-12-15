/* ===== adm.js — produtos (adicionar, editar, remover) e pedidos ===== */

// 1) Elementos do HTML
const form = document.querySelector("#form-produto");
const campoNome = document.querySelector("#nome-produto");
const campoPreco = document.querySelector("#preco-produto");
const campoDescricao = document.querySelector("#descricao-produto");
const campoCategoria = document.querySelector("#categoria-produto");
const tituloForm = document.querySelector("#titulo-form");
const btnSalvar = document.querySelector("#btn-salvar");
const btnCancelar = document.querySelector("#btn-cancelar");
const tabela = document.querySelector("#tabela-produtos");
const aviso = document.querySelector("#aviso-adm");

// 2) Estado
let listaProdutos = carregarProdutos();
let idEditando = null; // null = cadastrando; com número = editando

const emojis = { lanches: "🥪", bebidas: "🥤", doce: "🍰" };

// 3) Funções auxiliares
const moeda = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Tira < > e aspas para o texto não virar HTML na loja
const limpar = (texto) => texto.replace(/[<>"]/g, "").trim();

function mostrarAviso(texto, cor = "green") {
  aviso.textContent = texto;
  aviso.style.color = cor;
}

// 4) LISTAR: monta a tabela
function criarBotao(texto, acao, id) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = texto;
  botao.dataset.acao = acao;
  botao.dataset.id = id;
  return botao;
}

function renderizarTabela() {
  tabela.innerHTML = "";

  listaProdutos.forEach((produto) => {
    const linha = tabela.insertRow();
    linha.insertCell().textContent = produto.nome;
    linha.insertCell().textContent = moeda(produto.preco);

    const select = document.createElement("select");
    select.dataset.id = produto.id;
    select.add(new Option("Disponível", "sim"));
    select.add(new Option("Indisponível", "nao"));
    select.value = produto.disponivel === false ? "nao" : "sim";
    linha.insertCell().appendChild(select);

    linha.insertCell().append(
      criarBotao("Editar", "editar", produto.id),
      " ",
      criarBotao("Excluir", "excluir", produto.id)
    );
  });
}

// 5) Volta o formulário para o modo "cadastrar"
function limparFormulario() {
  form.reset();
  idEditando = null;
  tituloForm.textContent = "Cadastrar Produto";
  btnSalvar.textContent = "Cadastrar Produto";
  btnCancelar.hidden = true;
}

// 6) ADICIONAR ou SALVAR EDIÇÃO
form.addEventListener("submit", (e) => {
  e.preventDefault(); // não recarrega a página

  const dados = {
    nome: limpar(campoNome.value),
    preco: Number(campoPreco.value),
    descricao: limpar(campoDescricao.value),
    categoria: campoCategoria.value
  };

  if (!dados.nome || !dados.descricao || !dados.categoria) {
    return mostrarAviso("Preencha todos os campos.", "red");
  }
  if (!(dados.preco > 0)) {
    return mostrarAviso("O preço precisa ser maior que zero.", "red");
  }

  if (idEditando === null) {
    listaProdutos.push({
      id: Date.now(), // número único
      ...dados,
      emoji: emojis[dados.categoria],
      disponivel: true
    });
    mostrarAviso("Produto cadastrado!");
  } else {
    // troca só o produto editado; emoji e disponibilidade continuam
    listaProdutos = listaProdutos.map((p) =>
      p.id === idEditando ? { ...p, ...dados } : p
    );
    mostrarAviso("Produto atualizado!");
  }

  salvarProdutos(listaProdutos);
  renderizarTabela();
  limparFormulario();
});

// 7) EDITAR: copia os dados do produto para o formulário
function editarProduto(id) {
  const produto = listaProdutos.find((p) => p.id === id);
  if (!produto) return;

  campoNome.value = produto.nome;
  campoPreco.value = produto.preco;
  campoDescricao.value = produto.descricao;
  campoCategoria.value = produto.categoria;

  idEditando = id;
  tituloForm.textContent = "Editar Produto";
  btnSalvar.textContent = "Salvar alterações";
  btnCancelar.hidden = false;
  mostrarAviso("");
  tituloForm.scrollIntoView({ block: "center" });
  campoNome.focus({ preventScroll: true });
}

// 8) REMOVER
function excluirProduto(id) {
  const produto = listaProdutos.find((p) => p.id === id);
  if (!produto || !confirm(`Excluir "${produto.nome}"?`)) return;

  listaProdutos = listaProdutos.filter((p) => p.id !== id); // todos menos ele
  salvarProdutos(listaProdutos);
  renderizarTabela();
  if (idEditando === id) limparFormulario();
  mostrarAviso("Produto excluído.");
}

// 9) Eventos: um "ouvinte" na tabela serve para todas as linhas
tabela.addEventListener("click", (e) => {
  const botao = e.target.closest("button");
  if (!botao) return;

  const id = Number(botao.dataset.id);
  if (botao.dataset.acao === "editar") editarProduto(id);
  if (botao.dataset.acao === "excluir") excluirProduto(id);
});

tabela.addEventListener("change", (e) => {
  const id = Number(e.target.dataset.id);
  const produto = listaProdutos.find((p) => p.id === id);
  if (!produto) return;

  produto.disponivel = e.target.value === "sim";
  salvarProdutos(listaProdutos);
  mostrarAviso("Disponibilidade atualizada!");
});

btnCancelar.addEventListener("click", () => {
  limparFormulario();
  mostrarAviso("");
});

// Sair: apaga o login, para o painel não continuar liberado
document.querySelector("#btn-sair").addEventListener("click", () => {
  localStorage.removeItem("usuarioLogado");
});

// 10) PEDIDOS: lista o que a loja gravou e salva o status
const tabelaPedidos = document.querySelector("#tabela-pedidos");
const listaStatus = ["Pendente", "Em preparo", "Pronto"];

function renderizarPedidos() {
  tabelaPedidos.innerHTML = "";

  // Pedido "Pronto" sai da gerência (continua salvo para o cliente ver)
  const pedidos = carregarPedidos().filter((p) => p.status !== "Pronto");

  if (pedidos.length === 0) {
    const celula = tabelaPedidos.insertRow().insertCell();
    celula.colSpan = 4;
    celula.textContent = "Nenhum pedido em andamento.";
    return;
  }

  pedidos.forEach((pedido) => {
    const linha = tabelaPedidos.insertRow();
    linha.insertCell().textContent = pedido.cliente;
    linha.insertCell().textContent = pedido.itens;
    linha.insertCell().textContent = pedido.horario;

    const select = document.createElement("select");
    select.dataset.id = pedido.id;
    listaStatus.forEach((s) => select.add(new Option(s, s)));
    select.value = pedido.status;
    linha.insertCell().appendChild(select);
  });
}

tabelaPedidos.addEventListener("change", (e) => {
  const id = Number(e.target.dataset.id);
  const pedidos = carregarPedidos();
  const pedido = pedidos.find((p) => p.id === id);
  if (!pedido) return;

  const novoStatus = e.target.value;

  if (novoStatus === "Pronto" &&
      !confirm(`Marcar o pedido de ${pedido.cliente} como pronto? Ele sairá desta lista.`)) {
    e.target.value = pedido.status; // desfez: volta ao status anterior
    return;
  }

  pedido.status = novoStatus;
  salvarPedidos(pedidos);
  renderizarPedidos(); // se ficou "Pronto", some da tabela
});

// Atualiza a lista se um novo pedido chegar com o painel aberto (outra aba)
window.addEventListener("storage", (e) => {
  if (e.key === CHAVE_PEDIDOS) renderizarPedidos();
});

// 11) Início
renderizarTabela();
renderizarPedidos();