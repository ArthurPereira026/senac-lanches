const formLogin = document.querySelector("#area-login");
const inputUsuario = document.querySelector("#email-usuario");
const inputSenha = document.querySelector("#senha");
const lembrar = document.querySelector("#lembrar")
const botao =  document.querySelector("#botao");

const keyBanco = "bancoUsuario";
const keyLembrar = "lembrarUser";
const keySessão = "usuarioLogado";

function carregarUsuarios() {
    return JSON.parse(localStorage.getItem(keyBanco)) || []
};
