/* ===== Lanchonete Senac-DF — script.js ===== */

// ---------- Produtos (vêm do painel adm, via produtos.js) ----------
// Para usar foto, adicione no produto: imagem: "src/img/nome-da-foto.png"
const produtos = carregarProdutos();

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

// Se o adm excluiu um produto, tira ele do carrinho e dos favoritos
carrinho = carrinho.filter((i) => produtos.some((p) => p.id === i.id));
favoritos = favoritos.filter((id) => produtos.some((p) => p.id === id));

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
    if (p.disponivel === false) return false; // adm marcou como indisponível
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

// ---------- Acompanhar pedidos ----------
const ETAPAS = ["Pendente", "Em preparo", "Pronto"];
const MENSAGENS_STATUS = {
  "Pendente": "Recebemos seu pedido e ele está na fila.",
  "Em preparo": "Estamos preparando o seu pedido.",
  "Pronto": "Pronto! Retire na lanchonete."
};
const listaMeusPedidos = $("#lista-meus-pedidos");

// Quem é o cliente: e-mail de quem está logado (ou "visitante")
function donoAtual() {
  try {
    const sessao = JSON.parse(localStorage.getItem("usuarioLogado"));
    return sessao ? sessao.email : "visitante";
  } catch {
    return "visitante";
  }
}

const dispensados = () => carregar("pedidosDispensadosSenac"); // [id, id, ...]

function criarCartaoPedido(pedido) {
  const cartao = document.createElement("div");
  cartao.className = "card-pedido" + (pedido.status === "Pronto" ? " pronto" : "");

  const titulo = document.createElement("strong");
  titulo.textContent = pedido.itens; // textContent: nada vira HTML
  cartao.append(titulo);

  const info = document.createElement("p");
  info.className = "pedido-info";
  info.textContent = `Retirada às ${pedido.horario} · ${moeda(pedido.total)} · ${pedido.modalidade}`;
  cartao.append(info);

  // Barra de etapas: Pendente → Em preparo → Pronto
  const barra = document.createElement("div");
  barra.className = "barra-etapas";
  const etapaAtual = ETAPAS.indexOf(pedido.status);

  ETAPAS.forEach((etapa, i) => {
    const passo = document.createElement("span");
    passo.className = "etapa" + (i <= etapaAtual ? " feita" : "");
    passo.textContent = etapa;
    barra.append(passo);
  });
  cartao.append(barra);

  const mensagem = document.createElement("p");
  mensagem.className = "pedido-mensagem";
  mensagem.textContent = MENSAGENS_STATUS[pedido.status] || pedido.status;
  cartao.append(mensagem);

  // Pedido pronto pode ser tirado da lista pelo cliente
  if (pedido.status === "Pronto") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-add";
    btn.textContent = "Já retirei";
    btn.dataset.dispensar = pedido.id;
    cartao.append(btn);
  }

  return cartao;
}

function renderizarMeusPedidos() {
  const dono = donoAtual();
  const ocultos = dispensados();

  const meus = carregarPedidos()
    .filter((p) => p.dono === dono && !ocultos.includes(p.id))
    .reverse(); // mais recente primeiro

  listaMeusPedidos.innerHTML = "";

  if (meus.length === 0) {
    listaMeusPedidos.textContent = "Você ainda não fez nenhum pedido.";
    return;
  }

  meus.forEach((p) => listaMeusPedidos.append(criarCartaoPedido(p)));
}

listaMeusPedidos.addEventListener("click", (e) => {
  const botao = e.target.closest("[data-dispensar]");
  if (!botao) return;
  localStorage.setItem(
    "pedidosDispensadosSenac",
    JSON.stringify([...dispensados(), Number(botao.dataset.dispensar)])
  );
  renderizarMeusPedidos();
});

// Atualiza na hora quando o adm muda o status (painel aberto em outra aba)
window.addEventListener("storage", (e) => {
  if (e.key === CHAVE_PEDIDOS) renderizarMeusPedidos();
});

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

// Grava o pedido para o painel adm enxergar
function registrarPedido(modalidade) {
  const sessao = JSON.parse(localStorage.getItem("usuarioLogado"));
  const pedidos = carregarPedidos();

  pedidos.push({
    id: Date.now(),
    cliente: sessao ? sessao.usuario : "Visitante",
    dono: donoAtual(), // identifica de quem é o pedido, para o cliente acompanhar
    itens: carrinho.map((i) => `${i.quantidade}x ${buscarProduto(i.id).nome}`).join(", "),
    total: calcularTotal(),
    horario: selectHorario.value,
    modalidade,
    status: "Pendente"
  });

  salvarPedidos(pedidos);
  renderizarMeusPedidos();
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
    registrarPedido("Pix");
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
  registrarPedido("Pagar na retirada");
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
renderizarMeusPedidos();