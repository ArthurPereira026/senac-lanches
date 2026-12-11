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
<<<<<<< HEAD
    };

    const novoUsuario = {
=======
    }else{
        const novoUsuario = {
>>>>>>> d6615ae78198b1670b41985c70275d7c0744bec1
        id: Date.now(),
        usuario: usuario,
        email: email,
        senha: senha,
<<<<<<< HEAD
        criado: new Date.toISOString()
=======
        criadoEm: new Date().toISOString()
>>>>>>> d6615ae78198b1670b41985c70275d7c0744bec1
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
<<<<<<< HEAD
            window.location.href = "login.html"
        }
    }, 500)

=======
            window.location.href = "src/pages/login.html"
        }
    }, 500)

    };

    

>>>>>>> d6615ae78198b1670b41985c70275d7c0744bec1
})