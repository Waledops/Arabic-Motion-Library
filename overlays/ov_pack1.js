// =========================================================================
//  OVERLAY PACK 1 — STATS & METRICS (أرقام ومؤشرات)
//  10 Shape-Diverse Compact 9:16 Arabic RTL Motion Overlays (Brand Dark)
//  Frameless vectors, discs, pills, ribbons & shoulder badge — NO full-width cards!
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    box, env, drawSoftAura, drawDisc, drawCard, drawDisplay, drawSub, drawPill,
    register,
  } = OV;

  function drawCoralGlow(ctx, x, y, r, alpha = 1) {
    if (alpha <= 0.005 || r <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, C.coralGlow);
    g.addColorStop(0.55, C.coralSoft);
    g.addColorStop(1, 'rgba(255, 107, 91, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStarPath(ctx, cx, cy, outerR, innerR) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  register([
    // =====================================================================
    // 01. FRAMELESS STAT + SPARKLINE — نمو فوري (+340%)
    // =====================================================================
    {
      id: 'ov01-stat-spark',
      num: '01',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'نمو فوري (+340%)',
      titleEn: 'Frameless Stat + Sparkline',
      useCase: 'إبراز قفزة رقمية سريعة بأسلوب حر عائم فوق الفيديو دون إطار، مثالي للنتائج التسويقية ومراجعات الأداء.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 118);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;

        // Subtle radial scrims behind floating elements (ZERO box)
        drawSoftAura(ctx, B.R - 72 * s, y + 58 * s, 96 * s, 54 * s, a * 0.85, 'navy');
        drawSoftAura(ctx, B.L + 72 * s, y + 54 * s, 86 * s, 48 * s, a * 0.75, 'navy');

        // Right: giant bare Coral +340% + bare Arabic caption underneath
        const countP = easeOutQuart(invLerp(0.16, 1.45, t));
        const pct = Math.round(lerp(0, 340, countP));
        const rightMaxW = 154 * s;

        drawCoralGlow(ctx, B.R - 64 * s, y + 40 * s, 58 * s, a * 0.45 * countP);
        drawDisplay(ctx, `+${pct}%`, B.R, y + 56 * s, 42 * s, C.coral, 'right', a, rightMaxW);
        drawSub(ctx, 'نمو الوصول العضوي', B.R, y + 83 * s, 14 * s, C.cream, 'right', a, rightMaxW);
        drawSub(ctx, 'مقارنة بالشهر السابق', B.R, y + 102 * s, 11 * s, C.creamMuted, 'right', a * 0.88, rightMaxW);

        // Left: sleek glowing Coral sparkline ribbon floating freely
        const gL = B.L + 4 * s;
        const gR = B.L + 136 * s;
        const gT = y + 20 * s;
        const gB = y + 92 * s;

        const ptsNorm = [
          [0.00, 0.88],
          [0.18, 0.78],
          [0.34, 0.82],
          [0.52, 0.56],
          [0.68, 0.60],
          [0.84, 0.28],
          [1.00, 0.08],
        ];
        const pts = ptsNorm.map(([nx, ny]) => [lerp(gL, gR, nx), lerp(gT, gB, ny)]);

        const drawP = easeOutCubic(invLerp(0.22, 1.55, t));
        if (drawP > 0.01) {
          const maxF = drawP * (pts.length - 1);
          const idx = Math.floor(maxF);
          const frac = maxF - idx;
          const vis = pts.slice(0, idx + 1);
          if (idx < pts.length - 1) {
            vis.push([
              lerp(pts[idx][0], pts[idx + 1][0], frac),
              lerp(pts[idx][1], pts[idx + 1][1], frac),
            ]);
          }

          // Ribbon fade beneath curve (no baseline rectangle)
          ctx.save();
          ctx.globalAlpha = a * 0.85;
          const areaGrad = ctx.createLinearGradient(0, gT, 0, gB);
          areaGrad.addColorStop(0, C.coralGlow);
          areaGrad.addColorStop(0.55, C.coralSoft);
          areaGrad.addColorStop(1, 'rgba(255, 107, 91, 0)');
          ctx.fillStyle = areaGrad;
          ctx.beginPath();
          ctx.moveTo(vis[0][0], gB);
          vis.forEach(([px, py]) => ctx.lineTo(px, py));
          ctx.lineTo(vis[vis.length - 1][0], gB);
          ctx.closePath();
          ctx.fill();

          // Glowing Coral stroke
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 14 * s;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 3.2 * s;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          vis.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();
          ctx.restore();

          // Pulsing tip dot
          const tip = vis[vis.length - 1];
          const pulse = 1 + Math.sin(Math.max(0, t - 1.55) * 4.5) * 0.14 * easeOutCubic(invLerp(1.5, 2.0, t));
          drawCoralGlow(ctx, tip[0], tip[1], 14 * s * pulse, a * 0.95);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(tip[0], tip[1], 4.4 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.arc(tip[0], tip[1], 1.9 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      },
    },

    // =====================================================================
    // 02. BARE FLOATING TRACK — شريط الجهد العائم
    // =====================================================================
    {
      id: 'ov02-effort-pill',
      num: '02',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'شريط الجهد العائم',
      titleEn: 'Bare Floating Effort Track',
      useCase: 'توضيح مستوى الجهد المطلوب بشريط عائم خفيف فوق الفيديو مباشرة دون أي بطاقة خلفية.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 114);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;
        const trackL = B.L;
        const trackR = B.R;
        const trackW = B.W;
        const trackY = y + 62 * s;
        const trackH = 9 * s;

        drawSoftAura(ctx, B.CX, trackY, B.W * 0.56, 46 * s, a * 0.72, 'navy');

        const slideP = easeInOutCubic(invLerp(0.28, 1.85, t));
        const pos = lerp(0.08, 0.50, slideP);
        const thumbX = lerp(trackR, trackL, pos);
        const settleP = easeOutCubic(invLerp(1.65, 2.2, t));

        // Floating thin capsule track spanning B.L..B.R
        ctx.save();
        ctx.globalAlpha = a;
        ctx.shadowColor = C.shadow;
        ctx.shadowBlur = 14 * s;
        ctx.shadowOffsetY = 4 * s;
        ctx.fillStyle = C.overlayGlass;
        ctx.beginPath();
        ctx.roundRect(trackL, trackY - trackH * 0.5, trackW, trackH, 999);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1 * s;
        ctx.stroke();

        // Active RTL Coral fill from trackR to thumbX
        const fillW = Math.max(trackH, trackR - thumbX);
        const fg = ctx.createLinearGradient(trackR, 0, thumbX, 0);
        fg.addColorStop(0, C.slate);
        fg.addColorStop(0.45, 'rgba(255, 107, 91, 0.76)');
        fg.addColorStop(1, C.coral);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.roundRect(thumbX, trackY - trackH * 0.5, fillW, trackH, 999);
        ctx.fill();
        ctx.restore();

        // Glowing Coral thumb
        const pulse = 1 + Math.sin(Math.max(0, t - 1.85) * 4.2) * 0.08 * settleP;
        drawCoralGlow(ctx, thumbX, trackY, 20 * s * pulse, a * (0.72 + 0.28 * settleP));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.arc(thumbX, trackY, 9.5 * s * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(thumbX, trackY, 4.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Small floating Coral pill hovering right above the thumb
        const pillLabel = pos < 0.34 ? 'منخفض' : 'متوسط';
        const pillCx = clamp(thumbX, B.L + 42 * s, B.R - 42 * s);
        drawPill(ctx, pillLabel, pillCx, trackY - 26 * s, 24 * s, C.coral, C.navyDeep, a, s, 68);

        // Bare RTL endpoints below track
        const lblY = trackY + 28 * s;
        drawSub(ctx, 'منخفض', trackR, lblY, 12.5 * s, C.creamMuted, 'right', a * 0.92, 85 * s);
        drawSub(ctx, 'أقصى', trackL, lblY, 12.5 * s, C.creamMuted, 'left', a * 0.92, 85 * s);
      },
    },

    // =====================================================================
    // 03. PURE CIRCULAR DISC — مؤشر الأثر الدائري
    // =====================================================================
    {
      id: 'ov03-impact-gauge',
      num: '03',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'مؤشر الأثر الدائري',
      titleEn: 'Circular Impact Disc Gauge',
      useCase: 'عرض نسبة الأثر أو الكفاءة داخل قرص زجاجي دائري مستقل يطفو بجانب عنوان عربي حر فوق الفيديو.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 120);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;

        // Left: free-floating circular glass disc
        const discR = 52 * s;
        const discX = B.L + discR + 2 * s;
        const discY = y + 60 * s;
        drawDisc(ctx, discX, discY, discR, a);

        const targetRatio = 0.88;
        const sweepP = easeOutQuart(invLerp(0.22, 1.75, t));
        const curRatio = targetRatio * sweepP;
        const curPct = Math.round(curRatio * 100);

        const ringR = 39 * s;
        const startA = -Math.PI * 0.5;
        const endA = startA + curRatio * Math.PI * 2;

        // Track ring inside disc
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = C.overlayInner;
        ctx.lineWidth = 7 * s;
        ctx.beginPath();
        ctx.arc(discX, discY, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Sweeping Coral arc
        if (curRatio > 0.005) {
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 12 * s;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 7 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(discX, discY, ringR, startA, endA);
          ctx.stroke();
        }
        ctx.restore();

        if (sweepP > 0.15) {
          const tipX = discX + Math.cos(endA) * ringR;
          const tipY = discY + Math.sin(endA) * ringR;
          drawCoralGlow(ctx, tipX, tipY, 11 * s, a * 0.8 * sweepP);
        }

        drawDisplay(ctx, `${curPct}%`, discX, discY + 6 * s, 23 * s, C.cream, 'center', a, 62 * s);
        drawSub(ctx, 'الأثر', discX, discY + 22 * s, 10 * s, C.creamMuted, 'center', a * 0.85, 52 * s);

        // Right: bare floating Arabic headline & caption
        const rightSpace = B.R - (discX + discR + 14 * s);
        drawSoftAura(ctx, B.R - rightSpace * 0.48, discY, rightSpace * 0.62, 48 * s, a * 0.78, 'navy');
        drawDisplay(ctx, 'مؤشر الأثر الفعلي', B.R, y + 42 * s, 19 * s, C.cream, 'right', a, rightSpace);
        drawSub(ctx, 'تحسن ملموس في جودة النتائج', B.R, y + 68 * s, 13 * s, C.creamMuted, 'right', a * 0.94, rightSpace);
        drawSub(ctx, 'أعلى من المتوسط بـ 2.4×', B.R, y + 90 * s, 12.5 * s, C.coral, 'right', a, rightSpace);
      },
    },

    // =====================================================================
    // 04. FLOATING CAPSULE RIBBON — شريط السعة العائم
    // =====================================================================
    {
      id: 'ov04-capacity-bar',
      num: '04',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'شريط السعة العائم',
      titleEn: 'Floating Capacity Capsule Ribbon',
      useCase: 'توضيح توزع السعة المستخدمة عبر شريط كبسولي مقسم يطفو بحرية فوق الفيديو دون صندوق خارجي.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 118);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;
        const barL = B.L;
        const barR = B.R;
        const barW = B.W;
        const barY = y + 54 * s;
        const barH = 18 * s;

        drawSoftAura(ctx, B.CX, barY + 6 * s, B.W * 0.55, 54 * s, a * 0.75, 'navy');

        const fillP = easeOutCubic(invLerp(0.22, 1.65, t));
        const pct = Math.round(82 * fillP);

        // Big bare 82% floating directly above right end + tiny Coral pill on left
        drawDisplay(ctx, `${pct}%`, barR, y + 40 * s, 30 * s, C.cream, 'right', a, 90 * s);
        drawSub(ctx, 'من السعة', barR - 72 * s, y + 38 * s, 12.5 * s, C.creamMuted, 'right', a * 0.9, 86 * s);

        const badgeA = a * easeOutCubic(invLerp(0.70, 1.30, t));
        drawPill(ctx, 'اقتراب الامتلاء', barL + 52 * s, y + 32 * s, 23 * s, C.coral, C.navyDeep, badgeA, s, 96);

        // Floating capsule container (the bar itself, ZERO outer card)
        ctx.save();
        ctx.globalAlpha = a;
        ctx.shadowColor = C.shadow;
        ctx.shadowBlur = 16 * s;
        ctx.shadowOffsetY = 5 * s;
        ctx.fillStyle = C.overlayGlass;
        ctx.beginPath();
        ctx.roundRect(barL, barY, barW, barH, 999);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1 * s;
        ctx.stroke();

        // Clipped 3-segment RTL progress fill
        ctx.clip();
        const segments = [
          { label: 'التعليمات', share: 0.28, color: C.slate, t0: 0.22, t1: 0.78 },
          { label: 'المحادثة', share: 0.34, color: C.cream, t0: 0.52, t1: 1.18 },
          { label: 'الملفات', share: 0.20, color: C.coral, t0: 0.92, t1: 1.65 },
        ];

        const gap = 3 * s;
        let cursorR = barR;
        const segMids = [];

        segments.forEach(seg => {
          const segFullW = barW * seg.share - gap;
          const sp = easeOutCubic(invLerp(seg.t0, seg.t1, t));
          const segW = segFullW * sp;
          const segMidX = cursorR - segFullW * 0.5;
          segMids.push({ ...seg, midX: segMidX, sp });

          if (segW > 0.5) {
            ctx.fillStyle = seg.color;
            ctx.fillRect(cursorR - segW, barY, segW, barH);
          }
          cursorR -= barW * seg.share;
        });
        ctx.restore();

        // Bare segment captions underneath
        const lblY = barY + barH + 22 * s;
        segMids.forEach(seg => {
          const la = a * clamp(seg.sp * 1.4, 0, 1);
          if (la <= 0.01) return;
          ctx.save();
          ctx.globalAlpha = la;
          ctx.fillStyle = seg.color;
          ctx.beginPath();
          ctx.arc(seg.midX + 24 * s, lblY - 4 * s, 3.2 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawSub(ctx, seg.label, seg.midX + 17 * s, lblY, 11.5 * s, C.creamMuted, 'right', la, 68 * s);
        });
      },
    },

    // =====================================================================
    // 05. PURE CIRCULAR CLOCK — ساعة توفير الوقت
    // =====================================================================
    {
      id: 'ov05-time-saved',
      num: '05',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'ساعة توفير الوقت',
      titleEn: 'Circular Time-Saved Clock',
      useCase: 'إبراز الساعات المُوفَّرة أسبوعياً بساعة دائرية أنيقة عائمة مع نص عربي واضح بجانبها.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 120);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;

        // Left: pure circular clock disc
        const clockR = 52 * s;
        const clockX = B.L + clockR + 2 * s;
        const clockY = y + 60 * s;
        drawDisc(ctx, clockX, clockY, clockR, a);

        const sweepP = easeOutQuart(invLerp(0.24, 1.75, t));
        const maxAngle = Math.PI * 1.35; // 8.1h visual wedge on 12h dial
        const startA = -Math.PI * 0.5;
        const endA = startA + maxAngle * sweepP;

        // Clock ticks + reclaimed Coral wedge
        ctx.save();
        ctx.globalAlpha = a;

        // Time-reclaimed wedge
        if (sweepP > 0.01) {
          ctx.fillStyle = C.coralSoft;
          ctx.beginPath();
          ctx.moveTo(clockX, clockY);
          ctx.arc(clockX, clockY, clockR - 10 * s, startA, endA);
          ctx.closePath();
          ctx.fill();

          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 10 * s;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 4.5 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(clockX, clockY, clockR - 10 * s, startA, endA);
          ctx.stroke();
          ctx.shadowColor = 'transparent';
        }

        // 12 subtle dial ticks
        for (let i = 0; i < 12; i++) {
          const ta = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
          const r1 = clockR - 6 * s;
          const r2 = clockR - (i % 3 === 0 ? 13 : 9) * s;
          ctx.strokeStyle = i % 3 === 0 ? C.creamMuted : C.line;
          ctx.lineWidth = (i % 3 === 0 ? 1.8 : 1.1) * s;
          ctx.beginPath();
          ctx.moveTo(clockX + Math.cos(ta) * r1, clockY + Math.sin(ta) * r1);
          ctx.lineTo(clockX + Math.cos(ta) * r2, clockY + Math.sin(ta) * r2);
          ctx.stroke();
        }

        // Sweeping hand + center pivot
        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 2.4 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(clockX, clockY);
        ctx.lineTo(clockX + Math.cos(endA) * (clockR - 16 * s), clockY + Math.sin(endA) * (clockR - 16 * s));
        ctx.stroke();

        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(clockX, clockY, 4.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Right: bare floating hours + caption
        const hrs = Math.round(lerp(0, 12, sweepP));
        const rightSpace = B.R - (clockX + clockR + 14 * s);
        drawSoftAura(ctx, B.R - rightSpace * 0.48, clockY, rightSpace * 0.62, 48 * s, a * 0.78, 'navy');
        drawDisplay(ctx, `${hrs} ساعة`, B.R, y + 54 * s, 32 * s, C.coral, 'right', a, rightSpace);
        drawDisplay(ctx, 'مُوفَّرة أسبوعياً', B.R, y + 80 * s, 17 * s, C.cream, 'right', a, rightSpace);
        drawSub(ctx, 'بفضل أتمتة المهام اليومية', B.R, y + 100 * s, 11.5 * s, C.creamMuted, 'right', a * 0.88, rightSpace);
      },
    },

    // =====================================================================
    // 06. FRAMELESS HERO NUMBER — مضاعف 1,000×
    // =====================================================================
    {
      id: 'ov06-multiplier',
      num: '06',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'مضاعف 1,000×',
      titleEn: 'Frameless Hero Multiplier',
      useCase: 'إبراز مضاعف إنتاجية ضخم بحرية كاملة عبر رقم بطل ومؤشر خطي رفيع يربطه بنقطة البداية.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 118);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;
        const heroY = y + 62 * s;

        drawSoftAura(ctx, B.R - 86 * s, heroY - 6 * s, 108 * s, 50 * s, a * 0.85, 'navy');
        drawSoftAura(ctx, B.L + 36 * s, heroY - 6 * s, 54 * s, 36 * s, a * 0.7, 'navy');

        // Count up 1 -> 1,000
        const countP = easeOutQuart(invLerp(0.18, 1.50, t));
        const val = Math.max(1, Math.round(lerp(1, 1000, countP)));
        const formatted = val.toLocaleString('en-US');

        drawDisplay(ctx, `${formatted}×`, B.R, heroY + 6 * s, 48 * s, C.cream, 'right', a, 178 * s);
        drawSub(ctx, 'توليد نسخ ومقاسات تلقائياً', B.R, heroY + 34 * s, 13 * s, C.creamMuted, 'right', a * 0.92, 195 * s);

        // Razor-thin Coral hairline extending left to a tiny glowing Coral square
        const lineP = easeOutCubic(invLerp(0.45, 1.35, t));
        const lineR = B.R - 178 * s;
        const sqSize = 16 * s;
        const sqX = B.L + 10 * s;
        const sqCY = heroY - 12 * s;
        const lineL = sqX + sqSize + 8 * s;
        const curLineL = lerp(lineR, lineL, lineP);

        if (lineP > 0.01) {
          ctx.save();
          ctx.globalAlpha = a;
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 8 * s;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.moveTo(lineR, sqCY);
          ctx.lineTo(curLineL, sqCY);
          ctx.stroke();

          // Tiny origin dot on right end of hairline
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(lineR, sqCY, 2.8 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Tiny glowing Coral square ("1 صورة")
        const sqP = easeOutBack(invLerp(0.95, 1.55, t), 1.3);
        const sqA = a * clamp(sqP, 0, 1);
        if (sqA > 0.01) {
          const sqCX = sqX + sqSize * 0.5;
          drawCoralGlow(ctx, sqCX, sqCY, 22 * s, sqA * 0.85);
          ctx.save();
          ctx.globalAlpha = sqA;
          ctx.translate(sqCX, sqCY);
          const sc = lerp(0.5, 1, clamp(sqP, 0, 1.08));
          ctx.scale(sc, sc);
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(-sqSize * 0.5, -sqSize * 0.5, sqSize, sqSize, 4 * s);
          ctx.fill();
          ctx.restore();

          drawSub(ctx, '1 صورة', sqCX, sqCY + 30 * s, 12.5 * s, C.coral, 'center', sqA, 74 * s);
        }
      },
    },

    // =====================================================================
    // 07. ARC OF FLOATING STARS — تقييم النجوم
    // =====================================================================
    {
      id: 'ov07-star-score',
      num: '07',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'تقييم النجوم',
      titleEn: 'Floating Star Score Arc',
      useCase: 'عرض تقييم المستخدمين أو جودة الخدمة بخمس نجوم متوهجة في قوس علوي فوق كبسولة التقييم.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 118);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;
        drawSoftAura(ctx, B.CX, y + 54 * s, 138 * s, 52 * s, a * 0.78, 'navy');

        // 5 bare glowing geometric stars in a gentle upward arch (RTL pop order)
        const starCount = 5;
        const stepX = 46 * s;
        const baseY = y + 48 * s;

        for (let i = 0; i < starCount; i++) {
          const offset = i - 2; // -2..+2
          const sx = B.CX - offset * stepX; // index 0 starts on right (RTL)
          const archDrop = (offset * offset) * 4.5 * s;
          const sy = baseY + archDrop;

          const delay = 0.20 + i * 0.17;
          const sp = easeOutBack(invLerp(delay, delay + 0.36, t), 1.45);
          const sa = a * clamp(sp, 0, 1);
          if (sa <= 0.005) continue;

          const sc = lerp(0.35, 1, clamp(sp, 0, 1.12));
          const outerR = 16.5 * s * sc;
          const innerR = 7.4 * s * sc;

          drawCoralGlow(ctx, sx, sy, 22 * s * sc, sa * 0.62);

          ctx.save();
          ctx.globalAlpha = sa;
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 10 * s;

          if (i < 4) {
            drawStarPath(ctx, sx, sy, outerR, innerR);
            ctx.fillStyle = i % 2 === 0 ? C.coral : C.cream;
            ctx.fill();
            // Subtle inner highlight for Coral stars
            if (i % 2 === 0) {
              drawStarPath(ctx, sx, sy, outerR * 0.54, innerR * 0.54);
              ctx.fillStyle = 'rgba(244, 237, 224, 0.25)';
              ctx.fill();
            }
          } else {
            // 5th star: partial Coral/Cream highlight representing 4.8
            drawStarPath(ctx, sx, sy, outerR, innerR);
            ctx.fillStyle = C.slateSoft;
            ctx.fill();
            ctx.save();
            ctx.clip();
            ctx.fillStyle = C.coral;
            ctx.fillRect(sx - outerR, sy - outerR, outerR * 1.65, outerR * 2);
            ctx.restore();
          }
          ctx.restore();
        }

        // Compact 4.8 / 5 floating pill beneath
        const pillP = easeOutBack(invLerp(0.92, 1.42, t), 1.2);
        const pillA = a * clamp(pillP, 0, 1);
        if (pillA > 0.01) {
          drawPill(ctx, '4.8 / 5', B.CX, y + 90 * s, 28 * s, C.overlayGlass, C.cream, pillA, s, 96);
          drawSub(ctx, 'تقييم العملاء الموثّق', B.CX, y + 118 * s, 11 * s, C.creamMuted, 'center', pillA * 0.9, 170 * s);
        }
      },
    },

    // =====================================================================
    // 08. TWO INDEPENDENT PILLS — قبل وبعد
    // =====================================================================
    {
      id: 'ov08-before-after',
      num: '08',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'قبل وبعد',
      titleEn: 'Two Independent Before/After Pills',
      useCase: 'مقارنة بصرية فورية بين الزمن المستغرق قبل الأتمتة وبعدها عبر كبسولتين مستقلتين تفصل بينهما مسافة مفتوحة.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 114);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;

        // Top shorter muted Slate pill ('قبل: 45 د') sliding right
        const topP = easeOutCubic(invLerp(0.16, 0.85, t));
        const topA = a * topP;
        const topW = 166 * s;
        const topH = 38 * s;
        const topFinalX = B.R - topW;
        const topX = lerp(topFinalX - 36 * s, topFinalX, topP);
        const topY = y + 12 * s;

        if (topA > 0.01) {
          ctx.save();
          ctx.globalAlpha = topA;
          ctx.shadowColor = C.shadow;
          ctx.shadowBlur = 16 * s;
          ctx.shadowOffsetY = 5 * s;
          ctx.fillStyle = C.slate;
          ctx.beginPath();
          ctx.roundRect(topX, topY, topW, topH, 999);
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = C.line;
          ctx.lineWidth = 1 * s;
          ctx.stroke();
          ctx.restore();

          drawSub(ctx, 'قبل: 45 د', topX + topW * 0.5, topY + 24 * s, 14.5 * s, C.creamMuted, 'center', topA, topW - 24 * s);
        }

        // Open air between them -> Bottom crisp Coral pill ('بعد: 4 د') sliding left
        const botP = easeOutBack(invLerp(0.58, 1.32, t), 1.15);
        const botA = a * clamp(botP, 0, 1);
        const botW = 228 * s;
        const botH = 44 * s;
        const botFinalX = B.L;
        const botX = lerp(botFinalX + 42 * s, botFinalX, clamp(botP, 0, 1.05));
        const botY = topY + topH + 16 * s;

        if (botA > 0.01) {
          drawCoralGlow(ctx, botX + botW * 0.5, botY + botH * 0.5, 92 * s, botA * 0.35);
          ctx.save();
          ctx.globalAlpha = botA;
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 18 * s;
          ctx.shadowOffsetY = 6 * s;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(botX, botY, botW, botH, 999);
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, 'بعد: 4 د', botX + botW * 0.5, botY + 28 * s, 18 * s, C.navyDeep, 'center', botA, botW - 28 * s);
        }
      },
    },

    // =====================================================================
    // 09. ASYMMETRIC SHOULDER BADGE — شارة العائد (زاوية)
    // =====================================================================
    {
      id: 'ov09-roi-badge',
      num: '09',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'شارة العائد (زاوية)',
      titleEn: 'Asymmetric Shoulder ROI Badge',
      useCase: 'شارة مدمجة تستقر في الزاوية اليمنى قرب الكتف لعرض مضاعف العائد دون تغطية منتصف الإطار.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 114);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;

        // Compact square-rounded badge (136*s × 110*s, NOT full width) on right edge
        const bw = 136 * s;
        const bh = 110 * s;
        const bx = B.R - bw;
        const by = y + 4 * s;
        drawCard(ctx, bx, by, bw, bh, a, 18 * s);

        const padX = 14 * s;
        const ir = bx + bw - padX;
        const maxTextW = bw - padX * 2;

        const countP = easeOutQuart(invLerp(0.20, 1.45, t));
        const roi = (1 + 3.2 * countP).toFixed(1);

        drawDisplay(ctx, `+${roi}×`, ir, by + 36 * s, 27 * s, C.coral, 'right', a, maxTextW);
        drawSub(ctx, 'العائد المتوقع', ir, by + 56 * s, 11 * s, C.creamMuted, 'right', a * 0.92, maxTextW);

        // 4 rising mini Coral bars along bottom of badge
        const bars = [0.34, 0.54, 0.76, 1.0];
        const barW = 16 * s;
        const barGap = 8 * s;
        const maxBarH = 30 * s;
        const baseLineY = by + bh - 14 * s;
        const totalBarsW = bars.length * barW + (bars.length - 1) * barGap;
        const startX = bx + (bw - totalBarsW) * 0.5;

        bars.forEach((ratio, idx) => {
          const bp = easeOutBack(invLerp(0.32 + idx * 0.16, 0.84 + idx * 0.16, t), 1.1);
          const curH = maxBarH * ratio * clamp(bp, 0, 1.06);
          if (curH <= 1) return;

          const rx = startX + idx * (barW + barGap);
          const ry = baseLineY - curH;

          ctx.save();
          ctx.globalAlpha = a * (0.55 + 0.45 * (idx / (bars.length - 1)));
          if (idx === bars.length - 1) {
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 10 * s;
          }
          ctx.fillStyle = idx === 0 ? C.slate : C.coral;
          ctx.beginPath();
          ctx.roundRect(rx, ry, barW, curH, 4 * s);
          ctx.fill();
          ctx.restore();
        });
      },
    },

    // =====================================================================
    // 10. PURE BATTERY SILHOUETTE — بطارية الإنتاجية
    // =====================================================================
    {
      id: 'ov10-battery-shape',
      num: '10',
      cat: 'stats',
      catLabel: 'أرقام ومؤشرات',
      titleAr: 'بطارية الإنتاجية',
      titleEn: 'Productivity Battery Silhouette',
      useCase: 'تمثيل شحن الإنتاجية أو الطاقة الذهنية بشكل بطارية أفقية متوهجة تطفو بحرية فوق الفيديو.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t, anchorY) {
        const B = box(w, h, anchorY ?? h * 0.62, 118);
        const { s } = B;
        const e = env(t, this.duration, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = B.Y + e.dy;
        const batW = 216 * s;
        const batH = 62 * s;
        const capW = 10 * s;
        const capH = 26 * s;
        const batX = B.CX - (batW - capW) * 0.5;
        const batY = y + 40 * s;

        drawSoftAura(ctx, B.CX, batY + batH * 0.5, 148 * s, 56 * s, a * 0.82, 'navy');

        // Charge progress across 5 segments
        const chargeP = easeOutCubic(invLerp(0.20, 1.85, t));
        const pct = Math.round(chargeP * 100);

        // Bare header above battery: title on right, 100% on left
        drawDisplay(ctx, 'بطارية الإنتاجية', batX + batW, batY - 12 * s, 16 * s, C.cream, 'right', a, 148 * s);
        drawDisplay(ctx, `${pct}%`, batX, batY - 12 * s, 21 * s, C.coral, 'left', a, 70 * s);

        // Positive terminal cap on the LEFT
        const capActive = chargeP > 0.92;
        ctx.save();
        ctx.globalAlpha = a;
        if (capActive) {
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 12 * s;
        }
        ctx.fillStyle = capActive ? C.coral : C.creamMuted;
        ctx.beginPath();
        ctx.roundRect(batX - capW, batY + (batH - capH) * 0.5, capW + 2 * s, capH, [5 * s, 0, 0, 5 * s]);
        ctx.fill();
        ctx.restore();

        // Battery body silhouette
        ctx.save();
        ctx.globalAlpha = a;
        ctx.shadowColor = C.shadow;
        ctx.shadowBlur = 18 * s;
        ctx.shadowOffsetY = 6 * s;
        ctx.fillStyle = C.overlayGlass;
        ctx.beginPath();
        ctx.roundRect(batX, batY, batW, batH, 13 * s);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = capActive ? C.coral : C.line;
        ctx.lineWidth = 2.2 * s;
        ctx.stroke();
        ctx.restore();

        // 5 internal glowing segments charging RTL (right to left toward positive cap)
        const segCount = 5;
        const pad = 8 * s;
        const segGap = 6 * s;
        const innerW = batW - pad * 2;
        const segW = (innerW - segGap * (segCount - 1)) / segCount;
        const segH = batH - pad * 2;

        for (let i = 0; i < segCount; i++) {
          const segStart = i / segCount;
          const segEnd = (i + 1) / segCount;
          const segFill = clamp((chargeP - segStart) / (segEnd - segStart), 0, 1);

          // RTL: i=0 starts on the right, i=4 finishes on the left next to terminal cap
          const sx = batX + batW - pad - segW - i * (segW + segGap);
          const sy = batY + pad;

          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = C.overlayInner;
          ctx.beginPath();
          ctx.roundRect(sx, sy, segW, segH, 6 * s);
          ctx.fill();

          if (segFill > 0.02) {
            ctx.globalAlpha = a * segFill;
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 12 * s;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(sx, sy, segW, segH, 6 * s);
            ctx.fill();
          }
          ctx.restore();
        }
      },
    },
  ]);
})();
