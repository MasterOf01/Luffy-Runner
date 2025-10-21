kaboom({
  width: 1200,
  height: 600,
  background: [0, 100, 200],
});
setGravity(4000);
let finalScore = 0;
let isDucking = false;
let holdingJump = false;
let arlong;
let arlongSpawned = false; // global flag to track if Arlong has spawned
// --- Load Sprites ---
loadSprite("luffy1", "luffy1.svg", {
  sliceX: 9,
  sliceY:4,
  anims: {
    idle: { from: 1, to: 2, loop: true },
    punch: { from: 3, to: 5, loop: false },
    gatling: { from: 6, to: 9, speed: 12, loop: true },
    bazooka: { from: 12, to: 17, loop: false },
    stomp: { from: 18, to: 20, loop: false },
    run: { from: 23, to: 32, speed: 12, loop: true },
    jump: { from: 27, to: 27, loop: false },
  },
});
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
loadSprite("bg", "background1.svg");
loadSprite("arlongBG", "arlongBG.svg");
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
// --- Main Game Scene ---
scene("game", () => {
  isDucking = false;
  holdingJump = false;
  arlongSpawned = false;
  arlong = null;
  gameSpeed = 500;
  bossPhase =0;
  whichBGwarped=0;
  // --- Background ---
  const bg1 = add([sprite("bg", { width: width(), height: height() }),pos(width() - 14, 0),{ speed: 100 },]);
  const bg2 = add([sprite("bg", { width: width(), height: height() }),pos(0, 0),{ speed: 100 },]);
  onUpdate(() => {
    // Gradually increase game speed up to a max of 600
    if (gameSpeed < 600) {
      gameSpeed += 5 * dt();
    }
    //arlong movement to center
    if (bossPhase === 2) {
      if (!arlong) {
        if ((whichBGwarped===1 && bg1.pos.x <= 200)||(whichBGwarped===2 && bg2.pos.x <= 200)) {
          spawnArlong();  // Arlong spawns off-screen
          bossPhase = 3;  // BG still moving
      }
    }
  }
    if (bossPhase === 3) {
    if (whichBGwarped===1 && bg1.pos.x <= 0) {
      bg1.pos.x = 0;
      bg2.pos.x = 0 + width();
      bossPhase = 4;  // Boss fight officially starts
    enablePlayerBossMovement();
}
    if (whichBGwarped===2 && bg2.pos.x <= 0) {
      bg2.pos.x = 0;
      bg1.pos.x = 0 + width();
      bossPhase = 4;  // Boss fight officially starts
    enablePlayerBossMovement();
}
    }
    // --- Phase 0 & 1: normal scrolling ---
    if (bossPhase < 4) {
        bg1.move(-bg1.speed, 0);
        bg2.move(-bg2.speed, 0);
    if(arlong && arlong.exists()) {
        arlong.move(-bg1.speed, 0);
    }
    }
    // --- BG wrapping for normal phases --
    if (bg1.pos.x <= -width()){
    bg1.pos.x = bg2.pos.x + width()+14;
        if (bossPhase === 1) {
    bg1.use(sprite("arlongBG", { width: width(), height: height() }));
    whichBGwarped=1;
    bossPhase = 2;
    bg1.pos.x -= 25;
  }
    }
    if (bg2.pos.x <= -width()){
  bg2.pos.x = bg1.pos.x + width()+14;
        if (bossPhase === 1) {
    bg2.use(sprite("arlongBG", { width: width(), height: height() }));
    whichBGwarped=2;
    bossPhase = 2;
    bg2.pos.x -= 25;
  }
}
//player jump and run animations
    if (holdingJump && player.isGrounded()) {
      if(isDucking) {
      player.jump(1400);
      } else {
      player.jump(1600);
      }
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
    pos(100, height() - 200), area(), 
    body(), 
    z(10), 
  ]);
//   const playerAction = add([
//     sprite("luffy1"),
//     scale(2),
//     pos(0, height() - 500),
//   area({
//  shape: new Rect(vec2(159,0), 56, 100),
//   }),
//     body(),
//     z(10),
//   ]);
  playerAction.play("run");
  player.play("run");
  function enablePlayerBossMovement() {
  onKeyDown("left", () => {
    player.move(-300, 0);
  });
  onKeyDown("right", () => {
    player.move(300, 0);
    });
}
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
if (bossPhase >= 2) return;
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
if (bossPhase >= 2) return;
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
    if (score >= 100 && !arlongSpawned) {
        arlongSpawned = true;
        bossPhase = 1; // start BG switch phase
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
function spawnArlong() {
    if (arlong && arlong.exists()) return;
    arlong = add([
        sprite("arlong"),
        pos(width()+100, height() - 200),  // start off-screen right
        area(),
        body(), 
        scale(1),
        z(5),
        "arlong",
    ]);
    arlong.scale.x = -1;  // face left
    arlong.play("laughLoop");
    wait(2, () => arlongAttackCycle(arlong)); // start attack cycle after 1s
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