'use strict';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('gameOverlay');
const startButton = document.getElementById('startButton');
const jumpButton = document.getElementById('jumpButton');
const scoreElement = document.getElementById('score');
const bestElement = document.getElementById('best');
const overlayTitle = document.getElementById('overlayTitle');
const overlayMessage = document.getElementById('overlayMessage');
const overlayEmoji = document.getElementById('overlayEmoji');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_Y = 350;
const CAT_IMAGE_URL = 'arquivos/imagens/gatinho.png';
const STAR_IMAGE_URL = 'arquivos/imagens/estrela.png';

const catImage = new Image();
catImage.src = CAT_IMAGE_URL;
const starImage = new Image();
starImage.src = STAR_IMAGE_URL;

let running = false;
let lastFrame = 0;
let elapsed = 0;
let bonusPoints = 0;
let speed = 350;
let backgroundOffset = 0;
let obstacleTimer = 1.25;
let starTimer = 1.1;
let obstacles = [];
let stars = [];
let particles = [];
let scoreRefreshTimer = 0;
let bestScore = readBestScore();

const player = {
  x: 112,
  y: GROUND_Y - 52,
  width: 52,
  height: 52,
  velocityY: 0,
  onGround: true
};

const backgroundStars = Array.from({ length: 75 }, () => ({
  x: Math.random() * WIDTH,
  y: Math.random() * (GROUND_Y - 35),
  radius: Math.random() * 1.8 + 0.4,
  alpha: Math.random() * 0.65 + 0.2,
  factor: Math.random() * 0.35 + 0.05
}));

function readBestScore() {
  try {
    return Number(localStorage.getItem('gatinhoCosmicoBest')) || 0;
  } catch (error) {
    return 0;
  }
}

function saveBestScore(value) {
  try {
    localStorage.setItem('gatinhoCosmicoBest', String(value));
  } catch (error) {
    // O jogo continua funcionando mesmo quando o navegador bloqueia o armazenamento.
  }
}

function formatScore(value) {
  return String(Math.max(0, Math.floor(value))).padStart(4, '0');
}

function updateScoreDisplay() {
  const currentScore = Math.floor(elapsed * 10 + bonusPoints);
  scoreElement.textContent = formatScore(currentScore);
  bestElement.textContent = formatScore(bestScore);
}

function startGame() {
  running = true;
  elapsed = 0;
  bonusPoints = 0;
  speed = 350;
  backgroundOffset = 0;
  obstacleTimer = 1.1;
  starTimer = 0.8;
  scoreRefreshTimer = 0;
  obstacles = [];
  stars = [];
  particles = [];
  player.y = GROUND_Y - player.height;
  player.velocityY = 0;
  player.onGround = true;
  overlay.hidden = true;
  startButton.textContent = 'Jogar novamente →';
  updateScoreDisplay();
}

function endGame() {
  running = false;
  const finalScore = Math.floor(elapsed * 10 + bonusPoints);
  if (finalScore > bestScore) {
    bestScore = finalScore;
    saveBestScore(bestScore);
  }
  updateScoreDisplay();
  overlayEmoji.textContent = '💫';
  overlayTitle.textContent = 'Fim de jogo!';
  overlayMessage.textContent = `Você fez ${formatScore(finalScore)} pontos. Que tal tentar bater seu recorde?`;
  startButton.textContent = 'Jogar novamente →';
  overlay.hidden = false;
}

function jump() {
  if (!running || !player.onGround) return;
  player.velocityY = -625;
  player.onGround = false;
  addParticles(player.x + 23, GROUND_Y - 4, 7, '#9c7bff');
}

function spawnObstacle() {
  const size = 38 + Math.random() * 20;
  obstacles.push({
    x: WIDTH + 30,
    y: GROUND_Y - size + 5,
    width: size,
    height: size,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 1.6
  });
}

function spawnStar() {
  const heights = [GROUND_Y - 85, GROUND_Y - 125, GROUND_Y - 165];
  stars.push({
    x: WIDTH + 35,
    y: heights[Math.floor(Math.random() * heights.length)],
    size: 29,
    phase: Math.random() * Math.PI * 2
  });
}

