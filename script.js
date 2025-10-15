const app = new PIXI.Application({
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: 0x87ceeb
});
document.body.appendChild(app.view);

let score = 0;
let gameOver = false;
let obstacles = [];
let speed = 3;

function resizeElements() {
  // Kenar genişliği ekran genişliğinin %25'i
  leftSide.clear();
  leftSide.beginFill(0xdeb887);
  leftSide.drawRect(0, 0, app.screen.width * 0.25, app.screen.height);
  leftSide.endFill();

  rightSide.clear();
  rightSide.beginFill(0xdeb887);
  rightSide.drawRect(app.screen.width * 0.75, 0, app.screen.width * 0.25, app.screen.height);
  rightSide.endFill();

  river.clear();
  river.beginFill(0x2e8b57);
  river.drawRect(app.screen.width * 0.25, 0, app.screen.width * 0.5, app.screen.height);
  river.endFill();

  // Kano başlangıç pozisyonu
  if (!gameOver) {
    canoe.x = app.screen.width / 2;
    canoe.y = app.screen.height / 2;
  }

  // Skor pozisyonu
  scoreText.x = 20;
  scoreText.y = 20;
}

// Kenarlar (Nevşehir temsili)
const leftSide = new PIXI.Graphics();
app.stage.addChild(leftSide);

const rightSide = new PIXI.Graphics();
app.stage.addChild(rightSide);

// Nehir
const river = new PIXI.Graphics();
app.stage.addChild(river);

// Balonlar (sabit)
function drawHotAirBalloonFancy(xRatio, yRatio) {
  const balloon = new PIXI.Graphics();

  const centerX = 0;
  const centerY = 0;
  const radius = 30;

  const colors = [
    0xff0000, // kırmızı
    0xff7f00, // turuncu
    0xffff00, // sarı
    0x00ff00, // yeşil
    0x0000ff, // mavi
    0x4b0082, // lacivert
    0x8b00ff // mor
   
  ];

  const bandCount = colors.length;
const bandAngle = (2 * Math.PI) / bandCount; // tam daireyi bandlara bölüyoruz

  // Renkli bantlar
  for (let i = 0; i < bandCount; i++) {
    balloon.beginFill(colors[i]);
    balloon.moveTo(centerX, centerY);

    // Her bandın açısı
    let startAngle = Math.PI + i * bandAngle;
    let endAngle = startAngle + bandAngle;

    // Bandın dış kenarlarını çiz
    balloon.arc(centerX, centerY, radius, startAngle, endAngle);
    balloon.lineTo(centerX, centerY);
    balloon.endFill();
  }

  // Ortadaki koyu yuvarlak (balonun üstü)
  balloon.beginFill(0x0b2341);
  balloon.drawCircle(centerX, centerY, radius * 0.3);
  balloon.endFill();

  /* Sepet (kahverengi dikdörtgen)
  balloon.beginFill(0x8b4513);
  balloon.drawRect(-12, radius * 0.8, 24, 15);
  balloon.endFill();
*/
  // Konumlandır
  balloon.x = app.screen.width * xRatio;
  balloon.y = app.screen.height * yRatio;

  app.stage.addChild(balloon);
}



// Balonları oranlarla koyuyoruz (ekrana göre konumlanacak)
/*drawHotAirBalloonFancy(0.125, 0.16); // 100/800, 100/600 gibi
drawHotAirBalloonFancy(0.875, 0.25);
drawHotAirBalloonFancy(0.1875, 0.416);
drawHotAirBalloonFancy(0.8125, 0.5);
*/
const positions = [
  [0.125, 0.16],
  [0.875, 0.25],
  [0.1875, 0.416],
  [0.8125, 0.5],
  // aşağıya eklenenler:
  [0.125, 0.75],
  [0.875, 0.85],
  [0.1875, 0.9],
  [0.8125, 0.95],
];

positions.forEach(([xRatio, yRatio]) => {
  drawHotAirBalloonFancy(xRatio, yRatio);
});


