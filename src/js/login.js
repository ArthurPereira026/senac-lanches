const formLogin = document.querySelector("#area-login");
const inputUsuario = document.querySelector("#email-usuario");
const inputSenha = document.querySelector("#senha");
const lembrar = document.querySelector("#lembrar");
const botao =  document.querySelector("#botao");
const avisoLog = document.querySelector("#aviso-log");

const keyBanco = "bancoUsuarios";
const keyLembrar = "lembrarUser";
const keySessao = "usuarioLogado";

function carregarUsuarios() {
    return JSON.parse(localStorage.getItem(keyBanco)) || []
};
<<<<<<< HEAD
=======

// Preenche o login salvo (só o login, nunca a senha)
window.addEventListener("DOMContentLoaded", () => {
    const lembrado = localStorage.getItem(keyLembrar)
    if (lembrado) {
        inputUsuario.value = lembrado
        lembrar.checked = true
    }
})

formLogin.addEventListener("submit", (e) => {
    e.preventDefault()

    const login = inputUsuario.value.trim().toLowerCase()
    const senhaDigitada = inputSenha.value // sem trim na senha

    // Parênteses: (e-mail OU usuário) E senha
    const usuario = carregarUsuarios().find((u) =>
        (u.email?.toLowerCase() === login || u.usuario?.toLowerCase() === login) &&
        u.senha === senhaDigitada
    )

    if (!usuario) {
        avisoLog.textContent = "Senha, email ou usuário incorretos!!!"
        avisoLog.style.color = "red"
        return
    }

    // Lembrar apenas o login
    if (lembrar.checked) {
        localStorage.setItem(keyLembrar, login)
    } else {
        localStorage.removeItem(keyLembrar)
    }

    // Guarda quem está logado, para o index.html usar
    localStorage.setItem(keySessao, JSON.stringify({
        usuario: usuario.usuario,
        email: usuario.email
    }))

    formLogin.reset()
    avisoLog.textContent = "Login realizado!! Redirecionando"
    avisoLog.style.color = "green"

    let contador = 0
    const tempoRed = setInterval(() => {
        avisoLog.textContent += "."
        contador++
        if (contador === 3) {
            clearInterval(tempoRed)
            window.location.href = "index.html"
        }
    }, 500)
})
>>>>>>> d6615ae78198b1670b41985c70275d7c0744bec1
