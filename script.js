/* ============================================================
   Valentine Love Experience — Main Script
   ============================================================ */

/* ─── ASSET LISTS ───────────────────────────────────────────
   REPLACE / ADD your own photos and videos here.
   Photos are used in the Board (scene 3) and Memory Timeline (scene 5).
   Videos are used in the Board (scene 3).
   ─────────────────────────────────────────────────────────── */
const PHOTOS = [
  'assets/photo1.jpg',
  'assets/photo2.jpg',
  'assets/photo3.jpg',
  'assets/photo4.jpg',
  'assets/photo5.jpg',
  'assets/photo6.jpeg',
  'assets/photo7.jpeg',
  'assets/photo8.jpeg',
  'assets/photo9.jpeg',
  'assets/photo10.jpeg'
];

const VIDEOS = [
  'assets/vid1.mp4',
  'assets/vid2.mp4',
  'assets/vid3.mp4',
  'assets/vid4.mp4',
  'assets/vid5.mp4',
  'assets/vid6.mp4',
  'assets/vid7.mp4',
  'assets/vid8.mp4',
  'assets/vid9.mp4',
  'assets/vid10.mp4',
  'assets/vid11.mp4'
];

// ─── SOUND EFFECTS (Web Audio API – synthesised) ───────────
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let sfxEnabled = true;
let musicPlaying = false;

function ensureAudioCtx() {
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playSfx(type) {
  if (!sfxEnabled) return;
  ensureAudioCtx();
  const c = audioCtx, now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);

  switch (type) {
    case 'sparkle':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(2400, now + .15);
      gain.gain.setValueAtTime(.08, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .2);
      osc.start(now); osc.stop(now + .2);
      break;
    case 'pop':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + .1);
      gain.gain.setValueAtTime(.12, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .12);
      osc.start(now); osc.stop(now + .12);
      break;
    case 'chime':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1100, now + .1);
      osc.frequency.setValueAtTime(1320, now + .2);
      gain.gain.setValueAtTime(.1, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .5);
      osc.start(now); osc.stop(now + .5);
      break;
    case 'whoosh':
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + .3);
      gain.gain.setValueAtTime(.06, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .35);
      osc.start(now); osc.stop(now + .35);
      break;
    case 'romantic':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + .3);
      osc.frequency.setValueAtTime(784, now + .6);
      gain.gain.setValueAtTime(.1, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + 1.2);
      osc.start(now); osc.stop(now + 1.2);
      break;
  }
}

// ─── DOM REFS ──────────────────────────────────────────────
const startOverlay   = document.getElementById('start-overlay');
const globalControls = document.getElementById('global-controls');
const musicToggle    = document.getElementById('music-toggle');
const soundToggle    = document.getElementById('sound-toggle');
const bgMusic        = document.getElementById('bg-music');
const canvas         = document.getElementById('celebration-canvas');
const celebCtx       = canvas.getContext('2d');

// Scenes in story order
const sceneOrder = [
  'scene-scanning',   // 1 – scan + load + match
  'scene-spoiler',    // 2 – spoiler message
  'scene-game',       // 3 – mini game
  'scene-memories',   // 4 – memory timeline (polaroid board)
  'scene-floating',   // 5 – floating love words
  'scene-proposal',   // 6 – final proposal
  'scene-qr'          // 7 – QR code + playlist + restart
];

let currentSceneIndex = -1;

// ─── HELPERS ───────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));
const show  = el => el.classList.remove('hidden');
const hide  = el => el.classList.add('hidden');
const $     = id => document.getElementById(id);

// ─── SCENE TRANSITIONS ────────────────────────────────────
async function goToScene(index) {
  playSfx('whoosh');

  // Hide current
  if (currentSceneIndex >= 0) {
    const prev = $(sceneOrder[currentSceneIndex]);
    prev.classList.remove('active');
    prev.classList.add('hidden');
  }

  currentSceneIndex = index;
  const next = $(sceneOrder[index]);
  next.classList.remove('hidden');
  await sleep(50);
  next.classList.add('active');
  await sleep(500);

  // Dispatch scene logic
  const handlers = {
    'scene-scanning': runScanning,
    'scene-spoiler':  runSpoiler,
    'scene-game':     runGame,
    'scene-memories': runMemories,
    'scene-floating': runFloating,
    'scene-proposal': runProposal,
    'scene-qr':       runQr
  };
  const fn = handlers[sceneOrder[index]];
  if (fn) fn();
}