// Kano (Kano)
const canoe = new PIXI.Graphics();
canoe.beginFill(0xff0000);
canoe.drawRoundedRect(-20, -40, 40, 80, 15);
canoe.endFill();
app.stage.addChild(canoe);

// Kano içine insan üstten görünüm
const person = new PIXI.Graphics();

// Baş (daire)
person.beginFill(0xffff00); // sarı veya istediğin renk
person.drawCircle(0, 0, 10);
person.endFill();


// Personu kano içine ortala
person.x = 0;
person.y = 0;

canoe.addChild(person);


// Skor yazısı
const scoreText = new PIXI.Text(`Skor: ${score}`, {
  fontFamily: "Arial",
  fontSize: 24,
  fill: "white"
});
app.stage.addChild(scoreText);

// Kontroller
const keys = {};
window.addEventListener("keydown", e => keys[e.code] = true);
window.addEventListener("keyup", e => keys[e.code] = false);

// Engel
class Obstacle {
  constructor() {
    this.sprite = new PIXI.Graphics();
    this.sprite.beginFill(0x006400);
    this.sprite.drawRect(-20, -10, 40, 20);
    this.sprite.endFill();

    // Engeli nehir alanı içinde rastgele yatay konumlandır
    this.sprite.x = app.screen.width * 0.25 + 20 + Math.random() * (app.screen.width * 0.5 - 40);
    this.sprite.y = -30;
    app.stage.addChild(this.sprite);
  }
}

// Oyun döngüsü
app.ticker.add(() => {
  if (gameOver) return;

  // Kano kontrol (sağ-sol ok)
  const leftBound = app.screen.width * 0.25 + 20;
  const rightBound = app.screen.width * 0.75 - 20;

  if (keys["ArrowLeft"] && canoe.x > leftBound) canoe.x -= 4;
  if (keys["ArrowRight"] && canoe.x < rightBound) canoe.x += 4;

  // Engel oluşturma
  if (Math.random() < 0.02) {
    obstacles.push(new Obstacle());
  }

  // Engel hareketi
  obstacles.forEach((obstacle, i) => {
    obstacle.sprite.y += speed;

    if (hitTestRectangle(canoe, obstacle.sprite)) {
      endGame();
    }

    if (obstacle.sprite.y > app.screen.height + 30) {
      app.stage.removeChild(obstacle.sprite);
      obstacles.splice(i, 1);
      score++;
      scoreText.text = `Skor: ${score}`;
    }
  });
});

// Çarpışma kontrol fonksiyonu
function hitTestRectangle(r1, r2) {
  const b1 = r1.getBounds();
  const b2 = r2.getBounds();
  return b1.x < b2.x + b2.width &&
         b1.x + b1.width > b2.x &&
         b1.y < b2.y + b2.height &&
         b1.y + b1.height > b2.y;
}

// Oyun bitişi
function endGame() {
  gameOver = true;
  const gameOverText = new PIXI.Text(`Oyun Bitti!\nSkor: ${score}\nYeniden Oyna`, {
    fontFamily: "Arial",
    fontSize: 28,
    fill: "white",
    align: "center"
  });
  gameOverText.anchor.set(0.5);
  gameOverText.x = app.screen.width / 2;
  gameOverText.y = app.screen.height / 2;
  gameOverText.interactive = true;
  gameOverText.buttonMode = true;
  gameOverText.on("pointerdown", restartGame);
  app.stage.addChild(gameOverText);
}

// Yeniden başlatma
function restartGame() {
  obstacles.forEach(o => app.stage.removeChild(o.sprite));
  obstacles = [];
  score = 0;
  scoreText.text = `Skor: ${score}`;
  canoe.x = app.screen.width / 2;
  canoe.y = app.screen.height / 2;
  gameOver = false;

  // Game over metnini temizle
  app.stage.children = app.stage.children.filter(c => !(c instanceof PIXI.Text && c !== scoreText));
}

// Pencere yeniden boyutlandırıldığında
window.addEventListener('resize', () => {
  app.renderer.resize(window.innerWidth, window.innerHeight);
  resizeElements();
});

// İlk boyutlandırma
resizeElements();
