/* ===== produtos.js — usado pela loja (home.html) E pelo painel (adm.html) ===== */

// Nome das "gavetas" do localStorage
const CHAVE_PRODUTOS = "produtosSenac";
const CHAVE_PEDIDOS = "pedidosSenac";

// Lista inicial: só é usada enquanto o adm não salvou nada
const PRODUTOS_PADRAO = [
  { id: 1, nome: "Empada de Frango", categoria: "lanches", preco: 7.0, emoji: "🥧", descricao: "Massa crocante com recheio cremoso de frango.", disponivel: true },
  { id: 2, nome: "Coxinha", categoria: "lanches", preco: 6.5, emoji: "🍗", descricao: "Coxinha de frango sequinha e saborosa.", disponivel: true },
  { id: 3, nome: "Hambúrguer", categoria: "lanches", preco: 14.0, emoji: "🍔", descricao: "Pão, carne, queijo, alface e tomate.", disponivel: true },
  { id: 4, nome: "Pão de Queijo", categoria: "lanches", preco: 4.5, emoji: "🧀", descricao: "Quentinho e macio por dentro.", disponivel: true },
  { id: 5, nome: "Refrigerante Lata", categoria: "bebidas", preco: 6.0, emoji: "🥤", descricao: "Lata 350 ml bem gelada.", disponivel: true },
  { id: 6, nome: "Suco Natural", categoria: "bebidas", preco: 7.5, emoji: "🧃", descricao: "Suco da fruta, 300 ml.", disponivel: true },
  { id: 7, nome: "Água Mineral", categoria: "bebidas", preco: 3.0, emoji: "💧", descricao: "Garrafa 500 ml.", disponivel: true },
  { id: 8, nome: "Brownie", categoria: "doce", preco: 8.0, emoji: "🍫", descricao: "Brownie de chocolate com casquinha.", disponivel: true },
  { id: 9, nome: "Bolo de Pote", categoria: "doce", preco: 9.0, emoji: "🍰", descricao: "Camadas de bolo e recheio cremoso.", disponivel: true }
];

// LER: devolve o que está salvo ou, se não houver nada, a lista inicial
function carregarProdutos() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_PRODUTOS)) || PRODUTOS_PADRAO;
  } catch {
    return PRODUTOS_PADRAO;
  }
}

// GRAVAR: o localStorage só guarda texto, por isso o JSON.stringify
function salvarProdutos(lista) {
  localStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(lista));
}

// ---------- Pedidos (a loja grava, o painel adm lê e atualiza o status) ----------
function carregarPedidos() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_PEDIDOS)) || [];
  } catch {
    return [];
  }
}

function salvarPedidos(lista) {
  localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(lista));
}