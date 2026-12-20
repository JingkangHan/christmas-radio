/**
 * 圣诞壁炉八音盒 & 灵魂电钢音频引擎
 * - 零外部依赖：支持「温暖八音盒」与「复古 Fender Rhodes 电钢」双音色
 * - 内置全音阶 12 半音频率表，还原 R&B / Neo-Soul 七和弦与九和弦色彩
 * - 拟真壁炉柴火燃烧声 + 噼啪木柴爆裂音效（可独立开关）
 * - 自动兼容自定义 MP3 / 语音文件（在 config.js 填写 audioSrc 即可）
 */
(function () {
  // 全 12 半音频率表（支持升降号，覆盖 C2 ~ C6）
  const NOTE_FREQ = {
    C2: 65.41, "C#2": 69.3, Db2: 69.3, D2: 73.42, "D#2": 77.78, Eb2: 77.78, E2: 82.41,
    F2: 87.31, "F#2": 92.5, Gb2: 92.5, G2: 98.0, "G#2": 103.83, Ab2: 103.83, A2: 110.0,
    "A#2": 116.54, Bb2: 116.54, B2: 123.47,

    C3: 130.81, "C#3": 138.59, Db3: 138.59, D3: 146.83, "D#3": 155.56, Eb3: 155.56, E3: 164.81,
    F3: 174.61, "F#3": 185.0, Gb3: 185.0, G3: 196.0, "G#3": 207.65, Ab3: 207.65, A3: 220.0,
    "A#3": 233.08, Bb3: 233.08, B3: 246.94,

    C4: 261.63, "C#4": 277.18, Db4: 277.18, D4: 293.66, "D#4": 311.13, Eb4: 311.13, E4: 329.63,
    F4: 349.23, "F#4": 369.99, Gb4: 369.99, G4: 392.0, "G#4": 415.3, Ab4: 415.3, A4: 440.0,
    "A#4": 466.16, Bb4: 466.16, B4: 493.88,

    C5: 523.25, "C#5": 554.37, Db5: 554.37, D5: 587.33, "D#5": 622.25, Eb5: 622.25, E5: 659.25,
    F5: 698.46, "F#5": 739.99, Gb5: 739.99, G5: 783.99, "G#5": 830.61, Ab5: 830.61, A5: 880.0,
    "A#5": 932.33, Bb5: 932.33, B5: 987.77,

    C6: 1046.5, D6: 1174.66, E6: 1318.51
  };

  // [音符数组, 拍数, 力度]
  const MELODIES = {
    // 方大同《Love Song》致敬改编版（C大调 Neo-Soul 电钢 + 柔美八音盒，4/4 拍）
    // 和弦走向：Cmaj7 -> Bm7/E7 -> Am7 -> Gm7-C7 -> Fmaj7 -> Em7 -> Dm7 -> G9sus4
    loveSong: {
      tempo: 98,
      voice: "rhodes",
      notes: [
        // 前奏：温暖 R&B 电钢律动 Cmaj7 -> Fmaj7 -> Em7 -> Dm7-G7
        [["C3", "G3", "B3", "D4", "E5"], 1.5, 0.82], [["G5"], 0.5, 0.72], [["E5"], 1, 0.74], [["D5"], 1, 0.72],
        [["F3", "C4", "E4", "A4", "C5"], 1.5, 0.84], [["E5"], 0.5, 0.72], [["D5", "G3", "B3", "F4"], 1, 0.76], [["C5"], 1, 0.72],

        // 主歌 A（Cmaj7 -> Bm7 -> E7 -> Am7 -> Gm7 -> C7）
        [["C3", "E3", "G3", "B3", "E5"], 0.5, 0.82], [["G5"], 0.5, 0.78], [["G5"], 0.5, 0.74], [["A5"], 1, 0.85], [["G5"], 0.5, 0.76], [["E5"], 1, 0.78],
        [["B2", "A3", "D4", "F#4", "D5"], 0.5, 0.8], [["E5"], 0.5, 0.76], [["G5"], 1, 0.82], [["E5", "E3", "G#3", "D4"], 1, 0.78], [["D5"], 1, 0.74],
        [["A2", "G3", "C4", "E4", "C5"], 0.5, 0.82], [["D5"], 0.5, 0.75], [["E5"], 1, 0.84], [["G5"], 0.5, 0.8], [["E5"], 0.5, 0.75], [["D5"], 1, 0.74],
        [["G2", "F3", "Bb3", "D4", "D5"], 1, 0.82], [["E5"], 0.5, 0.78], [["G5", "C3", "E3", "Bb3"], 1.5, 0.86], [["A5"], 1, 0.84],

        // 副歌（Fmaj7 -> Em7 -> Dm7 -> G9sus4 -> Cmaj7）顺阶下行灵魂和声
        [["F3", "C4", "E4", "A4", "A5"], 1, 0.9], [["G5"], 0.5, 0.82], [["A5"], 0.5, 0.84], [["C6"], 1, 0.92], [["B5"], 0.5, 0.8], [["A5"], 0.5, 0.78],
        [["E3", "B3", "D4", "G4", "G5"], 1.5, 0.88], [["E5"], 0.5, 0.76], [["D5"], 1, 0.78], [["E5"], 1, 0.8],
        [["D3", "A3", "C4", "F4", "F5"], 1, 0.86], [["E5"], 0.5, 0.78], [["D5"], 0.5, 0.75], [["E5", "G2", "F3", "A3", "B3"], 1, 0.84], [["G5"], 1, 0.86],
        [["C3", "G3", "B3", "D4", "E5"], 2, 0.88], [["G3", "B3", "D4"], 1, 0.68], [["E5"], 0.5, 0.74], [["G5"], 0.5, 0.78],

        // 副歌再现（更深情的收束 Fmaj7 -> Em7 -> Dm7 -> G7 -> Cmaj7）
        [["F3", "C4", "E4", "A4", "A5"], 1.5, 0.9], [["G5"], 0.5, 0.8], [["E5"], 1, 0.82], [["D5"], 0.5, 0.75], [["C5"], 0.5, 0.76],
        [["E3", "B3", "D4", "G4", "G5"], 1, 0.86], [["A5"], 0.5, 0.84], [["G5"], 0.5, 0.8], [["E5"], 1.5, 0.82], [["D5"], 0.5, 0.74],
        [["D3", "A3", "C4", "F4", "C5"], 0.5, 0.82], [["D5"], 0.5, 0.78], [["E5"], 1, 0.85], [["D5", "G2", "F3", "A3", "B3"], 1, 0.82], [["B4"], 1, 0.78],
        [["C3", "G3", "B3", "D4", "E4", "C5"], 3.5, 0.9], [[], 0.5, 0]
      ]
    },

    // 方大同《麦恩莉》(My Only) 致敬改编版（C大调 6/8 慢板 Neo-Soul 摇曳电钢）
    // 主歌走向：Cmaj7 -> Dm7 -> Em7 -> Dm7；副歌：Fmaj7 -> Em7 -> Am7 -> Dm7 -> G9sus4 -> Cmaj7
    myOnly: {
      tempo: 108, // 以八分音符为单位（每小节 6 拍，约合 6/8 拍 72 BPM 的温柔摇曳感）
      voice: "rhodes",
      notes: [
        // 6/8 摇曳前奏：Cmaj7 -> Dm7 -> Em7 -> Dm7
        [["C3", "G3", "B3", "E4"], 2, 0.8], [["G4"], 1, 0.68], [["B4"], 2, 0.76], [["A4"], 1, 0.72],
        [["D3", "A3", "C4", "F4"], 2, 0.8], [["A4"], 1, 0.7], [["C5"], 2, 0.78], [["B4"], 1, 0.72],

        // 主歌：Cmaj7 -> Dm7 -> Em7 -> Dm7（温柔上行下行波浪）
        [["C3", "G3", "B3", "E5"], 2, 0.84], [["D5"], 1, 0.74], [["C5"], 2, 0.78], [["G4"], 1, 0.7],
        [["D3", "A3", "C4", "A4"], 2, 0.82], [["C5"], 1, 0.76], [["D5"], 2, 0.84], [["E5"], 1, 0.78],
        [["E3", "B3", "D4", "G5"], 2, 0.86], [["E5"], 1, 0.76], [["D5"], 2, 0.8], [["B4"], 1, 0.72],
        [["D3", "A3", "C4", "C5"], 2, 0.82], [["D5"], 1, 0.76], [["E5"], 2, 0.84], [["D5"], 1, 0.75],

        // 副歌：Fmaj7 -> Em7 -> Am7 -> Fmaj7 -> Dm7 -> G9sus4 -> Cmaj7
        [["F3", "C4", "E4", "A5"], 2, 0.9], [["G5"], 1, 0.82], [["A5"], 2, 0.88], [["G5"], 1, 0.8],
        [["E3", "B3", "D4", "G5"], 2, 0.86], [["E5"], 1, 0.78], [["D5"], 2, 0.8], [["C5"], 1, 0.76],
        [["A2", "G3", "C4", "E5"], 2, 0.86], [["G5"], 1, 0.82], [["A5"], 2, 0.88], [["G5"], 1, 0.8],
        [["F3", "C4", "E4", "E5"], 2, 0.84], [["D5"], 1, 0.76], [["C5"], 2, 0.8], [["A4"], 1, 0.72],

        // 副歌深情收尾："My Only~" 温暖落回 Cmaj7
        [["F3", "C4", "E4", "A5"], 2, 0.9], [["G5"], 1, 0.82], [["E5"], 2, 0.84], [["D5"], 1, 0.76],
        [["E3", "B3", "D4", "G5"], 2, 0.86], [["E5"], 1, 0.78], [["C5", "A2", "G3", "E4"], 3, 0.84],
        [["D3", "A3", "C4", "D5"], 2, 0.82], [["E5"], 1, 0.8], [["D5", "G2", "F3", "A3", "B3"], 2, 0.84], [["B4"], 1, 0.76],
        [["C3", "G3", "B3", "D4", "E4", "C5"], 5, 0.9], [[], 1, 0]
      ]
    },

    silentNight: {
      tempo: 88,
      voice: "musicbox",
      notes: [
        [["G4", "C3", "E4"], 1.5, 0.85], [["A4"], 0.5, 0.72], [["G4", "G3"], 1, 0.75], [["E4", "C4"], 3, 0.8],
        [["G4", "C3", "E4"], 1.5, 0.85], [["A4"], 0.5, 0.72], [["G4", "G3"], 1, 0.75], [["E4", "C4"], 3, 0.8],
        [["D5", "G3", "B4"], 2, 0.9], [["D5"], 1, 0.78], [["B4", "D4"], 3, 0.82],
        [["C5", "C3", "G4"], 2, 0.9], [["C5"], 1, 0.76], [["G4", "E4"], 3, 0.8],
        [["A4", "F3", "C4"], 2, 0.85], [["A4"], 1, 0.75], [["C5", "A3"], 1.5, 0.88], [["B4"], 0.5, 0.75], [["A4"], 1, 0.78],
        [["G4", "C3", "E4"], 1.5, 0.85], [["A4"], 0.5, 0.72], [["G4", "G3"], 1, 0.75], [["E4", "C4"], 3, 0.8],
        [["A4", "F3", "C4"], 2, 0.85], [["A4"], 1, 0.75], [["C5", "A3"], 1.5, 0.88], [["B4"], 0.5, 0.75], [["A4"], 1, 0.78],
        [["G4", "C3", "E4"], 1.5, 0.85], [["A4"], 0.5, 0.72], [["G4", "G3"], 1, 0.75], [["E4", "C4"], 3, 0.8],
        [["D5", "G3", "B4"], 2, 0.9], [["D5"], 1, 0.78], [["F5", "G3"], 1.5, 0.92], [["D5"], 0.5, 0.76], [["B4"], 1, 0.8],
        [["C5", "C3", "E4"], 3, 0.9], [["E5", "G3", "C4"], 3, 0.86],
        [["C5", "C3", "G4"], 1, 0.82], [["G4"], 1, 0.75], [["E4"], 1, 0.72],
        [["G4", "G3", "B3"], 1.5, 0.82], [["F4"], 0.5, 0.74], [["D4"], 1, 0.72],
        [["C4", "C3", "E4", "G4"], 5, 0.85], [[], 1, 0]
      ]
    },

    merryChristmas: {
      tempo: 112,
      voice: "musicbox",
      notes: [
        [["G4"], 1, 0.75],
        [["C5", "C3", "E4"], 1, 0.88], [["C5"], 0.5, 0.74], [["D5"], 0.5, 0.76], [["C5", "G3"], 0.5, 0.78], [["B4"], 0.5, 0.72],
        [["A4", "F3", "C4"], 1, 0.85], [["A4"], 1, 0.75], [["A4", "A3"], 1, 0.78],
        [["D5", "D3", "F4"], 1, 0.88], [["D5"], 0.5, 0.75], [["E5"], 0.5, 0.78], [["D5", "A3"], 0.5, 0.78], [["C5"], 0.5, 0.74],
        [["B4", "G3", "D4"], 1, 0.85], [["G4"], 1, 0.75], [["G4"], 1, 0.76],
        [["E5", "E3", "G4"], 1, 0.9], [["E5"], 0.5, 0.76], [["F5"], 0.5, 0.8], [["E5", "B3"], 0.5, 0.8], [["D5"], 0.5, 0.75],
        [["C5", "A3", "E4"], 1, 0.86], [["A4"], 1, 0.76], [["G4"], 0.5, 0.7], [["G4"], 0.5, 0.72],
        [["A4", "F3", "C4"], 1, 0.84], [["D5", "G3", "B3"], 1, 0.86], [["B4"], 1, 0.8],
        [["C5", "C3", "E4", "G4"], 3, 0.9], [[], 1, 0]
      ]
    },

    jingleLullaby: {
      tempo: 94,
      voice: "musicbox",
      notes: [
        [["E5", "C3", "G4"], 1, 0.84], [["E5"], 1, 0.76], [["E5", "E4"], 2, 0.86],
        [["E5", "C3", "G4"], 1, 0.84], [["E5"], 1, 0.76], [["E5", "E4"], 2, 0.86],
        [["E5", "C3", "G4"], 1, 0.86], [["G5"], 1, 0.88], [["C5", "G3"], 1.5, 0.82], [["D5"], 0.5, 0.76],
        [["E5", "C3", "E4", "G4"], 4, 0.9],
        [["F5", "F3", "A4"], 1, 0.86], [["F5"], 1, 0.78], [["F5", "C4"], 1.5, 0.84], [["F5"], 0.5, 0.76],
        [["F5", "C3", "G4"], 1, 0.82], [["E5"], 1, 0.8], [["E5", "E4"], 1, 0.78], [["E5"], 0.5, 0.72], [["E5"], 0.5, 0.72],
        [["G5", "G3", "B4"], 1, 0.88], [["G5"], 1, 0.82], [["F5", "D4"], 1, 0.8], [["D5"], 1, 0.76],
        [["C5", "C3", "E4", "G4"], 4, 0.9], [[], 1, 0]
      ]
    }
  };

  class ChristmasAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.rhodesGain = null;
      this.fireGain = null;
      this.fireSource = null;
      this.fireEnabled = true;
      this.fireTimer = null;

      this.isPlaying = false;
      this.currentTrack = null;
      this.noteIndex = 0;
      this.noteTimer = null;
      this.trackElapsed = 0;
      this.lastTickTs = 0;
      this.energy = 0;

      // 外部音频文件支持（播放完自动切换下一首，像真实私人电台）
      this.htmlAudio = new Audio();
      this.htmlAudio.loop = false;
      this.htmlAudio.volume = 0.92;
      this.htmlAudio.preload = "auto";
      this.htmlAudio.setAttribute("playsinline", "");
      this.htmlAudio.setAttribute("webkit-playsinline", "");
      this.usingExternalAudio = false;
      this.isBuffering = false;
      this.onTrackEnded = null;
      this.onStateChange = null;

      this.htmlAudio.addEventListener("ended", () => {
        this.isBuffering = false;
        this._emitState();
        if (typeof this.onTrackEnded === "function") {
          this.onTrackEnded();
        }
      });

      this.htmlAudio.addEventListener("play", () => {
        if (!this.usingExternalAudio) return;
        this.isPlaying = true;
        this._emitState();
      });

      this.htmlAudio.addEventListener("playing", () => {
        if (!this.usingExternalAudio) return;
        this.isPlaying = true;
        this.isBuffering = false;
        this._emitState();
      });

      this.htmlAudio.addEventListener("pause", () => {
        if (!this.usingExternalAudio || this.htmlAudio.ended) return;
        this.isPlaying = false;
        this.isBuffering = false;
        this._emitState();
      });

      this.htmlAudio.addEventListener("waiting", () => {
        if (!this.usingExternalAudio || !this.isPlaying) return;
        this.isBuffering = true;
        this._emitState();
      });

      this.htmlAudio.addEventListener("canplay", () => {
        if (!this.usingExternalAudio) return;
        this.isBuffering = false;
        this._emitState();
      });

      this.htmlAudio.addEventListener("error", () => {
        if (!this.usingExternalAudio) return;
        this.isPlaying = false;
        this.isBuffering = false;
        this._emitState(true);
      });
    }

    _emitState(hasError = false) {
      if (typeof this.onStateChange === "function") {
        this.onStateChange({
          playing: this.isPlaying,
          buffering: this.isBuffering,
          error: hasError
        });
      }
    }

    initContext() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.88;
      this.masterGain.connect(this.ctx.destination);

      // 公共温暖房间混响总线
      const warmFilter = this.ctx.createBiquadFilter();
      warmFilter.type = "lowpass";
      warmFilter.frequency.value = 4200;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.31;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.34;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 2000;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.32;

      warmFilter.connect(this.masterGain);
      warmFilter.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(delayWet);
      delayWet.connect(this.masterGain);

      // 八音盒通道
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.52;
      this.musicGain.connect(warmFilter);

      // 复古电钢 Rhodes 通道（带轻微复古颤音 Tremolo）
      this.rhodesGain = this.ctx.createGain();
      this.rhodesGain.gain.value = 0.56;
      const tremoloLfo = this.ctx.createOscillator();
      tremoloLfo.type = "sine";
      tremoloLfo.frequency.value = 3.6;
      const tremoloDepth = this.ctx.createGain();
      tremoloDepth.gain.value = 0.045;
      tremoloLfo.connect(tremoloDepth);
      tremoloDepth.connect(this.rhodesGain.gain);
      tremoloLfo.start();
      this.rhodesGain.connect(warmFilter);

      // 壁炉声音总线（作为人声歌曲的温暖底噪，音量柔和不盖过歌声）
      this.fireGain = this.ctx.createGain();
      this.fireGain.gain.value = this.fireEnabled ? 0.22 : 0.0001;
      this.fireGain.connect(this.masterGain);

      this._startFireplaceLoop();
    }

    _startFireplaceLoop() {
      if (!this.ctx || this.fireSource) return;

      const sampleRate = this.ctx.sampleRate;
      const bufferLen = sampleRate * 4;
      const buffer = this.ctx.createBuffer(1, bufferLen, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferLen; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.024 * white) / 1.024;
        lastOut = data[i];
        data[i] *= 2.8;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 210;

      const rumbleGain = this.ctx.createGain();
      rumbleGain.gain.value = 0.65;

      const lfo = this.ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.35;
      const lfoDepth = this.ctx.createGain();
      lfoDepth.gain.value = 0.16;
      lfo.connect(lfoDepth);
      lfoDepth.connect(rumbleGain.gain);
      lfo.start();

      noise.connect(lp);
      lp.connect(rumbleGain);
      rumbleGain.connect(this.fireGain);
      noise.start();
      this.fireSource = noise;

      const scheduleCrackle = () => {
        if (this.ctx && this.ctx.state === "running" && this.fireEnabled) {
          this._triggerWoodPop();
        }
        const nextDelay = 130 + Math.random() * 680;
        this.fireTimer = setTimeout(scheduleCrackle, nextDelay);
      };
      scheduleCrackle();
    }

    _triggerWoodPop() {
      if (!this.ctx || !this.fireGain) return;
      const now = this.ctx.currentTime;
      const dur = 0.012 + Math.random() * 0.022;
      const len = Math.max(32, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const out = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.2);
        out[i] = (Math.random() * 2 - 1) * env;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1300 + Math.random() * 3400;
      bp.Q.value = 2.4;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.15 + Math.random() * 0.3;

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.fireGain);
      src.start(now);
    }

    setFireplaceEnabled(enabled) {
      this.fireEnabled = Boolean(enabled);
      if (this.ctx && this.fireGain) {
        const now = this.ctx.currentTime;
        this.fireGain.gain.cancelScheduledValues(now);
        this.fireGain.gain.setTargetAtTime(this.fireEnabled ? 0.22 : 0.0001, now, 0.18);
      }
    }

    playWishChime() {
      this.initContext();
      if (!this.ctx || !this.musicGain) return;
      const notes = ["E5", "G5", "B5", "D6"];
      const now = this.ctx.currentTime;
      notes.forEach((n, idx) => {
        const freq = NOTE_FREQ[n];
        if (!freq) return;
        this._playBellTone(freq, now + idx * 0.11, 1.35, 0.12, false);
      });
      this.energy = Math.min(1, this.energy + 0.35);
    }

    // 温暖八音盒音色
    _playBellTone(freq, startTime, duration, velocity, isBass) {
      if (!this.ctx || !this.musicGain) return;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      const gain2 = this.ctx.createGain();

      osc1.type = isBass ? "triangle" : "sine";
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * (isBass ? 2 : 3), startTime);

      const peak = (isBass ? 0.13 : 0.25) * velocity;
      const tail = Math.max(0.45, duration * (isBass ? 1.25 : 1.55));

      gain1.gain.setValueAtTime(0.0001, startTime);
      gain1.gain.linearRampToValueAtTime(peak, startTime + (isBass ? 0.035 : 0.012));
      gain1.gain.exponentialRampToValueAtTime(0.0008, startTime + tail);

      gain2.gain.setValueAtTime(0.0001, startTime);
      gain2.gain.linearRampToValueAtTime(peak * (isBass ? 0.12 : 0.18), startTime + 0.01);
      gain2.gain.exponentialRampToValueAtTime(0.0005, startTime + tail * 0.55);

      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(this.musicGain);
      gain2.connect(this.musicGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + tail + 0.05);
      osc2.stop(startTime + tail + 0.05);
    }

    // 复古暖声 Fender Rhodes 电钢音色（适合方大同 R&B / Neo-Soul 风格）
    _playRhodesTone(freq, startTime, duration, velocity, isChordTone) {
      if (!this.ctx || !this.rhodesGain) return;

      // 主体温暖正弦波 + 轻微二倍泛音 + 电钢标志性音叉敲击泛音（Tine）
      const bodyOsc = this.ctx.createOscillator();
      const warmOsc = this.ctx.createOscillator();
      const tineOsc = this.ctx.createOscillator();

      const bodyGain = this.ctx.createGain();
      const warmGain = this.ctx.createGain();
      const tineGain = this.ctx.createGain();

      bodyOsc.type = "sine";
      bodyOsc.frequency.setValueAtTime(freq, startTime);

      warmOsc.type = "triangle";
      warmOsc.frequency.setValueAtTime(freq * 2, startTime);

      tineOsc.type = "sine";
      tineOsc.frequency.setValueAtTime(freq * 4, startTime);

      const peak = (isChordTone ? 0.115 : 0.24) * velocity;
      const tail = Math.max(0.6, duration * (isChordTone ? 1.8 : 1.45));

      bodyGain.gain.setValueAtTime(0.0001, startTime);
      bodyGain.gain.linearRampToValueAtTime(peak, startTime + 0.014);
      bodyGain.gain.exponentialRampToValueAtTime(peak * 0.42, startTime + Math.min(0.45, tail * 0.4));
      bodyGain.gain.exponentialRampToValueAtTime(0.0008, startTime + tail);

      warmGain.gain.setValueAtTime(0.0001, startTime);
      warmGain.gain.linearRampToValueAtTime(peak * 0.22, startTime + 0.012);
      warmGain.gain.exponentialRampToValueAtTime(0.0005, startTime + tail * 0.55);

      // 音叉清脆一闪即逝的高频泛音，还原 Rhodes 招牌质感
      tineGain.gain.setValueAtTime(0.0001, startTime);
      tineGain.gain.linearRampToValueAtTime(peak * (isChordTone ? 0.1 : 0.24), startTime + 0.006);
      tineGain.gain.exponentialRampToValueAtTime(0.0004, startTime + 0.14);

      bodyOsc.connect(bodyGain);
      warmOsc.connect(warmGain);
      tineOsc.connect(tineGain);

      bodyGain.connect(this.rhodesGain);
      warmGain.connect(this.rhodesGain);
      tineGain.connect(this.rhodesGain);

      bodyOsc.start(startTime);
      warmOsc.start(startTime);
      tineOsc.start(startTime);

      bodyOsc.stop(startTime + tail + 0.06);
      warmOsc.stop(startTime + tail + 0.06);
      tineOsc.stop(startTime + 0.2);
    }

    loadTrack(track, autoPlay = true) {
      this.stopMusicOnly();
      this.currentTrack = track;
      this.trackElapsed = 0;
      this.noteIndex = 0;
      this.usingExternalAudio = Boolean(track && track.audioSrc && track.audioSrc.trim());

      if (this.usingExternalAudio) {
        const nextSrc = encodeURI(track.audioSrc);
        if (this._currentSrc !== nextSrc) {
          this._currentSrc = nextSrc;
          this.htmlAudio.src = nextSrc;
          this.htmlAudio.load();
        }
        try {
          this.htmlAudio.currentTime = 0;
        } catch (_) {}
      } else {
        this._currentSrc = "";
      }

      if (autoPlay) {
        this.play();
      }
    }

    seekTo(ratio) {
      const clamped = Math.min(0.995, Math.max(0, ratio));
      if (this.usingExternalAudio) {
        const dur = Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0
          ? this.htmlAudio.duration
          : (this.currentTrack && this.currentTrack.durationSec) || 0;
        if (dur > 0) {
          this.htmlAudio.currentTime = dur * clamped;
        }
      } else if (this.currentTrack) {
        this.trackElapsed = (this.currentTrack.durationSec || 48) * clamped;
      }
    }

    play() {
      this.initContext();
      if (!this.currentTrack) return;

      this.isPlaying = true;
      this.lastTickTs = performance.now();

      if (this.usingExternalAudio) {
        if (this.htmlAudio.readyState < 3) {
          this.isBuffering = true;
          this._emitState();
        }
        const p = this.htmlAudio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            this.isPlaying = false;
            this.isBuffering = false;
            this._emitState();
          });
        }
      } else {
        this._scheduleNextNote();
      }
      this._emitState();
    }

    pause() {
      this.isPlaying = false;
      this.isBuffering = false;
      if (this.noteTimer) {
        clearTimeout(this.noteTimer);
        this.noteTimer = null;
      }
      if (this.usingExternalAudio) {
        this.htmlAudio.pause();
      }
      this._emitState();
    }

    stopMusicOnly() {
      this.isPlaying = false;
      if (this.noteTimer) {
        clearTimeout(this.noteTimer);
        this.noteTimer = null;
      }
      if (!this.htmlAudio.paused) {
        this.htmlAudio.pause();
      }
    }

    _scheduleNextNote() {
      if (!this.isPlaying || this.usingExternalAudio || !this.currentTrack) return;

      const melody = MELODIES[this.currentTrack.melodyKey] || MELODIES.silentNight;
      const entry = melody.notes[this.noteIndex % melody.notes.length];
      const [noteNames, beats, vel] = entry;
      const beatSec = 60 / melody.tempo;
      const durSec = beats * beatSec;

      if (this.ctx && noteNames.length > 0) {
        const now = this.ctx.currentTime + 0.02;
        const useRhodes = melody.voice === "rhodes";
        const topNoteIdx = noteNames.length - 1;

        noteNames.forEach((name, idx) => {
          const freq = NOTE_FREQ[name];
          if (!freq) return;
          if (useRhodes) {
            // 最后一个音视为旋律高音，其余作为温暖左手 R&B 七和弦铺底（带柔和琶音滚奏）
            const isChordTone = noteNames.length > 1 && idx < topNoteIdx;
            const strumOffset = isChordTone ? idx * 0.024 : idx * 0.022;
            this._playRhodesTone(freq, now + strumOffset, durSec, vel, isChordTone);
          } else {
            const isBass = freq < 260;
            this._playBellTone(freq, now + idx * 0.018, durSec, vel, isBass);
          }
        });
        this.energy = Math.min(1, 0.42 + vel * 0.58);
      }

      this.noteIndex = (this.noteIndex + 1) % melody.notes.length;
      this.noteTimer = setTimeout(() => this._scheduleNextNote(), durSec * 1000);
    }

    getPlaybackPosition() {
      if (!this.currentTrack) return { current: 0, duration: 48 };
      if (this.usingExternalAudio) {
        const duration = Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0
          ? this.htmlAudio.duration
          : (this.currentTrack.durationSec || 48);
        return {
          current: this.htmlAudio.currentTime || 0,
          duration
        };
      }

      const now = performance.now();
      const duration = this.currentTrack.durationSec || 48;
      if (this.isPlaying && this.lastTickTs > 0) {
        const delta = (now - this.lastTickTs) / 1000;
        this.trackElapsed = (this.trackElapsed + delta) % duration;
      }
      this.lastTickTs = now;
      return { current: this.trackElapsed, duration };
    }

    sampleEnergy() {
      if (this.usingExternalAudio && this.isPlaying) {
        const t = performance.now() * 0.004;
        return 0.45 + 0.25 * Math.sin(t) + 0.15 * Math.sin(t * 2.3);
      }
      this.energy *= 0.93;
      return this.isPlaying ? Math.max(0.16, this.energy) : this.energy * 0.5;
    }
  }

  window.ChristmasAudioEngine = ChristmasAudioEngine;
})();