function nextScene() {
  if (currentSceneIndex < sceneOrder.length - 1) {
    goToScene(currentSceneIndex + 1);
  }
}

// ─── MUSIC (local audio) ──────────────────────────────────
function startMusic() {
  bgMusic.volume = 0.25;
  bgMusic.play().then(() => {
    musicPlaying = true;
    musicToggle.textContent = '🔊';
  }).catch(() => {});
}

musicToggle.addEventListener('click', () => {
  playSfx('pop');
  if (musicPlaying) {
    bgMusic.pause();
    musicPlaying = false;
    musicToggle.textContent = '🔇';
  } else {
    bgMusic.play();
    musicPlaying = true;
    musicToggle.textContent = '🔊';
  }
});

soundToggle.addEventListener('click', () => {
  sfxEnabled = !sfxEnabled;
  soundToggle.textContent = sfxEnabled ? '🔔' : '🔕';
  if (sfxEnabled) playSfx('pop');
});

// ─── START OVERLAY ─────────────────────────────────────────
startOverlay.addEventListener('click', async () => {
  ensureAudioCtx();
  startMusic();
  startOverlay.classList.add('fade-out');
  globalControls.classList.add('visible');
  await sleep(1000);
  startOverlay.style.display = 'none';
  goToScene(0);
});

// ─── TAP RIPPLE ────────────────────────────────────────────
document.addEventListener('click', e => {
  const r = document.createElement('div');
  r.className = 'tap-ripple';
  r.textContent = '💖';
  r.style.left = (e.clientX - 12) + 'px';
  r.style.top  = (e.clientY - 12) + 'px';
  document.body.appendChild(r);
  setTimeout(() => r.remove(), 800);
});

// Hover sparkle on buttons
document.addEventListener('mouseover', e => {
  if (e.target.tagName === 'BUTTON') playSfx('sparkle');
});

// ============================================================
// SCENE 1 — SCANNING INTRO + LOADING + MATCH REVEAL
// ============================================================
async function runScanning() {
  const container = $('scan-lines');
  const loader    = $('scan-loader');
  const loaderSub = $('loader-sub');
  const bar       = $('progress-bar');
  const pct       = $('loader-percent');
  const match     = $('match-reveal');

  container.innerHTML = '';

  const lines = [
    'Scanning the world for the prettiest girl…',
    'Searching earth for someone special…',
    'Looking for the one who makes my heart smile…',
    'Detecting beauty levels…',
    'Finding the girl who owns my heart…',
    'Locating the reason I smile at my phone…'
  ];

  for (const text of lines) {
    const p = document.createElement('p');
    p.className = 'scan-line';
    p.textContent = text;
    container.appendChild(p);
    playSfx('sparkle');
    await sleep(1400);
  }

  await sleep(800);

  // Show loader
  show(loader);
  loader.style.opacity = '1';

  const subMsgs = [
    'Measuring heartbeats…',
    'Calculating love levels…',
    'Preparing something special…'
  ];

  let percent = 0;
  await new Promise(resolve => {
    const iv = setInterval(() => {
      percent += Math.floor(Math.random() * 3) + 1;
      if (percent > 100) percent = 100;
      bar.style.width = percent + '%';
      pct.textContent = percent + '%';
      if (Math.random() < .15) {
        loaderSub.textContent = subMsgs[Math.floor(Math.random() * subMsgs.length)];
      }
      if (percent >= 100) { clearInterval(iv); resolve(); }
    }, 80);
  });

  await sleep(600);
  hide(loader);
  await sleep(400);
  show(match);
  match.style.opacity = '1';
  playSfx('chime');
  await sleep(3000);
  nextScene();
}

// ============================================================
// SCENE 2 — SPOILER MESSAGE
// ============================================================
async function runSpoiler() {
  await sleep(3500);
  nextScene();
}

