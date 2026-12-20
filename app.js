/**
 * 圣诞夜私人电台 · 主交互控制器
 */
(function () {
  const cfg = window.CHRISTMAS_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);

  const elements = {
    canvas: $("sceneCanvas"),
    mainStage: $("mainStage"),
    introOverlay: $("introOverlay"),
    openGiftBtn: $("openGiftBtn"),
    introBadge: $("introBadge"),
    introRecipient: $("introRecipient"),
    introTitle: $("introTitle"),
    introSubtitle: $("introSubtitle"),
    introBtnText: $("introBtnText"),
    introHint: $("introHint"),

    liveDot: $("liveDot"),
    stationCode: $("stationCode"),
    stationTitle: $("stationTitle"),
    dateLabel: $("dateLabel"),
    emblemName: $("emblemName"),
    emblemCode: $("emblemCode"),

    windowTapZone: $("windowTapZone"),
    windowHint: $("windowHint"),
    whisperLayer: $("whisperLayer"),

    audioHalo: $("audioHalo"),
    vinylDisc: $("vinylDisc"),
    vinylLabel: $("vinylLabel"),
    vinylEmblem: $("vinylEmblem"),
    tonearm: $("tonearm"),

    channelBadge: $("channelBadge"),
    bufferStatus: $("bufferStatus"),
    trackTitle: $("trackTitle"),
    trackSubtitle: $("trackSubtitle"),
    currentTime: $("currentTime"),
    totalTime: $("totalTime"),
    progressTrack: $("progressTrack"),
    progressFill: $("progressFill"),
    prevBtn: $("prevBtn"),
    playPauseBtn: $("playPauseBtn"),
    nextBtn: $("nextBtn"),
    channelStrip: $("channelStrip"),

    lyricPrev: $("lyricPrev"),
    lyricCurrent: $("lyricCurrent"),
    lyricNext: $("lyricNext"),

    fireToggleBtn: $("fireToggleBtn"),
    fireLabel: $("fireLabel"),
    snowToggleBtn: $("snowToggleBtn"),
    snowLabel: $("snowLabel"),
    wishBtn: $("wishBtn"),
    letterBtn: $("letterBtn"),
    letterDot: $("letterDot"),

    letterModal: $("letterModal"),
    letterBackdrop: $("letterBackdrop"),
    letterCloseBtn: $("letterCloseBtn"),
    letterSalutation: $("letterSalutation"),
    letterScans: $("letterScans"),
    letterBody: $("letterBody"),
    couponTitle: $("couponTitle"),
    couponText: $("couponText"),
    letterClosing: $("letterClosing"),
    letterSender: $("letterSender"),
    letterDate: $("letterDate"),
    letterCelebrateBtn: $("letterCelebrateBtn"),
    letterZoomModal: $("letterZoomModal"),
    zoomCloseBtn: $("zoomCloseBtn"),
    zoomScroll: $("zoomScroll"),
    zoomImg: $("zoomImg")
  };

  const scene = new window.ChristmasScene(elements.canvas);
  const audio = new window.ChristmasAudioEngine();

  let currentTrackIndex = 0;
  let lastLyricIndex = -99;
  let whisperIndex = 0;
  let hasOpenedGift = false;
  const lrcCache = new Map();

  function parseLrc(rawText) {
    if (!rawText) return [];
    const result = [];
    const lines = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").split("\n");
    const timeTagRe = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

    for (const line of lines) {
      const matches = [...line.matchAll(timeTagRe)];
      if (matches.length === 0) continue;
      const text = line.replace(timeTagRe, "").trim();
      if (!text) continue;
      for (const m of matches) {
        const min = parseInt(m[1], 10) || 0;
        const sec = parseInt(m[2], 10) || 0;
        const fracStr = m[3] || "0";
        const frac = parseInt(fracStr.padEnd(3, "0").slice(0, 3), 10) / 1000;
        result.push({ time: min * 60 + sec + frac, text });
      }
    }

    result.sort((a, b) => a.time - b.time);
    return result;
  }

  async function loadTrackLrc(track) {
    if (!track) return;
    if (lrcCache.has(track.id)) return;

    if (track.lrcText && track.lrcText.trim()) {
      lrcCache.set(track.id, parseLrc(track.lrcText));
      return;
    }

    const lrcPath = track.lrcSrc || (track.audioSrc ? track.audioSrc.replace(/\.[^.]+$/, ".lrc") : "");
    if (!lrcPath) {
      lrcCache.set(track.id, []);
      return;
    }

    try {
      const res = await fetch(encodeURI(lrcPath), { cache: "no-cache" });
      if (!res.ok) {
        lrcCache.set(track.id, []);
      } else {
        const text = await res.text();
        lrcCache.set(track.id, parseLrc(text));
      }
    } catch (_) {
      lrcCache.set(track.id, []);
    }

    if (cfg.tracks[currentTrackIndex] && cfg.tracks[currentTrackIndex].id === track.id) {
      lastLyricIndex = -99;
      const pos = audio.getPlaybackPosition();
      updateLyricsDisplay(track, pos.current, true);
    }
  }

  function formatTime(sec) {
    const safe = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function hydrateConfig() {
    elements.introBadge.textContent = cfg.intro.badge;
    elements.introRecipient.textContent = cfg.recipientName;
    elements.introTitle.textContent = cfg.intro.title;
    elements.introSubtitle.textContent = cfg.intro.subtitle;
    elements.introBtnText.textContent = cfg.intro.buttonText;
    elements.introHint.textContent = cfg.intro.hint;

    elements.stationCode.textContent = cfg.stationCode;
    elements.stationTitle.textContent = cfg.stationTitle;
    elements.dateLabel.textContent = cfg.dateLabel;
    elements.emblemName.textContent = `✦ ${cfg.recipientName} ✦`;
    elements.emblemCode.textContent = cfg.stationCode.replace(/^FM\s*/i, "");

    if (cfg.vinylCoverImage && cfg.vinylCoverImage.trim()) {
      elements.vinylLabel.style.backgroundImage = `url("${cfg.vinylCoverImage}")`;
      elements.vinylEmblem.style.opacity = "0";
    }

    // 渲染圣诞手写信（优先展示手写信扫描件，未配置时回退为文字信件）
    const scanImages = (cfg.letter.images || []).filter((src) => src && src.trim());
    elements.letterScans.innerHTML = "";
    elements.letterBody.innerHTML = "";

    if (scanImages.length > 0) {
      elements.letterSalutation.style.display = "none";
      elements.letterBody.style.display = "none";
      elements.letterClosing.style.display = "none";
      elements.letterSender.style.display = "none";
      scanImages.forEach((src, i) => {
        const frame = document.createElement("div");
        frame.className = "letter-scan-frame";
        const img = document.createElement("img");
        img.className = "letter-scan-img";
        img.src = encodeURI(src);
        img.alt = `圣诞手写信 第 ${i + 1} 页`;
        img.loading = "lazy";
        frame.appendChild(img);
        frame.addEventListener("click", () => openZoomModal(img.src));
        elements.letterScans.appendChild(frame);
      });
      const tip = document.createElement("p");
      tip.className = "letter-scan-tip";
      tip.textContent = "轻触信纸可全屏放大细看 🔍";
      elements.letterScans.appendChild(tip);
    } else {
      elements.letterSalutation.style.display = "";
      elements.letterBody.style.display = "";
      elements.letterClosing.style.display = "";
      elements.letterSender.style.display = "";
      elements.letterSalutation.textContent = cfg.letter.salutation;
      cfg.letter.paragraphs.forEach((p) => {
        const el = document.createElement("p");
        el.textContent = p;
        elements.letterBody.appendChild(el);
      });
    }

    elements.couponTitle.textContent = cfg.letter.couponTitle;
    elements.couponText.textContent = cfg.letter.couponText;
    elements.letterClosing.textContent = cfg.letter.closing;
    elements.letterSender.textContent = cfg.senderName;
    elements.letterDate.textContent = cfg.letter.date;

    // 渲染整齐的 3 列曲目网格
    elements.channelStrip.innerHTML = "";
    cfg.tracks.forEach((track, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "channel-chip" + (idx === 0 ? " is-active" : "");

      const numSpan = document.createElement("span");
      numSpan.className = "channel-chip-num";
      numSpan.textContent = String(idx + 1).padStart(2, "0");

      const nameSpan = document.createElement("span");
      nameSpan.className = "channel-chip-name";
      nameSpan.textContent = track.title;

      chip.appendChild(numSpan);
      chip.appendChild(nameSpan);
      chip.addEventListener("click", () => selectTrack(idx, true));
      elements.channelStrip.appendChild(chip);
    });
  }

  function syncPlayStateUI(state) {
    const playing = state ? state.playing : audio.isPlaying;
    const buffering = state ? state.buffering : audio.isBuffering;
    const hasError = state ? state.error : false;

    elements.vinylDisc.classList.toggle("is-playing", playing);
    elements.tonearm.classList.toggle("is-playing", playing);
    elements.playPauseBtn.classList.toggle("is-playing", playing);
    elements.liveDot.classList.toggle("is-paused", !playing);

    if (hasError) {
      elements.bufferStatus.textContent = "轻触重试";
      elements.bufferStatus.classList.add("is-visible");
    } else if (buffering) {
      elements.bufferStatus.textContent = "加载中…";
      elements.bufferStatus.classList.add("is-visible");
    } else {
      elements.bufferStatus.classList.remove("is-visible");
    }
  }

  function selectTrack(index, autoPlay) {
    const count = cfg.tracks.length;
    currentTrackIndex = ((index % count) + count) % count;
    const track = cfg.tracks[currentTrackIndex];
    lastLyricIndex = -99;

    elements.channelBadge.textContent = `${track.channel} / ${String(count).padStart(2, "0")}`;
    elements.trackTitle.textContent = track.title;
    elements.trackSubtitle.textContent = track.subtitle;
    elements.totalTime.textContent = formatTime(track.durationSec);
    elements.currentTime.textContent = "0:00";
    elements.progressFill.style.width = "0%";

    Array.from(elements.channelStrip.children).forEach((chip, idx) => {
      const active = idx === currentTrackIndex;
      chip.classList.toggle("is-active", active);
      if (active && chip.scrollIntoView) {
        chip.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });

    loadTrackLrc(track);
    updateLyricsDisplay(track, 0, true);
    audio.loadTrack(track, autoPlay);
    syncPlayStateUI();
  }

  function updateLyricsDisplay(track, currentSec, immediate = false) {
    const lines = lrcCache.get(track.id) || [];

    if (lines.length === 0) {
      if (lastLyricIndex !== -2 || immediate) {
        lastLyricIndex = -2;
        elements.lyricPrev.textContent = "";
        elements.lyricCurrent.textContent = `♪ ${track.title}${track.artist ? " · " + track.artist : ""} ♪`;
        elements.lyricNext.textContent = "正在加载歌词…";
      }
      return;
    }

    let activeIdx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (currentSec >= lines[i].time) {
        activeIdx = i;
      } else {
        break;
      }
    }

    if (activeIdx === lastLyricIndex && !immediate) return;
    lastLyricIndex = activeIdx;

    let prevText = "";
    let currText = "";
    let nextText = "";

    if (activeIdx === -1) {
      prevText = "";
      currText = `♪ ${track.title}${track.artist ? " · " + track.artist : ""} ♪`;
      nextText = lines[0].text;
    } else {
      prevText = activeIdx > 0 ? lines[activeIdx - 1].text : "";
      currText = lines[activeIdx].text;
      nextText = activeIdx < lines.length - 1 ? lines[activeIdx + 1].text : "♪ 音乐尾奏中 ♪";
    }

    if (immediate) {
      elements.lyricPrev.textContent = prevText;
      elements.lyricCurrent.textContent = currText;
      elements.lyricNext.textContent = nextText;
      return;
    }

    elements.lyricCurrent.classList.add("is-swapping");
    setTimeout(() => {
      elements.lyricPrev.textContent = prevText;
      elements.lyricCurrent.textContent = currText;
      elements.lyricNext.textContent = nextText;
      elements.lyricCurrent.classList.remove("is-swapping");
    }, 160);
  }

  function showWishWhisper(normX, normY) {
    elements.windowHint.classList.add("is-faded");
    scene.launchWishBurst(normX, normY, () => {
      audio.playWishChime();

      const list = cfg.wishWhispers || [];
      if (list.length === 0) return;
      const text = list[whisperIndex % list.length];
      whisperIndex += 1;

      const bubble = document.createElement("div");
      bubble.className = "whisper-bubble";
      bubble.textContent = text;
      elements.whisperLayer.innerHTML = "";
      elements.whisperLayer.appendChild(bubble);

      setTimeout(() => {
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
      }, 4900);
    });
  }

  function openGift() {
    if (hasOpenedGift) return;
    hasOpenedGift = true;

    audio.initContext();
    elements.introOverlay.classList.add("is-closed");
    elements.mainStage.classList.remove("is-hidden");

    selectTrack(0, true);
    setTimeout(() => scene.launchWishBurst(0.5, 0.17), 450);
  }

  function openLetterModal() {
    elements.letterModal.classList.add("is-open");
    elements.letterModal.setAttribute("aria-hidden", "false");
    elements.letterDot.classList.add("is-read");
  }

  function closeLetterModal() {
    elements.letterModal.classList.remove("is-open");
    elements.letterModal.setAttribute("aria-hidden", "true");
  }

  function openZoomModal(src) {
    elements.zoomImg.src = src;
    elements.zoomImg.classList.remove("is-zoomed");
    elements.letterZoomModal.classList.add("is-open");
    elements.letterZoomModal.setAttribute("aria-hidden", "false");
  }

  function closeZoomModal() {
    elements.letterZoomModal.classList.remove("is-open");
    elements.letterZoomModal.setAttribute("aria-hidden", "true");
  }

  function bindEvents() {
    elements.openGiftBtn.addEventListener("click", openGift);

    // 单曲播放完毕后自动无缝切到下一频道
    audio.onTrackEnded = () => {
      selectTrack(currentTrackIndex + 1, true);
    };

    // 实时同步系统音频状态（微信来电/切后台暂停、弱网缓冲等）
    audio.onStateChange = (state) => {
      syncPlayStateUI(state);
    };

    // 从微信后台切回前台时，顺滑恢复环境音效上下文
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && hasOpenedGift && audio.ctx && audio.ctx.state === "suspended") {
        audio.ctx.resume().catch(() => {});
      }
    });

    // 点击进度条快进 / 跳转
    elements.progressTrack.addEventListener("click", (e) => {
      if (!hasOpenedGift) return;
      const rect = elements.progressTrack.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = (e.clientX - rect.left) / rect.width;
      audio.seekTo(ratio);
      lastLyricIndex = -99;
    });

    document.addEventListener("WeixinJSBridgeReady", () => {
      if (hasOpenedGift && !audio.isPlaying) {
        audio.play();
        syncPlayStateUI();
      }
    });

    const togglePlay = () => {
      if (!hasOpenedGift) {
        openGift();
        return;
      }
      if (audio.isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
      syncPlayStateUI();
    };

    elements.playPauseBtn.addEventListener("click", togglePlay);
    elements.vinylDisc.addEventListener("click", togglePlay);
    elements.prevBtn.addEventListener("click", () => selectTrack(currentTrackIndex - 1, true));
    elements.nextBtn.addEventListener("click", () => selectTrack(currentTrackIndex + 1, true));

    // 点击窗景放烟花
    elements.windowTapZone.addEventListener("click", (e) => {
      const rect = elements.canvas.getBoundingClientRect();
      const nx = Math.min(0.84, Math.max(0.16, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(0.28, Math.max(0.11, (e.clientY - rect.top) / rect.height));
      showWishWhisper(nx, ny);
    });

    // 壁炉声音与火焰切换
    elements.fireToggleBtn.addEventListener("click", () => {
      const next = !audio.fireEnabled;
      audio.setFireplaceEnabled(next);
      scene.setFireActive(next);
      elements.fireToggleBtn.classList.toggle("is-active", next);
      elements.fireLabel.textContent = next ? "壁炉声" : "壁炉关";
    });

    // 飘雪模式切换
    elements.snowToggleBtn.addEventListener("click", () => {
      const mode = scene.cycleSnowMode();
      elements.snowLabel.textContent = mode.label;
      elements.snowToggleBtn.classList.toggle("is-active", mode.key !== "gentle");
    });

    // 底部放烟花按钮
    elements.wishBtn.addEventListener("click", () => {
      showWishWhisper(0.26 + Math.random() * 0.48, 0.13 + Math.random() * 0.13);
    });

    // 圣诞手写信弹窗 & 扫描件放大查看器
    elements.letterBtn.addEventListener("click", openLetterModal);
    elements.letterCloseBtn.addEventListener("click", closeLetterModal);
    elements.letterBackdrop.addEventListener("click", closeLetterModal);
    elements.zoomCloseBtn.addEventListener("click", closeZoomModal);
    elements.zoomImg.addEventListener("click", () => {
      elements.zoomImg.classList.toggle("is-zoomed");
    });
    elements.zoomScroll.addEventListener("click", (e) => {
      if (e.target === elements.zoomScroll) closeZoomModal();
    });
    elements.letterCelebrateBtn.addEventListener("click", () => {
      closeLetterModal();
      showWishWhisper(0.32, 0.16);
      setTimeout(() => scene.launchWishBurst(0.68, 0.17), 550);
      setTimeout(() => scene.launchWishBurst(0.5, 0.13), 1150);
    });
  }

  function startAnimationLoop() {
    function tick() {
      const track = cfg.tracks[currentTrackIndex];
      if (hasOpenedGift && track) {
        const pos = audio.getPlaybackPosition();
        const pct = pos.duration > 0 ? Math.min(100, (pos.current / pos.duration) * 100) : 0;
        elements.currentTime.textContent = formatTime(pos.current);
        elements.totalTime.textContent = formatTime(pos.duration);
        elements.progressFill.style.width = `${pct.toFixed(2)}%`;
        updateLyricsDisplay(track, pos.current, false);
      }

      const energy = audio.sampleEnergy();
      const scale = 0.96 + energy * 0.14;
      const opacity = 0.35 + energy * 0.52;
      elements.audioHalo.style.transform = `scale(${scale.toFixed(3)})`;
      elements.audioHalo.style.opacity = opacity.toFixed(3);

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  hydrateConfig();
  bindEvents();
  selectTrack(0, false);
  startAnimationLoop();
})();
