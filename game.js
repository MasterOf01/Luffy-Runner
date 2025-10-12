kaboom({
  width: 1200,
  height: 600,
  background: [0, 100, 200],
});

setGravity(2000);
let finalScore = 0;
// --- Load Sprites ---
loadSprite("luffy", "luffy.svg", {
  sliceX: 11,
  anims: {
    run: { from: 0, to: 9, speed: 12, loop: true },   
    jump: { from: 4, to: 4, loop: false },     
  },
});
loadSprite("marines", "Marines.svg");
loadSprite("bg", "fixed background.svg");
loadSprite("meat", "meat.svg");
loadSprite("seagull", "seagull.svg");
loadSprite("buggy", "buggy head.svg");
loadSprite("title", "Thumbnail.png");
let gameSpeed = 300;
// --- Main Game Scene ---
scene("game", () => {
    const bg1 = add([
    sprite("bg", { width: width(), height: height() }),
    pos(width()-48, 0),
    { speed: 100 },
  ]);

  const bg2 = add([
    sprite("bg", { width: width(), height: height() }),
    pos(0, 0),
    { speed: 100 },
  ]);
  onUpdate(() => {
    if (gameSpeed < 600) {
      gameSpeed += 5 * dt(); // adjust rate if needed
    }
    bg1.move(-bg1.speed, 0);
    bg2.move(-bg2.speed, 0);

    // Reset position when off-screen
 if (bg1.pos.x <= -width()) {
    bg1.pos.x = bg2.pos.x + width()-48;
  }
  if (bg2.pos.x <= -width()) {
    bg2.pos.x = bg1.pos.x + width()-48;
  }
  if (holdingJump && player.isGrounded()) {
    player.jump(1000);
    player.play("jump");
  }
  if (!player.isGrounded()) {
    // Jump animation
    if (player.curAnim() !== "jump") player.play("jump");
  } else {
    // Run animation when grounded
    if (player.curAnim() !== "run") player.play("run");
  }
  });
  // --- Player ---
const player = add([
  sprite("luffy"),
  pos(100, height() - 140),
  area(),
  body(),
  z(10),
]);
player.play("run");
  // --- Ground ---
  add([
    rect(width(), 48),
    pos(0, height() - 48),
    color(222, 203, 121),
    area(),
    body({ isStatic: true }),
  ]);
  // --- Score ---
  let score = 0;
  const scoreLabel = add([
    text("Score: 0", { size: 32 }),
    pos(24, 24),
    { value: score },
  ]);
// --- Controls ---
let holdingJump = false;
onKeyDown("space", () => {
  holdingJump = true;
});
onKeyRelease("space", () => {
  holdingJump = false;
});
function spawnEnemy() {
    const randNum = Math.floor(rand(1, 11));
    let enemyType;
    let yPos;
    let speed = gameSpeed;
    if (randNum === 10) {       // 1/10 → Buggy
        enemyType = "buggy";
        yPos = height() - 250;
        speed += 30;
    } else if (randNum >= 6) {  // 4/10 → Seagull
        enemyType = "seagull";
        yPos = rand(height() - 400, height() - 300);
        speed += 50;
    } else {                    // 5/10 → Marines
        enemyType = "marines";
        yPos = height() - 200;
    }
    const enemy = add([
        sprite(enemyType),
        pos(width(), yPos),
        area(),
        offscreen({ destroy: true }),
        "enemy",
        z(10),
    ]);
    if (enemyType === "seagull") {
        let t = 0;
        enemy.onUpdate(() => {
            t += dt() * 2;            // wave speed
            let waveY = Math.sin(t) * 20;
            enemy.move(-speed, 0);    // horizontal speed
            enemy.pos.y = yPos + waveY;
        });
    } else if (enemyType === "buggy") {
        let t = 0;
        enemy.onUpdate(() => {
            t += dt() * 10;            // wave speed
            let waveY = Math.sin(t) * 20;
            enemy.move(-speed, 0);    // horizontal speed
            enemy.pos.y = yPos + waveY;
        });
    } else {
        enemy.onUpdate(() => {
            enemy.move(-speed, 0);
        });
    }
    wait(rand(1.5, 3), spawnEnemy);
}
function spawnMeat() {
  add([
    sprite("meat"),
    pos(width(), rand(height() - 300, height() - 200)),
    area(),
    scale(0.5),
    move(LEFT, gameSpeed),
    offscreen({ destroy: true }),
    "meat",
  ]);
  wait(rand(3, 6), spawnMeat);
}
spawnEnemy();
spawnMeat();
player.onCollide("enemy", () => {
    // Player hits any enemy (Marines, Seagull, Buggy)
    destroy(player);
    finalScore = score;
    go("lose");
});
player.onCollide("meat", (m) => {
    destroy(m);
    score += 10;
    scoreLabel.text = "Score: " + score;
});
});

// --- Lose Scene ---
scene("lose", () => {
  add([
    sprite("title"),
    pos(width() / 2 - 400,0),
    scale(1.6),
  ]);
  add([
    text("Final Score:"+finalScore+"\nGAME OVER\nPress space to restart", { size: 32 }),
    pos(width() / 2 -15, height()-100),
  ]);
  onKeyPress("space", () => go("game"));
});
go("game");