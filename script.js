const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// --------------------
// VARIABLES DEL JUEGO
// --------------------
let player = { x: 50, y: 240, width: 40, height: 40, vy: 0, jumping: false };
let obstacles = [];
let obstacleSpeed = 6;
let score = 0;
let timer = 20;
let playing = false;
let timerInterval;

// --------------------
// SALTO CON SPACE
// --------------------
document.addEventListener("keydown", e => {
  if (e.code === "Space" && !player.jumping && playing) {
    player.vy = -14;
    player.jumping = true;
  }
});

// --------------------
// GENERAR OBSTÁCULOS
// --------------------
function spawnObstacle() {
  let type = Math.random() < 0.8 ? "tree" : "condor"; // cóndor ocasional
  let y = type === "tree" ? 250 : 200;
  obstacles.push({ x: 800, y, width: 30, height: 50, type, counted: false });
}

// --------------------
// COLISIÓN
// --------------------
function colision(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
         a.y < b.y + b.height && a.y + a.height > b.y;
}

// --------------------
// TIMER
// --------------------
function startTimer() {
  timerInterval = setInterval(() => {
    if (!playing) return;

    timer--;
    document.getElementById("score").textContent = "Puntos: " + score + " | Tiempo: " + timer;

    if (timer <= 0) {
      clearInterval(timerInterval);
      endGame();
    }
  }, 1000);
}

// --------------------
// LOOP DEL JUEGO
// --------------------
function update() {
  if (!playing) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // suelo
  ctx.fillStyle = "saddlebrown";
  ctx.fillRect(0, 280, canvas.width, 20);

  // jugador (llamita)
  player.y += player.vy;
  player.vy += 0.6;
  if (player.y >= 240) { player.y = 240; player.jumping = false; }

  ctx.fillStyle = "orange";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // obstáculos
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let ob = obstacles[i];
    ob.x -= obstacleSpeed;

    // dibujar árbol o cóndor
    if(ob.type === "tree"){
      // tronco
      ctx.fillStyle = "sienna";
      ctx.fillRect(ob.x + 10, ob.y + 20, 10, 30);
      // hojas
      ctx.fillStyle = "green";
      ctx.fillRect(ob.x, ob.y, 30, 30);
    } else {
      ctx.fillStyle = "gray";
      ctx.fillRect(ob.x, ob.y, 40, 30); // cóndor
    }

    // contar puntaje
    if(!ob.counted && ob.x + ob.width < player.x){
      score++;
      ob.counted = true;
      document.getElementById("score").textContent = "Puntos: " + score + " | Tiempo: " + timer;
    }

    // colisión
    if(colision(player, ob)){
      endGame();
    }

    // eliminar obstáculo que salió de pantalla
    if(ob.x + ob.width < 0) obstacles.splice(i,1);
  }

  // generar obstáculo aleatoriamente
  if(Math.random() < 0.02) spawnObstacle();

  requestAnimationFrame(update);
}

// --------------------
// BOTONES
// --------------------
document.getElementById("playBtn").onclick = () => { 
  if(!playing){ 
    playing = true; 
    update(); 
    startTimer(); 
  } 
};
document.getElementById("pauseBtn").onclick = () => { playing = false; };
document.getElementById("restartBtn").onclick = () => { location.reload(); };

// --------------------
// FINAL DEL JUEGO
// --------------------
function endGame(){
  playing = false;
  clearInterval(timerInterval);
  document.getElementById("endScreen").style.display = "block";
  document.getElementById("finalPoints").textContent = "Tu puntaje final es: " + score;
}

// --------------------
// PREMIOS
// --------------------
document.getElementById("sendName").onclick = () => {
  const name = document.getElementById("playerName").value;
  let premio = "";
  if(score >= 25) premio = `🎉 ¡Felicidades ${name}! Ganaste un descuento del 10% en tu compra.`;
  else if(score >= 10) premio = `🏅 ¡Bien hecho ${name}! Ganaste una promoción especial del Altiplano.`;
  else premio = `✨ Gracias por jugar, ${name}. Sigue intentando para ganar un premio.`;
  document.getElementById("prize").textContent = premio;
};