// ============================================================
// SCENE 3 — MINI GAME (Heart Catcher)
// ============================================================
function runGame() {
  const area     = $('game-area');
  const catcher  = $('catcher');
  const scoreEl  = $('score-val');
  const msgEl    = $('game-message');
  const complete = $('game-complete');
  const contBtn  = $('game-continue');

  const TARGET = 10;
  let score = 0;
  let gameRunning = true;
  let catcherX = 50;

  const messages = [
    'Catch my heart ❤️',
    "Careful, that one's important",
    "You're doing great 😌",
    'That heart belongs to you',
    'You caught it 💘'
  ];

  function updateCatcher() { catcher.style.left = catcherX + '%'; }

  // Keyboard controls
  function onKey(e) {
    if (!gameRunning) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') catcherX = Math.max(5, catcherX - 6);
    if (e.key === 'ArrowRight' || e.key === 'd') catcherX = Math.min(95, catcherX + 6);
    updateCatcher();
  }
  document.addEventListener('keydown', onKey);

  // Pointer / touch controls
  area.addEventListener('pointermove', e => {
    if (!gameRunning) return;
    const rect = area.getBoundingClientRect();
    catcherX = ((e.clientX - rect.left) / rect.width) * 100;
    catcherX = Math.max(5, Math.min(95, catcherX));
    updateCatcher();
  });

  const heartEmojis = ['❤️', '💖', '💕', '💗', '💘', '💝'];
  let spawnTimer = null;

  function spawnHeart() {
    if (!gameRunning) return;
    const heart = document.createElement('div');
    heart.className = 'falling-heart';
    heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    const xPos = Math.random() * 90 + 5;
    heart.style.left = xPos + '%';
    const dur = 2.2 + Math.random() * 1.2;
    heart.style.animationDuration = dur + 's';
    area.appendChild(heart);

    const checkIv = setInterval(() => {
      if (!gameRunning) { clearInterval(checkIv); heart.remove(); return; }
      const hR = heart.getBoundingClientRect();
      const cR = catcher.getBoundingClientRect();
      const aR = area.getBoundingClientRect();

      // Caught?
      if (hR.bottom >= cR.top && hR.bottom <= cR.bottom + 20 &&
          hR.left + hR.width / 2 >= cR.left - 20 &&
          hR.left + hR.width / 2 <= cR.right + 20) {
        clearInterval(checkIv);
        heart.remove();
        score++;
        scoreEl.textContent = score;
        playSfx('pop');
        msgEl.textContent = messages[Math.floor(Math.random() * messages.length)];
        if (score >= TARGET) endGame();
        return;
      }

      // Missed?
      if (hR.top > aR.bottom) {
        clearInterval(checkIv);
        heart.remove();
        const b = document.createElement('div');
        b.className = 'broken-heart';
        b.textContent = '💔';
        b.style.left = xPos + '%';
        b.style.bottom = '50px';
        area.appendChild(b);
        setTimeout(() => b.remove(), 600);
      }
    }, 40);

    setTimeout(() => { heart.remove(); clearInterval(checkIv); }, (dur + .5) * 1000);
  }

  function endGame() {
    gameRunning = false;
    clearInterval(spawnTimer);
    document.removeEventListener('keydown', onKey);
    playSfx('chime');
    show(complete);
    complete.style.opacity = '1';
  }

  contBtn.addEventListener('click', () => {
    playSfx('pop');
    nextScene();
  }, { once: true });

  spawnTimer = setInterval(spawnHeart, 900);
}

