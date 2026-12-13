/* ===== Lanchonete Senac-DF — script.js ===== */

// ---------- Produtos (troque nomes e preços aqui) ----------
// Para usar foto, adicione no produto: imagem: "src/img/nome-da-foto.png"
const produtos = [
  { id: 1, nome: "Empada de Frango", categoria: "lanches", preco: 7.0, emoji: "🥧", descricao: "Massa crocante com recheio cremoso de frango." },
  { id: 2, nome: "Coxinha", categoria: "lanches", preco: 6.5, emoji: "🍗", descricao: "Coxinha de frango sequinha e saborosa." },
  { id: 3, nome: "Hambúrguer", categoria: "lanches", preco: 14.0, emoji: "🍔", descricao: "Pão, carne, queijo, alface e tomate." },
  { id: 4, nome: "Pão de Queijo", categoria: "lanches", preco: 4.5, emoji: "🧀", descricao: "Quentinho e macio por dentro." },
  { id: 5, nome: "Refrigerante Lata", categoria: "bebidas", preco: 6.0, emoji: "🥤", descricao: "Lata 350 ml bem gelada." },
  { id: 6, nome: "Suco Natural", categoria: "bebidas", preco: 7.5, emoji: "🧃", descricao: "Suco da fruta, 300 ml." },
  { id: 7, nome: "Água Mineral", categoria: "bebidas", preco: 3.0, emoji: "💧", descricao: "Garrafa 500 ml." },
  { id: 8, nome: "Brownie", categoria: "doce", preco: 8.0, emoji: "🍫", descricao: "Brownie de chocolate com casquinha." },
  { id: 9, nome: "Bolo de Pote", categoria: "doce", preco: 9.0, emoji: "🍰", descricao: "Camadas de bolo e recheio cremoso." }
];

// ---------- Elementos do HTML ----------
const $ = (seletor) => document.querySelector(seletor);

const gridProdutos = $("#grid-produtos");
const inputBusca = $("#input-busca");
const btnBuscar = $("#btn-buscar");
const containerFiltros = $("#container-filtros");
const listaFavoritos = $("#lista-favoritos");

const btnAbrirCarrinho = $("#btn-abrir-carrinho");
const btnFecharCarrinho = $("#btn-fechar-carrinho");
const badge = $("#badge-carrinho");
const overlay = $("#overlay-carrinho");
const drawer = $("#drawer-carrinho");
const listaCarrinho = $("#lista-carrinho");

const selectHorario = $("#horario-retirada");
const resumoItens = $("#resumo-itens");
const valorTotal = $("#valor-total");
const resumoModalidade = $("#resumo-modalidade");
const btnPix = $("#btn-pagar-pix");
const btnReservar = $("#btn-reservar");

const modal = $("#confirmacao-reserva");
const modalTitulo = modal.querySelector("h2");
const modalTexto = modal.querySelector("p");
const modalDetalhes = $("#detalhes-confirmacao");
const btnFecharModal = $("#btn-fechar-confirmacao");
const toast = $("#toast");

// ---------- Estado (salvo no localStorage) ----------
function carregar(chave) {
  try {
    return JSON.parse(localStorage.getItem(chave)) || [];
  } catch {
    return [];
  }
}

let carrinho = carregar("carrinhoSenac");   // [{ id, quantidade }]
let favoritos = carregar("favoritosSenac"); // [id, id, ...]
let categoriaAtual = "todos";

function salvar() {
  localStorage.setItem("carrinhoSenac", JSON.stringify(carrinho));
  localStorage.setItem("favoritosSenac", JSON.stringify(favoritos));
}

// ---------- Funções auxiliares ----------
const moeda = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Ignora maiúsculas e acentos: "agua" encontra "Água"
const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const buscarProduto = (id) => produtos.find((p) => p.id === id);

const calcularTotal = () =>
  carrinho.reduce((soma, item) => soma + buscarProduto(item.id).preco * item.quantidade, 0);

let tempoToast;
function mostrarToast(mensagem) {
  toast.textContent = mensagem;
  toast.classList.remove("oculto");
  clearTimeout(tempoToast);
  tempoToast = setTimeout(() => toast.classList.add("oculto"), 2500);
}

