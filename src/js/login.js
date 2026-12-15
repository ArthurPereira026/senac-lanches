const formLogin = document.querySelector("#area-login");
const inputUsuario = document.querySelector("#email-usuario");
const inputSenha = document.querySelector("#senha");
const lembrar = document.querySelector("#lembrar");
const avisoLog = document.querySelector("#aviso-log");
const botaoMostrarSenha = document.querySelector("#mostrarSenha");
const iconeSenha = botaoMostrarSenha.querySelector("i");

const keyBanco = "bancoUsuarios";
const keyLembrar = "lembrarUser";
const keySessao = "usuarioLogado";

function carregarUsuarios() {
    return JSON.parse(localStorage.getItem(keyBanco)) || []
};

// Cria a conta do administrador, se ela ainda não existir
function criarAdm() {
    const usuarios = carregarUsuarios()
    if (usuarios.some((u) => u.email === "admin@adm.com")) return

    usuarios.push({ id: Date.now(), usuario: "admin", email: "admin@adm.com", senha: "admin1234" })
    localStorage.setItem(keyBanco, JSON.stringify(usuarios))
}
criarAdm()

// Preenche o login salvo (só o login, nunca a senha)
window.addEventListener("DOMContentLoaded", () => {
    const lembrado = localStorage.getItem(keyLembrar)
    if (lembrado) {
        inputUsuario.value = lembrado
        lembrar.checked = true
    }
})

// Mostrar / ocultar senha
botaoMostrarSenha.addEventListener("click", () => {
    const estavaVisivel = inputSenha.type === "text"

    inputSenha.type = estavaVisivel ? "password" : "text"

    // Olho aberto = senha oculta | olho riscado = senha visível
    iconeSenha.classList.toggle("fa-eye", estavaVisivel)
    iconeSenha.classList.toggle("fa-eye-slash", !estavaVisivel)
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
            // E-mail @adm.com vai para o painel; os outros, para a loja
            const ehAdm = usuario.email.endsWith("@adm.com")
            window.location.href = ehAdm ? "src/pages/adm.html" : "src/pages/home.html"
        }
    }, 500)
})