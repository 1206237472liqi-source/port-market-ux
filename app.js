/* ==========================================================================
   PORT MARKET · 航海游戏 1.0 — V2.0 AAA Game Cinema FX & Sound Engine
   ========================================================================== */

(() => {
  // ------------------------------------------------------------------------
  // 1. MULTI-MODE WEATHER & ATMOSPHERE FX CANVAS (harbor / storm / dusk)
  // ------------------------------------------------------------------------
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  let W = 0, H = 0;
  let weatherMode = 'harbor'; // 'harbor' | 'storm' | 'dusk'
  let lightningAlpha = 0;

  let motes = [];
  let raindrops = [];

  function initFxParticles() {
    W = fxCanvas.width = window.innerWidth;
    H = fxCanvas.height = window.innerHeight;
    const count = Math.min(72, Math.floor((W * H) / 21000));
    motes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2.2 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.55 - 0.12,
      a: Math.random() * 0.55 + 0.15,
      phase: Math.random() * Math.PI * 2
    }));
    // 250 layered parallax raindrops (near heavy bright + far dense rain curtain)
    raindrops = Array.from({ length: 250 }, () => {
      const near = Math.random() > 0.62;
      return {
        x: Math.random() * W * 1.35,
        y: Math.random() * H,
        len: near ? Math.random() * 44 + 28 : Math.random() * 26 + 14,
        speed: near ? Math.random() * 14 + 20 : Math.random() * 10 + 13,
        w: near ? 1.8 : 1.0,
        a: near ? Math.random() * 0.34 + 0.24 : Math.random() * 0.22 + 0.1
      };
    });
  }

  function setWeather(mode) {
    weatherMode = mode || 'harbor';
    if (weatherMode === 'storm') {
      lightningAlpha = 0.34;
    }
  }

  function loopFx(t) {
    fxCtx.clearRect(0, 0, W, H);

    if (weatherMode === 'storm') {
      // Subtle stormy atmospheric mist sweep
      const mist = fxCtx.createLinearGradient(0, 0, W * 0.35, H);
      mist.addColorStop(0, 'rgba(30, 64, 115, 0.14)');
      mist.addColorStop(0.5, 'rgba(56, 189, 248, 0.06)');
      mist.addColorStop(1, 'rgba(10, 22, 42, 0.18)');
      fxCtx.fillStyle = mist;
      fxCtx.fillRect(0, 0, W, H);

      // Dramatic multi-layer slanted ocean storm rain
      fxCtx.lineCap = 'round';
      for (const r of raindrops) {
        r.x -= r.speed * 0.32;
        r.y += r.speed;
        if (r.y > H + 50 || r.x < -50) {
          r.y = -Math.random() * 60 - 20;
          r.x = Math.random() * W * 1.4;
        }
        fxCtx.strokeStyle = `rgba(186, 230, 253, ${r.a})`;
        fxCtx.lineWidth = r.w;
        fxCtx.beginPath();
        fxCtx.moveTo(r.x, r.y);
        fxCtx.lineTo(r.x - r.len * 0.32, r.y + r.len);
        fxCtx.stroke();
      }
      // Dramatic distant lightning flashes
      if (Math.random() < 0.008 && lightningAlpha < 0.02) lightningAlpha = 0.28;
      if (lightningAlpha > 0.002) {
        fxCtx.fillStyle = `rgba(205, 238, 255, ${lightningAlpha})`;
        fxCtx.fillRect(0, 0, W, H);
        lightningAlpha *= 0.87;
      }
    } else {
      // Harbor sunlight motes OR Golden Dusk embers
      const isDusk = weatherMode === 'dusk';
      for (const m of motes) {
        m.x += m.vx + Math.sin(t * 0.0008 + m.phase) * 0.22;
        m.y += isDusk ? m.vy * 1.35 : m.vy * 0.8;
        if (m.y < -12) { m.y = H + 12; m.x = Math.random() * W; }
        if (m.x < -12) m.x = W + 12;
        if (m.x > W + 12) m.x = -12;
        const pulse = 0.65 + 0.35 * Math.sin(t * 0.002 + m.phase);
        fxCtx.beginPath();
        fxCtx.arc(m.x, m.y, isDusk ? m.r * 1.25 : m.r, 0, Math.PI * 2);
        fxCtx.fillStyle = isDusk
          ? `rgba(251, 191, 36, ${m.a * pulse})`
          : `rgba(125, 211, 252, ${m.a * pulse * 0.85})`;
        fxCtx.fill();
      }
    }
    requestAnimationFrame(loopFx);
  }

  window.addEventListener('resize', initFxParticles);
  initFxParticles();
  requestAnimationFrame(loopFx);

  // ------------------------------------------------------------------------
  // 2. 3D GOLD COIN EXPLOSION & STAR CONFETTI ENGINE (#coin-canvas)
  // ------------------------------------------------------------------------
  const coinCanvas = document.getElementById('coin-canvas');
  const coinCtx = coinCanvas.getContext('2d');
  let coins = [];

  function resizeCoinCanvas() {
    coinCanvas.width = window.innerWidth;
    coinCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCoinCanvas);
  resizeCoinCanvas();

  function triggerGoldBurst(originX = window.innerWidth * 0.5, originY = window.innerHeight * 0.55, count = 68) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
      const speed = Math.random() * 14 + 6;
      coins.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        gravity: 0.36 + Math.random() * 0.14,
        r: Math.random() * 9 + 7,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.28,
        alpha: 1,
        isSpark: Math.random() > 0.72
      });
    }
    document.body.classList.remove('shake');
    void document.body.offsetWidth;
    document.body.classList.add('shake');
  }

  function loopCoins() {
    if (coins.length > 0) {
      coinCtx.clearRect(0, 0, coinCanvas.width, coinCanvas.height);
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += c.gravity;
        c.vx *= 0.992;
        c.spin += c.spinSpeed;
        if (c.y > coinCanvas.height - 40) c.alpha -= 0.04;
        else c.alpha -= 0.008;

        if (c.alpha <= 0 || c.y > coinCanvas.height + 60) {
          coins.splice(i, 1);
          continue;
        }

        coinCtx.save();
        coinCtx.translate(c.x, c.y);
        coinCtx.globalAlpha = Math.max(0, c.alpha);
        if (c.isSpark) {
          coinCtx.fillStyle = '#fef08a';
          coinCtx.rotate(c.spin);
          coinCtx.fillRect(-c.r * 0.35, -c.r * 0.35, c.r * 0.7, c.r * 0.7);
        } else {
          // 3D spinning gold coin illusion via horizontal cosine scale
          const sx = Math.max(0.18, Math.abs(Math.cos(c.spin)));
          coinCtx.scale(sx, 1);
          const grad = coinCtx.createRadialGradient(-3, -3, 1, 0, 0, c.r);
          grad.addColorStop(0, '#fffbeb');
          grad.addColorStop(0.45, '#fbbf24');
          grad.addColorStop(1, '#b45309');
          coinCtx.beginPath();
          coinCtx.arc(0, 0, c.r, 0, Math.PI * 2);
          coinCtx.fillStyle = grad;
          coinCtx.fill();
          coinCtx.lineWidth = 1.6;
          coinCtx.strokeStyle = '#fef08a';
          coinCtx.stroke();
        }
        coinCtx.restore();
      }
      if (coins.length === 0) coinCtx.clearRect(0, 0, coinCanvas.width, coinCanvas.height);
    }
    requestAnimationFrame(loopCoins);
  }
  requestAnimationFrame(loopCoins);

  // ------------------------------------------------------------------------
  // 3. CUSTOM CURSOR HALO & 3D SPECULAR TILT
  // ------------------------------------------------------------------------
  const halo = document.getElementById('cursor-halo');
  window.addEventListener('mousemove', (e) => {
    if (halo) {
      halo.style.left = `${e.clientX}px`;
      halo.style.top = `${e.clientY}px`;
    }
  }, { passive: true });

  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${(x * 11).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  // ------------------------------------------------------------------------
  // 4. WEB AUDIO OCEAN SOUNDSCAPE + REAL GAME MP3 ENGINE
  // ------------------------------------------------------------------------
  let audioEnabled = false;
  let audioCtx = null;
  let oceanGain = null;
  let oceanRunning = false;

  const audioToggleBtn = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  // Gentle synthesized ocean surf ambient soundscape (0.14 Hz breathing rhythm)
  function startOceanAmbience() {
    if (oceanRunning || !audioCtx) return;
    oceanRunning = true;
    const len = audioCtx.sampleRate * 4;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.35;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    // Slow LFO modulating ocean wave filter & volume
    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoFilterGain = audioCtx.createGain();
    lfoFilterGain.gain.value = 180;
    lfo.connect(lfoFilterGain);
    lfoFilterGain.connect(filter.frequency);

    oceanGain = audioCtx.createGain();
    oceanGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    oceanGain.gain.exponentialRampToValueAtTime(0.09, audioCtx.currentTime + 1.4);

    src.connect(filter);
    filter.connect(oceanGain);
    oceanGain.connect(audioCtx.destination);
    src.start();
    lfo.start();
  }

  function setOceanVolume(target) {
    if (!oceanGain || !audioCtx) return;
    const now = audioCtx.currentTime;
    oceanGain.gain.cancelScheduledValues(now);
    oceanGain.gain.setTargetAtTime(Math.max(0.0001, target), now, 0.25);
  }

  function setAudioEnabled(on) {
    audioEnabled = on;
    audioToggleBtn.classList.toggle('audio-on', on);
    audioLabel.textContent = on ? '声场开' : '声场关';
    if (on) {
      ensureAudioCtx();
      startOceanAmbience();
      setOceanVolume(0.085);
      playShipBell();
    } else {
      setOceanVolume(0.0001);
    }
  }

  audioToggleBtn.addEventListener('click', () => setAudioEnabled(!audioEnabled));

  function playShipBell() {
    if (!audioEnabled) return;
    ensureAudioCtx();
    if (!audioCtx) return;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      setTimeout(() => playSoftChime(freq, 0.55, 'triangle', 0.045), i * 70);
    });
  }

  function playSoftChime(freq = 440, dur = 0.16, type = 'sine', vol = 0.055) {
    if (!audioEnabled) return;
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playOceanWhoosh() {
    if (!audioEnabled) return;
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.3, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.25;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1250, now + 0.26);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
    src.start(now);
  }

  // Real Game MP3 Library + Complete Authentic Stage Audio Extracted from Launch Videos
  const mp3Map = {
    'bet': './media/audio/bet.mp3',
    'spend-coin': './media/audio/spend-coin.mp3',
    'flash-fast': './media/audio/flash-fast.mp3',
    'spin-layer': './media/audio/spin-layer.mp3',
    'coin-burst': './media/audio/coin-burst.mp3',
    'coin-rain': './media/audio/coin-rain.mp3',
    'fireball': './media/audio/fireball.mp3',
    'victory': './media/audio/victory.mp3',
    'emo-02': './media/audio/emo-02-harbor.mp3',
    'emo-03': './media/audio/emo-03-sail.mp3',
    'emo-04': './media/audio/emo-04-storm.mp3',
    'emo-05': './media/audio/emo-05-reveal.mp3',
    'emo-06': './media/audio/emo-06-win.mp3'
  };

  let activeStageAudio = null;

  function stopStageAudio() {
    if (activeStageAudio) {
      activeStageAudio.pause();
      activeStageAudio.currentTime = 0;
      activeStageAudio = null;
    }
  }

  function playRealMp3(key, pillEl = null, vol = 0.78, exclusiveStage = false) {
    const src = mp3Map[key];
    if (!src) return;
    if (exclusiveStage) stopStageAudio();
    if (audioEnabled) setOceanVolume(0.02);
    const audio = new Audio(src);
    audio.volume = vol;
    if (exclusiveStage) activeStageAudio = audio;
    if (pillEl) {
      pillEl.classList.add('playing');
      audio.addEventListener('ended', () => pillEl.classList.remove('playing'));
    }
    audio.addEventListener('ended', () => {
      if (activeStageAudio === audio) activeStageAudio = null;
      if (audioEnabled) setOceanVolume(0.085);
    });
    audio.play().catch(() => {});
  }

  // ------------------------------------------------------------------------
  // 5. BOARDING CURTAIN DISMISSAL
  // ------------------------------------------------------------------------
  const curtain = document.getElementById('boarding-curtain');
  function dismissCurtain(withAudio) {
    curtain.classList.add('dismissed');
    if (withAudio) {
      setAudioEnabled(true);
      playRealMp3('coin-rain', null, 0.35);
    }
  }
  document.getElementById('enter-with-audio').addEventListener('click', () => dismissCurtain(true));
  document.getElementById('enter-silent').addEventListener('click', () => dismissCurtain(false));

  // Optional direct chapter deep-link (?go=ch-13) bypasses boarding curtain smoothly
  const goTarget = new URLSearchParams(window.location.search).get('go');
  if (goTarget) {
    curtain.style.display = 'none';
    curtain.classList.add('dismissed');
    const el = document.getElementById(goTarget);
    if (el) {
      document.documentElement.style.scrollBehavior = 'auto';
      el.scrollIntoView({ behavior: 'auto' });
      setTimeout(() => { document.documentElement.style.scrollBehavior = 'smooth'; }, 100);
    }
  }

  document.getElementById('start-voyage-btn').addEventListener('click', () => {
    playOceanWhoosh();
    document.getElementById('ch-02').scrollIntoView({ behavior: 'smooth' });
  });

  // ------------------------------------------------------------------------
  // 6. GSAP SCROLLTRIGGER CHOREOGRAPHY + CHAPTER TRACKING
  // ------------------------------------------------------------------------
  const chapters = Array.from(document.querySelectorAll('section.chapter'));
  const actPills = Array.from(document.querySelectorAll('.act-pill'));
  const railCounter = document.getElementById('rail-counter');
  const railFill = document.getElementById('rail-fill');
  let currentChapterIdx = 0;

  function initGSAP() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // Hero backdrop parallax on scroll
    const heroBg = document.getElementById('hero-backdrop');
    if (heroBg) {
      gsap.to(heroBg, {
        yPercent: 16,
        scale: 1.15,
        ease: 'none',
        scrollTrigger: { trigger: '#ch-01', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    // Staggered chapter reveals (only animate elements still below the fold so deep-links & fast scrolls never stay hidden)
    document.querySelectorAll('section.chapter:not(#ch-01) .reveal').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        gsap.set(el, { y: 0, opacity: 1 });
        return;
      }
      gsap.fromTo(el,
        { y: 34, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        }
      );
    });

    // Scroll-drawn Peak-End Curve SVG
    const peakPath = document.getElementById('peak-curve-path');
    if (peakPath && peakPath.getTotalLength) {
      const len = peakPath.getTotalLength();
      gsap.set(peakPath, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(peakPath, {
        strokeDashoffset: 0,
        duration: 1.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#ch-10', start: 'top 70%', once: true }
      });
    }
  }
  window.addEventListener('load', initGSAP);

  const chapterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = chapters.indexOf(entry.target);
        if (idx !== -1) {
          currentChapterIdx = idx;
          updateHudForChapter(entry.target, idx);
        }
      }
    });
  }, { threshold: 0.35 });
  chapters.forEach((ch) => chapterObserver.observe(ch));

  function updateHudForChapter(ch, idx) {
    railCounter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(chapters.length).padStart(2, '0')}`;
    const act = ch.dataset.act;
    actPills.forEach((p) => p.classList.toggle('active', p.dataset.act === act));
    if (ch.dataset.glow) document.documentElement.style.setProperty('--glow-a', ch.dataset.glow);
    if (ch.dataset.glow2) document.documentElement.style.setProperty('--glow-b', ch.dataset.glow2);
    if (ch.dataset.weather) setWeather(ch.dataset.weather);
  }

  window.addEventListener('scroll', () => {
    const maxS = document.documentElement.scrollHeight - window.innerHeight;
    railFill.style.height = maxS > 0 ? `${Math.min(100, Math.max(0, (window.scrollY / maxS) * 100))}%` : '0%';
  }, { passive: true });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.jump);
      if (target) {
        playOceanWhoosh();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  function jumpByDelta(delta) {
    const nextIdx = Math.min(chapters.length - 1, Math.max(0, currentChapterIdx + delta));
    currentChapterIdx = nextIdx;
    playOceanWhoosh();
    chapters[nextIdx].scrollIntoView({ behavior: 'smooth' });
  }
  document.getElementById('prev-chapter').addEventListener('click', () => jumpByDelta(-1));
  document.getElementById('next-chapter').addEventListener('click', () => jumpByDelta(1));

  // ------------------------------------------------------------------------
  // 7. LIVE ODDS TICKER (Chapter 05 — Design Spec: White Default / Red Down / Green Up)
  // ------------------------------------------------------------------------
  const oddsEl = document.getElementById('live-odds-val');
  const oddsList = [
    { txt: '10X', cls: 'odds-default' },
    { txt: '4.5X ▼', cls: 'odds-down' },
    { txt: '10X ▲', cls: 'odds-up' },
    { txt: '9.1X ▲', cls: 'odds-up' },
    { txt: '2.1X ▼', cls: 'odds-down' },
    { txt: '12.4X ▲', cls: 'odds-up' }
  ];
  let oIdx = 0;
  setInterval(() => {
    oIdx = (oIdx + 1) % oddsList.length;
    if (oddsEl) {
      oddsEl.textContent = oddsList[oIdx].txt;
      oddsEl.className = oddsList[oIdx].cls;
    }
  }, 1500);

  // ------------------------------------------------------------------------
  // 8. INTERACTIVE PEAK-END RULE SVG (Chapter 10)
  // ------------------------------------------------------------------------
  const peakExplain = document.getElementById('peak-explain');
  const peakCopy = {
    peak: '<strong>峰值（Peak）记忆锚点：</strong>海底捞的变脸/拉面/生日仪式，对应 Port Market 航行中的「突发倍率爬坡」与「中奖爆发瞬间」——用高密度视听刺激创造最强记忆高峰。',
    end: '<strong>终值（End）收尾定调：</strong>海底捞离店伴手礼、宜家出口 1 元冰淇淋，对应 Port Market 开奖后「金币雨 + 胜利和弦」或「温和鼓励再接再厉」，让每一局 60s 都带着好感收尾。'
  };
  document.querySelectorAll('.peak-node').forEach((n) => {
    const h = () => {
      const k = n.dataset.peak;
      if (peakCopy[k]) {
        peakExplain.innerHTML = peakCopy[k];
        playSoftChime(k === 'peak' ? 659.25 : 587.33, 0.24, 'triangle');
      }
    };
    n.addEventListener('click', h);
    n.addEventListener('mouseenter', h);
  });

  // ------------------------------------------------------------------------
  // 9. 60s EMOTION CURVE + COMPLETE VIDEO-EXTRACTED STAGE AUDIO (Chapter 11)
  // ------------------------------------------------------------------------
  const emoData = [
    { x: 90,  y: 175, sfx: null,     host: './img/game/captain.png',  freq: 329.63, weather: 'harbor', text: '<strong>01 等待打开</strong> — 冷启动 4s，用大航海主视觉建立第一眼期待' },
    { x: 270, y: 140, sfx: 'emo-02', host: './img/game/captain.png',  freq: 349.23, weather: 'harbor', text: '<strong>02 首次进入 · 新鲜感</strong> — 25s 装货下注（播放实机港湾与下注完整原声）' },
    { x: 450, y: 148, sfx: 'emo-03', host: './img/game/sailor.png',   freq: 392.00, weather: 'harbor', text: '<strong>03 下注后等待</strong> — 货船离港起航（播放实机航行海浪原声）' },
    { x: 630, y: 96,  sfx: 'emo-04', host: './img/game/sailor.png',   freq: 440.00, weather: 'storm',  text: '<strong>04 情绪逐渐爬坡（小高峰）</strong> — 5s 航行突发风暴与倍率波动（播放实机事件原声）' },
    { x: 810, y: 120, sfx: 'emo-05', host: './img/game/merchant.png', freq: 493.88, weather: 'dusk',   text: '<strong>05 悬念揭晓前</strong> — 6s 黄昏到港抽奖（播放完整转动叠加 + 快速闪动悬念原声）' },
    { x: 1000,y: 34,  sfx: 'emo-06', host: './img/game/merchant.png', freq: 659.25, weather: 'dusk',   text: '<strong>06 中奖情绪快速释放（峰值 + 终值）</strong> — 8s 暖金光效与完整胜利金币爆发原声！' }
  ];

  const emoRing = document.getElementById('emo-active-ring');
  const emoStatus = document.getElementById('emotion-status');
  const emoHostAvatar = document.getElementById('emo-host-avatar');
  const emoScreens = Array.from(document.querySelectorAll('.emo-screen-card'));
  const loopSteps = Array.from(document.querySelectorAll('.loop-step'));

  function selectEmotionStep(idx, withFX = true) {
    const d = emoData[idx];
    if (!d) return;
    emoRing.setAttribute('cx', d.x);
    emoRing.setAttribute('cy', d.y);
    emoStatus.innerHTML = `当前节点：${d.text}`;
    if (emoHostAvatar && d.host) {
      emoHostAvatar.src = d.host;
      emoHostAvatar.classList.remove('pop');
      void emoHostAvatar.offsetWidth;
      emoHostAvatar.classList.add('pop');
      setTimeout(() => emoHostAvatar.classList.remove('pop'), 380);
    }
    emoScreens.forEach((c) => c.classList.toggle('active', Number(c.dataset.emo) === idx));
    loopSteps.forEach((s) => s.classList.toggle('active', Number(s.dataset.emo) === idx));
    setWeather(d.weather);
    if (withFX) {
      if (d.sfx) {
        playRealMp3(d.sfx, null, 0.82, true);
      } else {
        stopStageAudio();
        playSoftChime(d.freq, 0.28, 'triangle');
      }
      if (idx === 5) {
        triggerGoldBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 64);
      }
    }
  }

  document.querySelectorAll('.emo-node, .emo-screen-card, .loop-step').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('.emo-zoom-btn')) return;
      selectEmotionStep(Number(el.dataset.emo), true);
    });
  });

  let simTimer = null;
  const playSimBtn = document.getElementById('play-emo-sim');
  const simBtnText = document.getElementById('sim-btn-text');
  playSimBtn.addEventListener('click', () => {
    if (simTimer) {
      clearInterval(simTimer); simTimer = null;
      stopStageAudio();
      simBtnText.textContent = '模拟单局情绪演进（含实机完整原声 & 金币爆发）';
      return;
    }
    let step = 0;
    simBtnText.textContent = '单局演进中... 点击停止';
    selectEmotionStep(0, true);
    simTimer = setInterval(() => {
      step++;
      if (step >= emoData.length) {
        clearInterval(simTimer); simTimer = null;
        simBtnText.textContent = '再次模拟 60s 情绪演进';
        return;
      }
      selectEmotionStep(step, true);
    }, 2400);
  });

  // ------------------------------------------------------------------------
  // 10. INTERACTIVE UX X-RAY ANATOMY (Before 5-Layer & After 2-Layer Sync)
  // ------------------------------------------------------------------------
  function bindLayerSync(attrName, containerSel) {
    const items = Array.from(document.querySelectorAll(`${containerSel} [${attrName}]`));
    items.forEach((el) => {
      const activate = () => {
        const val = el.getAttribute(attrName);
        items.forEach((n) => n.classList.toggle('active', n.getAttribute(attrName) === val));
        playSoftChime(440 + Number(val) * 55, 0.09, 'sine', 0.032);
      };
      el.addEventListener('mouseenter', activate);
      el.addEventListener('click', activate);
    });
  }
  bindLayerSync('data-blayer', '#ch-13');
  bindLayerSync('data-alayer', '#ch-14');

  const toggleHeatBtn = document.getElementById('toggle-heat-btn');
  const afterXrayPhone = document.getElementById('after-xray-phone');
  if (toggleHeatBtn && afterXrayPhone) {
    toggleHeatBtn.addEventListener('click', () => {
      const on = afterXrayPhone.classList.toggle('show-heat');
      toggleHeatBtn.classList.toggle('audio-on', on);
      toggleHeatBtn.textContent = on ? '🔥 已叠加热区（点击关闭）' : '🔥 在实机上叠加热区验证';
      playSoftChime(on ? 587.33 : 392, 0.14);
    });
  }

  // ------------------------------------------------------------------------
  // 11. MULTI-OPTION POLISH TABS (Chapter 15)
  // ------------------------------------------------------------------------
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
      playSoftChime(523.25, 0.12);
    });
  });

  // ------------------------------------------------------------------------
  // 12. FULL-BLEED PANORAMIC WORLDVIEW 4-ACT STAGE (Chapter 17)
  // ------------------------------------------------------------------------
  const wvBackdrop = document.getElementById('wv-backdrop');
  const actCards = Array.from(document.querySelectorAll('.act-card'));
  actCards.forEach((card) => {
    const activate = () => {
      actCards.forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      if (wvBackdrop && card.dataset.bg) {
        wvBackdrop.style.backgroundImage = `url('${card.dataset.bg}')`;
      }
      document.documentElement.style.setProperty('--glow-a', card.dataset.sky);
      document.documentElement.style.setProperty('--glow-b', card.dataset.sky2);
      setWeather(card.dataset.weather);
    };
    card.addEventListener('mouseenter', activate);
  });

  // ------------------------------------------------------------------------
  // 13. PLAYABLE PORT MARKET MICRO-SIMULATOR (Chapter 18)
  // ------------------------------------------------------------------------
  let simBalance = 99000;
  let simBets = [0, 0, 0, 0];
  let simOdds = [3.8, 5.2, 9.1, 2.4];
  let simBusy = false;

  const balanceEl = document.getElementById('sim-balance');
  const phaseEl = document.getElementById('sim-phase');
  const bannerEl = document.getElementById('sim-banner');
  const merchantRowEl = document.getElementById('sim-merchant-row');
  const merchantImgEl = document.getElementById('sim-merchant-img');
  const fruitBtns = Array.from(document.querySelectorAll('#sim-fruit-grid .pm-btn'));
  const sailBtn = document.getElementById('sim-sail-btn');

  function setMerchantState(mode, msg) {
    if (merchantRowEl) merchantRowEl.className = `sim-merchant-row ${mode}`;
    if (merchantImgEl) merchantImgEl.src = mode === 'lose' ? './img/game/merchant-sad.png' : './img/game/merchant.png';
    if (bannerEl) bannerEl.textContent = msg;
  }

  function updateBalanceUI() {
    balanceEl.textContent = simBalance.toLocaleString();
  }

  fruitBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (simBusy || simBalance < 1000) return;
      const idx = Number(btn.dataset.fruit);
      simBalance -= 1000;
      simBets[idx] += 1000;
      updateBalanceUI();

      btn.classList.add('selected');
      const tag = btn.querySelector('.pm-bet-tag');
      tag.textContent = `${(simBets[idx] / 1000).toFixed(0)}K`;
      tag.classList.add('show');

      playRealMp3('bet', null, 0.72);
      setTimeout(() => playRealMp3('spend-coin', null, 0.52), 70);

      const pop = document.createElement('span');
      pop.className = 'float-coin';
      pop.textContent = '-1,000';
      btn.appendChild(pop);
      setTimeout(() => pop.remove(), 860);

      phaseEl.textContent = '已装货 · 点击起航';
      setMerchantState('', `已押注 ${(simBets.reduce((a, b) => a + b, 0)).toLocaleString()} 金币，可继续加注或直接起航！`);
    });
  });

  function celebrateWin(winIdx, payout, rect) {
    fruitBtns[winIdx].classList.add('winner-glow');
    simBalance += payout;
    updateBalanceUI();
    phaseEl.textContent = 'CONGRATULATIONS!';
    setMerchantState('win', `CONGRATULATIONS! 最终赔率 ${simOdds[winIdx]}X · 本轮赢得 +${payout.toLocaleString()} 金币！`);

    playRealMp3('coin-burst', null, 0.8);
    setTimeout(() => playRealMp3('victory', null, 0.82), 140);
    setTimeout(() => playRealMp3('coin-rain', null, 0.65), 320);

    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.5;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.5;
    triggerGoldBurst(cx, cy, 78);
  }

  const loseBtn = document.getElementById('sim-lose-btn');
  if (loseBtn) {
    loseBtn.addEventListener('click', () => {
      if (simBusy) return;
      fruitBtns.forEach((b) => b.classList.remove('winner-glow', 'selected'));
      phaseEl.textContent = 'KEEP IT UP · 温和缓冲';
      setMerchantState('lose', 'Better luck next time! 没关系，商人温和安抚，清爽蓝调缓冲挫败感，无缝衔接下一轮。');
      playSoftChime(329.63, 0.3, 'sine', 0.05);
    });
  }

  const stageIcons = Array.from(document.querySelectorAll('#sim-stage-icons img'));
  function setSimStage(stageIdx) {
    stageIcons.forEach((ic) => ic.classList.toggle('on', Number(ic.dataset.stage) === stageIdx));
  }

  sailBtn.addEventListener('click', () => {
    if (simBusy) return;
    if (simBets.every((b) => b === 0)) {
      fruitBtns[0].click();
    }
    simBusy = true;
    sailBtn.disabled = true;
    fruitBtns.forEach((b) => {
      b.classList.remove('winner-glow', 'state-locked');
      b.classList.add('state-disabled');
    });

    // Phase 1: Stormy Voyage & Live Odds Fluctuation (Red ▼ / Green ▲ per Design Spec!)
    setSimStage(1);
    setWeather('storm');
    phaseEl.textContent = '航行中 · 赔率实时涨跌';
    setMerchantState('', '风暴与港口行情触发，各货物赔率实时涨跌中...');
    playRealMp3('spin-layer', null, 0.72);

    let ticks = 0;
    const flashInterval = setInterval(() => {
      ticks++;
      if (ticks === 9) {
        setSimStage(2);
        fruitBtns.forEach((b) => { b.classList.remove('state-disabled'); b.classList.add('state-locked'); });
        playRealMp3('flash-fast', null, 0.78);
      }
      fruitBtns.forEach((b, i) => {
        b.classList.toggle('flashing', ticks >= 9 && ticks % 4 === i);
        const prev = simOdds[i];
        const nextVal = Number((Math.random() * 14 + 1.8).toFixed(1));
        simOdds[i] = nextVal;
        const oddSpan = b.querySelector('[data-odds]');
        if (nextVal > prev) {
          oddSpan.textContent = `${nextVal}X ▲`;
          oddSpan.className = 'pm-odds odds-up';
        } else if (nextVal < prev) {
          oddSpan.textContent = `${nextVal}X ▼`;
          oddSpan.className = 'pm-odds odds-down';
        } else {
          oddSpan.textContent = `${nextVal}X`;
          oddSpan.className = 'pm-odds odds-default';
        }
      });

      if (ticks >= 16) {
        clearInterval(flashInterval);
        fruitBtns.forEach((b) => b.classList.remove('flashing', 'state-disabled', 'state-locked'));
        setWeather('dusk');

        const betIndices = simBets.map((v, i) => (v > 0 ? i : -1)).filter((i) => i !== -1);
        const winIdx = betIndices[Math.floor(Math.random() * betIndices.length)];
        const payout = Math.round(simBets[winIdx] * simOdds[winIdx]);
        celebrateWin(winIdx, payout, fruitBtns[winIdx].getBoundingClientRect());

        simBets = [0, 0, 0, 0];
        fruitBtns.forEach((b, i) => {
          b.classList.remove('selected');
          b.querySelector('.pm-bet-tag').classList.remove('show');
          if (i === winIdx) {
            const oddSpan = b.querySelector('[data-odds]');
            oddSpan.textContent = `${simOdds[i]}X`;
            oddSpan.className = 'pm-odds odds-default';
          }
        });
        setTimeout(() => setSimStage(0), 2200);
        simBusy = false;
        sailBtn.disabled = false;
      }
    }, 155);
  });

  document.getElementById('sim-burst-btn').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    playRealMp3('fireball', null, 0.65);
    setTimeout(() => playRealMp3('coin-burst', null, 0.8), 90);
    setTimeout(() => playRealMp3('victory', null, 0.8), 220);
    triggerGoldBurst(r.left + r.width / 2, r.top, 84);
  });

  // ------------------------------------------------------------------------
  // 14. 6-STAGE VIDEO CINEMA + AUTO-TOUR + 8 MP3 SOUNDBOARD
  // ------------------------------------------------------------------------
  const stageVideo = document.getElementById('stage-video');
  const videoTitle = document.getElementById('video-stage-title');
  const videoDesc = document.getElementById('video-stage-desc');
  const vtabs = Array.from(document.querySelectorAll('.vtab-btn'));
  const autoTourBtn = document.getElementById('auto-tour-video');
  let autoTourOn = false;
  let currentVidx = 0;

  function loadVideoStage(idx, autoplay = true) {
    const btn = vtabs[idx];
    if (!btn) return;
    currentVidx = idx;
    vtabs.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    stageVideo.src = btn.dataset.video;
    videoTitle.textContent = btn.dataset.vtitle;
    videoDesc.textContent = btn.dataset.vdesc;
    if (autoplay) stageVideo.play().catch(() => {});
  }

  vtabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      autoTourOn = false;
      autoTourBtn.classList.remove('audio-on');
      loadVideoStage(idx, true);
      playSoftChime(480, 0.1);
    });
  });

  autoTourBtn.addEventListener('click', () => {
    autoTourOn = !autoTourOn;
    autoTourBtn.classList.toggle('audio-on', autoTourOn);
    if (autoTourOn) {
      loadVideoStage(0, true);
    }
  });

  stageVideo.addEventListener('play', () => { if (audioEnabled) setOceanVolume(0.015); });
  stageVideo.addEventListener('pause', () => { if (audioEnabled) setOceanVolume(0.085); });
  stageVideo.addEventListener('ended', () => {
    if (autoTourOn && currentVidx < vtabs.length - 1) {
      loadVideoStage(currentVidx + 1, true);
    } else {
      autoTourOn = false;
      autoTourBtn.classList.remove('audio-on');
      if (audioEnabled) setOceanVolume(0.085);
    }
  });

  document.querySelectorAll('.sfx-pill').forEach((pill) => {
    pill.addEventListener('click', () => playRealMp3(pill.dataset.mp3, pill));
  });

  // ------------------------------------------------------------------------
  // 15. INDEXED DATA TREND SVG CHART (Chapter 19)
  // ------------------------------------------------------------------------
  const biData = [
    { d: 'D1', amt: 100, uv: 100 }, { d: 'D2', amt: 85, uv: 74 },
    { d: 'D3', amt: 62, uv: 66 },   { d: 'D4', amt: 54, uv: 54 },
    { d: 'D5', amt: 49, uv: 46 },   { d: 'D6', amt: 47, uv: 44 },
    { d: 'D7', amt: 37, uv: 40 },   { d: 'D8', amt: 35, uv: 34 },
    { d: 'D9', amt: 41, uv: 40 },   { d: 'D10', amt: 38, uv: 33 },
    { d: 'D11', amt: 32, uv: 29 },  { d: 'D12', amt: 27, uv: 28 },
    { d: 'D13', amt: 21, uv: 28 },  { d: 'D14', amt: 20, uv: 26 }
  ];

  function renderBiChart() {
    const container = document.getElementById('bi-chart-container');
    if (!container) return;
    const svgW = 680, svgH = 240, padL = 36, padR = 38, padT = 22, padB = 30;
    const plotW = svgW - padL - padR, plotH = svgH - padT - padB, maxVal = 110;
    const stepX = plotW / biData.length;

    let bars = '', pts = [], dots = '', labels = '';
    biData.forEach((row, i) => {
      const cx = padL + i * stepX + stepX * 0.5;
      const barW = stepX * 0.52;
      const barH = (row.amt / maxVal) * plotH;
      const barY = padT + plotH - barH;
      bars += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="5" fill="rgba(56,189,248,0.44)" stroke="rgba(56,189,248,0.8)" stroke-width="1"><title>${row.d} 下注额指数: ${row.amt} | 下注UV指数: ${row.uv}</title></rect>`;
      const uvY = padT + plotH - (row.uv / maxVal) * plotH;
      pts.push(`${cx.toFixed(1)},${uvY.toFixed(1)}`);
      dots += `<circle cx="${cx.toFixed(1)}" cy="${uvY.toFixed(1)}" r="4" fill="#fef08a" stroke="#040912" stroke-width="1.5"><title>${row.d} 下注UV指数: ${row.uv}</title></circle>`;
      if (i % 2 === 0 || i === biData.length - 1) {
        labels += `<text x="${cx.toFixed(1)}" y="${svgH - 8}" text-anchor="middle" fill="#68809c" font-size="10.5" font-family="JetBrains Mono">${row.d}</text>`;
      }
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;">
        <line x1="${padL}" y1="${padT + plotH}" x2="${svgW - padR}" y2="${padT + plotH}" stroke="rgba(148,197,255,0.22)" />
        <line x1="${padL}" y1="${padT + plotH * 0.5}" x2="${svgW - padR}" y2="${padT + plotH * 0.5}" stroke="rgba(148,197,255,0.08)" stroke-dasharray="4 4" />
        <text x="4" y="${padT + 8}" fill="#38bdf8" font-size="10" font-family="JetBrains Mono">100</text>
        <text x="${svgW - 34}" y="${padT + 8}" fill="#fef08a" font-size="10" font-family="JetBrains Mono">IDX</text>
        ${bars}
        <polyline points="${pts.join(' ')}" fill="none" stroke="#f5b841" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" />
        ${dots}
        ${labels}
      </svg>`;
  }
  renderBiChart();

  // ------------------------------------------------------------------------
  // 16. LIGHTBOX, OVERVIEW DRAWER & PRESENTER KEYBOARD SHORTCUTS
  // ------------------------------------------------------------------------
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxVideo = document.getElementById('lightbox-video');
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');

  // Interactive IP Guide line cycling (Captain & Sailor)
  document.querySelectorAll('.ip-guide[data-ip-lines]').forEach((guide) => {
    const lines = guide.dataset.ipLines.split('|');
    let li = 0;
    guide.addEventListener('click', () => {
      li = (li + 1) % lines.length;
      const lineEl = guide.querySelector('.ip-line');
      if (lineEl) lineEl.textContent = lines[li];
      playSoftChime(523.25 + li * 65, 0.14, 'triangle');
    });
  });

  function closeLightbox() {
    lightboxModal.classList.remove('open');
    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.src = '';
      lightboxVideo.style.display = 'none';
    }
  }

  // Universal, zero-failure Lightbox for EVERY content image & worldview animation
  function openLightbox(src, isVideo = false) {
    if (!src) return;
    if (isVideo && lightboxVideo) {
      lightboxImg.style.display = 'none';
      lightboxVideo.style.display = 'block';
      lightboxVideo.src = src;
      lightboxVideo.play().catch(() => {});
    } else {
      if (lightboxVideo) { lightboxVideo.pause(); lightboxVideo.style.display = 'none'; }
      lightboxImg.style.display = 'block';
      lightboxImg.src = src;
    }
    lightboxModal.classList.add('open');
    playSoftChime(587.33, 0.1);
  }

  document.addEventListener('click', (e) => {
    const zoomBtn = e.target.closest('[data-zoom-src]');
    if (zoomBtn) {
      e.preventDefault();
      e.stopPropagation();
      openLightbox(zoomBtn.getAttribute('data-zoom-src'), false);
      return;
    }

    const actCard = e.target.closest('.act-card');
    if (actCard) {
      e.stopPropagation();
      if (actCard.dataset.videoZoom) {
        openLightbox(actCard.dataset.videoZoom, true);
      } else if (actCard.dataset.bg) {
        openLightbox(actCard.dataset.bg, false);
      }
      return;
    }

    const clickedImg = e.target.closest('main img');
    if (clickedImg) {
      if (
        clickedImg.closest('button') ||
        clickedImg.closest('.ip-guide') ||
        clickedImg.closest('.hero-voyage-badge') ||
        clickedImg.closest('.sim-topbar') ||
        clickedImg.closest('.sim-merchant-row') ||
        clickedImg.closest('.emo-host-wrap') ||
        clickedImg.closest('.emo-screen-card') ||
        clickedImg.classList.contains('thumb-heat') ||
        clickedImg.classList.contains('ip-guide-avatar')
      ) {
        return;
      }
      e.stopPropagation();
      openLightbox(clickedImg.currentSrc || clickedImg.src, false);
    }
  });
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => { if (e.target === lightboxModal) closeLightbox(); });

  chapters.forEach((ch, idx) => {
    const btn = document.createElement('button');
    btn.className = 'ov-item';
    btn.innerHTML = `<div class="ov-num">CHAPTER ${String(idx + 1).padStart(2, '0')}</div><div class="ov-title">${ch.dataset.title || ch.id}</div>`;
    btn.addEventListener('click', () => {
      overviewModal.classList.remove('open');
      playOceanWhoosh();
      ch.scrollIntoView({ behavior: 'smooth' });
    });
    overviewGrid.appendChild(btn);
  });

  function toggleOverview() {
    overviewModal.classList.toggle('open');
    playSoftChime(523.25, 0.1);
  }
  document.getElementById('overview-toggle').addEventListener('click', toggleOverview);
  document.getElementById('overview-close').addEventListener('click', () => overviewModal.classList.remove('open'));
  overviewModal.addEventListener('click', (e) => { if (e.target === overviewModal) overviewModal.classList.remove('open'); });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'Escape') {
      closeLightbox();
      overviewModal.classList.remove('open');
    } else if (e.key.toLowerCase() === 'm') {
      setAudioEnabled(!audioEnabled);
    } else if (e.key.toLowerCase() === 'g') {
      toggleOverview();
    } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (!curtain.classList.contains('dismissed')) { dismissCurtain(false); return; }
      if (!lightboxModal.classList.contains('open') && !overviewModal.classList.contains('open')) {
        e.preventDefault(); jumpByDelta(1);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (!lightboxModal.classList.contains('open') && !overviewModal.classList.contains('open')) {
        e.preventDefault(); jumpByDelta(-1);
      }
    }
  });
})();
