/* ==========================================================================
   PORT MARKET · 航海游戏 1.0 — Interactive Story & Audio-Visual Engine
   ========================================================================== */

(() => {
  // ------------------------------------------------------------------------
  // 1. Living Deep-Sea Particle Canvas
  // ------------------------------------------------------------------------
  const canvas = document.getElementById('sea-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W = 0, H = 0;

  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    const count = Math.min(64, Math.floor((W * H) / 24000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -Math.random() * 0.35 - 0.08,
      alpha: Math.random() * 0.45 + 0.12,
      gold: Math.random() > 0.78
    }));
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? `rgba(251, 191, 36, ${p.alpha})`
        : `rgba(125, 211, 252, ${p.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(animateCanvas);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  animateCanvas();

  // ------------------------------------------------------------------------
  // 2. Web Audio Synthesizer + Real Port Market MP3 Engine
  // ------------------------------------------------------------------------
  let audioEnabled = false;
  let audioCtx = null;

  const audioToggleBtn = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function setAudioEnabled(on) {
    audioEnabled = on;
    audioToggleBtn.classList.toggle('audio-on', on);
    audioLabel.textContent = on ? '音效开' : '音效关';
    if (on) {
      ensureAudioCtx();
      playSoftChime(523.25, 0.12);
    }
  }

  audioToggleBtn.addEventListener('click', () => setAudioEnabled(!audioEnabled));

  function playSoftChime(freq = 440, dur = 0.14, type = 'sine', vol = 0.06) {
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

  function playOceanTransition() {
    if (!audioEnabled) return;
    ensureAudioCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const bufferSize = audioCtx.sampleRate * 0.28;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.24);
    filter.Q.value = 1.8;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
  }

  function playVictoryChord() {
    if (!audioEnabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playSoftChime(f, 0.45, 'triangle', 0.055), idx * 55);
    });
  }

  // Real Game MP3 Cache
  const mp3Map = {
    'bet': './media/audio/bet.mp3',
    'spend-coin': './media/audio/spend-coin.mp3',
    'flash-fast': './media/audio/flash-fast.mp3',
    'spin-layer': './media/audio/spin-layer.mp3',
    'coin-burst': './media/audio/coin-burst.mp3',
    'coin-rain': './media/audio/coin-rain.mp3',
    'fireball': './media/audio/fireball.mp3',
    'victory': './media/audio/victory.mp3'
  };

  function playRealMp3(key, pillEl = null) {
    const src = mp3Map[key];
    if (!src) return;
    const audio = new Audio(src);
    audio.volume = 0.72;
    if (pillEl) {
      pillEl.classList.add('playing');
      audio.addEventListener('ended', () => pillEl.classList.remove('playing'));
    }
    audio.play().catch(() => {});
  }

  // Hero "Start Voyage" button enables audio and scrolls to Chapter 02
  document.getElementById('start-voyage-btn').addEventListener('click', () => {
    if (!audioEnabled) setAudioEnabled(true);
    playOceanTransition();
    document.getElementById('ch-02').scrollIntoView({ behavior: 'smooth' });
  });

  // ------------------------------------------------------------------------
  // 3. Scroll Reveal, Chapter Tracking & Dynamic Ambient Aurora
  // ------------------------------------------------------------------------
  const chapters = Array.from(document.querySelectorAll('section.chapter'));
  const actPills = Array.from(document.querySelectorAll('.act-pill'));
  const railCounter = document.getElementById('rail-counter');
  const railFill = document.getElementById('rail-fill');
  let currentChapterIdx = 0;

  // Reveal observer (low threshold + immediate viewport sweep so hash jumps & tall sections never stay hidden)
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  function revealVisibleNow() {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) {
        el.classList.add('visible');
      }
    });
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.01, rootMargin: '100px 0px 100px 0px' });

  revealEls.forEach((el) => revealObserver.observe(el));
  window.addEventListener('scroll', revealVisibleNow, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisibleNow, 60));
  requestAnimationFrame(revealVisibleNow);
  setTimeout(revealVisibleNow, 250);

  // Chapter active observer
  const chapterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = chapters.indexOf(entry.target);
        if (idx !== -1 && idx !== currentChapterIdx) {
          currentChapterIdx = idx;
          updateHudForChapter(entry.target, idx);
        }
      }
    });
  }, { threshold: 0.35 });

  chapters.forEach((ch) => chapterObserver.observe(ch));

  function updateHudForChapter(ch, idx) {
    const numStr = String(idx + 1).padStart(2, '0');
    const totalStr = String(chapters.length).padStart(2, '0');
    railCounter.textContent = `${numStr} / ${totalStr}`;

    const act = ch.dataset.act;
    actPills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.act === act);
    });

    if (ch.dataset.glow) {
      document.documentElement.style.setProperty('--glow-color', ch.dataset.glow);
    }
    if (ch.dataset.glow2) {
      document.documentElement.style.setProperty('--glow-color-2', ch.dataset.glow2);
    }
  }

  // Smooth scroll progress fill
  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    railFill.style.height = `${pct}%`;
  }, { passive: true });

  // Jump buttons
  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.jump);
      if (target) {
        playOceanTransition();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  function jumpByDelta(delta) {
    const nextIdx = Math.min(chapters.length - 1, Math.max(0, currentChapterIdx + delta));
    if (nextIdx !== currentChapterIdx || delta !== 0) {
      currentChapterIdx = nextIdx;
      playOceanTransition();
      chapters[nextIdx].scrollIntoView({ behavior: 'smooth' });
    }
  }

  document.getElementById('prev-chapter').addEventListener('click', () => jumpByDelta(-1));
  document.getElementById('next-chapter').addEventListener('click', () => jumpByDelta(1));

  // ------------------------------------------------------------------------
  // 4. Live Odds Ticker (Chapter 05)
  // ------------------------------------------------------------------------
  const oddsEl = document.getElementById('live-odds-val');
  const sampleOdds = ['3.8X', '5.2X ▲', '8.7X ▲', '2.1X ▼', '9.1X ▲', '4.5X'];
  let oddsIdx = 0;
  setInterval(() => {
    oddsIdx = (oddsIdx + 1) % sampleOdds.length;
    if (oddsEl) oddsEl.textContent = sampleOdds[oddsIdx];
  }, 1800);

  // ------------------------------------------------------------------------
  // 5. Interactive Peak-End Rule SVG (Chapter 10)
  // ------------------------------------------------------------------------
  const peakExplain = document.getElementById('peak-explain');
  const peakCopy = {
    peak: '<strong>峰值（Peak）记忆锚点：</strong>海底捞的变脸/拉面/生日仪式，对应 Port Market 航行中的「突发倍率爬坡」与「中奖爆发瞬间」——用高密度视听刺激创造最强记忆高峰。',
    end: '<strong>终值（End）收尾定调：</strong>海底捞离店伴手礼、宜家出口 1 元冰淇淋，对应 Port Market 开奖后「金币雨 + 胜利和弦」或「温和鼓励再接再厉」，让每一局 60s 都带着好感收尾。'
  };

  document.querySelectorAll('.peak-node').forEach((node) => {
    const handler = () => {
      const key = node.dataset.peak;
      if (peakCopy[key]) {
        peakExplain.innerHTML = peakCopy[key];
        playSoftChime(key === 'peak' ? 659.25 : 587.33, 0.22, 'triangle');
      }
    };
    node.addEventListener('click', handler);
    node.addEventListener('mouseenter', handler);
  });

  // ------------------------------------------------------------------------
  // 6. Interactive 60s Emotion Curve + Simulation (Chapter 11)
  // ------------------------------------------------------------------------
  const emoNodesData = [
    { x: 90,  y: 175, freq: 293.66, text: '<strong>01 等待打开</strong> — 冷启动 4s，用大航海主视觉建立第一眼期待' },
    { x: 270, y: 140, freq: 329.63, text: '<strong>02 首次进入 · 新鲜感</strong> — 25s 装货下注，明朗港湾与清晰赔率降低理解门槛' },
    { x: 450, y: 148, freq: 349.23, text: '<strong>03 下注后等待</strong> — 货船离港起航，平稳过渡避免空白枯燥感' },
    { x: 630, y: 96,  freq: 440.00, text: '<strong>04 情绪逐渐爬坡（小高峰）</strong> — 5s 航行突发海况与倍率波动，讨论度与心跳同步上升' },
    { x: 810, y: 120, freq: 493.88, text: '<strong>05 悬念揭晓前</strong> — 6s 黄昏到港，港口商人现身，灯光与音效聚拢悬念' },
    { x: 1000,y: 34,  freq: 659.25, text: '<strong>06 中奖情绪快速释放（峰值 + 终值）</strong> — 8s 暖金光效与四重音效爆发，拉满全盘好感度' }
  ];

  const emoRing = document.getElementById('emo-active-ring');
  const emoStatus = document.getElementById('emotion-status');
  const emoScreenCards = Array.from(document.querySelectorAll('.emo-screen-card'));
  const loopSteps = Array.from(document.querySelectorAll('.loop-step'));

  function selectEmotionStep(idx, withSound = true) {
    const d = emoNodesData[idx];
    if (!d) return;
    emoRing.setAttribute('cx', d.x);
    emoRing.setAttribute('cy', d.y);
    emoStatus.innerHTML = `当前节点：${d.text}`;
    emoScreenCards.forEach((c) => c.classList.toggle('active', Number(c.dataset.emo) === idx));
    loopSteps.forEach((s) => s.classList.toggle('active', Number(s.dataset.emo) === idx));
    if (withSound) {
      if (idx === 5) playVictoryChord();
      else playSoftChime(d.freq, 0.2, 'triangle');
    }
  }

  document.querySelectorAll('.emo-node, .emo-screen-card, .loop-step').forEach((el) => {
    el.addEventListener('click', () => selectEmotionStep(Number(el.dataset.emo), true));
  });

  let simTimer = null;
  const playSimBtn = document.getElementById('play-emo-sim');
  const simBtnText = document.getElementById('sim-btn-text');

  playSimBtn.addEventListener('click', () => {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
      simBtnText.textContent = '模拟单局情绪演进';
      return;
    }
    if (!audioEnabled) setAudioEnabled(true);
    let step = 0;
    simBtnText.textContent = '演进中... 点击停止';
    selectEmotionStep(0, true);
    simTimer = setInterval(() => {
      step++;
      if (step >= emoNodesData.length) {
        clearInterval(simTimer);
        simTimer = null;
        simBtnText.textContent = '再次模拟单局情绪';
        return;
      }
      selectEmotionStep(step, true);
    }, 1150);
  });

  // ------------------------------------------------------------------------
  // 7. Before / After Interactive Drag Comparison Slider (Chapter 13)
  // ------------------------------------------------------------------------
  const baSlider = document.getElementById('ba-slider');
  const baBeforeWrap = document.getElementById('ba-before-wrap');
  const baBeforeImg = document.getElementById('ba-before-img');
  const baHandle = document.getElementById('ba-handle');
  let baDragging = false;

  function syncBeforeImgWidth() {
    if (baSlider && baBeforeImg) {
      baBeforeImg.style.width = `${baSlider.clientWidth}px`;
    }
  }
  window.addEventListener('resize', syncBeforeImgWidth);
  syncBeforeImgWidth();

  function setSliderPct(pct) {
    const clamped = Math.max(4, Math.min(96, pct));
    baBeforeWrap.style.width = `${clamped}%`;
    baHandle.style.left = `${clamped}%`;
  }

  function updateSliderFromEvent(e) {
    const rect = baSlider.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPct(pct);
  }

  baSlider.addEventListener('mousedown', (e) => { baDragging = true; updateSliderFromEvent(e); });
  window.addEventListener('mousemove', (e) => { if (baDragging) updateSliderFromEvent(e); });
  window.addEventListener('mouseup', () => { baDragging = false; });

  baSlider.addEventListener('touchstart', (e) => { baDragging = true; updateSliderFromEvent(e); }, { passive: true });
  window.addEventListener('touchmove', (e) => { if (baDragging) updateSliderFromEvent(e); }, { passive: true });
  window.addEventListener('touchend', () => { baDragging = false; });

  const toggleThumbBtn = document.getElementById('toggle-thumb-btn');
  toggleThumbBtn.addEventListener('click', () => {
    const on = baSlider.classList.toggle('show-thumb');
    toggleThumbBtn.classList.toggle('audio-on', on);
    playSoftChime(on ? 587 : 392, 0.14);
  });

  document.getElementById('reset-ba-btn').addEventListener('click', () => {
    setSliderPct(50);
    playSoftChime(440, 0.12);
  });

  // ------------------------------------------------------------------------
  // 8. Multi-Option Polish Tabs (Chapter 15)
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
  // 9. Worldview 4-Act Dynamic Sky Atmosphere (Chapter 17)
  // ------------------------------------------------------------------------
  const actCards = Array.from(document.querySelectorAll('.act-card'));
  actCards.forEach((card) => {
    const activateSky = () => {
      actCards.forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      document.documentElement.style.setProperty('--glow-color', card.dataset.sky);
      document.documentElement.style.setProperty('--glow-color-2', card.dataset.sky2);
    };
    card.addEventListener('mouseenter', activateSky);
  });

  // ------------------------------------------------------------------------
  // 10. Multi-Sensory Button Lab + 6-Stage Real Video Theater + 8 MP3 SFX
  // ------------------------------------------------------------------------
  document.querySelectorAll('.pm-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sfx = btn.dataset.sfx;
      if (sfx === 'victory-combo') {
        playRealMp3('coin-burst');
        setTimeout(() => playRealMp3('victory'), 180);
      } else {
        playRealMp3(sfx);
      }
      // Floating coin / feedback badge
      const pop = document.createElement('span');
      pop.className = 'float-coin';
      pop.textContent = sfx === 'victory-combo' ? '+56,000!' : (sfx === 'bet' ? '-1,000' : 'LOCKED');
      btn.appendChild(pop);
      setTimeout(() => pop.remove(), 860);
    });
  });

  // 6-Stage Video Switcher
  const stageVideo = document.getElementById('stage-video');
  const videoTitle = document.getElementById('video-stage-title');
  const videoDesc = document.getElementById('video-stage-desc');
  const vtabs = Array.from(document.querySelectorAll('.vtab-btn'));

  vtabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      vtabs.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      stageVideo.src = btn.dataset.video;
      videoTitle.textContent = btn.dataset.vtitle;
      videoDesc.textContent = btn.dataset.vdesc;
      stageVideo.play().catch(() => {});
      playSoftChime(480, 0.1);
    });
  });

  // 8-Pill Real MP3 Soundboard
  document.querySelectorAll('.sfx-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      playRealMp3(pill.dataset.mp3, pill);
    });
  });

  // ------------------------------------------------------------------------
  // 11. Interactive Indexed Trend SVG Chart (Masked for Public Portfolio)
  // ------------------------------------------------------------------------
  const biData = [
    { d: 'D1',  amt: 100, uv: 100 },
    { d: 'D2',  amt: 85,  uv: 74 },
    { d: 'D3',  amt: 62,  uv: 66 },
    { d: 'D4',  amt: 54,  uv: 54 },
    { d: 'D5',  amt: 49,  uv: 46 },
    { d: 'D6',  amt: 47,  uv: 44 },
    { d: 'D7',  amt: 37,  uv: 40 },
    { d: 'D8',  amt: 35,  uv: 34 },
    { d: 'D9',  amt: 41,  uv: 40 },
    { d: 'D10', amt: 38,  uv: 33 },
    { d: 'D11', amt: 32,  uv: 29 },
    { d: 'D12', amt: 27,  uv: 28 },
    { d: 'D13', amt: 21,  uv: 28 },
    { d: 'D14', amt: 20,  uv: 26 }
  ];

  function renderBiChart() {
    const container = document.getElementById('bi-chart-container');
    if (!container) return;
    const svgW = 680, svgH = 240, padL = 36, padR = 38, padT = 22, padB = 30;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const maxVal = 110;
    const stepX = plotW / biData.length;

    let barsHtml = '';
    let linePts = [];
    let dotsHtml = '';
    let labelsHtml = '';

    biData.forEach((row, i) => {
      const cx = padL + i * stepX + stepX * 0.5;
      const barW = stepX * 0.52;
      const barH = (row.amt / maxVal) * plotH;
      const barY = padT + plotH - barH;
      barsHtml += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="rgba(56,189,248,0.42)" stroke="rgba(56,189,248,0.75)" stroke-width="1"><title>${row.d} 下注额指数: ${row.amt} | 下注UV指数: ${row.uv}</title></rect>`;

      const uvY = padT + plotH - (row.uv / maxVal) * plotH;
      linePts.push(`${cx.toFixed(1)},${uvY.toFixed(1)}`);
      dotsHtml += `<circle cx="${cx.toFixed(1)}" cy="${uvY.toFixed(1)}" r="3.6" fill="#fbbf24" stroke="#050b14" stroke-width="1.5"><title>${row.d} 下注UV指数: ${row.uv}</title></circle>`;

      if (i % 2 === 0 || i === biData.length - 1) {
        labelsHtml += `<text x="${cx.toFixed(1)}" y="${svgH - 8}" text-anchor="middle" fill="#647b96" font-size="10.5" font-family="JetBrains Mono">${row.d}</text>`;
      }
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;">
        <line x1="${padL}" y1="${padT + plotH}" x2="${svgW - padR}" y2="${padT + plotH}" stroke="rgba(148,197,255,0.2)" />
        <line x1="${padL}" y1="${padT + plotH * 0.5}" x2="${svgW - padR}" y2="${padT + plotH * 0.5}" stroke="rgba(148,197,255,0.08)" stroke-dasharray="4 4" />
        <text x="4" y="${padT + 8}" fill="#38bdf8" font-size="10" font-family="JetBrains Mono">100</text>
        <text x="${svgW - 34}" y="${padT + 8}" fill="#fbbf24" font-size="10" font-family="JetBrains Mono">IDX</text>
        ${barsHtml}
        <polyline points="${linePts.join(' ')}" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
        ${dotsHtml}
        ${labelsHtml}
      </svg>
    `;
  }
  renderBiChart();

  // ------------------------------------------------------------------------
  // 12. Lightbox & Chapter Overview Modal (G Key)
  // ------------------------------------------------------------------------
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');

  function openLightbox(src) {
    lightboxImg.src = src;
    lightboxModal.classList.add('open');
    playSoftChime(587.33, 0.1);
  }

  document.querySelectorAll('.zoomable').forEach((img) => {
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(img.src);
    });
  });

  const openBiBtn = document.getElementById('open-bi-raw');
  const openSummaryBtn = document.getElementById('open-summary-raw');
  if (openBiBtn) openBiBtn.addEventListener('click', () => openLightbox('./img/s19-bi-table.png'));
  if (openSummaryBtn) openSummaryBtn.addEventListener('click', () => openLightbox('./img/s19-summary-table.png'));

  document.getElementById('lightbox-close').addEventListener('click', () => lightboxModal.classList.remove('open'));
  lightboxModal.addEventListener('click', (e) => { if (e.target === lightboxModal) lightboxModal.classList.remove('open'); });

  // Populate Overview Grid
  chapters.forEach((ch, idx) => {
    const btn = document.createElement('button');
    btn.className = 'ov-item';
    btn.innerHTML = `<div class="ov-num">CHAPTER ${String(idx + 1).padStart(2, '0')}</div><div class="ov-title">${ch.dataset.title || ch.id}</div>`;
    btn.addEventListener('click', () => {
      overviewModal.classList.remove('open');
      playOceanTransition();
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

  // Keyboard shortcuts for smooth live presenting
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'Escape') {
      lightboxModal.classList.remove('open');
      overviewModal.classList.remove('open');
    } else if (e.key.toLowerCase() === 'm') {
      setAudioEnabled(!audioEnabled);
    } else if (e.key.toLowerCase() === 'g') {
      toggleOverview();
    } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (!lightboxModal.classList.contains('open') && !overviewModal.classList.contains('open')) {
        e.preventDefault();
        jumpByDelta(1);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (!lightboxModal.classList.contains('open') && !overviewModal.classList.contains('open')) {
        e.preventDefault();
        jumpByDelta(-1);
      }
    }
  });
})();