// ============================================================
// SCENE 4 — MEMORY TIMELINE (Pinterest polaroid board)
// ============================================================
async function runMemories() {
  const timeline = $('memory-timeline');
  const contWrap = $('memories-continue-wrap');
  const contBtn  = $('memories-continue');
  timeline.innerHTML = '';

  // Build combined media list — all photos + all videos shuffled
  const items = [];
  PHOTOS.forEach(src => items.push({ type: 'photo', src }));
  VIDEOS.forEach(src => items.push({ type: 'video', src }));

  // Shuffle for a scattered love board feel
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  // Random slight rotations for polaroid look
  const rotations = [-3, -2, -1.5, 0, 1.5, 2, 3];

  items.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    const rot = rotations[Math.floor(Math.random() * rotations.length)];

    if (item.type === 'video') {
      card.innerHTML = `<div class="mem-media"><video src="${item.src}" muted loop playsinline autoplay preload="auto"></video></div>`;
    } else {
      card.innerHTML = `<div class="mem-media"><img src="${item.src}" alt="memory" /></div>`;
    }

    timeline.appendChild(card);
  });

  // Autoplay all videos in the board
  timeline.querySelectorAll('video').forEach(v => v.play().catch(() => {}));

  const cards = timeline.querySelectorAll('.memory-card');

  // Reveal all cards quickly (staggered pop-in)
  for (let i = 0; i < cards.length; i++) {
    await sleep(100);
    const rot = rotations[Math.floor(Math.random() * rotations.length)];
    cards[i].classList.add('visible');
    cards[i].style.transform = `translateY(0) rotate(${rot}deg)`;
    if (i % 5 === 0) playSfx('sparkle');
  }

  await sleep(800);
  show(contWrap);
  contWrap.style.opacity = '1';

  contBtn.addEventListener('click', () => {
    playSfx('pop');
    // Pause all videos when leaving
    timeline.querySelectorAll('video').forEach(v => v.pause());
    nextScene();
  }, { once: true });
}

// ============================================================
// SCENE 5 — FLOATING LOVE WORDS (with floral side decorations)
// ============================================================
function buildFloralDecorations() {
  const leftEl  = $('floral-left');
  const rightEl = $('floral-right');
  leftEl.innerHTML = '';
  rightEl.innerHTML = '';

  const florals = ['🌸', '🌹', '🌷', '❤️', '💖', '🌺', '💗', '🌻', '💐', '🌼'];

  // Build 8 items per side
  for (let i = 0; i < 8; i++) {
    const lItem = document.createElement('div');
    lItem.className = 'floral-item';
    lItem.textContent = florals[Math.floor(Math.random() * florals.length)];
    leftEl.appendChild(lItem);

    const rItem = document.createElement('div');
    rItem.className = 'floral-item';
    rItem.textContent = florals[Math.floor(Math.random() * florals.length)];
    rightEl.appendChild(rItem);
  }
}

async function runFloating() {
  const container = $('floating-container');
  container.innerHTML = '';

  // Add floral decorations on left and right
  buildFloralDecorations();

  const phrases = [
    "you're my favorite",
    'my happy place',
    'my heart chose you',
    'always you',
    'lucky me',
    'you + me ❤️',
    'my sunshine',
    'sweetest girl alive',
    'my person',
    'forever sounds nice with you'
  ];

  let spawned = 0;
  const total = 20;

  const timer = setInterval(() => {
    if (spawned >= total) { clearInterval(timer); return; }
    const w = document.createElement('div');
    w.className = 'float-word';
    w.textContent = phrases[Math.floor(Math.random() * phrases.length)];
    w.style.left = (Math.random() * 60 + 15) + '%';
    w.style.top  = (Math.random() * 70 + 15) + '%';
    w.style.fontSize = (1.8 + Math.random() * 1.6) + 'rem';
    const dur = 4 + Math.random() * 3;
    w.style.animationDuration = dur + 's';
    container.appendChild(w);
    setTimeout(() => w.remove(), dur * 1000);
    spawned++;
  }, 600);

  await sleep(13000);
  clearInterval(timer);
  await sleep(1000);
  nextScene();
}

