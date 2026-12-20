/**
 * 实时氛围画布：
 * - 顶部窗外：冬夜星空、弯月、远山松林剪影、多层真实六瓣冰晶飘雪（预渲染高清雪花精灵 + 旋转飘摇景深）
 * - 浪漫慢速电影感烟花：温柔升空流光 + 悠长垂柳绽放 + 清晰悬停双层爱心烟花彩蛋 + 缓滑流星
 * - 底部室内：柔和跳动的壁炉火光、多层火焰轮廓与缓缓升起的火星
 */
(function () {
  const SNOW_MODES = [
    { key: "gentle", label: "小雪", count: 52, speed: 0.62, starRatio: 0.08, flakeScale: 1.0 },
    { key: "heavy", label: "鹅毛雪", count: 105, speed: 1.08, starRatio: 0.1, flakeScale: 1.32 },
    { key: "starlight", label: "星尘雪", count: 74, speed: 0.72, starRatio: 0.52, flakeScale: 1.1 }
  ];

  // 浪漫暖冬烟花配色（主色 + 内芯对比色 + 天空晕光色）
  const FIREWORK_PALETTES = [
    {
      outer: ["#fff6dc", "#ffe09a", "#ffbe68", "#ff9b54"],
      inner: ["#ffffff", "#ffd2a6", "#ffad75"],
      glow: "rgba(255, 198, 118, "
    },
    {
      outer: ["#ffffff", "#d8ecff", "#a2d2ff", "#ffe5a3"],
      inner: ["#fff8e1", "#ffd17a", "#e8f4ff"],
      glow: "rgba(176, 214, 255, "
    },
    {
      // 第 3 朵专属浪漫玫瑰金爱心烟花配色
      outer: ["#fff2f5", "#ffb3c6", "#ff7597", "#ffd29d"],
      inner: ["#ffffff", "#ffe5ec", "#ffccd5"],
      glow: "rgba(255, 138, 168, "
    },
    {
      outer: ["#fff5dd", "#ffd166", "#ff9770", "#ff7096"],
      inner: ["#fffef2", "#ffe599", "#ffb5a7"],
      glow: "rgba(255, 178, 122, "
    },
    {
      outer: ["#f4fff9", "#b8f2e6", "#ffe3a3", "#ffffff"],
      inner: ["#fff9e6", "#ffd685", "#d4faf0"],
      glow: "rgba(180, 238, 224, "
    }
  ];

  // 预渲染 4 种拟真六瓣雪花结晶精灵（高清且省电流畅）
  function createSnowSprites() {
    const sprites = [];

    // 1. 经典精细六瓣树枝状冰晶
    sprites.push(renderCrystalSprite(48, (ctx, r) => {
      ctx.strokeStyle = "rgba(245, 251, 255, 0.96)";
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(205, 232, 255, 0.65)";
      ctx.shadowBlur = 4;

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 3) * i);

        // 主晶轴
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.82);
        ctx.stroke();

        // 两层对称冰晶侧枝
        ctx.lineWidth = 1.15;
        const branches = [
          { y: -r * 0.42, len: r * 0.28 },
          { y: -r * 0.66, len: r * 0.19 }
        ];
        for (const b of branches) {
          ctx.beginPath();
          ctx.moveTo(0, b.y);
          ctx.lineTo(-b.len * 0.72, b.y - b.len * 0.65);
          ctx.moveTo(0, b.y);
          ctx.lineTo(b.len * 0.72, b.y - b.len * 0.65);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 六角冰核
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }));

    // 2. 纤细星芒六角雪晶
    sprites.push(renderCrystalSprite(44, (ctx, r) => {
      ctx.strokeStyle = "rgba(236, 247, 255, 0.92)";
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(195, 226, 255, 0.55)";
      ctx.shadowBlur = 5;

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 3) * i);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.8);
        ctx.stroke();

        // 末端菱形小花瓣
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.52);
        ctx.lineTo(-r * 0.18, -r * 0.66);
        ctx.moveTo(0, -r * 0.52);
        ctx.lineTo(r * 0.18, -r * 0.66);
        ctx.stroke();
        ctx.restore();
      }

      // 中心六边形微光环
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = Math.cos(a) * r * 0.25;
        const py = Math.sin(a) * r * 0.25;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }));

    // 3. 蓬松轻盈的鹅毛雪团（柔焦层次感）
    sprites.push(renderCrystalSprite(40, (ctx, r) => {
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.85);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.35, "rgba(240, 249, 255, 0.72)");
      grad.addColorStop(0.7, "rgba(220, 238, 255, 0.22)");
      grad.addColorStop(1, "rgba(220, 238, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.fill();

      // 内部隐约可见的细小六角冰纹
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 0.9;
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48);
        ctx.stroke();
      }
    }));

    // 4. 暖金色圣诞星尘雪晶
    sprites.push(renderCrystalSprite(44, (ctx, r) => {
      ctx.strokeStyle = "rgba(255, 232, 168, 0.96)";
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(255, 200, 110, 0.75)";
      ctx.shadowBlur = 5;

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 3) * i);
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.78);
        ctx.stroke();

        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.46);
        ctx.lineTo(-r * 0.2, -r * 0.62);
        ctx.moveTo(0, -r * 0.46);
        ctx.lineTo(r * 0.2, -r * 0.62);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = "rgba(255, 248, 224, 0.95)";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }));

    return sprites;
  }

  function renderCrystalSprite(size, drawFn) {
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const c = off.getContext("2d");
    c.translate(size / 2, size / 2);
    drawFn(c, size / 2);
    return off;
  }

  class ChristmasScene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.snowModeIndex = 0;
      this.fireIntensity = 1;
      this.targetFireIntensity = 1;
      this.burstCounter = 0;

      this.snowSprites = createSnowSprites();
      this.stars = [];
      this.snowflakes = [];
      this.embers = [];
      this.rockets = [];
      this.sparks = [];
      this.flashes = [];
      this.shootingStars = [];
      this.trees = [];

      this.resize();
      window.addEventListener("resize", () => this.resize());
      this._initParticles();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.width = Math.max(300, rect.width);
      this.height = Math.max(500, rect.height);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._generateTrees();
    }

    _generateTrees() {
      this.trees = [];
      const count = 13;
      const horizonY = this.height * 0.43;
      for (let i = 0; i < count; i++) {
        const x = (i / (count - 1)) * this.width + (Math.random() - 0.5) * 18;
        const h = 34 + Math.random() * 44;
        const w = 22 + Math.random() * 18;
        this.trees.push({ x, y: horizonY + 8, h, w, shade: Math.random() * 0.25 });
      }
    }

    _initParticles() {
      this.stars = Array.from({ length: 48 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.36,
        r: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.02
      }));

      this._rebuildSnow();
      this.embers = Array.from({ length: 34 }, () => this._createEmber(true));
    }

    _rebuildSnow() {
      const mode = SNOW_MODES[this.snowModeIndex];
      const next = [];
      for (let i = 0; i < mode.count; i++) {
        // 景深 0.25（远景细雪）~ 1.0（近景清晰大冰晶）
        const depth = 0.25 + Math.pow(Math.random(), 1.35) * 0.75;
        const isGold = Math.random() < mode.starRatio;
        let spriteIndex;
        if (isGold) {
          spriteIndex = 3;
        } else if (depth < 0.45) {
          spriteIndex = 2; // 远景用轻柔雪团
        } else {
          // 中近景混用两种精美六瓣冰晶与少量柔焦鹅毛雪
          const roll = Math.random();
          spriteIndex = roll < 0.48 ? 0 : roll < 0.84 ? 1 : 2;
        }

        const baseSize = (4.5 + depth * 11.5) * mode.flakeScale;
        next.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.56,
          size: baseSize,
          depth,
          vy: (0.28 + depth * 0.72) * mode.speed,
          vx: (Math.random() - 0.5) * 0.28,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.55 + Math.random() * 0.85,
          swayAmp: 0.25 + depth * 0.55,
          angle: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * (0.012 + depth * 0.016),
          flutterPhase: Math.random() * Math.PI * 2,
          alpha: 0.28 + depth * 0.66,
          spriteIndex
        });
      }
      // 按景深排序，远景在后、近景大雪花在前
      next.sort((a, b) => a.depth - b.depth);
      this.snowflakes = next;
    }

    _createEmber(randomY = false) {
      return {
        x: this.width * (0.2 + Math.random() * 0.6),
        y: randomY ? this.height * (0.65 + Math.random() * 0.35) : this.height + Math.random() * 20,
        r: 1 + Math.random() * 2.3,
        vy: 0.45 + Math.random() * 1.05,
        vx: (Math.random() - 0.5) * 0.55,
        life: 0.4 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2
      };
    }

    cycleSnowMode() {
      this.snowModeIndex = (this.snowModeIndex + 1) % SNOW_MODES.length;
      this._rebuildSnow();
      return SNOW_MODES[this.snowModeIndex];
    }

    getSnowMode() {
      return SNOW_MODES[this.snowModeIndex];
    }

    setFireActive(active) {
      this.targetFireIntensity = active ? 1 : 0.35;
    }

    // 发射一束从容升空、缓慢舒展的圣诞烟花
    launchWishBurst(normX, normY, onBloom) {
      const targetX = (typeof normX === "number" ? normX : 0.26 + Math.random() * 0.48) * this.width;
      const targetY = Math.min(0.27, Math.max(0.12, typeof normY === "number" ? normY : 0.15 + Math.random() * 0.1)) * this.height;
      const startX = targetX + (Math.random() - 0.5) * 28;
      const startY = this.height * 0.43;

      const isHeartAccent = (this.burstCounter % 3 === 2);
      const palette = isHeartAccent
        ? FIREWORK_PALETTES[2] // 爱心彩蛋固定用最显眼温柔的玫瑰金粉配色
        : FIREWORK_PALETTES[this.burstCounter % FIREWORK_PALETTES.length];
      this.burstCounter += 1;

      this.rockets.push({
        startX,
        startY,
        x: startX,
        y: startY,
        targetX,
        targetY,
        progress: 0,
        duration: 74 + Math.random() * 14, // 约 1.25~1.45 秒舒缓升空
        trail: [],
        palette,
        isHeartAccent,
        onBloom
      });

      // 搭配一颗慢悠悠划过夜空的许愿流星
      if (this.shootingStars.length < 2 && Math.random() < 0.72) {
        this.shootingStars.push({
          x: this.width * (0.1 + Math.random() * 0.45),
          y: this.height * (0.06 + Math.random() * 0.11),
          vx: 1.35 + Math.random() * 0.65,
          vy: 0.45 + Math.random() * 0.25,
          len: 62 + Math.random() * 34,
          life: 0,
          maxLife: 155
        });
      }
    }

    _bloomFirework(cx, cy, palette, isHeartAccent) {
      // 1. 柔和夜空晕光（缓慢扩散消散）
      this.flashes.push({
        x: cx,
        y: cy,
        radius: 10,
        maxRadius: isHeartAccent ? 115 : 96,
        alpha: isHeartAccent ? 0.48 : 0.4,
        glow: palette.glow
      });

      if (isHeartAccent) {
        // 专场清晰悬停的「双层玫瑰金爱心烟花」（不被圆环遮挡，辨识度极高）
        const outerHeartCount = 52;
        for (let i = 0; i < outerHeartCount; i++) {
          const t = (Math.PI * 2 * i) / outerHeartCount;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = 0.098;
          this.sparks.push({
            x: cx,
            y: cy,
            vx: hx * scale,
            vy: hy * scale,
            drag: 0.964,         // 迅速柔和减速并在空中清晰定格悬停
            gravity: 0.0022,     // 极轻重力，保持完整爱心轮廓不塌陷
            r: 1.75,
            alpha: 1,
            decay: 0.0027 + Math.random() * 0.001, // 持续约 4.5~6 秒悠长停留
            color: palette.outer[i % palette.outer.length],
            trail: [{ x: cx, y: cy }],
            maxTrail: 14,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 4.5 + Math.random() * 3.5
          });
        }

        // 内层珠光暖白爱心呼应轮廓
        const innerHeartCount = 28;
        for (let i = 0; i < innerHeartCount; i++) {
          const t = (Math.PI * 2 * i) / innerHeartCount;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = 0.062;
          this.sparks.push({
            x: cx,
            y: cy,
            vx: hx * scale,
            vy: hy * scale,
            drag: 0.962,
            gravity: 0.0018,
            r: 1.4,
            alpha: 1,
            decay: 0.0029 + Math.random() * 0.001,
            color: palette.inner[i % palette.inner.length],
            trail: [{ x: cx, y: cy }],
            maxTrail: 10,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 5.5
          });
        }

        // 周围点缀极少量轻盈星尘微光，烘托爱心而不喧宾夺主
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 1.2 + Math.random() * 0.85;
          this.sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            drag: 0.972,
            gravity: 0.0045,
            r: 1.0,
            alpha: 0.85,
            decay: 0.0032 + Math.random() * 0.0015,
            color: "#fff4d9",
            trail: [{ x: cx, y: cy }],
            maxTrail: 8,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 6
          });
        }
        return;
      }

      // 普通浪漫垂柳烟花（显著放慢节奏，长拖尾、慢舒展、慢消散）
      const outerCount = 44;
      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.14;
        const shellScale = 0.58 + 0.42 * Math.sqrt(Math.random());
        const speed = (0.85 + Math.random() * 0.85) * shellScale;
        const color = palette.outer[i % palette.outer.length];

        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.976 + Math.random() * 0.006,
          gravity: 0.0052 + Math.random() * 0.0032,
          r: 1.25 + Math.random() * 0.9,
          alpha: 1,
          decay: 0.0029 + Math.random() * 0.0018, // 约 4~5.5 秒缓慢垂落闪烁
          color,
          trail: [{ x: cx, y: cy }],
          maxTrail: 16,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 4.5 + Math.random() * 4.5
        });
      }

      // 内层温柔星环
      const innerCount = 22;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount + (Math.random() - 0.5) * 0.16;
        const speed = 0.42 + Math.random() * 0.34;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.973,
          gravity: 0.004,
          r: 1.3,
          alpha: 1,
          decay: 0.0034 + Math.random() * 0.0016,
          color: palette.inner[i % palette.inner.length],
          trail: [{ x: cx, y: cy }],
          maxTrail: 11,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 5 + Math.random() * 4
        });
      }
    }

    _loop(ts) {
      const t = ts * 0.001;
      this.fireIntensity += (this.targetFireIntensity - this.fireIntensity) * 0.05;
      this._render(t);
      requestAnimationFrame(this._loop);
    }

    _render(t) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const flicker = 0.9 + 0.1 * Math.sin(t * 6.5) * Math.cos(t * 2.9);

      // 1. 整体背景渐变：上冬夜蓝、下木屋暖棕
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#081221");
      bg.addColorStop(0.28, "#13233b");
      bg.addColorStop(0.45, "#231a1a");
      bg.addColorStop(0.68, "#1b100b");
      bg.addColorStop(1, "#2a1208");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 2. 夜空微光与弯月
      const moonX = w * 0.78;
      const moonY = h * 0.16;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 68);
      moonGlow.addColorStop(0, "rgba(255, 238, 198, 0.34)");
      moonGlow.addColorStop(0.45, "rgba(182, 206, 240, 0.1)");
      moonGlow.addColorStop(1, "rgba(182, 206, 240, 0)");
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 68, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = "#fff1cc";
      ctx.beginPath();
      ctx.arc(moonX, moonY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#102036";
      ctx.beginPath();
      ctx.arc(moonX + 5.5, moonY - 3, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. 闪烁星光
      for (const s of this.stars) {
        const alpha = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.2 + s.phase));
        ctx.fillStyle = `rgba(255, 244, 218, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. 缓滑流星
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const st = this.shootingStars[i];
        st.life += 1;
        st.x += st.vx;
        st.y += st.vy;
        const p = st.life / st.maxLife;
        if (p >= 1) {
          this.shootingStars.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(p * Math.PI) * 0.82;
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.len, st.y - st.len * 0.34);
        grad.addColorStop(0, `rgba(255, 248, 224, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 224, 158, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.len, st.y - st.len * 0.34);
        ctx.stroke();
      }

      // 5. 浪漫慢速电影感烟花
      this._renderFireworks(ctx, t);

      // 6. 远山雪丘与圣诞松林剪影
      const horizonY = h * 0.42;
      ctx.fillStyle = "#101b29";
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 12);
      ctx.quadraticCurveTo(w * 0.28, horizonY - 14, w * 0.56, horizonY + 4);
      ctx.quadraticCurveTo(w * 0.82, horizonY + 18, w, horizonY - 4);
      ctx.lineTo(w, h * 0.52);
      ctx.lineTo(0, h * 0.52);
      ctx.closePath();
      ctx.fill();

      for (const tree of this.trees) {
        ctx.fillStyle = `rgba(11, 24, 24, ${0.82 + tree.shade})`;
        ctx.beginPath();
        ctx.moveTo(tree.x, tree.y - tree.h);
        ctx.lineTo(tree.x - tree.w * 0.5, tree.y);
        ctx.lineTo(tree.x + tree.w * 0.5, tree.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(220, 236, 255, 0.22)";
        ctx.beginPath();
        ctx.moveTo(tree.x, tree.y - tree.h);
        ctx.lineTo(tree.x - tree.w * 0.22, tree.y - tree.h * 0.58);
        ctx.lineTo(tree.x + tree.w * 0.22, tree.y - tree.h * 0.58);
        ctx.closePath();
        ctx.fill();
      }

      // 7. 拟真六瓣雪晶飘雪（带阵风轻拂、自然旋转与翻飞景深）
      const gentleWind = Math.sin(t * 0.35) * 0.28;
      for (const f of this.snowflakes) {
        f.y += f.vy;
        f.x += f.vx + gentleWind * f.depth + Math.sin(t * f.swaySpeed + f.swayPhase) * f.swayAmp;
        f.angle += f.rotSpeed;

        if (f.y > h * 0.53) {
          f.y = -f.size;
          f.x = Math.random() * w;
        }
        if (f.x < -f.size) f.x = w + f.size;
        if (f.x > w + f.size) f.x = -f.size;

        // 模拟真实雪花在空气中轻微侧翻的透视缩放
        const tilt = 0.72 + 0.28 * Math.abs(Math.cos(t * 1.1 + f.flutterPhase));
        const sprite = this.snowSprites[f.spriteIndex];
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.scale(1, tilt);
        ctx.drawImage(sprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }

      // 8. 室内木屋过渡与底部壁炉暖光
      const hearthX = w * 0.5;
      const hearthY = h * 0.99;
      const glowRadius = Math.max(w, h) * 0.56 * (0.85 + 0.15 * this.fireIntensity);
      const fireGlow = ctx.createRadialGradient(hearthX, hearthY, 12, hearthX, hearthY, glowRadius);
      fireGlow.addColorStop(0, `rgba(255, 165, 62, ${(0.52 * this.fireIntensity * flicker).toFixed(3)})`);
      fireGlow.addColorStop(0.32, `rgba(225, 96, 28, ${(0.3 * this.fireIntensity * flicker).toFixed(3)})`);
      fireGlow.addColorStop(0.68, `rgba(110, 38, 14, ${(0.14 * this.fireIntensity).toFixed(3)})`);
      fireGlow.addColorStop(1, "rgba(20, 11, 8, 0)");
      ctx.fillStyle = fireGlow;
      ctx.fillRect(0, h * 0.34, w, h * 0.66);

      // 9. 底部柔和摇曳的壁炉火舌
      this._drawFlames(ctx, w, h, t, flicker);

      // 10. 缓缓上升的壁炉火星
      for (let i = 0; i < this.embers.length; i++) {
        const e = this.embers[i];
        e.y -= e.vy * (0.55 + 0.55 * this.fireIntensity);
        e.x += e.vx + Math.sin(t * 2.4 + e.phase) * 0.4;
        const progress = (h - e.y) / (h * 0.42);
        if (progress > 1 || e.y < h * 0.55) {
          this.embers[i] = this._createEmber(false);
          continue;
        }
        const alpha = Math.sin(progress * Math.PI) * 0.72 * this.fireIntensity;
        ctx.fillStyle = `rgba(255, 198, 104, ${Math.max(0, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _renderFireworks(ctx, t) {
      if (this.rockets.length === 0 && this.sparks.length === 0 && this.flashes.length === 0) {
        return;
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. 温柔升空流光
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const rk = this.rockets[i];
        rk.progress += 1 / rk.duration;
        const p = Math.min(1, rk.progress);
        const ease = 1 - Math.pow(1 - p, 2.8);
        const curveOffset = Math.sin(p * Math.PI) * (rk.targetX - rk.startX) * 0.22;

        rk.x = rk.startX + (rk.targetX - rk.startX) * ease + curveOffset;
        rk.y = rk.startY + (rk.targetY - rk.startY) * ease;
        rk.trail.push({ x: rk.x, y: rk.y });
        if (rk.trail.length > 18) rk.trail.shift();

        for (let j = 1; j < rk.trail.length; j++) {
          const prev = rk.trail[j - 1];
          const curr = rk.trail[j];
          const ratio = j / rk.trail.length;
          ctx.strokeStyle = rk.isHeartAccent
            ? `rgba(255, 196, 212, ${(ratio * 0.72).toFixed(3)})`
            : `rgba(255, 224, 162, ${(ratio * 0.65).toFixed(3)})`;
          ctx.lineWidth = ratio * 2.3;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }

        ctx.fillStyle = "rgba(255, 248, 232, 0.96)";
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (p >= 1) {
          this._bloomFirework(rk.targetX, rk.targetY, rk.palette, rk.isHeartAccent);
          if (typeof rk.onBloom === "function") {
            rk.onBloom();
          }
          this.rockets.splice(i, 1);
        }
      }

      // 2. 缓慢消散的天空晕光
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        const fl = this.flashes[i];
        fl.radius += (fl.maxRadius - fl.radius) * 0.05;
        fl.alpha *= 0.962;
        if (fl.alpha < 0.008) {
          this.flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.radius);
        grad.addColorStop(0, `${fl.glow}${fl.alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `${fl.glow}${(fl.alpha * 0.34).toFixed(3)})`);
        grad.addColorStop(1, `${fl.glow}0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. 长拖尾慢舒展星尘与柔和闪烁
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.vx *= sp.drag;
        sp.vy = sp.vy * sp.drag + sp.gravity;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= sp.decay;

        if (sp.alpha <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        sp.trail.push({ x: sp.x, y: sp.y });
        if (sp.trail.length > sp.maxTrail) sp.trail.shift();

        let renderAlpha = sp.alpha;
        if (sp.alpha < 0.45) {
          const twinkle = 0.58 + 0.42 * Math.sin(t * sp.twinkleSpeed + sp.twinklePhase);
          renderAlpha *= twinkle;
        }

        if (sp.trail.length > 1) {
          for (let j = 1; j < sp.trail.length; j++) {
            const p0 = sp.trail[j - 1];
            const p1 = sp.trail[j];
            const segRatio = j / sp.trail.length;
            ctx.globalAlpha = Math.max(0, renderAlpha * segRatio * 0.74);
            ctx.strokeStyle = sp.color;
            ctx.lineWidth = Math.max(0.55, sp.r * segRatio * 1.2);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = Math.max(0, renderAlpha);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * (0.72 + 0.28 * sp.alpha), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _drawFlames(ctx, w, h, t, flicker) {
      const flames = [
        { offset: -0.18, width: 46, height: 64, speed: 4.1, phase: 0.4, color: "rgba(235, 92, 24, 0.35)" },
        { offset: 0.16, width: 44, height: 58, speed: 4.8, phase: 2.1, color: "rgba(235, 92, 24, 0.32)" },
        { offset: -0.05, width: 58, height: 84, speed: 3.6, phase: 1.2, color: "rgba(255, 138, 42, 0.4)" },
        { offset: 0.06, width: 52, height: 76, speed: 5.2, phase: 3.7, color: "rgba(255, 178, 72, 0.36)" },
        { offset: 0, width: 34, height: 52, speed: 6.1, phase: 0.8, color: "rgba(255, 232, 152, 0.38)" }
      ];

      ctx.save();
      for (const fl of flames) {
        const cx = w * (0.5 + fl.offset) + Math.sin(t * fl.speed + fl.phase) * 6;
        const fh = fl.height * this.fireIntensity * (0.86 + 0.18 * Math.sin(t * fl.speed * 1.3 + fl.phase)) * flicker;
        const fw = fl.width * (0.9 + 0.1 * this.fireIntensity);
        const sway = Math.sin(t * fl.speed * 0.9 + fl.phase) * 10;

        ctx.fillStyle = fl.color;
        ctx.beginPath();
        ctx.moveTo(cx - fw * 0.5, h + 10);
        ctx.quadraticCurveTo(cx - fw * 0.45, h - fh * 0.55, cx + sway, h - fh);
        ctx.quadraticCurveTo(cx + fw * 0.45, h - fh * 0.55, cx + fw * 0.5, h + 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  window.ChristmasScene = ChristmasScene;
})();
