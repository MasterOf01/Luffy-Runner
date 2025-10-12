kaboom({
  width: 1200,
  height: 600,
  background: [0, 100, 200],
});
setGravity(2000);
let finalScore = 0;
let isDucking = false;
let holdingJump = false;
let arlong;
let arlongSpawned = false; // global flag to track if Arlong has spawned
// --- Load Sprites ---
loadSprite("luffy", "luffy.svg", {
  sliceX: 11,
  anims: {
    run: { from: 0, to: 9, speed: 12, loop: true },
    jump: { from: 4, to: 4, loop: false },
  },
});
loadSprite("mini", "mini.svg", {
  sliceX: 8,
  anims: {
    run: { from: 0, to: 7, speed: 12, loop: true },
    jump: { from: 3, to: 3, loop: false },
  },
});
loadSprite("marines", "Marines.svg");
loadSprite("bg", "fixed background.svg");
loadSprite("meat", "meat.svg");
loadSprite("seagull", "seagull.svg");
loadSprite("buggy", "buggy head.svg");
loadSprite("title", "Thumbnail.png");
loadSprite("arlong", "arlong.svg", {
  sliceX: 5,
  sliceY: 3,
  anims: {
    laugh: { from: 0, to: 2, speed: 8, loop: false }, // 0-3 transition
    laughLoop: { from: 3, to: 4, speed: 8, loop: true }, // 4-5 loop
    sword: { from: 5, to: 7, speed: 6, loop: false },
    jump: { from: 8, to: 8, speed: 6, loop: false },
    dive: { from: 9, to: 9, speed: 6, loop: false },
    bite: { from: 10, to: 13, speed: 10, loop: false },
  },
});
loadSprite("sword", "kiribachi.svg");
loadSprite("teeth", "teeth.svg", {
  sliceX: 3,
  anims: {
    run: { from: 0, to: 2, speed: 12, loop: true },
  },
});
let gameSpeed = 300;
let bossActive = false;
// --- Main Game Scene ---
scene("game", () => {
  isDucking = false;
  holdingJump = false;
  arlongSpawned = false;
  bossActive = false;
  gameSpeed = 300;
  // --- Background ---
  const bg1 = add([sprite("bg", { width: width(), height: height() }),pos(width() - 48, 0),{ speed: 100 },]);
  const bg2 = add([sprite("bg", { width: width(), height: height() }),pos(0, 0),{ speed: 100 },]);
  onUpdate(() => {
    if (gameSpeed < 600) {
      gameSpeed += 5 * dt();
    }
    bg1.move(-bg1.speed, 0);
    bg2.move(-bg2.speed, 0);
    if (bg1.pos.x <= -width()) {
      bg1.pos.x = bg2.pos.x + width() - 48;
    }
    if (bg2.pos.x <= -width()) {
      bg2.pos.x = bg1.pos.x + width() - 48;
    }
    if (holdingJump && player.isGrounded()) {
      player.jump(1000);
      player.play("jump");
    }
    if (!player.isGrounded()) {
      if (player.curAnim() !== "jump") player.play("jump");
    } else if (!isDucking) {
      if (player.curAnim() !== "run") player.play("run"); // normal running
    } else {
      if (player.curAnim() !== "run") player.play("run"); // mini running while ducking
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
  onKeyPress("space", () => {
    holdingJump = true;
  });
  onKeyRelease("space", () => {
    holdingJump = false;
  });
  onKeyDown("down", () => {
    if (!isDucking) {
      isDucking = true;
      player.use(sprite("mini"));
      player.play("run"); // keep duck animation looping
      player.pos.y += player.height; // mini sprite height is 50
      player.area.width = 50;
      player.area.height = 50;
      player.offset = vec2(0, 0); // move Luffy lower to crouch
    }
  });
  onKeyRelease("down", () => {
    if (isDucking) {
      isDucking = false;
      player.use(sprite("luffy"));
      player.play("run"); // resume running animation
      player.pos.y -= 100
      player.area.width = 70;
      player.area.height = 100;
      player.offset = vec2(0, 0);
    }
  });
  function spawnEnemy() {
    if (bossActive) return;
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
    if (bossActive) return;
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
    checkBossSpawn();
  });
  player.onCollide("arlongSword", () => {
    destroy(player);
    go("lose");
  });
  player.onCollide("arlongTeeth", () => {
    destroy(player);
    go("lose");
  });
  function checkBossSpawn() {
    if (score >= 10 && !arlongSpawned) {
      arlongSpawned = true;
      addArlongBoss();
    }
  }
function spawnSwordHitbox(boss) {
    if (!boss || !boss.exists()) return;

    const sword = add([
        sprite("sword"),
        pos(boss.pos.x, boss.pos.y+100), // position at boss’s hand
        area(),
        z(5),
        scale(1),
        "arlongSword",
    ]);
    let swingTime = 0;
    const swingDuration = 0.5;

    sword.onUpdate(() => {
        if (!sword.exists()) return;

        // Keep sword attached to boss hand
        sword.pos = vec2(boss.pos.x-80, boss.pos.y+80);

        swingTime += dt();
        if (swingTime < swingDuration) {
            sword.angle =180- 180 * (swingTime / swingDuration);
        } else {
            destroy(sword);
        }
    });
}
function spawnTeethHitbox(arlong) {
  if (!arlong || !arlong.exists()) return;

  const teeth = add([
    sprite("teeth"),
    pos(arlong.pos.x - 100, arlong.pos.y + 60),
    area(),
    scale(1), // ensures scale exists
    z(5),
    move(LEFT, 200),           // lets Kaboom move it automatically
    offscreen({ destroy: true }),
    "arlongTeeth",
  ]);

  // safely flip it horizontally
  if (teeth.scale) teeth.scale.x = -1;

  teeth.play("run");
  teeth.onUpdate(() => {
    if (!teeth.exists()) return;
    teeth.move(-200, 0); // move left a bit faster
  });
}



function arlongAttackCycle(arlong) {
    if (!arlong || !arlong.exists()) return;

    // Short laugh before every attack
    arlong.play("laughLoop");
    wait(0.3, () => { // shorter laugh (was 0.5s)
        if (!arlong || !arlong.exists()) return;

        const rand = randi(1, 4);
        if (rand === 1) {
            arlong.play("sword");
            wait(0.2, () => spawnSwordHitbox(arlong));
        } else if (rand === 2) {
            arlong.play("bite");
            wait(0.25, () => spawnTeethHitbox(arlong));
        } else {
            arlong.play("dive");
            arlongDiveAttack(arlong);
        }

        // Repeat attacks after 1.2s delay
        wait(1.2, () => arlongAttackCycle(arlong));
    });
}
function arlongDiveAttack(arlong, player) {
    if (!arlong || !arlong.exists() || !player || !player.exists()) return;

    // Make sure Arlong can move
    if (!arlong.has("body")) {
        arlong.use(body()); // add dynamic physics
    }

    arlong.isStatic = false;

    // 1️⃣ Jump up: give upward velocity manually
    arlong.vel = vec2(0, -1500); // negative y = up

    // 2️⃣ After short delay, start dive toward Luffy
    wait(0.5, () => {
        if (!arlong || !arlong.exists()) return;

        arlong.play("dive");

        // Calculate velocities to reach Luffy in ~0.5s
        const dx = player.pos.x - arlong.pos.x;
        const dy = player.pos.y - arlong.pos.y;
        const duration = 0.5;

        arlong.vel = vec2(dx / duration, dy / duration);

        // Stop the dive after leaving screen or hitting ground
        const diveCheck = () => {
            if (!arlong.exists()) return;
            if (arlong.pos.y > height() || arlong.pos.x < -100) {
                arlong.vel = vec2(0, 0);
                arlong.pos = vec2(width() - 300, height() - 200);
                arlong.scale.x = -1;
                arlong.play("laughLoop");
                arlong.isStatic = true;
                arlong.offUpdate(diveCheck); // stop updater
            }
        };

        arlong.onUpdate(diveCheck);
    });
}



function addArlongBoss() {
    bossActive = true;
    if (arlong && arlong.exists()) return;

arlong = add([
    sprite("arlong"),
    pos(width() - 300, height() - 200),
    area(),
    body(),          // <-- dynamic now, can move with vel
    scale(1),
    z(5),
    "arlong",
]);

    arlong.scale.x = -1;

    // Laugh briefly, then start attacking
    arlong.play("laughLoop");
    wait(3, () => arlongAttackCycle(arlong));
}





});

// --- Lose Scene ---
scene("lose", () => {
  add([
    sprite("title"),
    pos(width() / 2 - 400, 0),
    scale(1.6),
  ]);
  add([
    text("Final Score:" + finalScore + "\nGAME OVER\nPress space to restart", { size: 32 }),
    pos(width() / 2 - 15, height() - 100),
  ]);
  isDucking = false;
  holdingJump = false;
  onKeyDown("down", () => isDucking = true);
  onKeyRelease("down", () => isDucking = false);
  onKeyPress("space", () => {
    if (!isDucking) {
      go("game");
    }
  });
});
go("game");