// ---------- Cardápio ----------
function renderizarProdutos() {
  const termo = normalizar(inputBusca.value);

  const lista = produtos.filter((p) => {
    // Com texto digitado, procura no cardápio inteiro
    if (termo) return normalizar(p.nome).includes(termo);
    return categoriaAtual === "todos" || p.categoria === categoriaAtual;
  });

  gridProdutos.innerHTML = "";

  if (lista.length === 0) {
    const aviso = document.createElement("p");
    aviso.style.gridColumn = "1 / -1";
    aviso.style.textAlign = "center";
    // textContent evita que o texto digitado seja lido como HTML
    aviso.textContent = `Não possuímos o produto "${inputBusca.value.trim()}"`;
    gridProdutos.appendChild(aviso);
    return;
  }

  gridProdutos.innerHTML = lista.map((p) => {
    const favorito = favoritos.includes(p.id);
    const visual = p.imagem ? `<img src="${p.imagem}" alt="${p.nome}">` : p.emoji;

    return `
      <article class="card-produto">
        <div class="card-imagem">
          ${visual}
          <button type="button" class="btn-fav ${favorito ? "ativo" : ""}" data-fav="${p.id}" aria-label="Favoritar ${p.nome}">
            <i class="${favorito ? "fa-solid" : "fa-regular"} fa-heart"></i>
          </button>
        </div>
        <div class="card-corpo">
          <h3>${p.nome}</h3>
          <p>${p.descricao}</p>
          <div class="card-rodape">
            <span class="preco">${moeda(p.preco)}</span>
            <button type="button" class="btn-add" data-add="${p.id}">Adicionar</button>
          </div>
        </div>
      </article>`;
  }).join("");
}

function marcarFiltro(categoria) {
  categoriaAtual = categoria;
  containerFiltros.querySelectorAll(".btn-filtro").forEach((botao) => {
    botao.classList.toggle("ativo", botao.dataset.categoria === categoria);
  });
}

// ---------- Favoritos ----------
function renderizarFavoritos() {
  if (favoritos.length === 0) {
    listaFavoritos.textContent = "Você ainda não tem favoritos. Clique no coração de um produto!";
    return;
  }

  listaFavoritos.innerHTML = favoritos.map((id) => {
    const p = buscarProduto(id);
    return `<button type="button" class="btn-add" data-add="${p.id}">${p.emoji} ${p.nome} — ${moeda(p.preco)} +</button>`;
  }).join("");
}

function alternarFavorito(id) {
  favoritos = favoritos.includes(id)
    ? favoritos.filter((f) => f !== id)
    : [...favoritos, id];

  salvar();
  renderizarProdutos();
  renderizarFavoritos();
}

// ---------- Carrinho ----------
function adicionarAoCarrinho(id) {
  const item = carrinho.find((i) => i.id === id);

  if (item) item.quantidade++;
  else carrinho.push({ id, quantidade: 1 });

  salvar();
  renderizarCarrinho();
  mostrarToast(`${buscarProduto(id).nome} adicionado ao carrinho!`);
}

function alterarQuantidade(id, valor) {
  const item = carrinho.find((i) => i.id === id);
  if (!item) return;

  item.quantidade += valor;
  if (item.quantidade <= 0) carrinho = carrinho.filter((i) => i.id !== id);

  salvar();
  renderizarCarrinho();
}

function removerItem(id) {
  carrinho = carrinho.filter((i) => i.id !== id);
  salvar();
  renderizarCarrinho();
}

function renderizarCarrinho() {
  // Número ao lado do botão "Meu carrinho"
  badge.textContent = carrinho.reduce((soma, i) => soma + i.quantidade, 0);
  valorTotal.textContent = moeda(calcularTotal());

  if (carrinho.length === 0) {
    listaCarrinho.innerHTML = "<p>Seu carrinho está vazio.</p>";
    resumoItens.innerHTML = "";
    resumoModalidade.textContent = "Modalidade: Não selecionada";
    return;
  }

  listaCarrinho.innerHTML = carrinho.map((item) => {
    const p = buscarProduto(item.id);
    return `
      <div class="item-carrinho">
        <span>${p.emoji}</span>
        <div style="flex: 1">
          <strong>${p.nome}</strong><br>
          <small>${moeda(p.preco * item.quantidade)}</small>
        </div>
        <button type="button" class="btn-add" data-menos="${p.id}" aria-label="Diminuir">−</button>
        <span>${item.quantidade}</span>
        <button type="button" class="btn-add" data-mais="${p.id}" aria-label="Aumentar">+</button>
        <button type="button" class="btn-add" data-remover="${p.id}" aria-label="Remover">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>`;
  }).join("");

  resumoItens.innerHTML = carrinho.map((item) => {
    const p = buscarProduto(item.id);
    return `<div><span>${item.quantidade}x ${p.nome}</span><span>${moeda(p.preco * item.quantidade)}</span></div>`;
  }).join("");
}

