/* ===== protege-adm.js — só deixa o administrador abrir o painel ===== */

// Quem está logado? (o login.js grava isso)
const sessao = JSON.parse(localStorage.getItem("usuarioLogado"));

// Se não há login, ou o e-mail não termina em @adm.com, volta para o login
if (!sessao || !sessao.email.endsWith("@adm.com")) {
  window.location.replace("../../index.html");
}