function addParticles(x, y, amount, color) {
  for (let i = 0; i < amount; i += 1) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 150,
      vy: (Math.random() - 0.9) * 150,
      life: 0.35 + Math.random() * 0.3,
      maxLife: 0.65,
      size: Math.random() * 4 + 2,
      color
    });
  }
}

function update(delta) {
  elapsed += delta;
  speed = Math.min(620, 350 + elapsed * 7);
  backgroundOffset += speed * delta;

  player.velocityY += 1650 * delta;
  player.y += player.velocityY * delta;
  if (player.y + player.height >= GROUND_Y) {
    player.y = GROUND_Y - player.height;
    player.velocityY = 0;
    player.onGround = true;
  }

  obstacleTimer -= delta;
  if (obstacleTimer <= 0) {
    spawnObstacle();
    obstacleTimer = Math.max(0.88, (1.35 + Math.random() * 0.45) * (350 / speed));
  }

  starTimer -= delta;
  if (starTimer <= 0) {
    spawnStar();
    starTimer = 1.05 + Math.random() * 1.0;
  }

  obstacles.forEach((obstacle) => {
    obstacle.x -= speed * delta;
    obstacle.rotation += obstacle.spin * delta;
  });
  stars.forEach((star) => {
    star.x -= speed * delta;
    star.phase += delta * 4;
  });
  particles.forEach((particle) => {
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += 320 * delta;
    particle.life -= delta;
  });

  obstacles = obstacles.filter((obstacle) => obstacle.x + obstacle.width > -30);
  stars = stars.filter((star) => star.x + star.size > -30);
  particles = particles.filter((particle) => particle.life > 0);

  const playerBox = {
    left: player.x + 11,
    right: player.x + player.width - 9,
    top: player.y + 9,
    bottom: player.y + player.height - 5
  };

  for (const obstacle of obstacles) {
    const obstacleBox = {
      left: obstacle.x + 6,
      right: obstacle.x + obstacle.width - 6,
      top: obstacle.y + 7,
      bottom: obstacle.y + obstacle.height - 4
    };
    const hit = playerBox.right > obstacleBox.left &&
      playerBox.left < obstacleBox.right &&
      playerBox.bottom > obstacleBox.top &&
      playerBox.top < obstacleBox.bottom;
    if (hit) {
      addParticles(player.x + 25, player.y + 25, 18, '#ff8b9d');
      endGame();
      return;
    }
  }

  stars = stars.filter((star) => {
    const starBox = { left: star.x + 4, right: star.x + star.size - 4, top: star.y + 4, bottom: star.y + star.size - 4 };
    const collected = playerBox.right > starBox.left && playerBox.left < starBox.right && playerBox.bottom > starBox.top && playerBox.top < starBox.bottom;
    if (collected) {
      bonusPoints += 50;
      addParticles(star.x + 14, star.y + 14, 10, '#ffe58f');
      return false;
    }
    return true;
  });

  scoreRefreshTimer += delta;
  if (scoreRefreshTimer >= 0.12) {
    updateScoreDisplay();
    scoreRefreshTimer = 0;
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, '#111a3b');
  gradient.addColorStop(0.68, '#17234a');
  gradient.addColorStop(1, '#22234f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Planeta distante e brilho suave.
  ctx.fillStyle = 'rgba(133, 106, 221, .12)';
  ctx.beginPath();
  ctx.arc(765, 118, 83, 0, Math.PI * 2);
  ctx.fill();
  const planetGradient = ctx.createRadialGradient(740, 92, 5, 765, 118, 75);
  planetGradient.addColorStop(0, '#b4a1f4');
  planetGradient.addColorStop(0.55, '#6559a7');
  planetGradient.addColorStop(1, '#35356d');
  ctx.fillStyle = planetGradient;
  ctx.beginPath();
  ctx.arc(765, 118, 65, 0, Math.PI * 2);
  ctx.fill();

  backgroundStars.forEach((star) => {
    const x = (star.x - backgroundOffset * star.factor) % WIDTH;
    const wrappedX = x < 0 ? x + WIDTH : x;
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = '#e5edff';
    ctx.beginPath();
    ctx.arc(wrappedX, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Brilhos decorativos no horizonte.
  ctx.fillStyle = 'rgba(104, 215, 236, .08)';
  ctx.fillRect(0, GROUND_Y - 2, WIDTH, 3);
}

function drawGround() {
  const groundGradient = ctx.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
  groundGradient.addColorStop(0, '#252b5d');
  groundGradient.addColorStop(1, '#111a39');
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
  ctx.strokeStyle = '#6de7f2';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#6de7f2';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(WIDTH, GROUND_Y);
  ctx.stroke();
  ctx.shadowBlur = 0;

  const dashOffset = backgroundOffset % 70;
  ctx.fillStyle = 'rgba(157, 139, 255, .3)';
  for (let x = -dashOffset; x < WIDTH; x += 70) {
    ctx.fillRect(x, GROUND_Y + 28, 28, 3);
  }
}

function drawCat() {
  const bob = player.onGround ? Math.sin(elapsed * 17) * 2 : 0;
  const drawY = player.y + bob;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, .35)';
  ctx.shadowBlur = 13;
  ctx.shadowOffsetY = 7;
  if (catImage.complete && catImage.naturalWidth > 0) {
    ctx.drawImage(catImage, player.x, drawY, player.width, player.height);
  } else {
    ctx.font = '48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐱', player.x + player.width / 2, drawY + 43);
  }
  ctx.restore();
}

function drawMeteor(obstacle) {
  const cx = obstacle.x + obstacle.width / 2;
  const cy = obstacle.y + obstacle.height / 2;
  const radius = obstacle.width / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(obstacle.rotation);
  ctx.shadowColor = 'rgba(255, 132, 111, .35)';
  ctx.shadowBlur = 16;
  const rockGradient = ctx.createRadialGradient(-radius * .35, -radius * .35, 2, 0, 0, radius * 1.2);
  rockGradient.addColorStop(0, '#ffc18b');
  rockGradient.addColorStop(.4, '#dc796d');
  rockGradient.addColorStop(1, '#834b73');
  ctx.fillStyle = rockGradient;
  ctx.beginPath();
  for (let i = 0; i < 9; i += 1) {
    const angle = (Math.PI * 2 * i) / 9;
    const pointRadius = radius * (i % 2 === 0 ? 1 : .83);
    const x = Math.cos(angle) * pointRadius;
    const y = Math.sin(angle) * pointRadius;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(93, 48, 75, .4)';
  ctx.beginPath(); ctx.arc(-radius * .23, -radius * .12, radius * .17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(radius * .3, radius * .23, radius * .11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStar(star) {
  const bob = Math.sin(star.phase) * 5;
  ctx.save();
  ctx.shadowColor = '#ffe58f';
  ctx.shadowBlur = 18;
  if (starImage.complete && starImage.naturalWidth > 0) {
    ctx.drawImage(starImage, star.x, star.y + bob, star.size, star.size);
  } else {
    ctx.fillStyle = '#ffe58f';
    drawStarShape(star.x + star.size / 2, star.y + bob + star.size / 2, star.size * .48, star.size * .22);
  }
  ctx.restore();
}

function drawStarShape(cx, cy, outerRadius, innerRadius) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawParticles() {
  particles.forEach((particle) => {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function draw() {
  drawBackground();
  drawGround();
  stars.forEach(drawStar);
  obstacles.forEach(drawMeteor);
  drawCat();
  drawParticles();
}

function gameLoop(timestamp) {
  if (!lastFrame) lastFrame = timestamp;
  const delta = Math.min((timestamp - lastFrame) / 1000, 0.035);
  lastFrame = timestamp;
  if (running) update(delta);
  draw();
  requestAnimationFrame(gameLoop);
}

startButton.addEventListener('click', startGame);
jumpButton.addEventListener('click', jump);
canvas.addEventListener('pointerdown', () => {
  if (running) jump();
});

window.addEventListener('keydown', (event) => {
  const isJumpKey = event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW';
  if (!isJumpKey) return;
  if (running) {
    event.preventDefault();
    jump();
  } else if (!overlay.hidden && event.code === 'Space') {
    event.preventDefault();
    startGame();
  }
});

bestElement.textContent = formatScore(bestScore);
updateScoreDisplay();
draw();
requestAnimationFrame(gameLoop);