function abrirCarrinho() {
  drawer.classList.add("aberto");
  drawer.setAttribute("aria-hidden", "false");
  overlay.classList.remove("oculto");
}

function fecharCarrinho() {
  drawer.classList.remove("aberto");
  drawer.setAttribute("aria-hidden", "true");
  overlay.classList.add("oculto");
}

// ---------- Pix e reserva ----------
function validarPedido() {
  if (carrinho.length === 0) {
    mostrarToast("Adicione um produto ao carrinho.");
    return false;
  }
  if (!selectHorario.value) {
    mostrarToast("Escolha o horário de retirada.");
    selectHorario.focus();
    return false;
  }
  return true;
}

function detalhesDoPedido(modalidade) {
  const itens = carrinho
    .map((i) => `<p>${i.quantidade}x ${buscarProduto(i.id).nome}</p>`)
    .join("");

  return `
    ${itens}
    <p><strong>Total:</strong> ${moeda(calcularTotal())}</p>
    <p><strong>Retirada:</strong> ${selectHorario.value}</p>
    <p><strong>Modalidade:</strong> ${modalidade}</p>`;
}

function abrirModal(titulo, texto, detalhes) {
  modalTitulo.textContent = titulo;
  modalTexto.textContent = texto;
  modalDetalhes.innerHTML = detalhes;
  fecharCarrinho();
  modal.classList.remove("oculto");
}

function limparPedido() {
  carrinho = [];
  selectHorario.value = "";
  salvar();
  renderizarCarrinho();
}

// Pix SIMULADO (projeto escolar): nenhum dinheiro é cobrado
function pagarComPix() {
  if (!validarPedido()) return;
  resumoModalidade.textContent = "Modalidade: Pix";

  const codigo = `PIX-DEMONSTRACAO-SENAC-${Date.now()}`;

  abrirModal(
    "Pagamento via Pix",
    "Simulação: copie o código e confirme o pagamento.",
    `${detalhesDoPedido("Pix")}
     <p style="word-break: break-all"><strong>Código:</strong> ${codigo}</p>
     <button type="button" id="btn-copiar-pix" class="btn-add">Copiar código</button>
     <button type="button" id="btn-confirmar-pix" class="btn-add">Já paguei</button>`
  );

  $("#btn-copiar-pix").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      mostrarToast("Código copiado!");
    } catch {
      mostrarToast("Não foi possível copiar. Selecione o código.");
    }
  });

  $("#btn-confirmar-pix").addEventListener("click", () => {
    abrirModal(
      "Pagamento confirmado!",
      "Retire seu pedido na lanchonete no horário escolhido.",
      detalhesDoPedido("Pago com Pix (simulação)")
    );
    limparPedido();
  });
}

function reservarLanche() {
  if (!validarPedido()) return;
  resumoModalidade.textContent = "Modalidade: Pagar na retirada";

  abrirModal(
    "Pedido reservado com sucesso!",
    "Confira os detalhes da sua reserva:",
    detalhesDoPedido("Pagar na retirada")
  );
  limparPedido();
}

// ---------- Eventos ----------
document.addEventListener("click", (e) => {
  const botao = e.target.closest("button");
  if (!botao) return;

  const { add, fav, mais, menos, remover } = botao.dataset;

  if (add) adicionarAoCarrinho(Number(add));
  if (fav) alternarFavorito(Number(fav));
  if (mais) alterarQuantidade(Number(mais), 1);
  if (menos) alterarQuantidade(Number(menos), -1);
  if (remover) removerItem(Number(remover));
});

containerFiltros.addEventListener("click", (e) => {
  const botao = e.target.closest(".btn-filtro");
  if (!botao) return;
  inputBusca.value = "";
  marcarFiltro(botao.dataset.categoria);
  renderizarProdutos();
});

function pesquisar() {
  if (inputBusca.value.trim()) marcarFiltro("todos");
  renderizarProdutos();
}

inputBusca.addEventListener("input", pesquisar);
btnBuscar.addEventListener("click", pesquisar);

btnAbrirCarrinho.addEventListener("click", abrirCarrinho);
btnFecharCarrinho.addEventListener("click", fecharCarrinho);
overlay.addEventListener("click", fecharCarrinho);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharCarrinho();
});

btnPix.addEventListener("click", pagarComPix);
btnReservar.addEventListener("click", reservarLanche);
btnFecharModal.addEventListener("click", () => modal.classList.add("oculto"));

// ---------- Início ----------
drawer.setAttribute("aria-hidden", "true");
renderizarProdutos();
renderizarFavoritos();
renderizarCarrinho();