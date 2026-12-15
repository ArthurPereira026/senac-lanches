const formCadastro = document.querySelector("#area-cadastro");
const keyBanco = "bancoUsuarios";
const BD_USUARIOS = JSON.parse(localStorage.getItem(keyBanco)) || [];

const usuarioCad = document.querySelector("#usuario");
const emailCad = document.querySelector("#email");
const senhaCad = document.querySelector("#senha");
const confirmaSenha = document.querySelector("#confirma-senha");

formCadastro.addEventListener("submit", (e) => {
    e.preventDefault()
    const avisoCad =  document.querySelector("#aviso-cad");

    const erro = (texto) => {
        avisoCad.textContent = texto
        avisoCad.style.color = "red"
    };

    const usuario = usuarioCad.value.trim().toLowerCase();
    const email = emailCad.value.trim().toLowerCase();
    const senha = senhaCad.value.trim();

    // Ninguém cria conta de administrador pela tela de cadastro
    if(email.endsWith("@adm.com")){
        return erro("Não é permitido cadastrar e-mail @adm.com")
    };

    const usuarioExiste = BD_USUARIOS.some((u) => u.usuario === usuario)
    if(usuarioExiste){
        return erro("Esse usuario ja existe, tente outro usuario")
    };

    const emailExiste = BD_USUARIOS.some((e) => e.email === email)
    if(emailExiste){
        return erro("Esse email ja está cadastrado!!")
    };

    if(senha.length < 8){
        return erro("A senha precisa de no minimo 8 caracteres")
    };

    if (senha !== confirmaSenha.value){
        return erro("As senhas não são iguais!")
    }else{
        const novoUsuario = {
        id: Date.now(),
        usuario: usuario,
        email: email,
        senha: senha,
        criadoEm: new Date().toISOString()
    }

    BD_USUARIOS.push(novoUsuario);
    localStorage.setItem(keyBanco, JSON.stringify(BD_USUARIOS))

    formCadastro.reset();
    avisoCad.textContent = "Cadastro realizado!! Redirecionando"
    avisoCad.style.color = "green"

    let contador = 0
    const tempoRed = setInterval(() => {
        avisoCad.textContent += "."
        contador++
        if (contador === 3) {
            clearInterval(tempoRed)
            window.location.href = "../../index.html"
        }
    }, 500)

    };

    

})