// ============================================================
// SCENE 6 — FINAL PROPOSAL
// ============================================================
async function runProposal() {
  const linesEl    = $('proposal-lines');
  const questionEl = $('proposal-question');
  const finalEl    = $('proposal-final');

  linesEl.innerHTML = '';

  const lines = [
    'After every smile…',
    'After every moment…',
    'After every memory…'
  ];

  for (const text of lines) {
    const p = document.createElement('p');
    p.className = 'proposal-line';
    p.textContent = text;
    linesEl.appendChild(p);
    playSfx('sparkle');
    await sleep(2200);
  }

  await sleep(1200);

  const certain = document.createElement('p');
  certain.className = 'proposal-line';
  certain.textContent = 'One thing is certain…';
  linesEl.appendChild(certain);
  playSfx('sparkle');
  await sleep(2500);

  const want = document.createElement('p');
  want.className = 'proposal-line';
  want.style.fontSize = '2.8rem';
  want.textContent = 'I want you.';
  linesEl.appendChild(want);
  playSfx('chime');
  await sleep(3000);

  // Show the big question
  linesEl.style.display = 'none';
  show(questionEl);
  questionEl.style.opacity = '1';
  // Ensure h1 is visible (animation may have already fired)
  const qH1 = questionEl.querySelector('h1');
  if (qH1) { qH1.style.opacity = '1'; qH1.style.transform = 'scale(1)'; }
  playSfx('romantic');

  questionEl.querySelectorAll('.btn-yes').forEach(btn => {
    btn.addEventListener('click', () => {
      playSfx('romantic');
      hide(questionEl);

      // Build video grid behind the final message
      const videoGrid = $('final-video-grid');
      videoGrid.innerHTML = '';
      VIDEOS.forEach(src => {
        const vid = document.createElement('video');
        vid.src = src;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.autoplay = true;
        vid.preload = 'auto';
        videoGrid.appendChild(vid);
        vid.play().catch(() => {});
      });

      show(finalEl);
      finalEl.style.opacity = '1';
      launchCelebration();

      // "What's next?" button → go to QR scene
      $('final-continue').addEventListener('click', () => {
        playSfx('pop');
        // Pause all final videos
        videoGrid.querySelectorAll('video').forEach(v => v.pause());
        nextScene();
      }, { once: true });
    }, { once: true });
  });
}

// ============================================================
// SCENE 7 — QR CODE + PLAYLIST + RESTART
// ============================================================
async function runQr() {
  playSfx('chime');

  $('restart-btn').addEventListener('click', () => {
    playSfx('pop');
    restartExperience();
  }, { once: true });
}

// ─── RESTART ───────────────────────────────────────────────
function restartExperience() {
  // Hide current scene
  if (currentSceneIndex >= 0) {
    const curr = $(sceneOrder[currentSceneIndex]);
    curr.classList.remove('active');
    curr.classList.add('hidden');
  }
  currentSceneIndex = -1;

  // Reset proposal state
  $('proposal-lines').innerHTML = '';
  $('proposal-lines').style.display = '';
  hide($('proposal-question'));
  hide($('proposal-final'));
  $('final-video-grid').innerHTML = '';

  // Reset game state
  $('score-val').textContent = '0';
  hide($('game-complete'));

  // Reset memory timeline
  $('memory-timeline').innerHTML = '';
  hide($('memories-continue-wrap'));

  // Go to first scene
  goToScene(0);
}

// ============================================================
// CELEBRATION (confetti / hearts / sparkles on canvas)
// ============================================================
function launchCelebration() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const emojis = ['❤️', '💖', '💕', '✨', '🎉', '💗', '💘', '🌸'];

  for (let i = 0; i < 140; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      vx: (Math.random() - .5) * 4,
      vy: Math.random() * 3 + 1.5,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      size: 14 + Math.random() * 18,
      rot: Math.random() * 360,
      rotV: (Math.random() - .5) * 4,
      opacity: 1
    });
  }

  let frame = 0;
  function draw() {
    celebCtx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotV;
      if (frame > 180) p.opacity -= .007;

      celebCtx.save();
      celebCtx.globalAlpha = Math.max(0, p.opacity);
      celebCtx.translate(p.x, p.y);
      celebCtx.rotate(p.rot * Math.PI / 180);
      celebCtx.font = p.size + 'px serif';
      celebCtx.textAlign = 'center';
      celebCtx.fillText(p.emoji, 0, 0);
      celebCtx.restore();
    });

    frame++;
    if (frame < 400) requestAnimationFrame(draw);
    else celebCtx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// Resize canvas
window.addEventListener('resize', () => {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
});
