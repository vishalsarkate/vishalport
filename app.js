(function () {
  "use strict";

  const SITE = window.SITE || {};
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SOUND_STORAGE_KEY = "vs_portfolio_sound_v2";
  const FRAMES_STORAGE_KEY = "vs_portfolio_frames_v1";

  class SoundEngine {
    constructor(audioOverrides) {
      this.overrides = audioOverrides || {};
      this.ctx = null;
      this.enabled = false;
      this.droneNodes = null;
      this.howls = {};
      try {
        this.enabled = localStorage.getItem(SOUND_STORAGE_KEY) === "1";
      } catch (_) {
        this.enabled = false;
      }
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    setEnabled(nextState, startDrone = true) {
      this.enabled = Boolean(nextState);
      try { localStorage.setItem(SOUND_STORAGE_KEY, this.enabled ? "1" : "0"); } catch (_) {}
      if (this.enabled) {
        this.ensureContext();
        if (startDrone) this.startDrone();
      } else {
        this.stopDrone();
      }
      syncSoundButtons(this.enabled);
    }

    toggle() {
      this.setEnabled(!this.enabled, true);
      if (this.enabled) this.play("click");
    }

    getOverrideHowl(key, loop = false, volume = 0.4) {
      const url = this.overrides && this.overrides[key];
      if (!url || typeof window.Howl === "undefined") return null;
      if (!this.howls[key]) this.howls[key] = new window.Howl({ src: [url], loop, volume });
      return this.howls[key];
    }

    startDrone() {
      // Continuous background hum intentionally disabled; keep UI interaction SFX only.
    }

    stopDrone() {
      if (this.howls.drone && this.howls.drone.playing()) this.howls.drone.stop();
      if (!this.ctx || !this.droneNodes) return;
      const { osc1, osc2, master } = this.droneNodes;
      const now = this.ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        setTimeout(() => { try { osc1.stop(); osc2.stop(); } catch (_) {} }, 280);
      } catch (_) {}
      this.droneNodes = null;
    }

    play(name) {
      if (!this.enabled) return;
      const custom = this.getOverrideHowl(name, false, 0.45);
      if (custom) { custom.play(); return; }
      this.ensureContext();
      if (!this.ctx) return;

      const dispatch = () => {
        if (!this.ctx) return;
        if (name === "click") this._playClick();
        else if (name === "softTick") this._playSoftTick();
        else if (name === "whoosh") this._playWhoosh();
        else if (name === "shutter") this._playShutter();
        else if (name === "chime") this._playChime();
        else if (name === "bassHit") this._playBassHit();
        else if (name === "clapper") this._playClapper();
        else if (name === "typeTick") this._playTypeTick();
      };

      if (this.ctx.state === "suspended") {
        this.ctx.resume().then(dispatch).catch(() => {});
      } else {
        dispatch();
      }
    }

    _playClick() {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(900, t);
      osc.frequency.exponentialRampToValueAtTime(240, t + 0.032);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.044);
    }

    _playSoftTick() {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(290, t + 0.022);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    }

    _playTypeTick() {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1180 + Math.random() * 140, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.015);
      gain.gain.setValueAtTime(0.025, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.02);
    }

    _playWhoosh() {
      const t = this.ctx.currentTime;
      const duration = 0.24;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(340, t);
      filter.frequency.exponentialRampToValueAtTime(1400, t + duration);
      filter.Q.setValueAtTime(1.4, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.125, t + 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(t);
    }

    _playShutter() {
      const t = this.ctx.currentTime;
      [0, 0.045].forEach((offset, idx) => {
        const len = Math.floor(this.ctx.sampleRate * 0.025);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.setValueAtTime(idx === 0 ? 1500 : 1950, t + offset);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(idx === 0 ? 0.17 : 0.12, t + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.025);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(t + offset);
      });
    }

    _playChime() {
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + idx * 0.055);
        gain.gain.setValueAtTime(0.0001, t + idx * 0.055);
        gain.gain.linearRampToValueAtTime(0.065, t + idx * 0.055 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.055 + 0.55);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.055);
        osc.stop(t + idx * 0.055 + 0.6);
      });
    }

    _playClapper() {
      const t = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.08);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.16));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1450, t);
      bp.Q.setValueAtTime(1.1, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
    }

    _playBassHit() {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(84, t);
      osc.frequency.exponentialRampToValueAtTime(32, t + 0.55);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.0);
    }
  }

  const sound = new SoundEngine(SITE.audio);

  const state = {
    mode: "landing",
    activeLevelIdx: 0,
    activeToolId: "premiere-pro",
    collectedFrames: loadCollectedFrames(),
    level4ZoomIntroPlayed: false,
    level5Played: false,
    toastTimer: null
  };

  function loadCollectedFrames() {
    try {
      const raw = localStorage.getItem(FRAMES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch (_) {}
    return new Set();
  }

  function saveCollectedFrames() {
    try { localStorage.setItem(FRAMES_STORAGE_KEY, JSON.stringify(Array.from(state.collectedFrames))); } catch (_) {}
  }

  function el(tag, className, attrs) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (v !== undefined && v !== null) node.setAttribute(k, v);
      });
    }
    return node;
  }

  function createHoverRedFrame() {
    const frame = el("span", "hover-red-frame", { "aria-hidden": "true" });
    frame.innerHTML = "<i></i><i></i><i></i><i></i>";
    return frame;
  }

  function syncSoundButtons(enabled) {
    document.querySelectorAll("[data-sound-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", enabled ? "true" : "false");
      const label = btn.querySelector(".sound-label");
      if (label) label.textContent = enabled ? "Sound on" : "Sound off";
    });
  }

  function bindStaticCopy() {
    const map = {
      brandMark: SITE.person?.brandMark || "v",
      headerLabel: SITE.person?.headerLabel || "Vishal Sarkate / Final cut",
      personName: SITE.person?.name || "Vishal Sarkate",
      tagline: SITE.person?.tagline || "",
      ctaLabel: SITE.landing?.ctaLabel || "Enter the experience",
      soundHint: SITE.landing?.soundHint || "Best with sound on",
      skipLabel: SITE.landing?.skipLabel || "Skip to the work",
      locationNote: SITE.person?.locationNote || "Based in India. Working worldwide."
    };

    document.querySelectorAll("[data-bind]").forEach((node) => {
      const key = node.getAttribute("data-bind");
      if (map[key]) node.textContent = map[key];
    });

    const introWords = document.getElementById("intro-words");
    if (introWords && SITE.landing?.introWords) introWords.textContent = SITE.landing.introWords;

    const ambVideo = document.getElementById("landing-ambient-video");
    if (ambVideo && SITE.landing?.ambientVideo) {
      ambVideo.muted = true;
      ambVideo.defaultMuted = true;
      ambVideo.volume = 0;
      ambVideo.loop = true;
      ambVideo.autoplay = true;
      ambVideo.playsInline = true;
      ambVideo.src = encodeURI(SITE.landing.ambientVideo);
      ambVideo.hidden = false;
      ambVideo.play().catch(() => {});
    }

    const marqueeTrack = document.getElementById("landing-marquee-track");
    if (marqueeTrack) {
      const items = SITE.landing?.marqueeItems || [];
      [...items, ...items, ...items, ...items].forEach((word) => {
        const span = el("span", "marquee-item");
        span.textContent = word;
        span.appendChild(el("span", "marquee-red-box", { "aria-hidden": "true" }));
        marqueeTrack.appendChild(span);
      });
    }

    (SITE.levels || []).forEach((lvl) => {
      if (lvl.id === "wrap") {
        const ey = document.getElementById("wrap-eyebrow");
        const tt = document.getElementById("wrap-title");
        if (ey) ey.textContent = SITE.wrap?.eyebrow || lvl.title;
        if (tt) tt.textContent = SITE.wrap?.heading || lvl.subtitle;
        return;
      }
      const titleEl = document.getElementById(`${lvl.id}-title`);
      const subEl = document.getElementById(`${lvl.id}-subtitle`);
      if (titleEl) titleEl.textContent = lvl.title;
      if (subEl) subEl.textContent = lvl.subtitle;
    });
  }

  let svgUid = 0;

  function createScenePlaceholderSVG(styleKey) {
    const palettes = {
      "warm-horizon": { sky1: "#9AA29F", sky2: "#D1B598", hill1: "#6A5A4D", hill2: "#39332E", accent: "#C66343" },
      "urban-slate": { sky1: "#BCC4CC", sky2: "#99A2AB", hill1: "#586068", hill2: "#2B3035", accent: "#8C3D34" },
      "coastal-teal": { sky1: "#4D8A8C", sky2: "#97C2BE", hill1: "#D9DBD5", hill2: "#6F6459", accent: "#315D61" },
      "autumn-amber": { sky1: "#7D8752", sky2: "#B38E43", hill1: "#4A4A47", hill2: "#262523", accent: "#C4953B" },
      "alpine-moss": { sky1: "#4E5F4B", sky2: "#8B9C86", hill1: "#CFD6DC", hill2: "#79848E", accent: "#3B4A38" },
      "golden-dusk": { sky1: "#E5D3B3", sky2: "#BB8E62", hill1: "#524139", hill2: "#241E1C", accent: "#E7B46E" },
      "bazaar-dusk": { sky1: "#335469", sky2: "#D97F4E", hill1: "#2A2422", hill2: "#161312", accent: "#F2A154" },
      "morning-haze": { sky1: "#D8D2CA", sky2: "#B5AFA8", hill1: "#7A736C", hill2: "#4B4642", accent: "#9C8470" },
      "portrait-shade": { sky1: "#4A483E", sky2: "#686254", hill1: "#302D27", hill2: "#1D1B18", accent: "#8C7B65" },
      "monsoon-street": { sky1: "#C9C7C1", sky2: "#9B9891", hill1: "#595753", hill2: "#33322F", accent: "#7B7872" },
      "ridge-twilight": { sky1: "#E6C7B3", sky2: "#98A9A5", hill1: "#516462", hill2: "#253130", accent: "#435654" }
    };

    const p = palettes[styleKey] || palettes["warm-horizon"];
    const gradId = `g_${styleKey}_${++svgUid}`;
    const svg = `
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.sky1}" />
            <stop offset="58%" stop-color="${p.sky2}" />
            <stop offset="100%" stop-color="${p.hill1}" />
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#${gradId})" />
        <circle cx="295" cy="76" r="24" fill="${p.accent}" opacity="0.28" />
        <path d="M0 172 Q95 138 195 168 T400 154 L400 260 L0 260 Z" fill="${p.hill1}" opacity="0.72" />
        <path d="M0 205 Q130 176 250 198 T400 186 L400 260 L0 260 Z" fill="${p.hill2}" opacity="0.92" />
      </svg>
    `;
    const wrap = el("div", `scene-placeholder scene-${styleKey}`);
    wrap.innerHTML = svg;
    return wrap;
  }

  function createBeforeAfterSceneSVG(isFinal) {
    const skyTop = isFinal ? "#8DB2CE" : "#CFD3D6";
    const skyBot = isFinal ? "#D7E6F0" : "#DCE0E2";
    const mtnFar = isFinal ? "#5A6B7C" : "#9BA0A3";
    const mtnNear = isFinal ? "#2E3A46" : "#7F8386";
    const snow = isFinal ? "#F7FAFC" : "#DDE0E2";
    const valley = isFinal ? "#4B6933" : "#9A9D8F";
    const river = isFinal ? "#7BA7BD" : "#B4BAC0";
    const baGradId = `baSky_${isFinal ? "f" : "r"}_${++svgUid}`;

    return `
      <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${baGradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyTop}" />
            <stop offset="100%" stop-color="${skyBot}" />
          </linearGradient>
        </defs>
        <rect width="960" height="540" fill="url(#${baGradId})" />
        <path d="M0 280 L160 120 L310 215 L490 78 L680 185 L840 68 L960 170 L960 540 L0 540 Z" fill="${mtnFar}" />
        <path d="M160 120 L215 170 L185 178 L145 152 Z M490 78 L560 148 L512 162 L465 135 Z M840 68 L910 145 L855 156 L805 128 Z" fill="${snow}" opacity="0.92" />
        <path d="M0 245 L180 320 L420 420 L960 285 L960 540 L0 540 Z" fill="${mtnNear}" />
        <path d="M360 390 Q540 340 960 365 L960 540 L270 540 Z" fill="${valley}" />
        <path d="M475 375 C510 415 415 450 530 540 L575 540 C480 455 560 415 510 370 Z" fill="${river}" />
      </svg>
    `;
  }

  function attachHorizontalAssist(viewport, prevBtn, nextBtn) {
    if (!viewport) return;
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let dragged = false;

    viewport.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      isDown = true;
      dragged = false;
      startX = e.clientX;
      scrollStart = viewport.scrollLeft;
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        dragged = true;
        viewport.classList.add("is-dragging");
        viewport.scrollLeft = scrollStart - dx;
      }
    });

    const endDrag = () => {
      isDown = false;
      viewport.classList.remove("is-dragging");
      setTimeout(() => { dragged = false; }, 40);
    };
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("mouseleave", endDrag);

    viewport.addEventListener("click", (e) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    viewport.addEventListener("wheel", (e) => {
      const canScrollH = viewport.scrollWidth > viewport.clientWidth + 2;
      if (!canScrollH) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;
      const atStart = viewport.scrollLeft <= 1 && delta < 0;
      const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2 && delta > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        viewport.scrollLeft += delta;
      }
    }, { passive: false });

    const step = () => Math.max(240, Math.round(viewport.clientWidth * 0.65));
    prevBtn?.addEventListener("click", () => {
      sound.play("click");
      viewport.scrollBy({ left: -step(), behavior: REDUCED_MOTION ? "auto" : "smooth" });
    });
    nextBtn?.addEventListener("click", () => {
      sound.play("click");
      viewport.scrollBy({ left: step(), behavior: REDUCED_MOTION ? "auto" : "smooth" });
    });
  }

  function runPreloader() {
    const preloader = document.getElementById("preloader");
    const pctEl = document.getElementById("preloader-percent");
    if (!preloader || !pctEl) return;

    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + (REDUCED_MOTION ? 100 : 18));
      pctEl.textContent = `${String(pct).padStart(2, "0")}%`;
      if (pct < 100) setTimeout(step, 35);
      else {
        setTimeout(() => {
          preloader.classList.add("is-done");
          setTimeout(() => { preloader.hidden = true; }, 480);
        }, 120);
      }
    };
    step();
  }

  function startLandingTimecode() {
    const tcEl = document.getElementById("landing-tc");
    if (!tcEl) return;
    let frames = 95;
    setInterval(() => {
      if (state.mode !== "landing") return;
      frames = (frames + 1) % (24 * 3600);
      const ff = frames % 24;
      const totalSec = Math.floor(frames / 24);
      const ss = totalSec % 60;
      const mm = Math.floor(totalSec / 60) % 60;
      const hh = Math.floor(totalSec / 3600);
      tcEl.textContent = `TC ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;
    }, 1000 / 24);
  }

  function renderLevel1() {
    const rulerTicks = document.getElementById("nle-ruler-ticks");
    const tracksEl = document.getElementById("nle-tracks");
    const playhead = document.getElementById("nle-playhead");
    const inspectorTitle = document.getElementById("nle-inspector-title");
    const inspectorDesc = document.getElementById("nle-inspector-desc");
    const inspectorTrack = document.getElementById("nle-inspector-track");
    const inspectorDot = document.getElementById("nle-inspector-dot");
    const openToolBtn = document.getElementById("nle-open-tool-btn");

    if (!rulerTicks || !tracksEl) return;

    (SITE.skills?.timecodes || []).forEach((tc) => {
      const span = el("span", "nle-ruler-tick");
      span.textContent = tc;
      rulerTicks.appendChild(span);
    });

    const colorVarMap = {
      lavender: "var(--clip-lavender-dot)",
      ochre: "var(--clip-ochre-dot)",
      slate: "var(--clip-slate-dot)",
      sage: "var(--clip-sage-dot)",
      terracotta: "var(--clip-terracotta-dot)"
    };

    const hoverHint = SITE.skills?.hoverHint || "Click to see the work";
    const clips = SITE.skills?.clips || [];
    let activeClipId = SITE.skills?.defaultClipId || (clips[0] && clips[0].id);

    function selectClip(clip, emitSound = false) {
      if (!clip) return;
      activeClipId = clip.id;

      tracksEl.querySelectorAll(".nle-clip").forEach((btn) => {
        btn.classList.toggle("is-selected", btn.dataset.clipId === clip.id);
      });

      if (inspectorTitle) inspectorTitle.textContent = clip.label;
      if (inspectorDesc) inspectorDesc.textContent = clip.description;
      if (inspectorTrack) inspectorTrack.textContent = clip.track;
      if (inspectorDot) inspectorDot.style.background = colorVarMap[clip.retroColor] || "var(--text)";
      if (openToolBtn) openToolBtn.textContent = `${hoverHint} — ${clip.label} ↗`;

      if (playhead) {
        const centerPct = clip.startPct + clip.widthPct * 0.5;
        playhead.style.left = `${Math.max(6, Math.min(94, centerPct))}%`;
      }

      if (emitSound) sound.play("click");
    }

    if (openToolBtn) {
      openToolBtn.textContent = `${hoverHint} ↗`;
      openToolBtn.addEventListener("click", () => openToolPage(activeClipId));
    }

    (SITE.skills?.tracks || []).forEach((trackName) => {
      const row = el("div", "nle-track-row");
      const label = el("div", "nle-track-label");
      label.textContent = trackName;

      const lane = el("div", "nle-track-lane");

      clips
        .filter((c) => c.track === trackName)
        .forEach((clip) => {
          const btn = el("button", `nle-clip clip--${clip.retroColor || "slate"}`, {
            type: "button",
            "data-clip-id": clip.id,
            "aria-label": `${clip.label} on track ${clip.track}. ${hoverHint}`
          });
          btn.style.left = `${clip.startPct}%`;
          btn.style.width = `${clip.widthPct}%`;

          const tooltip = el("span", "nle-clip-tooltip", { "aria-hidden": "true" });
          tooltip.textContent = hoverHint;
          btn.appendChild(tooltip);

          const left = el("span", "nle-clip-left");
          const dot = el("span", "nle-clip-dot");
          const title = el("span", "nle-clip-title");
          title.textContent = clip.label;
          left.append(dot, title);
          btn.appendChild(left);

          const detail = el("span", "nle-clip-detail", { "aria-hidden": "true" });
          if (clip.detailType === "keyframes") {
            detail.innerHTML = `<i class="nle-kf-diamond"></i><i class="nle-kf-diamond"></i>`;
          } else if (clip.detailType === "waveform") {
            detail.innerHTML = `<svg class="nle-wave-svg" viewBox="0 0 80 18"><path d="M0 9 L6 4 L12 14 L18 6 L24 12 L30 3 L36 15 L42 7 L48 11 L54 5 L60 13 L66 7 L72 11 L80 9"/></svg>`;
          } else if (clip.detailType === "swatch") {
            detail.innerHTML = `<span class="nle-swatch-bars"><i style="background:#8DA792"></i><i style="background:#C2AE7E"></i><i style="background:#6B8494"></i></span>`;
          }
          btn.appendChild(detail);

          btn.addEventListener("mouseenter", () => selectClip(clip, true));
          btn.addEventListener("focus", () => selectClip(clip, true));
          btn.addEventListener("click", () => {
            selectClip(clip, false);
            openToolPage(clip.id);
          });

          lane.appendChild(btn);
        });

      row.append(label, lane);
      tracksEl.appendChild(row);
    });

    const initialClip = clips.find((c) => c.id === activeClipId) || clips[0];
    selectClip(initialClip, false);
  }

  const lazyVideoObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const vid = entry.target;
              if (!vid.src && vid.dataset.lazySrc) {
                vid.src = vid.dataset.lazySrc;
              }
              lazyVideoObserver.unobserve(vid);
            });
          },
          { rootMargin: "240px" }
        )
      : null;

  function createWorkCard(item, kind = "video", isCollage = false) {
    const orient = kind === "poster" ? "poster" : item.orientation === "vertical" ? "vertical" : "landscape";
    const cardClass = isCollage ? `collage-card collage-card--${orient}` : `reel-card reel-card--${orient}`;

    const card = el("button", cardClass, {
      type: "button",
      "aria-label": kind === "poster" ? `View ${item.title} (${item.category})` : `Watch ${item.title} (${item.duration || ""})`
    });

    const thumbWrap = el("div", "reel-thumb-wrap");

    if (kind === "poster") {
      if (item.imagePath) {
        thumbWrap.appendChild(el("img", "reel-media", { src: encodeURI(item.imagePath), alt: item.title, loading: "lazy" }));
      } else {
        thumbWrap.appendChild(createScenePlaceholderSVG(item.placeholderStyle));
      }
    } else if (item.videoPath) {
      const videoSrc = encodeURI(item.videoPath);
      const targetSrc = item.thumbnailPath ? videoSrc : `${videoSrc}#t=2.8`;
      const video = el("video", "reel-media", {
        muted: "",
        loop: "",
        playsinline: "",
        preload: "metadata",
        poster: item.thumbnailPath ? encodeURI(item.thumbnailPath) : ""
      });
      video.dataset.src = videoSrc;
      video.dataset.lazySrc = targetSrc;
      if (lazyVideoObserver) {
        lazyVideoObserver.observe(video);
      } else {
        video.src = targetSrc;
      }
      thumbWrap.appendChild(video);
    } else if (item.thumbnailPath) {
      thumbWrap.appendChild(el("img", "reel-media", { src: encodeURI(item.thumbnailPath), alt: item.title, loading: "lazy" }));
    } else {
      thumbWrap.appendChild(createScenePlaceholderSVG(item.placeholderStyle));
    }

    thumbWrap.appendChild(createHoverRedFrame());

    if (kind !== "poster" && item.orientation === "vertical") {
      const tag = el("span", "reel-orient-tag");
      tag.textContent = "9:16";
      thumbWrap.appendChild(tag);
    }

    const playBadge = el("span", "reel-play-badge", { "aria-hidden": "true" });
    playBadge.textContent = kind === "poster" ? "Inspect" : item.orientation === "vertical" ? "Play 9:16" : "Play 2.39:1";
    thumbWrap.appendChild(playBadge);

    const metaTop = el("div", "reel-meta-top");
    const title = el("span", "reel-title");
    title.textContent = item.title;
    const rightMeta = el("span", "reel-duration");
    rightMeta.textContent = kind === "poster" ? item.year || "" : item.duration || "";
    metaTop.append(title, rightMeta);

    const thumbVid = thumbWrap.querySelector("video");
    if (thumbVid && !item.duration) {
      thumbVid.addEventListener("loadedmetadata", () => {
        if (!Number.isFinite(thumbVid.duration) || thumbVid.duration <= 0) return;
        const mins = Math.floor(thumbVid.duration / 60);
        const secs = Math.floor(thumbVid.duration % 60);
        const formatted = `${mins}:${String(secs).padStart(2, "0")}`;
        item.duration = formatted;
        rightMeta.textContent = formatted;
      });
    }

    const category = el("span", "reel-category");
    category.textContent = item.category || "";

    card.append(thumbWrap, metaTop, category);

    card.addEventListener("mouseenter", () => {
      sound.play("whoosh");
      card.classList.add("is-previewing");
      const vid = thumbWrap.querySelector("video");
      if (vid) {
        if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
        vid.play().catch(() => {});
      }
    });

    card.addEventListener("mouseleave", () => {
      card.classList.remove("is-previewing");
      const vid = thumbWrap.querySelector("video");
      if (vid) {
        vid.pause();
        vid.currentTime = 0;
      }
    });

    card.addEventListener("click", () => openCinemaModal(item, kind));
    return card;
  }

  function renderToolPage(toolId, activeFilter = "All") {
    const portfolios = SITE.toolPortfolios || {};
    const tool = portfolios[toolId] || portfolios["premiere-pro"] || Object.values(portfolios)[0];
    if (!tool) return;

    state.activeToolId = tool.id;

    const switcher = document.getElementById("tool-switcher");
    const eyebrow = document.getElementById("tool-eyebrow");
    const title = document.getElementById("tool-title");
    const summary = document.getElementById("tool-summary");
    const filterBar = document.getElementById("tool-filter-bar");
    const grid = document.getElementById("tool-work-grid");

    if (eyebrow) eyebrow.textContent = tool.eyebrow || "";
    if (title) title.textContent = tool.name || "";
    if (summary) summary.textContent = tool.summary || "";

    if (switcher) {
      switcher.innerHTML = "";
      Object.values(portfolios).forEach((entry) => {
        const btn = el("button", `tool-tab-btn ${entry.id === tool.id ? "is-active" : ""}`, {
          type: "button",
          role: "tab",
          "aria-selected": entry.id === tool.id ? "true" : "false"
        });
        btn.textContent = entry.name;
        btn.addEventListener("click", () => {
          sound.play("click");
          renderToolPage(entry.id, "All");
        });
        switcher.appendChild(btn);
      });
    }

    if (filterBar) {
      filterBar.innerHTML = "";
      const tabs = tool.filterTabs || [];
      filterBar.hidden = tabs.length === 0;
      tabs.forEach((tab) => {
        const fBtn = el("button", `lens-filter-btn ${tab === activeFilter ? "is-active" : ""}`, { type: "button" });
        fBtn.textContent = tab;
        fBtn.addEventListener("click", () => {
          sound.play("click");
          renderToolPage(tool.id, tab);
        });
        filterBar.appendChild(fBtn);
      });
    }

    if (grid) {
      grid.innerHTML = "";
      grid.className = `tool-work-grid ${tool.kind === "poster" ? "tool-work-grid--posters" : ""}`;
      const filtered = (tool.items || []).filter(
        (item) => activeFilter === "All" || !item.filterTag || item.filterTag === activeFilter
      );
      filtered.forEach((item) => {
        const itemKind = item.kind || (item.imagePath && !item.videoPath ? "poster" : tool.kind || "video");
        grid.appendChild(createWorkCard(item, itemKind, false));
      });
    }
  }

  function openToolPage(toolId) {
    sound.play("whoosh");
    renderToolPage(toolId);
    showScreen("tool");
  }

  function orderCollageItems(list) {
    const horiz = list.filter((p) => p.orientation !== "vertical");
    const vert = list.filter((p) => p.orientation === "vertical");
    const out = [];
    let hi = 0;
    let vi = 0;
    while (hi < horiz.length || vi < vert.length) {
      for (let pair = 0; pair < 2; pair++) {
        if (hi < horiz.length) out.push(horiz[hi++]);
      }
      if (vi < vert.length) out.push(vert[vi++]);
    }
    return out;
  }

  function renderLevel2Collage() {
    const collage = document.getElementById("showreel-collage");
    const viewport = document.getElementById("showreel-viewport");
    const filterBar = document.getElementById("showreel-filter-bar");
    if (!collage || !viewport) return;

    const tabs = SITE.projectCategories || ["All", "Commercial", "Personal"];
    let activeTab = "All";

    function renderSubset(tab) {
      activeTab = tab;
      collage.innerHTML = "";
      const filtered = (SITE.projects || []).filter(
        (p) => tab === "All" || (p.section || "Commercial") === tab
      );
      orderCollageItems(filtered).forEach((project) => {
        collage.appendChild(createWorkCard(project, "video", true));
      });
      viewport.scrollLeft = 0;
    }

    if (filterBar) {
      filterBar.innerHTML = "";
      tabs.forEach((tab) => {
        const btn = el("button", `lens-filter-btn ${tab === activeTab ? "is-active" : ""}`, {
          type: "button",
          role: "tab",
          "aria-selected": tab === activeTab ? "true" : "false"
        });
        btn.textContent = tab;
        btn.addEventListener("click", () => {
          sound.play("click");
          filterBar.querySelectorAll(".lens-filter-btn").forEach((b) => {
            b.classList.remove("is-active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("is-active");
          btn.setAttribute("aria-selected", "true");
          renderSubset(tab);
        });
        filterBar.appendChild(btn);
      });
    }

    renderSubset("All");

    attachHorizontalAssist(
      viewport,
      document.getElementById("showreel-prev-btn"),
      document.getElementById("showreel-next-btn")
    );
  }

  function openCinemaModal(item, kind = "video") {
    const modal = document.getElementById("cinema-modal");
    const shell = document.getElementById("cinema-shell");
    const catEl = document.getElementById("cinema-category");
    const titleEl = document.getElementById("cinema-title");
    const durEl = document.getElementById("cinema-duration");
    const videoEl = document.getElementById("cinema-video");
    const posterImg = document.getElementById("cinema-poster-img");
    const placeholderEl = document.getElementById("cinema-placeholder");
    const scopeTag = document.getElementById("cinema-scope-tag");
    const phTitle = document.getElementById("cinema-placeholder-title");
    const phNotes = document.getElementById("cinema-placeholder-notes");

    if (!modal || !shell) return;
    sound.play("click");

    const isPoster = kind === "poster";
    const isVertical = !isPoster && item.orientation === "vertical";

    shell.classList.toggle("is-vertical", isVertical);
    shell.classList.toggle("is-poster", isPoster);

    catEl.textContent = item.category || "";
    titleEl.textContent = item.title || "";
    durEl.textContent = isPoster ? item.year || "" : item.duration || "";

    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.hidden = true;
    posterImg.removeAttribute("src");
    posterImg.hidden = true;

    if (isPoster && item.imagePath) {
      posterImg.src = encodeURI(item.imagePath);
      posterImg.alt = item.title || "Poster artwork";
      posterImg.hidden = false;
      placeholderEl.hidden = true;
    } else if (!isPoster && item.videoPath) {
      videoEl.src = encodeURI(item.videoPath);
      videoEl.hidden = false;
      placeholderEl.hidden = true;
      videoEl.play().catch(() => {});
    } else {
      placeholderEl.hidden = false;
      scopeTag.textContent = isPoster ? "Poster & Illustration Plate" : isVertical ? "9:16 Vertical Reel Preview" : "2.39:1 Anamorphic Preview";
      phTitle.textContent = item.title || "";
      phNotes.textContent = item.notes || `${item.category || ""} · ${item.duration || ""}`;
    }

    modal.hidden = false;
    document.getElementById("cinema-close-btn")?.focus();
  }

  function closeCinemaModal() {
    const modal = document.getElementById("cinema-modal");
    const videoEl = document.getElementById("cinema-video");
    if (!modal || modal.hidden) return;
    if (videoEl) {
      videoEl.pause();
      videoEl.currentTime = 0;
      videoEl.removeAttribute("src");
    }
    modal.hidden = true;
    sound.play("click");
  }

  function initCompareSlider(stageEl, rawLayer, finalLayer, dividerEl, rawBadge, finalBadge) {
    const ba = SITE.beforeAfter || {};
    if (rawBadge) rawBadge.textContent = ba.rawLabel || "Raw";
    if (finalBadge) finalBadge.textContent = ba.finalLabel || "Final";

    if (ba.finalImage) finalLayer.innerHTML = `<img src="${encodeURI(ba.finalImage)}" alt="Final colour grade" loading="lazy" />`;
    else finalLayer.innerHTML = createBeforeAfterSceneSVG(true);

    if (ba.rawImage) {
      const simClass = ba.rawSimulated ? "is-raw-simulated" : "";
      rawLayer.innerHTML = `<img src="${encodeURI(ba.rawImage)}" class="${simClass}" alt="Raw ungraded footage" loading="lazy" />`;
    } else rawLayer.innerHTML = createBeforeAfterSceneSVG(false);

    let pct = 50;
    let dragging = false;

    function updatePct(nextPct, emitCenterClick = true) {
      const clamped = Math.max(2, Math.min(98, nextPct));
      if (emitCenterClick && ((pct < 50 && clamped >= 50) || (pct > 50 && clamped <= 50))) sound.play("click");
      pct = clamped;
      rawLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      dividerEl.style.left = `${pct}%`;
      stageEl.setAttribute("aria-valuenow", String(Math.round(pct)));
    }

    function updateFromClientX(clientX) {
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width) return;
      updatePct(((clientX - rect.left) / rect.width) * 100, true);
    }

    stageEl.addEventListener("pointerdown", (e) => {
      dragging = true;
      stageEl.setPointerCapture?.(e.pointerId);
      updateFromClientX(e.clientX);
    });
    stageEl.addEventListener("pointermove", (e) => { if (dragging) updateFromClientX(e.clientX); });
    const stopDrag = () => { dragging = false; };
    stageEl.addEventListener("pointerup", stopDrag);
    stageEl.addEventListener("pointercancel", stopDrag);
    stageEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); updatePct(pct - 4, true); }
      else if (e.key === "ArrowRight") { e.preventDefault(); updatePct(pct + 4, true); }
    });
    updatePct(50, false);
  }

  function renderLevel3() {
    const stage = document.getElementById("compare-stage");
    const raw = document.getElementById("compare-raw");
    const fin = document.getElementById("compare-final");
    const div = document.getElementById("compare-divider");
    const rawBadge = document.getElementById("compare-raw-label");
    const finBadge = document.getElementById("compare-final-label");
    const cap = document.getElementById("compare-caption");
    const hint = document.getElementById("compare-hint");
    if (cap) cap.textContent = SITE.beforeAfter?.caption || "";
    if (hint) hint.textContent = SITE.beforeAfter?.hint || "Drag the handle";
    if (stage && raw && fin && div) initCompareSlider(stage, raw, fin, div, rawBadge, finBadge);
  }

  let lightboxList = [];
  let lightboxIndex = 0;

  function renderLightboxItem() {
    const photo = lightboxList[lightboxIndex];
    if (!photo) return;
    const catEl = document.getElementById("lightbox-category");
    const titleEl = document.getElementById("lightbox-title");
    const exifEl = document.getElementById("lightbox-exif");
    const imgEl = document.getElementById("lightbox-img");
    if (catEl) catEl.textContent = photo.category || "Photography";
    if (titleEl) titleEl.textContent = photo.title || "";
    if (exifEl && photo.exif) {
      exifEl.textContent = `${photo.exif.lens} · ${photo.exif.aperture} · ${photo.exif.iso} · ${photo.exif.location}`;
    }
    if (imgEl) {
      imgEl.src = photo.imagePath ? encodeURI(photo.imagePath) : "";
      imgEl.alt = photo.title || "Photograph";
    }
  }

  function openPhotoLightbox(photo, list) {
    const modal = document.getElementById("photo-lightbox");
    if (!modal || !photo.imagePath) return;
    lightboxList = Array.isArray(list) && list.length ? list : [photo];
    lightboxIndex = Math.max(0, lightboxList.indexOf(photo));
    sound.play("click");
    renderLightboxItem();
    modal.hidden = false;
    document.getElementById("lightbox-close-btn")?.focus();
  }

  function closePhotoLightbox() {
    const modal = document.getElementById("photo-lightbox");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    sound.play("click");
  }

  function createLensTile(photo, listRef = [], idx = 0) {
    const btn = el("button", `lens-tile lens-tile--${photo.aspect || "medium"}`, {
      type: "button",
      "aria-label": `${photo.title} — ${photo.exif.lens}, ${photo.exif.aperture}, ${photo.exif.iso}, ${photo.exif.location}. Click to inspect`
    });

    if (photo.imagePath) {
      btn.appendChild(el("img", "lens-media", {
        src: encodeURI(photo.imagePath),
        alt: photo.title,
        loading: idx < 28 ? "eager" : "lazy",
        decoding: idx < 20 ? "sync" : "async"
      }));
    } else {
      const scene = createScenePlaceholderSVG(photo.placeholderStyle);
      scene.classList.add("lens-media");
      btn.appendChild(scene);
    }

    const exif = el("span", "lens-exif");
    const top = el("span", "lens-exif-top");
    const t = el("span", "lens-exif-title");
    t.textContent = photo.title;
    const hint = el("span", "lens-ig-hint");
    hint.textContent = "Inspect";
    top.append(t, hint);

    const m = el("span", "lens-exif-meta");
    m.textContent = `${photo.exif.lens} · ${photo.exif.aperture} · ${photo.exif.iso} · ${photo.exif.location}`;
    exif.append(top, m);
    btn.appendChild(exif);

    btn.addEventListener("mouseenter", () => sound.play("shutter"));
    btn.addEventListener("click", () => openPhotoLightbox(photo, listRef));
    return btn;
  }

  function renderLevel4() {
    const strip = document.getElementById("lens-strip");
    const viewport = document.getElementById("lens-viewport");
    const filterBar = document.getElementById("lens-filter-bar");
    const zoomStage = document.getElementById("lens-zoom-stage");
    const zoomBtn = document.getElementById("lens-zoom-btn");
    const railTrack = document.getElementById("lens-rail-track");
    const railThumb = document.getElementById("lens-rail-thumb");
    if (!strip || !viewport) return;

    const categories = SITE.photoCategories || ["All"];
    let activeCat = "All";

    function syncRailThumb() {
      if (!railThumb) return;
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      if (maxScroll <= 2) {
        railThumb.style.width = "100%";
        railThumb.style.left = "0%";
        return;
      }
      const ratio = viewport.clientWidth / viewport.scrollWidth;
      const thumbPct = Math.max(18, Math.min(60, Math.round(ratio * 100)));
      const scrollRatio = viewport.scrollLeft / maxScroll;
      railThumb.style.width = `${thumbPct}%`;
      railThumb.style.left = `${scrollRatio * (100 - thumbPct)}%`;
    }

    function renderPhotos(category) {
      activeCat = category;
      strip.innerHTML = "";
      const list = (SITE.photos || []).filter((p) => category === "All" || p.category === category);
      list.forEach((photo, idx) => strip.appendChild(createLensTile(photo, list, idx)));
      viewport.scrollLeft = 0;
      requestAnimationFrame(syncRailThumb);
    }

    if (filterBar) {
      categories.forEach((cat) => {
        const btn = el("button", `lens-filter-btn ${cat === activeCat ? "is-active" : ""}`, {
          type: "button",
          role: "tab",
          "aria-selected": cat === activeCat ? "true" : "false"
        });
        btn.textContent = cat;
        btn.addEventListener("click", () => {
          sound.play("click");
          filterBar.querySelectorAll(".lens-filter-btn").forEach((b) => {
            b.classList.remove("is-active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("is-active");
          btn.setAttribute("aria-selected", "true");
          renderPhotos(cat);
        });
        filterBar.appendChild(btn);
      });
    }

    renderPhotos("All");
    attachHorizontalAssist(viewport, document.getElementById("lens-prev-btn"), document.getElementById("lens-next-btn"));
    viewport.addEventListener("scroll", syncRailThumb, { passive: true });
    window.addEventListener("resize", syncRailThumb);

    if (railTrack) {
      railTrack.addEventListener("click", (e) => {
        const rect = railTrack.getBoundingClientRect();
        if (!rect.width) return;
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        viewport.scrollTo({ left: pct * maxScroll, behavior: REDUCED_MOTION ? "auto" : "smooth" });
        sound.play("click");
      });
    }

    if (zoomBtn && zoomStage) {
      let zoomedIn = true;
      const syncZoomBtn = () => {
        zoomStage.classList.toggle("is-zoomed-out", !zoomedIn);
        zoomBtn.setAttribute("aria-pressed", zoomedIn ? "true" : "false");
        zoomBtn.textContent = zoomedIn ? "Zoom out" : "Zoom in";
      };
      zoomBtn.addEventListener("click", () => {
        zoomedIn = !zoomedIn;
        sound.play("whoosh");
        syncZoomBtn();
      });
      syncZoomBtn();
    }
  }

  function triggerLevel4ZoomIntro() {
    if (state.level4ZoomIntroPlayed || REDUCED_MOTION) return;
    state.level4ZoomIntroPlayed = true;
    const zoomStage = document.getElementById("lens-zoom-stage");
    const zoomBtn = document.getElementById("lens-zoom-btn");
    if (!zoomStage) return;
    zoomStage.classList.add("is-zoomed-out");
    setTimeout(() => {
      zoomStage.classList.remove("is-zoomed-out");
      if (zoomBtn) {
        zoomBtn.setAttribute("aria-pressed", "true");
        zoomBtn.textContent = "Zoom out";
      }
    }, 360);
  }

  function buildContactButtons(container) {
    if (!container) return;
    const c = SITE.contact || {};
    const mailHref = `mailto:${c.email || "redstellarcreatives@gmail.com"}?subject=${encodeURIComponent(c.emailSubject || "Project inquiry")}`;

    const primary = el("a", "pill-btn pill-btn--primary", { href: mailHref });
    primary.innerHTML = `${c.primaryCtaLabel || "Let's work together"} <span aria-hidden="true">&#8599;</span>`;

    const emailLink = el("a", "pill-btn", { href: mailHref });
    emailLink.textContent = c.emailLabel || "Email";
    emailLink.addEventListener("click", () => { sound.play("click"); });

    const phoneLink = el("a", "pill-btn", { href: c.phoneHref || `tel:${c.phone || "9359294533"}` });
    phoneLink.textContent = c.phoneLabel || c.phone || "+91 93592 94533";

    const igLink = el("a", "pill-btn", {
      href: c.instagramUrl || "https://www.instagram.com/the.asteroid_?obrf=MTB3aTN5dGVhcjNweA==",
      target: "_blank",
      rel: "noopener noreferrer"
    });
    igLink.textContent = c.instagramLabel || "Instagram";

    const bookLink = el("a", "pill-btn", { href: c.bookingUrl || "#", target: "_blank", rel: "noopener noreferrer" });
    bookLink.textContent = c.bookingLabel || "Book a call";

    container.append(primary, emailLink, phoneLink, igLink, bookLink);
  }

  function renderLevel5() {
    const linesWrap = document.getElementById("story-lines");
    const tagsWrap = document.getElementById("story-tags");
    const ctaWrap = document.getElementById("story-cta-row");
    if (!linesWrap || !tagsWrap) return;

    (SITE.story?.lines || []).forEach((txt) => {
      const p = el("p", "story-line");
      p.dataset.fullText = txt;
      if (REDUCED_MOTION) { p.textContent = txt; p.classList.add("is-final"); }
      linesWrap.appendChild(p);
    });

    (SITE.story?.achievements || []).forEach((tag) => {
      const pill = el("span", "story-tag");
      pill.textContent = tag;
      if (REDUCED_MOTION) pill.classList.add("is-lit");
      tagsWrap.appendChild(pill);
    });

    buildContactButtons(ctaWrap);
  }

  function triggerLevel5Sequence() {
    if (state.level5Played || REDUCED_MOTION) return;
    state.level5Played = true;
    const lineNodes = Array.from(document.querySelectorAll("#story-lines .story-line"));
    const tagNodes = Array.from(document.querySelectorAll("#story-tags .story-tag"));
    let lineIdx = 0;

    function typeNextLine() {
      if (lineIdx >= lineNodes.length) {
        if (lineNodes.length) {
          lineNodes.forEach((n) => n.classList.remove("is-active"));
          lineNodes[lineNodes.length - 1].classList.add("is-final");
        }
        tagNodes.forEach((tag, i) => {
          setTimeout(() => {
            tag.classList.add("is-lit");
            if (i === 0) sound.play("chime");
          }, i * 160);
        });
        return;
      }

      const node = lineNodes[lineIdx];
      const text = node.dataset.fullText || "";
      lineNodes.forEach((n) => n.classList.remove("is-active"));
      node.classList.add("is-active");

      let charIdx = 0;
      const timer = setInterval(() => {
        charIdx += 5;
        node.textContent = text.slice(0, charIdx);
        if (charIdx % 15 === 0) sound.play("typeTick");
        if (charIdx >= text.length) {
          clearInterval(timer);
          node.textContent = text;
          lineIdx += 1;
          setTimeout(typeNextLine, 140);
        }
      }, 18);
    }

    typeNextLine();
  }

  function renderWrap() {
    const summaryEl = document.getElementById("wrap-summary");
    const tableTitleEl = document.getElementById("wrap-table-title");
    const capWrap = document.getElementById("wrap-capabilities");
    const ctaWrap = document.getElementById("wrap-cta-row");
    const replayBtn = document.getElementById("replay-btn");

    if (summaryEl) summaryEl.textContent = SITE.wrap?.summary || "";
    if (tableTitleEl) tableTitleEl.textContent = SITE.wrap?.capabilitiesTitle || "What I bring to a project";
    if (replayBtn) replayBtn.textContent = SITE.wrap?.replayLabel || "Replay from the top";

    const buildCaps = (target) => {
      if (!target) return;
      (SITE.wrap?.capabilities || []).forEach((item) => {
        const row = el("div", "cap-row");
        const cat = el("span", "cap-cat");
        cat.textContent = item.category;
        const tool = el("span", "cap-tool");
        tool.textContent = item.tool;
        row.append(cat, tool);
        target.appendChild(row);
      });
    };

    buildCaps(capWrap);
    buildCaps(document.getElementById("std-capabilities"));
    buildContactButtons(ctaWrap);
    updateFrameCounters();
  }

  function showToast(msg) {
    const toast = document.getElementById("frame-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => { toast.hidden = true; }, 2400);
  }

  function updateFrameCounters() {
    const total = (SITE.collectibles || []).length || 5;
    const count = state.collectedFrames.size;

    const hudText = document.getElementById("hud-frames-text");
    if (hudText) hudText.textContent = `${count} of ${total} cues`;

    const slotsWrap = document.getElementById("wrap-frame-slots");
    if (slotsWrap) {
      slotsWrap.innerHTML = "";
      for (let i = 0; i < total; i++) {
        slotsWrap.appendChild(el("span", `wrap-frame-slot ${i < count ? "is-found" : ""}`));
      }
    }

    const wrapCopy = document.getElementById("wrap-frames-copy");
    const badge = document.getElementById("wrap-badge");
    const badgeText = document.getElementById("wrap-badge-text");

    if (wrapCopy) {
      wrapCopy.textContent = count === total ? `You found all ${total} of ${total} cues. Sharp eye.` : `You found ${count} of ${total} cues. They're still out there.`;
    }
    if (badge) badge.classList.toggle("is-complete", count === total);
    if (badgeText) badgeText.textContent = count === total ? `${count}/${total} cues. Full cut unlocked` : `${count}/${total} cues. Keep looking`;
  }

  function renderCollectibles() {
    const anchorMap = {
      "timeline-top-right": document.getElementById("collectible-anchor-1"),
      "level2-aside-bottom": document.getElementById("collectible-anchor-2"),
      "compare-top-edge": document.getElementById("collectible-anchor-3"),
      "lens-header-cue": document.getElementById("collectible-anchor-4"),
      "level5-eyebrow": document.getElementById("collectible-anchor-5")
    };

    const cueSvg = `
      <svg viewBox="0 0 18 16" width="13" height="12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M2 6h14v8H2z"></path>
        <path d="M2 6L5 2l3 4M8 6l3-4 3 4"></path>
      </svg>
    `;

    (SITE.collectibles || []).forEach((item) => {
      const host = anchorMap[item.anchor];
      if (!host) return;

      const btn = el("button", "collectible-cue", {
        type: "button",
        "aria-label": `Collect ${item.label}`,
        title: item.label
      });
      btn.innerHTML = cueSvg;

      Object.entries(item.position || {}).forEach(([prop, val]) => { btn.style[prop] = val; });

      if (state.collectedFrames.has(item.id)) {
        btn.classList.add("is-collected");
        btn.setAttribute("aria-pressed", "true");
      }

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.collectedFrames.has(item.id)) return;
        state.collectedFrames.add(item.id);
        saveCollectedFrames();
        btn.classList.add("is-collected");
        btn.setAttribute("aria-pressed", "true");
        sound.play("chime");
        updateFrameCounters();

        const hudPill = document.getElementById("hud-frames-pill");
        if (hudPill) {
          hudPill.classList.add("is-bumped");
          setTimeout(() => hudPill.classList.remove("is-bumped"), 450);
        }

        const total = (SITE.collectibles || []).length || 5;
        showToast(`${item.label} snapped · ${state.collectedFrames.size} of ${total}`);
      });

      host.appendChild(btn);
    });
  }

  function renderBottomHUD() {
    const nav = document.getElementById("bottom-nav-pill");
    const ticks = document.getElementById("timeline-ticks");
    if (!nav || !ticks) return;

    const levels = SITE.levels || [];
    levels.forEach((lvl, idx) => {
      if (lvl.id !== "wrap") {
        const btn = el("button", `nav-step-btn ${idx === 0 ? "is-active" : ""}`, {
          type: "button",
          "data-level-target": String(idx)
        });
        btn.innerHTML = `<span class="nav-step-num">${lvl.number}</span><span>${lvl.shortLabel}</span>`;
        btn.addEventListener("click", () => jumpToLevel(idx));
        nav.appendChild(btn);
      }

      const tick = el("span", "timeline-tick-label");
      tick.textContent = lvl.id === "wrap" ? "Wrap" : `0${lvl.number}`;
      tick.style.left = `${(idx / Math.max(1, levels.length - 1)) * 100}%`;
      ticks.appendChild(tick);
    });
  }

  function jumpToLevel(idx) {
    const scroller = document.getElementById("experience-scroller");
    const sections = scroller ? scroller.querySelectorAll(".level-section") : [];
    const target = sections[idx];
    if (!target || !scroller) return;
    sound.play("whoosh");
    target.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth" });
  }

  function formatScrubTimecode(progress) {
    const totalFrames = Math.round(progress * 120 * 24);
    const ff = totalFrames % 24;
    const totalSec = Math.floor(totalFrames / 24);
    const ss = totalSec % 60;
    const mm = Math.floor(totalSec / 60);
    return `00:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;
  }

  function updateActiveLevelUI(idx, scrollProgress) {
    state.activeLevelIdx = idx;
    const levels = SITE.levels || [];
    const lvl = levels[idx] || levels[0];
    if (!lvl) return;

    const hudText = document.getElementById("hud-level-text");
    if (hudText) {
      hudText.textContent = lvl.id === "wrap" ? "Wrap. Experience complete" : `Level ${lvl.number} of 5: ${lvl.title}`;
    }

    document.querySelectorAll(".nav-step-btn").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.levelTarget) === idx);
    });

    const playhead = document.getElementById("timeline-playhead");
    const tcEl = document.getElementById("timeline-current-tc");
    const track = document.getElementById("timeline-track");
    const pct = Math.max(0, Math.min(1, scrollProgress));
    if (playhead) playhead.style.left = `${pct * 100}%`;
    if (tcEl) tcEl.textContent = formatScrubTimecode(pct);
    if (track) track.setAttribute("aria-valuenow", String(Math.round(pct * 100)));

    if (lvl.id === "level-4") triggerLevel4ZoomIntro();
    else if (lvl.id === "level-5") triggerLevel5Sequence();
  }

  function setupScrollAndScrubber() {
    const scroller = document.getElementById("experience-scroller");
    const track = document.getElementById("timeline-track");
    if (!scroller) return;

    const sections = Array.from(scroller.querySelectorAll(".level-section"));

    scroller.addEventListener("scroll", () => {
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      const progress = maxScroll > 0 ? scroller.scrollTop / maxScroll : 0;
      let closestIdx = 0;
      let minDist = Infinity;
      sections.forEach((sec, i) => {
        const dist = Math.abs(sec.offsetTop - scroller.scrollTop);
        if (dist < minDist) { minDist = dist; closestIdx = i; }
      });
      updateActiveLevelUI(closestIdx, progress);
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const l4 = document.getElementById("level-4");
      const l5 = document.getElementById("level-5");
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            if (e.target.id === "level-4") triggerLevel4ZoomIntro();
            if (e.target.id === "level-5") triggerLevel5Sequence();
          });
        },
        { root: scroller, threshold: 0.45 }
      );
      if (l4) obs.observe(l4);
      if (l5) obs.observe(l5);
    }

    if (track) {
      let scrubbing = false;
      const scrubTo = (clientX) => {
        const rect = track.getBoundingClientRect();
        if (!rect.width) return;
        const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const maxScroll = scroller.scrollHeight - scroller.clientHeight;
        scroller.scrollTo({ top: pct * maxScroll, behavior: "auto" });
      };
      track.addEventListener("pointerdown", (e) => { scrubbing = true; track.setPointerCapture?.(e.pointerId); scrubTo(e.clientX); sound.play("click"); });
      track.addEventListener("pointermove", (e) => { if (scrubbing) scrubTo(e.clientX); });
      const stopScrub = () => { scrubbing = false; };
      track.addEventListener("pointerup", stopScrub);
      track.addEventListener("pointercancel", stopScrub);
      track.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); jumpToLevel(Math.min(sections.length - 1, state.activeLevelIdx + 1)); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); jumpToLevel(Math.max(0, state.activeLevelIdx - 1)); }
      });
    }
  }

  function showScreen(mode) {
    state.mode = mode;
    document.getElementById("landing-screen").hidden = mode !== "landing";
    document.getElementById("experience-screen").hidden = mode !== "experience";
    document.getElementById("standard-work-screen").hidden = mode !== "standard";
    document.getElementById("tool-work-screen").hidden = mode !== "tool";

    if (mode === "experience") {
      const scroller = document.getElementById("experience-scroller");
      if (scroller) scroller.scrollTo({ top: 0, behavior: "auto" });
      updateActiveLevelUI(0, 0);
    } else if (mode === "standard" || mode === "tool") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function enterExperience() {
    sound.setEnabled(true, true);
    sound.play("clapper");
    sound.play("bassHit");

    const cut = document.getElementById("intro-cut");
    const words = document.getElementById("intro-words");
    if (REDUCED_MOTION || !cut) { showScreen("experience"); return; }

    cut.hidden = false;
    if (typeof window.gsap !== "undefined") {
      window.gsap.killTweensOf([cut, words]);
      window.gsap.set(cut, { opacity: 0 });
      window.gsap.set(words, { opacity: 0, y: 8 });
      const tl = window.gsap.timeline();
      tl.to(cut, { opacity: 1, duration: 0.28, ease: "power2.out" })
        .to(words, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, "-=0.05")
        .add(() => showScreen("experience"), "+=0.45")
        .to(cut, { opacity: 0, duration: 0.45, ease: "power2.inOut", onComplete: () => { cut.hidden = true; } });
    } else {
      cut.style.opacity = "1";
      setTimeout(() => { showScreen("experience"); cut.style.opacity = "0"; cut.hidden = true; }, 1350);
    }
  }

  function renderStandardWorkPage() {
    buildContactButtons(document.getElementById("std-cta-top"));

    const stdComm = document.getElementById("std-commercial-grid");
    const stdPers = document.getElementById("std-personal-grid");
    const allProjects = SITE.projects || [];
    if (stdComm) {
      allProjects
        .filter((p) => (p.section || "Commercial") === "Commercial")
        .forEach((project) => stdComm.appendChild(createWorkCard(project, "video", false)));
    }
    if (stdPers) {
      allProjects
        .filter((p) => p.section === "Personal")
        .forEach((project) => stdPers.appendChild(createWorkCard(project, "video", false)));
    }

    const stdLens = document.getElementById("std-lens-grid");
    if (stdLens) {
      const allPhotos = SITE.photos || [];
      allPhotos.forEach((photo, idx) => stdLens.appendChild(createLensTile(photo, allPhotos, idx)));
    }

    const slot = document.getElementById("std-compare-slot");
    if (slot) {
      slot.innerHTML = `
        <div class="compare-wrapper">
          <div id="std-compare-stage" class="compare-stage" role="slider" tabindex="0" aria-label="Compare raw footage and final colour grade" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
            <div class="compare-layer compare-layer--final" id="std-compare-final"></div>
            <div class="compare-layer compare-layer--raw" id="std-compare-raw"></div>
            <span class="compare-badge compare-badge--raw" id="std-compare-raw-label">Raw</span>
            <span class="compare-badge compare-badge--final" id="std-compare-final-label">Final</span>
            <div class="compare-divider" id="std-compare-divider"><div class="compare-handle" aria-hidden="true">&#8249;&#8250;</div></div>
          </div>
          <div class="compare-meta">
            <p class="compare-caption">${SITE.beforeAfter?.caption || ""}</p>
            <span class="compare-hint">${SITE.beforeAfter?.hint || "Drag the handle"}</span>
          </div>
        </div>
      `;
      initCompareSlider(
        document.getElementById("std-compare-stage"),
        document.getElementById("std-compare-raw"),
        document.getElementById("std-compare-final"),
        document.getElementById("std-compare-divider"),
        document.getElementById("std-compare-raw-label"),
        document.getElementById("std-compare-final-label")
      );
    }
  }

  function setupSocialRail() {
    const c = SITE.contact || {};
    const wireSocial = (id, url, label) => {
      const link = document.getElementById(id);
      if (!link) return;
      if (url) {
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else {
        link.removeAttribute("target");
        link.addEventListener("click", (e) => {
          e.preventDefault();
          sound.play("click");
          showToast(`${label} link pending — add your URL in data.js`);
        });
      }
    };
    wireSocial("social-ig", c.instagramUrl, "Instagram");
    wireSocial("social-li", c.linkedinUrl, "LinkedIn");
    wireSocial("social-be", c.behanceUrl, "Behance");
  }

  function init() {
    runPreloader();
    bindStaticCopy();
    setupSocialRail();
    syncSoundButtons(sound.enabled);
    startLandingTimecode();

    renderLevel1();
    renderLevel2Collage();
    renderLevel3();
    renderLevel4();
    renderLevel5();
    renderWrap();
    renderCollectibles();
    renderBottomHUD();
    setupScrollAndScrubber();
    renderStandardWorkPage();

    const unlockAudio = () => {
      if (sound.enabled) sound.ensureContext();
    };
    document.addEventListener("pointerdown", unlockAudio, { capture: true, passive: true });
    document.addEventListener("keydown", unlockAudio, { capture: true, passive: true });

    const hoverSelectors = [
      ".pill-btn",
      ".nav-pill",
      ".collage-filter-btn",
      ".lens-filter-btn",
      ".tool-tab-btn",
      ".social-rail-btn",
      ".nle-inspect-btn",
      ".sound-toggle",
      ".vf-home-btn",
      ".collage-arrow-btn",
      ".lens-arrow-btn",
      ".collectible-cue",
      ".story-tag.is-lit",
      "#skip-to-work-btn",
      "#switch-to-experience-btn",
      "#replay-btn",
      "#tool-back-btn",
      "#cinema-close-btn",
      "#lightbox-close-btn",
      "#lightbox-prev-btn",
      "#lightbox-next-btn"
    ].join(", ");

    let lastHoverTick = 0;
    document.addEventListener("pointerover", (e) => {
      const target = e.target && e.target.closest ? e.target.closest(hoverSelectors) : null;
      if (!target) return;
      if (e.relatedTarget && target.contains(e.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHoverTick < 45) return;
      lastHoverTick = now;
      sound.play("softTick");
    });

    let lastTimelineTick = 0;
    let lastTimelineStep = -1;
    document.querySelectorAll(".timeline-track, .collage-rail-track, .lens-rail-track").forEach((bar) => {
      bar.addEventListener("mouseenter", () => sound.play("softTick"));
      bar.addEventListener("mousemove", (e) => {
        const rect = bar.getBoundingClientRect();
        if (!rect.width) return;
        const step = Math.floor(((e.clientX - rect.left) / rect.width) * 14);
        const now = performance.now();
        if (step !== lastTimelineStep && now - lastTimelineTick > 75) {
          lastTimelineStep = step;
          lastTimelineTick = now;
          sound.play("softTick");
        }
      });
    });

    document.querySelectorAll("[data-sound-toggle]").forEach((btn) => btn.addEventListener("click", () => sound.toggle()));
    document.getElementById("enter-experience-btn")?.addEventListener("click", enterExperience);
    document.getElementById("skip-to-work-btn")?.addEventListener("click", () => { sound.play("click"); showScreen("standard"); });
    document.getElementById("hud-home-btn")?.addEventListener("click", () => { sound.play("click"); showScreen("landing"); });
    document.getElementById("std-home-btn")?.addEventListener("click", () => { sound.play("click"); showScreen("landing"); });
    document.getElementById("tool-back-btn")?.addEventListener("click", () => { sound.play("click"); showScreen("experience"); jumpToLevel(0); });
    document.getElementById("switch-to-experience-btn")?.addEventListener("click", enterExperience);
    document.getElementById("replay-btn")?.addEventListener("click", () => jumpToLevel(0));
    document.getElementById("cinema-close-btn")?.addEventListener("click", closeCinemaModal);
    document.getElementById("cinema-backdrop")?.addEventListener("click", closeCinemaModal);

    document.getElementById("lightbox-close-btn")?.addEventListener("click", closePhotoLightbox);
    document.getElementById("lightbox-backdrop")?.addEventListener("click", closePhotoLightbox);
    document.getElementById("lightbox-prev-btn")?.addEventListener("click", () => {
      if (!lightboxList.length) return;
      lightboxIndex = (lightboxIndex - 1 + lightboxList.length) % lightboxList.length;
      sound.play("click");
      renderLightboxItem();
    });
    document.getElementById("lightbox-next-btn")?.addEventListener("click", () => {
      if (!lightboxList.length) return;
      lightboxIndex = (lightboxIndex + 1) % lightboxList.length;
      sound.play("click");
      renderLightboxItem();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCinemaModal();
        closePhotoLightbox();
      } else if (!document.getElementById("photo-lightbox")?.hidden) {
        if (e.key === "ArrowLeft") document.getElementById("lightbox-prev-btn")?.click();
        else if (e.key === "ArrowRight") document.getElementById("lightbox-next-btn")?.click();
      }
    });

    initHexCursor();

    const hash = window.location.hash;
    if (hash === "#work") showScreen("standard");
    else if (hash.startsWith("#tool/")) {
      renderToolPage(hash.slice("#tool/".length));
      showScreen("tool");
    } else if (hash) {
      const targetIdx = (SITE.levels || []).findIndex((l) => `#${l.id}` === hash);
      if (targetIdx >= 0) {
        showScreen("experience");
        setTimeout(() => jumpToLevel(targetIdx), 60);
      }
    }
  }

  function initHexCursor() {
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return;
    const allowTrail = !REDUCED_MOTION;
    const canvas = document.getElementById("hex-cursor-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    document.body.classList.add("has-hex-cursor");

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let mx = -200;
    let my = -200;
    let curX = -200;
    let curY = -200;
    let curRadius = 10;
    let targetRadius = 10;
    let curAngle = 0;
    let targetAngle = 0;
    let visible = false;
    let isPressed = false;
    let isHovering = false;
    let lastSpawnX = -999;
    let lastSpawnY = -999;
    let rafId = null;
    const trail = [];

    const interactiveSel = "a, button, [role='slider'], [role='tab'], .nle-clip, .reel-card, .collage-card, .lens-tile, .collectible-cue";

    const drawHexagon = (x, y, radius, angle, strokeStyle, lineWidth, fillStyle = null) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = angle + (i * Math.PI) / 3;
        const px = x + Math.cos(a) * radius;
        const py = y + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    const spawnHex = (x, y, size, life, isPulse = false) => {
      trail.push({
        x,
        y,
        size,
        angle: curAngle + (Math.random() - 0.5) * 0.25,
        created: performance.now(),
        life,
        isPulse
      });
      if (trail.length > 42) trail.shift();
      startLoop();
    };

    function render(now) {
      rafId = null;
      ctx.clearRect(0, 0, w, h);

      curX += (mx - curX) * 0.38;
      curY += (my - curY) * 0.38;
      targetRadius = isPressed ? 7.5 : isHovering ? 15 : 10;
      targetAngle = isHovering ? Math.PI / 6 : 0;
      curRadius += (targetRadius - curRadius) * 0.24;
      curAngle += (targetAngle - curAngle) * 0.2;

      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        const age = (now - p.created) / p.life;
        if (age >= 1) {
          trail.splice(i, 1);
          continue;
        }
        const alpha = (1 - age) * (p.isPulse ? 0.8 : 0.56);
        const radius = p.isPulse ? p.size + age * 20 : p.size + age * 4.5;
        const rot = p.angle + age * (p.isPulse ? 0.35 : 0.5);
        drawHexagon(
          p.x,
          p.y,
          radius,
          rot,
          `rgba(193, 18, 31, ${alpha.toFixed(3)})`,
          p.isPulse ? 1.5 : 1.15
        );
      }

      if (visible) {
        drawHexagon(
          curX,
          curY,
          curRadius,
          curAngle,
          "#C1121F",
          isHovering ? 1.65 : 1.4,
          isHovering ? "rgba(193, 18, 31, 0.08)" : null
        );
        ctx.beginPath();
        ctx.arc(curX, curY, isPressed ? 2.6 : 1.9, 0, Math.PI * 2);
        ctx.fillStyle = "#9E0B16";
        ctx.fill();
      }

      const settled =
        trail.length === 0 &&
        Math.abs(mx - curX) < 0.25 &&
        Math.abs(my - curY) < 0.25 &&
        Math.abs(targetRadius - curRadius) < 0.1;

      if (!settled) startLoop();
    }

    document.addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        curX = mx;
        curY = my;
        lastSpawnX = mx;
        lastSpawnY = my;
        visible = true;
      }
      const dx = mx - lastSpawnX;
      const dy = my - lastSpawnY;
      const dist = Math.hypot(dx, dy);
      if (allowTrail && dist >= 11) {
        const steps = Math.min(4, Math.floor(dist / 12));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          spawnHex(
            lastSpawnX + dx * t,
            lastSpawnY + dy * t,
            8 - t * 1.5,
            430,
            false
          );
        }
        lastSpawnX = mx;
        lastSpawnY = my;
      }
      isHovering = Boolean(e.target && e.target.closest && e.target.closest(interactiveSel));
      startLoop();
    }, { passive: true });

    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      isPressed = true;
      mx = e.clientX;
      my = e.clientY;
      if (allowTrail) spawnHex(mx, my, 10, 420, true);
      startLoop();
    }, { passive: true });

    document.addEventListener("pointerup", () => {
      isPressed = false;
      startLoop();
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      visible = false;
      startLoop();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
