/*
 * JUEGO: GOLPEA AL TOPO
 * 
 * Objetivo: Crear un juego donde el jugador debe golpear topos que aparecen
 * aleatoriamente en diferentes agujeros para conseguir puntos.
 * 
 * Pasos a seguir:
 * 1. Obtener todos los elementos necesarios del HTML
 * 2. Configurar los sonidos del juego
 * 3. Establecer variables principales del juego (tiempo y puntaje)
 * 4. Crear las funciones básicas del juego:
 *    - Iniciar juego
 *    - Mostrar y ocultar topos
 *    - Contar puntos
 *    - Terminar juego
 */


const hoyos = document.querySelectorAll(".item");
const contenedorJuego = document.querySelector(".container");
const btnIniciar = document.getElementById("start-game");
const btnReiniciar = document.getElementById("restart-game");
const mostrarTiempo = document.getElementById("time-count");
const mostrarPuntos = document.getElementById("score-count");
const btnHighScores = document.getElementById("high-scores");

const sonidoGolpe = new Audio("/sound/whack.mp3");
const musicaFondo = new Audio("/sound/music.mp3");
musicaFondo.loop = true;
musicaFondo.volume = 0.3;

let tiempo = 30;
let puntos = 0;
let temporizador;
let aparicionTopos;
const STORAGE_KEY = "high-scores";

function iniciarJuego(){
    tiempo = 20;
    puntos = 0;
    mostrarPuntos.textContent = puntos;
    mostrarTiempo.textContent = tiempo;

    btnIniciar.style.display = "none";
    btnReiniciar.style.display = "none";

    musicaFondo.play();

    temporizador = setInterval(() => {
        tiempo--;
        mostrarTiempo.textContent = tiempo;
        if(tiempo <= 0){
            terminarJuego();
        }
    }, 1000)

    aparicionTopos = setInterval(mostrarTopo, 600);

}

function mostrarTopo(){
    if(tiempo <= 0){
        return;
    }

    const posicionAleatorea = Math.floor(Math.random() * hoyos.length);
    const topo = hoyos[posicionAleatorea].querySelector(".mole");

    topo.classList.add("mole-appear");

    setTimeout(() => {
        topo.classList.remove("mole-appear");
    }, 1000);
}

function terminarJuego(){
    clearInterval(temporizador);
    clearInterval(aparicionTopos);
    musicaFondo.pause();
    musicaFondo.currentTime = 0;

    Swal.fire({
        title: "¡Juego terminado!",
        text: `Conseguiste ${puntos}`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Si, guardar",
        cancelButtonText: "No, gracias",
    }).then((result) => {
        if(result.isConfirmed){
            Swal.fire({
                title: "Ingresa tu nombre",
                input: "text",
                inputPlaceholder: "Tu nombre o alias",
                showCancelButton: true,
                inputValidator:(value) => {
                    if(!value){
                        return "Necesitas ingresar tu nombre";
                    }
                },
            }).then((result) => {
                if(result.isConfirmed){
                    guardarRecord(result.value,puntos);
                    Swal.fire("¡Guardado!", "Tu record ah sido guardado", "success");
                }
            })  
        }
            btnReiniciar.style.display = "block";
    });
}


function guardarRecord(nombre, puntuacion){
    const scores = obtenerRecords();

    scores.push({nombre, puntuacion, fecha: new Date().toLocaleDateString()})
    scores.sort((a, b) => b.puntuacion - a.puntuacion);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores)); 
}


function obtenerRecords(){
    const scores = localStorage.getItem(STORAGE_KEY);
    return scores ? JSON.parse(scores) : [];
}

function mostrarPanelRecords(){
    const scores = obtenerRecords();

    const scoresList = scores.map((score, index) =>{
        return `${index + 1}. ${score.nombre}: ${score.puntuacion} pts\n    (${score.fecha})`;
    }).join('\n\n');

    Swal.fire({
        title: 'High Scores 🏆',
        html: `<pre style="text-align: left; font-family: inherit;">${scoresList || 'No hay records guardados'}</pre>`,
        icon: 'info',
        confirmButtonText: 'Cerrar',
        customClass: {
            popup: 'score-popup',
            content: 'score-content'
        }
    });


    btnIniciar.style.display = "block";
}

btnIniciar.addEventListener("click", iniciarJuego);

btnReiniciar.addEventListener("click", () => {
    btnIniciar.style.display = "block";
    btnReiniciar.style.display = "none";
});

contenedorJuego.addEventListener("click", (e) => {

    if(e.target.classList.contains("mole-clicked")){

        puntos++;
        mostrarPuntos.textContent = puntos;
        sonidoGolpe.currentTime = 0;
        sonidoGolpe.play();

        const arbusto = e.target.parentElement.previousElementSibling;
        const texto = document.createElement("span")
        texto.className = "whack-text";
        texto.textContent = "whack!";

        arbusto.appendChild(texto);

        setTimeout(() => texto.remove(), 400);

    }
});

btnHighScores.addEventListener("click", mostrarPanelRecords);