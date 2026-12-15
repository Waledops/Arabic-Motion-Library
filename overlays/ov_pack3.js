// =========================================================================
//  OVERLAY PACK 3 — SHAPE-DIVERSE CALLOUTS & FREE GRAPHICS (21–30)
//  Category: 'callout' ('رسوم وتنبيهات')
//  9:16 Talking-Head Arabic RTL · Brand Dark ONLY · Frameless Silhouettes
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    box, env, drawSoftAura, drawDisc, drawDisplay, drawSub, drawPill,
    register,
  } = OV;

  const CAT = 'callout';
  const CAT_LABEL = 'رسوم وتنبيهات';
  const DUR = 4.4;

  function drawDot(ctx, cx, cy, r, color, alpha = 1) {
    if (alpha <= 0.005 || r <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBookmarkPath(ctx, cx, cy, bw, bh) {
    const hw = bw * 0.5;
    const hh = bh * 0.5;
    const r = Math.min(3, bw * 0.22);
    ctx.beginPath();
    ctx.moveTo(cx - hw + r, cy - hh);
    ctx.lineTo(cx + hw - r, cy - hh);
    ctx.quadraticCurveTo(cx + hw, cy - hh, cx + hw, cy - hh + r);
    ctx.lineTo(cx + hw, cy + hh);
    ctx.lineTo(cx, cy + hh - bh * 0.28);
    ctx.lineTo(cx - hw, cy + hh);
    ctx.lineTo(cx - hw, cy - hh + r);
    ctx.quadraticCurveTo(cx - hw, cy - hh, cx - hw + r, cy - hh);
    ctx.closePath();
  }

  register([
    // =====================================================================
    // 21. HAIRLINE POINTER CALLOUT — مؤشر توضيحي
    // =====================================================================
    {
      id: 'ov21-pointer-callout',
      num: 21,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'مؤشر توضيحي',
      titleEn: 'Hairline Pointer Callout',
      useCase: 'إبراز نقطة محورية أثناء الشرح بمؤشر خطي تحريري عائم بدون أي صندوق',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 118);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = b.Y + e.dy;
        const dotX = b.L + 18 * s;
        const dotY = y + 84 * s;
        const elbowX = b.L + 64 * s;
        const elbowY = y + 48 * s;
        const endX = b.R - 4 * s;

        // Soft frameless radial scrim behind floating text
        drawSoftAura(ctx, b.CX + 38 * s, y + 48 * s, 145 * s, 50 * s, a * 0.92, 'navy');
        drawSoftAura(ctx, dotX, dotY, 26 * s, 26 * s, a * 0.7, 'coral');

        // Pulsing Coral anchor dot on the left
        const dotP = easeOutBack(invLerp(0.08, 0.45, t), 1.3);
        const pulse = (t * 1.15) % 1;
        if (dotP > 0.01) {
          ctx.save();
          ctx.globalAlpha = a * (1 - pulse) * 0.65;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.arc(dotX, dotY, lerp(5 * s, 20 * s, easeOutCubic(pulse)), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = a * clamp(dotP, 0, 1);
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 12 * s;
          drawDot(ctx, dotX, dotY, 5.5 * s * clamp(dotP, 0, 1), C.coral, a);
          ctx.restore();
          drawDot(ctx, dotX, dotY, 2 * s, C.cream, a * 0.9);
        }

        // Crisp angled hairline extending from anchor dot to floating headline
        const lineP = easeOutCubic(invLerp(0.22, 0.95, t));
        if (lineP > 0.005) {
          const seg1 = Math.hypot(elbowX - dotX, elbowY - dotY);
          const seg2 = endX - elbowX;
          const totalLen = seg1 + seg2;
          const curLen = totalLen * lineP;

          ctx.save();
          ctx.globalAlpha = a * 0.92;
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 1.5 * s;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = C.shadow;
          ctx.shadowBlur = 6 * s;
          ctx.beginPath();
          ctx.moveTo(dotX, dotY);
          if (curLen <= seg1) {
            const k = curLen / seg1;
            ctx.lineTo(lerp(dotX, elbowX, k), lerp(dotY, elbowY, k));
          } else {
            ctx.lineTo(elbowX, elbowY);
            const k = (curLen - seg1) / seg2;
            ctx.lineTo(lerp(elbowX, endX, k), elbowY);
          }
          ctx.stroke();
          ctx.restore();
        }

        // Bare floating Arabic headline & subtitle above/below the right arm
        const txtP = easeOutCubic(invLerp(0.45, 0.98, t));
        const txtA = a * txtP;
        const txtShift = (1 - txtP) * 10 * s;
        const textMaxW = endX - elbowX - 10 * s;

        drawDisplay(ctx, 'الفكرة الجوهرية', endX, elbowY - 12 * s + txtShift, 22 * s, C.cream, 'right', txtA, textMaxW);
        drawSub(ctx, 'الوضوح يضاعف أثر رسالتك فوراً', endX, elbowY + 21 * s + txtShift, 13 * s, C.creamMuted, 'right', txtA * 0.92, textMaxW);
      },
    },

    // =====================================================================
    // 22. FRAMELESS STRIKE -> CORAL PILL — الخرافة ← الحقيقة
    // =====================================================================
    {
      id: 'ov22-myth-truth',
      num: 22,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'الخرافة ← الحقيقة',
      titleEn: 'Frameless Strike to Coral Pill',
      useCase: 'شطب الفكرة الخاطئة مباشرة فوق الفيديو واستبدالها بحقيقة سريعة في كبسولة مرجانية',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 114);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const cy = b.Y + 58 * s + e.dy;
        const maxW = b.W - 12 * s;
        const mythText = 'العمل لساعات أطول';
        const truthText = 'النظام الذكي هو الحل';

        const strikeP = easeOutCubic(invLerp(0.82, 1.38, t));
        const swapP = easeInOutCubic(invLerp(1.62, 2.15, t));
        const mythA = a * (1 - swapP);
        const pillP = easeOutBack(invLerp(1.88, 2.42, t), 1.35);
        const pillA = a * clamp(pillP, 0, 1);

        // Phase 1: Bare muted Arabic phrase + Coral strikethrough
        if (mythA > 0.01) {
          const drift = swapP * 10 * s;
          drawSoftAura(ctx, b.CX, cy - 6 * s + drift, 135 * s, 38 * s, mythA * 0.9, 'navy');
          drawSub(ctx, 'اعتقاد شائع', b.CX, cy - 26 * s + drift, 12 * s, C.creamMuted, 'center', mythA * 0.72, maxW);
          drawDisplay(ctx, mythText, b.CX, cy + 4 * s + drift, 24 * s, C.creamMuted, 'center', mythA * 0.95, maxW);

          if (strikeP > 0.01) {
            ctx.save();
            ctx.font = `800 ${24 * s}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
            const tw = Math.min(maxW, ctx.measureText(mythText).width);
            const xRight = b.CX + tw * 0.5 + 8 * s;
            const xLeft = b.CX - tw * 0.5 - 8 * s;
            const lineY = cy - 4 * s + drift;
            ctx.globalAlpha = mythA;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 3.5 * s;
            ctx.lineCap = 'round';
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 10 * s;
            ctx.beginPath();
            ctx.moveTo(xRight, lineY);
            ctx.lineTo(lerp(xRight, xLeft, strikeP), lineY);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Phase 2: Sharp popping Coral pill
        if (pillA > 0.01) {
          const scale = lerp(0.76, 1, clamp(pillP, 0, 1.08));
          drawSoftAura(ctx, b.CX, cy, 145 * s, 44 * s, pillA * 0.85, 'coral');

          ctx.save();
          ctx.translate(b.CX, cy);
          ctx.scale(scale, scale);
          ctx.translate(-b.CX, -cy);
          drawPill(ctx, truthText, b.CX, cy, 40 * s, C.coral, C.navy, pillA, s, 210);
          ctx.restore();

          const subP = easeOutCubic(invLerp(2.18, 2.65, t));
          drawSub(ctx, 'الحقيقة العملية', b.CX, cy - 30 * s, 12 * s, C.cream, 'center', pillA * subP * 0.9, maxW);
        }
      },
    },

    // =====================================================================
    // 23. FRAMELESS EXPONENTIAL CURVE — منحنى التراكم العائم
    // =====================================================================
    {
      id: 'ov23-bare-exp-curve',
      num: 23,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'منحنى التراكم العائم',
      titleEn: 'Frameless Exponential Curve',
      useCase: 'توضيح القفزة الأسية وأثر التراكم بمنحنى متوهج حر بدون خلفية مستطيلة',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 124);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = b.Y + e.dy;
        const xL = b.L + 8 * s;
        const xR = b.R - 18 * s;
        const baseY = y + 104 * s;
        const topY = y + 26 * s;

        drawSoftAura(ctx, b.CX, y + 64 * s, 155 * s, 56 * s, a * 0.85, 'navy');

        // Faint dotted horizontal baseline
        const baseP = easeOutCubic(invLerp(0.08, 0.55, t));
        ctx.save();
        ctx.globalAlpha = a * baseP * 0.55;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.4 * s;
        ctx.setLineDash([4 * s, 5 * s]);
        ctx.beginPath();
        ctx.moveTo(xL, baseY);
        ctx.lineTo(lerp(xL, xR + 10 * s, baseP), baseY);
        ctx.stroke();
        ctx.restore();

        // Bare glowing Coral exponential curve
        const drawP = easeInOutCubic(invLerp(0.28, 1.75, t));
        const steps = 40;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * drawP;
          const px = lerp(xL, xR, u);
          const py = lerp(baseY - 3 * s, topY, Math.pow(u, 3.1));
          pts.push([px, py]);
        }

        if (drawP > 0.01) {
          const last = pts[pts.length - 1];

          // Subtle open-air gradient trail beneath curve (no card edges)
          ctx.save();
          ctx.globalAlpha = a * 0.55;
          const grad = ctx.createLinearGradient(0, topY, 0, baseY);
          grad.addColorStop(0, C.coralSoft);
          grad.addColorStop(1, 'rgba(255, 107, 91, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(pts[0][0], baseY);
          pts.forEach(([px, py]) => ctx.lineTo(px, py));
          ctx.lineTo(last[0], baseY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Glowing Coral stroke
          ctx.save();
          ctx.globalAlpha = a;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 3.2 * s;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 14 * s;
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();
          ctx.restore();

          // Leading glowing dot at tip
          drawDot(ctx, last[0], last[1], 4.5 * s, C.cream, a);
          drawDot(ctx, last[0], last[1], 8 * s, C.coralSoft, a * 0.8);
        }

        // Bare floating caption in open upper-left pocket
        const lblP = easeOutCubic(invLerp(0.42, 0.95, t));
        const lblA = a * lblP;
        drawDisplay(ctx, 'أثر التراكم', b.CX + 26 * s, y + 40 * s, 21 * s, C.cream, 'right', lblA, 155 * s);
        drawSub(ctx, 'البداية هادئة والنتائج تتضاعف', b.CX + 26 * s, y + 63 * s, 12.5 * s, C.creamMuted, 'right', lblA * 0.88, 155 * s);

        // Floating 10x Coral pill at the peak
        const pillP = easeOutBack(invLerp(1.55, 2.05, t), 1.35);
        const pillA = a * clamp(pillP, 0, 1);
        if (pillA > 0.01) {
          const px = xR - 14 * s;
          const py = topY - 4 * s;
          const sc = lerp(0.75, 1, clamp(pillP, 0, 1.06));
          drawSoftAura(ctx, px, py, 34 * s, 24 * s, pillA * 0.7, 'coral');
          ctx.save();
          ctx.translate(px, py);
          ctx.scale(sc, sc);
          ctx.translate(-px, -py);
          drawPill(ctx, '10×', px, py, 27 * s, C.coral, C.navy, pillA, s, 58);
          ctx.restore();
        }
      },
    },

    // =====================================================================
    // 24. PURE FLOATING DONUT RING — حلقة توزيع الوقت
    // =====================================================================
    {
      id: 'ov24-free-donut',
      num: 24,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'حلقة توزيع الوقت',
      titleEn: 'Pure Floating Donut Ring',
      useCase: 'عرض نسب توزيع الوقت أو الميزانية بحلقة عائمة حرة دون صندوق مستطيل',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 120);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = b.Y + e.dy;
        const cx = b.L + 56 * s;
        const cy = y + 60 * s;
        const ringR = 38 * s;

        // Free-floating circular glass disc for the donut + soft aura for right text
        drawDisc(ctx, cx, cy, 49 * s, a * 0.92);
        drawSoftAura(ctx, b.R - 86 * s, cy, 118 * s, 52 * s, a * 0.9, 'navy');

        const segs = [
          { pct: 0.55, label: '55% — بناء النظام', color: C.coral, delay: 0.25 },
          { pct: 0.30, label: '30% — صناعة المحتوى', color: C.cream, delay: 0.62 },
          { pct: 0.15, label: '15% — مهام يومية', color: C.slate, delay: 0.98 },
        ];

        // Subtle track ring
        ctx.save();
        ctx.globalAlpha = a * 0.45;
        ctx.strokeStyle = C.overlayInner;
        ctx.lineWidth = 10.5 * s;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        let startAng = -Math.PI * 0.5;
        const gapAng = 0.08;
        segs.forEach((seg) => {
          const fullSpan = seg.pct * Math.PI * 2 - gapAng;
          const p = easeOutCubic(invLerp(seg.delay, seg.delay + 0.55, t));
          if (p > 0.01 && fullSpan > 0) {
            ctx.save();
            ctx.globalAlpha = a;
            ctx.strokeStyle = seg.color;
            ctx.lineWidth = 10.5 * s;
            ctx.lineCap = 'round';
            if (seg.color === C.coral) {
              ctx.shadowColor = C.coralGlow;
              ctx.shadowBlur = 10 * s;
            }
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, startAng, startAng + fullSpan * p);
            ctx.stroke();
            ctx.restore();
          }
          startAng += seg.pct * Math.PI * 2;
        });

        // Center donut value
        const cP = easeOutCubic(invLerp(0.3, 0.85, t));
        drawDisplay(ctx, '100%', cx, cy + 5 * s, 14 * s, C.cream, 'center', a * cP, 48 * s);

        // 3 bare dot-labeled Arabic lines on the right
        const rightX = b.R - 2 * s;
        const maxW = b.R - (cx + 62 * s);
        const startY = y + 31 * s;
        const rowGap = 30 * s;

        segs.forEach((seg, i) => {
          const rp = easeOutCubic(invLerp(seg.delay + 0.1, seg.delay + 0.55, t));
          const ra = a * rp;
          if (ra <= 0.005) return;
          const ry = startY + i * rowGap + (1 - rp) * 6 * s;

          drawDot(ctx, rightX - 5 * s, ry - 4 * s, 4.5 * s, seg.color, ra);
          drawSub(ctx, seg.label, rightX - 17 * s, ry, 13.5 * s, i === 0 ? C.cream : C.creamMuted, 'right', ra, maxW - 18 * s);
        });
      },
    },

    // =====================================================================
    // 25. FLOATING AUDIO/SIGNAL BARS — الإشارة مقابل الضوضاء
    // =====================================================================
    {
      id: 'ov25-bare-equalizer',
      num: 25,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'الإشارة مقابل الضوضاء',
      titleEn: 'Floating Signal vs Noise Bars',
      useCase: 'فصل الإشارة المهمة عن الضوضاء العشوائية بأعمدة صوتية عائمة مباشرة فوق الفيديو',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 122);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = b.Y + e.dy;
        const count = 16;
        const barW = 7.5 * s;
        const gap = 8 * s;
        const totalW = count * barW + (count - 1) * gap;
        const startX = b.CX - totalW * 0.5;
        const baseY = y + 78 * s;

        drawSoftAura(ctx, b.CX, y + 62 * s, 158 * s, 54 * s, a * 0.88, 'navy');

        const focusP = easeInOutCubic(invLerp(1.35, 2.2, t));
        const signalHeights = [54 * s, 72 * s, 58 * s];

        for (let i = 0; i < count; i++) {
          const isSignal = i >= 6 && i <= 8;
          const barDelay = 0.06 + Math.abs(i - 7.5) * 0.03;
          const enterBar = easeOutBack(invLerp(barDelay, barDelay + 0.35, t), 1.1);
          if (enterBar <= 0.01) continue;

          // Chaotic multi-wave motion for noise phase
          const noiseWave = 0.5 + 0.5 * Math.sin(t * 7.2 + i * 1.45) * Math.cos(t * 3.7 + i * 0.8);
          const noiseH = lerp(14 * s, 46 * s, noiseWave);

          let barH;
          let barAlpha;
          let col;

          if (isSignal) {
            const sigIdx = i - 6;
            const pulse = 1 + 0.07 * Math.sin(t * 5.2 + sigIdx * 0.9);
            const targetH = signalHeights[sigIdx] * pulse;
            barH = lerp(noiseH, targetH, focusP) * clamp(enterBar, 0, 1.05);
            barAlpha = a * lerp(0.75, 1, focusP);
            col = focusP > 0.35 ? C.coral : C.creamMuted;
          } else {
            barH = lerp(noiseH, 6 * s, focusP) * clamp(enterBar, 0, 1.05);
            barAlpha = a * lerp(0.65, 0.28, focusP);
            col = C.slate;
          }

          const bx = startX + i * (barW + gap);
          const by = baseY - barH;

          ctx.save();
          ctx.globalAlpha = barAlpha;
          if (isSignal && focusP > 0.3) {
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 14 * s * focusP;
          }
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(bx, by, barW, barH, 999);
          ctx.fill();
          ctx.restore();
        }

        // Bare floating Arabic caption
        const capP = easeOutCubic(invLerp(1.55, 2.1, t));
        const capA = a * lerp(0.55, 1, capP);
        const capText = focusP > 0.45 ? 'إشارة صافية' : 'ضوضاء مشتّتة';
        const capCol = focusP > 0.45 ? C.cream : C.creamMuted;
        drawDisplay(ctx, capText, b.CX, y + 106 * s, 20 * s, capCol, 'center', capA, b.W);
      },
    },

    // =====================================================================
    // 26. FREE-FLOATING VENN CIRCLES — دوائر التقاطع
    // =====================================================================
    {
      id: 'ov26-free-venn',
      num: 26,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'دوائر التقاطع',
      titleEn: 'Free-Floating Venn Circles',
      useCase: 'إبراز نقطة القوة والتميز الناتجة عن التقاء عاملين بدائرتين عائمتين بدون خلفية',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 128);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const cy = b.Y + 52 * s + e.dy;
        const r = 46 * s;
        const glideP = easeInOutCubic(invLerp(0.35, 1.55, t));
        const offset = lerp(64 * s, 27 * s, glideP);
        const leftCX = b.CX - offset;
        const rightCX = b.CX + offset;

        drawSoftAura(ctx, b.CX, cy + 8 * s, 140 * s, 62 * s, a * 0.72, 'navy');

        // Translucent circles
        const drawVennCircle = (cx) => {
          ctx.save();
          ctx.globalAlpha = a * 0.78;
          ctx.fillStyle = C.overlayGlass;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = a * 0.68;
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 1.6 * s;
          ctx.stroke();
          ctx.restore();
        };

        drawVennCircle(leftCX);
        drawVennCircle(rightCX);

        // Glowing Coral lens intersection clipped accurately to both circles
        const overlapP = easeOutCubic(invLerp(1.12, 1.75, t));
        if (overlapP > 0.01) {
          drawSoftAura(ctx, b.CX, cy, 42 * s, 46 * s, a * overlapP * 0.85, 'coral');
          ctx.save();
          ctx.beginPath();
          ctx.arc(leftCX, cy, r - 1 * s, 0, Math.PI * 2);
          ctx.clip();
          ctx.beginPath();
          ctx.arc(rightCX, cy, r - 1 * s, 0, Math.PI * 2);
          ctx.clip();

          const pulse = 0.85 + 0.15 * Math.sin(t * 4.5);
          ctx.globalAlpha = a * overlapP * 0.88 * pulse;
          ctx.fillStyle = C.coral;
          ctx.fillRect(b.CX - r, cy - r, r * 2, r * 2);
          ctx.restore();
        }

        // Circle labels on outer lobes
        const lblA = a * easeOutCubic(invLerp(0.25, 0.75, t));
        drawSub(ctx, 'المهارة', rightCX + 14 * s, cy + 4 * s, 13 * s, C.cream, 'center', lblA, 54 * s);
        drawSub(ctx, 'الشغف', leftCX - 14 * s, cy + 4 * s, 13 * s, C.cream, 'center', lblA, 54 * s);

        // Bare Coral intersection label below
        const tagP = easeOutBack(invLerp(1.55, 2.08, t), 1.25);
        const tagA = a * clamp(tagP, 0, 1);
        if (tagA > 0.01) {
          const ty = cy + r + 24 * s + (1 - clamp(tagP, 0, 1.05)) * 8 * s;
          drawDisplay(ctx, 'نقطة التميّز', b.CX, ty, 19 * s, C.coral, 'center', tagA, b.W);
        }
      },
    },

    // =====================================================================
    // 27. CONCENTRIC TARGET RINGS — دقة الاستهداف
    // =====================================================================
    {
      id: 'ov27-free-bullseye',
      num: 27,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'دقة الاستهداف',
      titleEn: 'Concentric Target Rings',
      useCase: 'تحديد العميل المثالي أو الهدف الأساسي بحلقات تصويب عائمة ومؤشر خطي حر',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 118);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = b.Y + e.dy;
        const cx = b.L + 52 * s;
        const cy = y + 59 * s;

        drawSoftAura(ctx, cx, cy, 62 * s, 62 * s, a * 0.85, 'navy');
        drawSoftAura(ctx, b.R - 86 * s, cy, 122 * s, 46 * s, a * 0.9, 'navy');

        // 4 bare concentric rings expanding freely on the left
        const radii = [46 * s, 34 * s, 22 * s, 10 * s];
        radii.forEach((rad, i) => {
          const delay = 0.08 + i * 0.14;
          const rp = easeOutBack(invLerp(delay, delay + 0.45, t), 1.15);
          const ra = a * clamp(rp, 0, 1);
          if (ra <= 0.005) return;

          const curR = rad * clamp(rp, 0, 1.05);
          if (i < 3) {
            ctx.save();
            ctx.globalAlpha = ra * (0.35 + i * 0.2);
            ctx.strokeStyle = i === 2 ? C.coral : C.cream;
            ctx.lineWidth = 1.6 * s;
            ctx.beginPath();
            ctx.arc(cx, cy, curR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else {
            // Pulsing Coral bullseye center
            const pulse = (t * 1.1) % 1;
            ctx.save();
            ctx.globalAlpha = ra * (1 - pulse) * 0.7;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 1.8 * s;
            ctx.beginPath();
            ctx.arc(cx, cy, lerp(curR, curR + 14 * s, easeOutCubic(pulse)), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            ctx.save();
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 12 * s;
            drawDot(ctx, cx, cy, curR, C.coral, ra);
            ctx.restore();
            drawDot(ctx, cx, cy, 3 * s, C.cream, ra);
          }
        });

        // Hairline extending right from bullseye to bare headline
        const lineP = easeOutCubic(invLerp(0.55, 1.15, t));
        const lineStartX = cx + 14 * s;
        const lineEndX = cx + 82 * s;
        if (lineP > 0.01) {
          ctx.save();
          ctx.globalAlpha = a * 0.9;
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 1.5 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(lineStartX, cy);
          ctx.lineTo(lerp(lineStartX, lineEndX, lineP), cy);
          ctx.stroke();
          ctx.restore();
        }

        const txtP = easeOutCubic(invLerp(0.75, 1.28, t));
        const txtA = a * txtP;
        const shift = (1 - txtP) * 8 * s;
        const textMaxW = b.R - (lineEndX + 8 * s);

        drawDisplay(ctx, 'عميلك المثالي', b.R, cy - 2 * s + shift, 22 * s, C.cream, 'right', txtA, textMaxW);
        drawSub(ctx, 'رسالة دقيقة تصيب الهدف', b.R, cy + 23 * s + shift, 12.5 * s, C.creamMuted, 'right', txtA * 0.9, textMaxW);
      },
    },

    // =====================================================================
    // 28. FRAMELESS BELL CURVE — أفضل 1% فقط
    // =====================================================================
    {
      id: 'ov28-bare-bell',
      num: 28,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'أفضل 1% فقط',
      titleEn: 'Frameless Bell Curve',
      useCase: 'توضيح الفارق النوعي للنخبة أو الشريحة النادرة على منحنى الجرس العائم',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 126);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = b.Y + e.dy;
        const xL = b.L + 8 * s;
        const xR = b.R - 8 * s;
        const baseY = y + 104 * s;
        const amp = 68 * s;

        drawSoftAura(ctx, b.CX, y + 66 * s, 156 * s, 54 * s, a * 0.88, 'navy');

        const gauss = (u) => Math.exp(-0.5 * Math.pow((u - 0.52) / 0.165, 2));
        const drawP = easeInOutCubic(invLerp(0.2, 1.35, t));

        // Faint baseline
        ctx.save();
        ctx.globalAlpha = a * 0.45;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.moveTo(xL, baseY);
        ctx.lineTo(xR, baseY);
        ctx.stroke();
        ctx.restore();

        // Main Gaussian curve + subtle open fill
        const steps = 60;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * drawP;
          pts.push([lerp(xL, xR, u), baseY - gauss(u) * amp]);
        }

        if (drawP > 0.01) {
          ctx.save();
          ctx.globalAlpha = a * 0.42;
          const fg = ctx.createLinearGradient(0, baseY - amp, 0, baseY);
          fg.addColorStop(0, C.slateSoft);
          fg.addColorStop(1, 'rgba(58, 80, 107, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(pts[0][0], baseY);
          pts.forEach(([px, py]) => ctx.lineTo(px, py));
          ctx.lineTo(pts[pts.length - 1][0], baseY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = a * 0.88;
          ctx.strokeStyle = C.creamMuted;
          ctx.lineWidth = 2.2 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();
          ctx.restore();
        }

        // Extreme left tail filled in vivid Coral
        const tailMaxU = 0.21;
        const tailP = easeOutCubic(invLerp(1.1, 1.75, t));
        if (tailP > 0.01) {
          const tSteps = 22;
          const tPts = [];
          for (let i = 0; i <= tSteps; i++) {
            const u = (i / tSteps) * tailMaxU * tailP;
            tPts.push([lerp(xL, xR, u), baseY - gauss(u) * amp]);
          }
          ctx.save();
          ctx.globalAlpha = a * 0.92;
          ctx.fillStyle = C.coral;
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 14 * s;
          ctx.beginPath();
          ctx.moveTo(tPts[0][0], baseY);
          tPts.forEach(([px, py]) => ctx.lineTo(px, py));
          ctx.lineTo(tPts[tPts.length - 1][0], baseY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Floating 1% callout + vertical pointer tick over left tail
        const tagP = easeOutBack(invLerp(1.5, 2.02, t), 1.3);
        const tagA = a * clamp(tagP, 0, 1);
        if (tagA > 0.01) {
          const tailX = lerp(xL, xR, 0.13);
          const tailTopY = baseY - gauss(0.13) * amp;
          const pillY = y + 42 * s;

          ctx.save();
          ctx.globalAlpha = tagA * 0.9;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.5 * s;
          ctx.beginPath();
          ctx.moveTo(tailX, pillY + 14 * s);
          ctx.lineTo(tailX, tailTopY - 4 * s);
          ctx.stroke();
          ctx.restore();

          drawPill(ctx, '1%', tailX, pillY, 26 * s, C.coral, C.navy, tagA, s, 48);
        }

        // Bare Arabic headline on top right
        const txtP = easeOutCubic(invLerp(0.45, 0.95, t));
        drawDisplay(ctx, 'أفضل 1% فقط', b.R - 4 * s, y + 32 * s, 21 * s, C.cream, 'right', a * txtP, 175 * s);
        drawSub(ctx, 'النتائج النادرة يصنعها الاستمرار', b.R - 4 * s, y + 54 * s, 12 * s, C.creamMuted, 'right', a * txtP * 0.85, 175 * s);
      },
    },

    // =====================================================================
    // 29. BARE EDITORIAL QUOTE — اقتباس بلمسة مرجانية
    // =====================================================================
    {
      id: 'ov29-accent-quote',
      num: 29,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'اقتباس بلمسة مرجانية',
      titleEn: 'Bare Editorial Quote',
      useCase: 'عرض اقتباس أو قاعدة ذهبية بخط مرجاني جانبي وتظليل متحرك فوق الفيديو مباشرة',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 114);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const y = b.Y + e.dy;
        const barX = b.R - 8 * s;
        const barTop = y + 20 * s;
        const barH = 74 * s;
        const textR = barX - 14 * s;
        const maxW = b.W - 26 * s;

        drawSoftAura(ctx, b.CX + 6 * s, y + 58 * s, 156 * s, 52 * s, a * 0.92, 'navy');

        // Crisp 4px Coral vertical accent bar on the right edge (zero box!)
        const barP = easeOutCubic(invLerp(0.08, 0.55, t));
        if (barP > 0.01) {
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = C.coral;
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 12 * s;
          ctx.beginPath();
          ctx.roundRect(barX, barTop, 4 * s, barH * barP, 999);
          ctx.fill();
          ctx.restore();
        }

        // Animated Coral highlighter sweep behind "الوضوح"
        const txtP = easeOutCubic(invLerp(0.28, 0.82, t));
        const txtA = a * txtP;
        const line1Y = y + 48 * s + (1 - txtP) * 8 * s;
        const line2Y = y + 82 * s + (1 - txtP) * 8 * s;

        const hiWord = 'الوضوح';
        const line1 = 'الوضوح قبل كل شيء';
        const line2 = 'والتعقيد عدوّ الانتشار';

        const hiP = easeInOutCubic(invLerp(0.95, 1.55, t));
        if (hiP > 0.01 && txtA > 0.01) {
          ctx.save();
          ctx.font = `800 ${23 * s}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
          const fullW = ctx.measureText(line1).width;
          const scaleFactor = fullW > maxW ? (maxW / fullW) * 0.97 : 1;
          const wordW = ctx.measureText(hiWord).width * scaleFactor;
          const padH = 5 * s;
          const hlH = 26 * s * scaleFactor;
          const hlR = textR + padH;
          const hlW = (wordW + padH * 2) * hiP;

          ctx.globalAlpha = txtA * 0.88;
          ctx.fillStyle = C.coralSoft;
          ctx.beginPath();
          ctx.roundRect(hlR - hlW, line1Y - 21 * s * scaleFactor, hlW, hlH, 6 * s);
          ctx.fill();

          // Crisp coral underline accent under the highlighted word
          ctx.globalAlpha = txtA;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(hlR - hlW, line1Y + 4 * s * scaleFactor, hlW, 2.5 * s, 999);
          ctx.fill();
          ctx.restore();
        }

        drawDisplay(ctx, line1, textR, line1Y, 23 * s, C.cream, 'right', txtA, maxW);
        drawSub(ctx, line2, textR, line2Y, 15.5 * s, C.creamMuted, 'right', txtA * 0.92, maxW);
      },
    },

    // =====================================================================
    // 30. COMPACT FLOATING CTA PILL — احفظ المقطع
    // =====================================================================
    {
      id: 'ov30-save-pill',
      num: 30,
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'احفظ المقطع',
      titleEn: 'Compact Floating CTA Pill',
      useCase: 'دعوة مركّزة وأنيقة لحفظ الفيديو في كبسولة ضيّقة عائمة دون حجب المشهد',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY ?? h * 0.625, 76);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;

        const cy = b.Y + 42 * s + e.dy;
        const pillW = 212 * s;
        const pillH = 46 * s;
        const px = b.CX - pillW * 0.5;
        const py = cy - pillH * 0.5;

        const popP = easeOutBack(invLerp(0.05, 0.5, t), 1.25);
        const scale = lerp(0.85, 1, clamp(popP, 0, 1.06));
        const fillP = easeInOutCubic(invLerp(0.75, 1.35, t));
        const pulse = fillP > 0.95 ? 1 + 0.08 * Math.sin((t - 1.35) * 5.0) : 1;

        ctx.save();
        ctx.translate(b.CX, cy);
        ctx.scale(scale, scale);
        ctx.translate(-b.CX, -cy);

        // Sleek narrow capsule pill (NOT a big banner)
        ctx.save();
        ctx.globalAlpha = a;
        ctx.shadowColor = C.shadow;
        ctx.shadowBlur = 20 * s;
        ctx.shadowOffsetY = 6 * s;
        ctx.fillStyle = C.overlayGlass;
        ctx.beginPath();
        ctx.roundRect(px, py, pillW, pillH, 999);
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = C.glassTop;
        ctx.lineWidth = 1.2 * s;
        ctx.stroke();
        ctx.restore();

        // Animated filling Coral bookmark icon on the right inside the capsule
        const iconCX = px + pillW - 28 * s;
        const iconCY = cy;
        const bw = 15 * s * pulse;
        const bh = 20 * s * pulse;

        if (fillP > 0.05) {
          drawSoftAura(ctx, iconCX, iconCY, 22 * s, 22 * s, a * fillP * 0.8, 'coral');
        }

        // Bookmark outline
        ctx.save();
        ctx.globalAlpha = a;
        drawBookmarkPath(ctx, iconCX, iconCY, bw, bh);
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 2 * s;
        ctx.stroke();

        // Animated liquid fill bottom-up inside bookmark
        if (fillP > 0.02) {
          ctx.clip();
          const fillH = bh * fillP;
          ctx.fillStyle = C.coral;
          ctx.fillRect(iconCX - bw, iconCY + bh * 0.5 - fillH, bw * 2, fillH + 2 * s);
        }
        ctx.restore();

        // Sparkle burst when bookmark locks in
        const sparkP = invLerp(1.25, 1.85, t);
        if (sparkP > 0 && sparkP < 1) {
          const spA = a * (1 - sparkP);
          for (let k = 0; k < 4; k++) {
            const ang = -Math.PI * 0.75 + k * (Math.PI * 0.5);
            const r1 = lerp(12 * s, 21 * s, easeOutCubic(sparkP));
            const r2 = lerp(15 * s, 25 * s, easeOutCubic(sparkP));
            ctx.save();
            ctx.globalAlpha = spA;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 1.6 * s;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(iconCX + Math.cos(ang) * r1, iconCY + Math.sin(ang) * r1);
            ctx.lineTo(iconCX + Math.cos(ang) * r2, iconCY + Math.sin(ang) * r2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Arabic CTA text inside capsule
        drawDisplay(ctx, 'احفظ الفيديو الآن', iconCX - 18 * s, cy + 6 * s, 16.5 * s, C.cream, 'right', a, pillW - 62 * s);

        ctx.restore();
      },
    },
  ]);
})();
