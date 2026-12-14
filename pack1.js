// =========================================================================
//  PACK 1 — COMPARISONS & RATIOS (مقارنات ونسب)
//  10 Distinct 9:16 Arabic RTL Motion Graphics Templates (Brand Dark System)
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack, easeGravityDrop,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
    register,
  } = MG;

  // Shared helper: draw a soft coral glow halo
  function drawCoralGlow(ctx, x, y, r, alpha = 1) {
    if (alpha <= 0.005) return;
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

  // Shared helper: draw a pill badge without harsh borders
  function drawPill(ctx, x, y, w, h, fill, text, textColor, fontSize, alpha = 1) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 999);
    ctx.fill();
    ctx.restore();
    drawSub(ctx, text, x + w * 0.5, y + h * 0.67, fontSize, textColor, 'center', alpha);
  }

  register([
    // =====================================================================
    // 01. EFFORT SPECTRUM SLIDER — مستوى الجهد
    // =====================================================================
    {
      id: 'effort-slider',
      num: '01',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'مستوى الجهد',
      titleEn: 'Effort Spectrum Slider',
      useCase: 'تقييم مستوى الجهد أو الصعوبة على مقياس طيفي واضح',
      is3D: false,
      duration: 4.6,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'مستوى الجهد', 'الموقع الفعلي على مقياس الأداء', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 14 * s;
        const cardH = Math.min(285 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.35, 0.85, t));

        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);

        // Slider track geometry (RTL: Right = منخفض 0%, Left = أقصى 100%)
        const padX = 24 * s;
        const trackR = xR - padX;
        const trackL = xL + padX;
        const trackW = trackR - trackL;
        const trackY = cardY + cardH * 0.50;
        const trackH = 14 * s;

        // Animated progress from right (0.06) to center متوسط (0.50)
        const slideP = easeInOutCubic(invLerp(0.95, 2.75, t));
        const pos = lerp(0.06, 0.50, slideP);
        const thumbX = lerp(trackR, trackL, pos);
        const settleA = easeOutCubic(invLerp(2.35, 3.05, t));

        // Hero status readout above track
        const pct = Math.round(pos * 100);
        const statusLabel = pos < 0.34 ? 'منخفض' : pos < 0.68 ? 'متوسط' : 'أقصى';
        drawDisplay(ctx, statusLabel, xR - padX, cardY + 62 * s, 32 * s, C.cream, 'right', cardA);
        drawDisplay(ctx, `${pct}%`, xL + padX, cardY + 62 * s, 28 * s, C.coral, 'left', cardA);
        drawSub(ctx, 'المستوى المختار', xR - padX, cardY + 86 * s, 14.5 * s, C.creamMuted, 'right', cardA * 0.85);

        // Subtle spectrum ticks along track
        const tickCount = 5;
        ctx.save();
        ctx.globalAlpha = cardA * 0.45;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.2 * s;
        for (let i = 0; i < tickCount; i++) {
          const tx = lerp(trackR, trackL, i / (tickCount - 1));
          ctx.beginPath();
          ctx.moveTo(tx, trackY - trackH * 0.5 - 10 * s);
          ctx.lineTo(tx, trackY - trackH * 0.5 - 3 * s);
          ctx.stroke();
        }
        ctx.restore();

        // Full RTL background gradient track
        if (cardA > 0.01) {
          ctx.save();
          ctx.globalAlpha = cardA;
          const bgGrad = ctx.createLinearGradient(trackR, 0, trackL, 0);
          bgGrad.addColorStop(0, C.slateSoft);
          bgGrad.addColorStop(0.5, C.slate);
          bgGrad.addColorStop(1, 'rgba(255, 107, 91, 0.22)');
          ctx.fillStyle = bgGrad;
          ctx.beginPath();
          ctx.roundRect(trackL, trackY - trackH * 0.5, trackW, trackH, 999);
          ctx.fill();

          // Active coral fill from Right edge (trackR) to thumbX
          const fillW = Math.max(trackH, trackR - thumbX);
          const activeGrad = ctx.createLinearGradient(trackR, 0, thumbX, 0);
          activeGrad.addColorStop(0, C.slate);
          activeGrad.addColorStop(0.35, 'rgba(255, 107, 91, 0.65)');
          activeGrad.addColorStop(1, C.coral);
          ctx.fillStyle = activeGrad;
          ctx.beginPath();
          ctx.roundRect(thumbX, trackY - trackH * 0.5, fillW, trackH, 999);
          ctx.fill();
          ctx.restore();
        }

        // Glow + Circular thumb
        const pulse = 1 + Math.sin(Math.max(0, t - 2.75) * 4.0) * 0.06 * settleA;
        drawCoralGlow(ctx, thumbX, trackY, 34 * s * pulse, cardA * (0.6 + 0.3 * settleA));

        if (cardA > 0.01) {
          const rThumb = 14 * s * pulse;
          ctx.save();
          ctx.globalAlpha = cardA;
          ctx.fillStyle = C.cream;
          ctx.shadowColor = C.shadow;
          ctx.shadowBlur = 12 * s;
          ctx.beginPath();
          ctx.arc(thumbX, trackY, rThumb, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(thumbX, trackY, 5.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Spectrum labels: منخفض (Right) -> متوسط (Center) -> أقصى (Left)
        const labelY = trackY + 34 * s;
        drawSub(ctx, 'منخفض', trackR, labelY, 15 * s, C.creamMuted, 'right', cardA);
        drawSub(
          ctx,
          'متوسط',
          CX,
          labelY,
          16 * s,
          settleA > 0.5 ? C.coral : C.creamMuted,
          'center',
          cardA * (0.75 + 0.25 * settleA)
        );
        drawSub(ctx, 'أقصى', trackL, labelY, 15 * s, C.creamMuted, 'left', cardA);

        // Bottom equilibrium pill inside card
        const pillW = 200 * s;
        const pillH = 34 * s;
        drawPill(
          ctx,
          CX - pillW * 0.5,
          cardY + cardH - 52 * s,
          pillW,
          pillH,
          C.coralSoft,
          'توازن مثالي للجهد',
          C.cream,
          14.5 * s,
          settleA
        );
      },
    },

    // =====================================================================
    // 02. 1,000 WORDS VS 1 PICTURE — قوة الصورة الواحدة
    // =====================================================================
    {
      id: 'words-vs-pic',
      num: '02',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'قوة الصورة الواحدة',
      titleEn: '1,000 Words vs 1 Picture',
      useCase: 'إبراز الأثر البصري الهائل لصورة واحدة مقابل آلاف الكلمات',
      is3D: false,
      duration: 5.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.52, 0.45);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'قوة الصورة الواحدة', 'مقارنة الكتلة النصية بالتركيز البصري', t);

        const safeBottom = h * 0.83;
        const stageY = topY + 10 * s;
        const stageH = safeBottom - stageY;
        const stageA = easeOutCubic(invLerp(0.3, 0.8, t));

        // Full-width Soft Tonal Glass backdrop spanning L.L..L.R
        drawGlass(ctx, xL, stageY, W, stageH, stageA, 24 * s);

        // Hero animated 1,000x counter across top of glass stage
        const countP = easeOutQuart(invLerp(0.7, 2.7, t));
        const counterVal = Math.max(1, Math.round(lerp(1, 1000, countP)));
        const counterStr = `${counterVal.toLocaleString('en-US')}×`;
        drawDisplay(ctx, counterStr, xL + 22 * s, stageY + 52 * s, 34 * s, C.coral, 'left', stageA);
        drawSub(ctx, '١٬٠٠٠ كلمة مقابل صورة', xR - 22 * s, stageY + 46 * s, 16 * s, C.cream, 'right', stageA);

        // Full-width 1,000-unit slate square centered cleanly in remaining vertical space
        const availForSq = stageH - 122 * s;
        const sqSize = Math.min(W - 44 * s, availForSq);
        const sqX = CX - sqSize * 0.5;
        const sqY = stageY + 68 * s;

        const gridA = easeOutCubic(invLerp(0.55, 1.35, t));
        if (gridA > 0.01) {
          ctx.save();
          ctx.globalAlpha = gridA;
          ctx.fillStyle = C.slateSoft;
          ctx.beginPath();
          ctx.roundRect(sqX, sqY, sqSize, sqSize, 12 * s);
          ctx.fill();

          // 1,000-unit micro grid (40 columns x 25 rows = 1,000 exact units)
          const cols = 40;
          const rows = 25;
          const cellW = sqSize / cols;
          const cellH = sqSize / rows;
          ctx.strokeStyle = 'rgba(244, 237, 224, 0.09)';
          ctx.lineWidth = 0.65 * s;
          ctx.beginPath();
          for (let c = 1; c < cols; c++) {
            const gx = sqX + c * cellW;
            ctx.moveTo(gx, sqY + 2 * s);
            ctx.lineTo(gx, sqY + sqSize - 2 * s);
          }
          for (let r = 1; r < rows; r++) {
            const gy = sqY + r * cellH;
            ctx.moveTo(sqX + 2 * s, gy);
            ctx.lineTo(sqX + sqSize - 2 * s, gy);
          }
          ctx.stroke();
          ctx.restore();
        }

        // Tiny coral 1-unit square in bottom-right corner of the 1,000-unit square
        const unitP = easeOutBack(invLerp(2.2, 2.9, t), 1.6);
        const unitW = sqSize / 40;
        const unitH = sqSize / 25;
        const unitX = sqX + sqSize - unitW - 2 * s;
        const unitY = sqY + sqSize - unitH - 2 * s;
        const unitCX = unitX + unitW * 0.5;
        const unitCY = unitY + unitH * 0.5;

        const coralA = easeOutCubic(invLerp(2.1, 2.6, t));
        const pulse = 1 + Math.sin(Math.max(0, t - 2.8) * 4.2) * 0.14 * coralA;
        drawCoralGlow(ctx, unitCX, unitCY, 22 * s * pulse, coralA * 0.85);

        if (coralA > 0.01) {
          ctx.save();
          ctx.globalAlpha = coralA;
          ctx.fillStyle = C.coral;
          const drawW = Math.max(6 * s, unitW * 1.15) * clamp(unitP, 0.2, 1.3);
          const drawH = Math.max(6 * s, unitH * 1.15) * clamp(unitP, 0.2, 1.3);
          ctx.beginPath();
          ctx.roundRect(unitCX - drawW * 0.5, unitCY - drawH * 0.5, drawW, drawH, 2.5 * s);
          ctx.fill();
          ctx.restore();
        }

        // Vertical connector from tiny coral 1-unit square down to "صورة واحدة"
        const connP = easeOutCubic(invLerp(2.65, 3.45, t));
        const labelY = stageY + stageH - 16 * s;
        const connStartY = unitCY + 7 * s;
        const connEndY = labelY - 20 * s;
        if (connP > 0.01) {
          ctx.save();
          ctx.globalAlpha = connP;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          ctx.moveTo(unitCX, connStartY);
          ctx.lineTo(unitCX, lerp(connStartY, connEndY, connP));
          ctx.stroke();

          if (connP > 0.85) {
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.arc(unitCX, connEndY, 3 * s, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        const picLabelA = easeOutCubic(invLerp(3.05, 3.65, t));
        drawSub(ctx, 'صورة واحدة', unitCX + 6 * s, labelY, 16 * s, C.cream, 'right', picLabelA);
        drawSub(ctx, 'وحدة بصرية مكثفة', xL + 22 * s, labelY, 14.5 * s, C.creamMuted, 'left', picLabelA * 0.85);
      },
    },

    // =====================================================================
    // 03. BEFORE VS AFTER SPLIT WIPE — قبل وبعد التحسين
    // =====================================================================
    {
      id: 'before-after',
      num: '03',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'قبل وبعد التحسين',
      titleEn: 'Before vs After Split Wipe',
      useCase: 'عرض التحول الفوري في الأداء قبل وبعد تطبيق الحل',
      is3D: false,
      duration: 4.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.46);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'قبل وبعد التحسين', 'قياس الفرق المباشر في زمن التنفيذ', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 14 * s;
        const cardH = Math.min(310 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.3, 0.8, t));

        // Base Soft Tonal Glass container
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);

        // RTL wipe sweeping smoothly from Right (xR) across to Left (xL + 26*s)
        const wipeP = easeInOutCubic(invLerp(1.25, 3.15, t));
        const wipeX = lerp(xR - 14 * s, xL + 18 * s, wipeP);
        const padX = 24 * s;

        if (cardA > 0.01) {
          // --- LAYER 1: BEFORE (Cluttered dim metric bars, clipped to left of wipeX) ---
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(xL, cardY, W, cardH, 24 * s);
          ctx.clip();
          ctx.beginPath();
          ctx.rect(xL, cardY, Math.max(0, wipeX - xL), cardH);
          ctx.clip();

          drawPill(ctx, xR - padX - 80 * s, cardY + 24 * s, 80 * s, 28 * s, 'rgba(58, 80, 107, 0.65)', 'قبل', C.creamMuted, 14.5 * s, cardA);
          drawDisplay(ctx, 'قبل: 45 دقيقة', xR - padX, cardY + 94 * s, 28 * s, C.creamMuted, 'right', cardA);
          drawSub(ctx, 'خطوات متداخلة وإدخال متكرر', xR - padX, cardY + 122 * s, 15 * s, C.creamDim, 'right', cardA);

          // Cluttered dim metric bars
          const barRatios = [0.88, 0.64, 0.94, 0.52, 0.78, 0.70];
          const barsTop = cardY + 146 * s;
          const rowGap = 23 * s;
          ctx.globalAlpha = cardA;
          for (let i = 0; i < barRatios.length; i++) {
            const by = barsTop + i * rowGap;
            const bw = (W - padX * 2) * barRatios[i];
            ctx.fillStyle = C.slateSoft;
            ctx.beginPath();
            ctx.roundRect(xL + padX, by, W - padX * 2, 12 * s, 6 * s);
            ctx.fill();

            const jitter = Math.sin(t * 4.5 + i * 1.9) * 5 * s;
            ctx.fillStyle = C.slate;
            ctx.beginPath();
            ctx.roundRect(xR - padX - bw + jitter, by, bw - jitter, 12 * s, 6 * s);
            ctx.fill();
          }
          ctx.restore();

          // --- LAYER 2: AFTER (Streamlined cream + coral result, clipped to right of wipeX) ---
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(xL, cardY, W, cardH, 24 * s);
          ctx.clip();
          ctx.beginPath();
          ctx.rect(wipeX, cardY, Math.max(0, xR - wipeX), cardH);
          ctx.clip();

          // Subtle stronger tonal wash on revealed After side
          ctx.globalAlpha = cardA * 0.45;
          ctx.fillStyle = C.slateSoft;
          ctx.fillRect(wipeX, cardY, xR - wipeX, cardH);
          ctx.globalAlpha = cardA;

          drawPill(ctx, xR - padX - 80 * s, cardY + 24 * s, 80 * s, 28 * s, C.coral, 'بعد', '#FFFFFF', 14.5 * s, cardA);
          drawPill(ctx, xL + padX, cardY + 24 * s, 96 * s, 28 * s, C.coralSoft, '-91% وقت', C.coral, 14.5 * s, cardA);

          drawDisplay(ctx, 'بعد: 4 دقائق', xR - padX, cardY + 102 * s, 32 * s, C.cream, 'right', cardA);
          drawSub(ctx, 'مسار واحد مؤتمت بالكامل', xR - padX, cardY + 132 * s, 16 * s, C.creamMuted, 'right', cardA);

          // Single streamlined cream + coral progress result bar
          const cleanBarY = cardY + 178 * s;
          const cleanBarW = W - padX * 2;
          ctx.fillStyle = C.glassFillStrong;
          ctx.beginPath();
          ctx.roundRect(xL + padX, cleanBarY, cleanBarW, 20 * s, 999);
          ctx.fill();

          const fillGrad = ctx.createLinearGradient(xR - padX, 0, xL + padX, 0);
          fillGrad.addColorStop(0, C.coral);
          fillGrad.addColorStop(1, C.cream);
          ctx.fillStyle = fillGrad;
          ctx.beginPath();
          ctx.roundRect(xR - padX - cleanBarW * 0.91, cleanBarY, cleanBarW * 0.91, 20 * s, 999);
          ctx.fill();

          drawSub(ctx, 'الكفاءة المحققة', xR - padX, cleanBarY + 52 * s, 15 * s, C.creamMuted, 'right', cardA);
          drawDisplay(ctx, '11× أسرع', xL + padX, cleanBarY + 54 * s, 22 * s, C.coral, 'left', cardA);
          ctx.restore();

          // --- CRISP CORAL VERTICAL WIPE LINE ---
          const lineA = easeOutCubic(invLerp(0.85, 1.3, t));
          if (lineA > 0.01) {
            drawCoralGlow(ctx, wipeX, cardY + cardH * 0.5, 42 * s, lineA * 0.5);
            ctx.save();
            ctx.globalAlpha = lineA;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 3 * s;
            ctx.beginPath();
            ctx.moveTo(wipeX, cardY + 10 * s);
            ctx.lineTo(wipeX, cardY + cardH - 10 * s);
            ctx.stroke();

            // Clean circular wipe handle
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.arc(wipeX, cardY + cardH * 0.5, 11 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = C.cream;
            ctx.beginPath();
            ctx.arc(wipeX, cardY + cardH * 0.5, 4 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      },
    },

    // =====================================================================
    // 04. OLD WAY VS NEW WAY — الطريقة القديمة مقابل الجديدة
    // =====================================================================
    {
      id: 'old-vs-new',
      num: '04',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'الطريقة القديمة مقابل الجديدة',
      titleEn: 'Old Way vs New Way',
      useCase: 'مقارنة مسار العمل التقليدي المعقد بالمسار الحديث المختصر',
      is3D: false,
      duration: 4.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'الطريقة القديمة مقابل الجديدة', 'تحول سير العمل من التعقيد إلى البساطة', t);

        const safeBottom = h * 0.83;
        const avail = safeBottom - topY - 12 * s;
        const gap = 14 * s;
        const cardH = Math.min(162 * s, (avail - gap) * 0.5);
        const topCardY = topY + 10 * s;
        const botCardY = topCardY + cardH + gap;
        const padX = 20 * s;

        // Top Card: القديمة (dimmed as new card arrives)
        const topIn = easeOutCubic(invLerp(0.35, 0.85, t));
        const newIn = easeOutCubic(invLerp(1.65, 2.35, t));
        const topAlpha = topIn * lerp(1.0, 0.55, newIn);

        drawGlass(ctx, xL, topCardY, W, cardH, topAlpha, 20 * s);
        drawPill(ctx, xR - padX - 86 * s, topCardY + 18 * s, 86 * s, 26 * s, C.coralSoft, 'القديمة', C.coral, 14 * s, topAlpha);
        drawSub(ctx, 'إجراءات يدوية مبعثرة', xL + padX, topCardY + 36 * s, 14.5 * s, C.creamDim, 'left', topAlpha);

        const oldSteps = [
          'تجميع البيانات يدوياً من ملفات متعددة',
          'مراجعة متكررة وإصلاح أخطاء التنسيق',
          'انتظار الاعتماد وإعادة الإرسال يدوياً',
        ];
        for (let i = 0; i < oldSteps.length; i++) {
          const sy = topCardY + 70 * s + i * 33 * s;
          const stepA = topAlpha * easeOutCubic(invLerp(0.45 + i * 0.14, 0.85 + i * 0.14, t));
          drawSub(ctx, oldSteps[i], xR - padX, sy, 15 * s, C.creamMuted, 'right', stepA);

          // Animated strikethrough sweeping right-to-left
          const strikeP = easeOutCubic(invLerp(1.05 + i * 0.18, 1.55 + i * 0.18, t));
          if (strikeP > 0.01 && stepA > 0.01) {
            ctx.save();
            ctx.globalAlpha = stepA * 0.8;
            ctx.font = `600 ${15 * s}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
            const tw = ctx.measureText(oldSteps[i]).width;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 1.6 * s;
            ctx.beginPath();
            ctx.moveTo(xR - padX + 4 * s, sy - 5 * s);
            ctx.lineTo(xR - padX - tw * strikeP - 4 * s, sy - 5 * s);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Bottom Card: الجديدة (highlighted Soft Tonal Glass + coral accent dots)
        const botSlide = lerp(22 * s, 0, newIn);
        const by = botCardY + botSlide;
        drawCoralGlow(ctx, xR - 45 * s, by + 35 * s, 70 * s, newIn * 0.28);
        drawGlass(ctx, xL, by, W, cardH, newIn, 20 * s, true);

        drawPill(ctx, xR - padX - 86 * s, by + 18 * s, 86 * s, 26 * s, C.coral, 'الجديدة', '#FFFFFF', 14 * s, newIn);
        drawSub(ctx, 'تدفق ذكي وموحد', xL + padX, by + 36 * s, 14.5 * s, C.cream, 'left', newIn * 0.9);

        const newSteps = [
          'ربط تلقائي وفوري لجميع المصادر',
          'تنسيق ذكي موحد بضغطة زر واحدة',
          'مشاركة فورية واعتماد لحظي مباشر',
        ];
        for (let i = 0; i < newSteps.length; i++) {
          const sy = by + 70 * s + i * 33 * s;
          const stP = easeOutCubic(invLerp(1.95 + i * 0.22, 2.55 + i * 0.22, t));
          const sxOffset = lerp(16 * s, 0, stP);

          if (stP > 0.01) {
            ctx.save();
            ctx.globalAlpha = stP;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.arc(xR - padX - 5 * s + sxOffset, sy - 5 * s, 4.5 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          drawSub(ctx, newSteps[i], xR - padX - 18 * s + sxOffset, sy, 15.5 * s, C.cream, 'right', stP);
        }
      },
    },

    // =====================================================================
    // 05. TRADE-OFF SEESAW SCALE — ميزان الجودة والسرعة
    // =====================================================================
    {
      id: 'balance-scale',
      num: '05',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'ميزان الجودة والسرعة',
      titleEn: 'Trade-off Seesaw Scale',
      useCase: 'توضيح التوازن الدقيق بين معيارين متنافسين مثل الجودة والسرعة',
      is3D: false,
      duration: 5.2,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'ميزان الجودة والسرعة', 'تحقيق التوازن بين المعيارين الأساسيين', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 14 * s;
        const cardH = Math.min(310 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.3, 0.8, t));

        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);

        // Fulcrum geometry
        const baseY = cardY + cardH - 58 * s;
        const fulcH = 74 * s;
        const fulcW = 54 * s;
        const pivotY = baseY - fulcH;

        // Calculate dynamic beam angle:
        // 1) Right weight ("الجودة") drops at t=0.95..1.65 -> tilts right (+0.24 rad)
        // 2) Left weight ("السرعة") drops at t=1.85..2.55 -> swings left & settles to 0 rad
        const rightHit = invLerp(1.38, 1.85, t);
        const leftHit = invLerp(2.28, 4.10, t);
        let angle = 0;
        if (t >= 1.38 && t < 2.28) {
          const u = (t - 1.38) / 0.9;
          angle = 0.24 * (1 - Math.exp(-5.5 * u) * Math.cos(u * 9.0));
        } else if (t >= 2.28) {
          const u = leftHit;
          // Starts at +0.24 rad, swings toward -0.17, damps cleanly to 0
          angle = Math.exp(-5.2 * u) * (0.24 * Math.cos(u * 13.5) - 0.14 * Math.sin(u * 9.0));
          if (u >= 0.98) angle = 0;
        }
        const eqA = easeOutCubic(invLerp(3.35, 3.95, t));

        // Draw subtle plinth & triangular fulcrum
        if (cardA > 0.01) {
          ctx.save();
          ctx.globalAlpha = cardA;
          ctx.fillStyle = C.slateSoft;
          ctx.beginPath();
          ctx.roundRect(CX - 70 * s, baseY, 140 * s, 10 * s, 999);
          ctx.fill();

          const fGrad = ctx.createLinearGradient(CX, pivotY, CX, baseY);
          fGrad.addColorStop(0, C.slate);
          fGrad.addColorStop(1, C.slateSoft);
          ctx.fillStyle = fGrad;
          ctx.beginPath();
          ctx.moveTo(CX, pivotY);
          ctx.lineTo(CX + fulcW * 0.5, baseY);
          ctx.lineTo(CX - fulcW * 0.5, baseY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Beam & Weights
        const armHalf = W * 0.37;
        const beamH = 10 * s;

        // Right weight drop ("الجودة")
        const rDrop = easeGravityDrop(invLerp(0.85, 1.48, t));
        const rAlpha = easeOutCubic(invLerp(0.75, 1.05, t));
        // Left weight drop ("السرعة")
        const lDrop = easeGravityDrop(invLerp(1.75, 2.38, t));
        const lAlpha = easeOutCubic(invLerp(1.65, 1.95, t));

        // Compute rotated arm endpoints
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const rightEndX = CX + armHalf * cosA;
        const rightEndY = pivotY + armHalf * sinA;
        const leftEndX = CX - armHalf * cosA;
        const leftEndY = pivotY - armHalf * sinA;

        // Draw tilted geometric beam
        if (cardA > 0.01) {
          ctx.save();
          ctx.globalAlpha = cardA;
          ctx.translate(CX, pivotY);
          ctx.rotate(angle);
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.roundRect(-armHalf - 12 * s, -beamH * 0.5, (armHalf + 12 * s) * 2, beamH, 999);
          ctx.fill();
          ctx.restore();
        }

        // Helper to draw each geometric weight block resting cleanly on the beam end
        function drawWeight(endX, endY, dropP, alpha, label, isHighlight) {
          if (alpha <= 0.005) return;
          const bw = 90 * s;
          const bh = 44 * s;
          const yOff = lerp(-85 * s, 0, dropP);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(endX, endY + yOff);
          ctx.rotate(angle * 0.65);

          ctx.fillStyle = isHighlight ? C.slate : C.slateSoft;
          ctx.beginPath();
          ctx.roundRect(-bw * 0.5, -bh - 6 * s, bw, bh, 12 * s);
          ctx.fill();

          // Top luminance rim
          ctx.fillStyle = C.glassTop;
          ctx.beginPath();
          ctx.roundRect(-bw * 0.5, -bh - 6 * s, bw, 12 * s, [12 * s, 12 * s, 0, 0]);
          ctx.fill();

          // Small coral/cream indicator bar on block
          ctx.fillStyle = isHighlight ? C.coral : C.creamMuted;
          ctx.beginPath();
          ctx.roundRect(-18 * s, -bh - 1 * s, 36 * s, 3.5 * s, 999);
          ctx.fill();
          ctx.restore();

          // Upright crisp label inside block
          drawSub(ctx, label, endX, endY + yOff - bh * 0.42 - 2 * s, 16 * s, C.cream, 'center', alpha);
        }

        drawWeight(rightEndX, rightEndY, rDrop, rAlpha, 'الجودة', true);
        drawWeight(leftEndX, leftEndY, lDrop, lAlpha, 'السرعة', false);

        // Coral Equilibrium Pivot Point
        const eqPulse = 1 + Math.sin(Math.max(0, t - 3.6) * 4) * 0.1 * eqA;
        drawCoralGlow(ctx, CX, pivotY, 26 * s * eqPulse, cardA * (0.35 + 0.55 * eqA));
        if (cardA > 0.01) {
          ctx.save();
          ctx.globalAlpha = cardA;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(CX, pivotY, 7.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.arc(CX, pivotY, 2.8 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Equilibrium callout pill at bottom
        drawPill(
          ctx,
          CX - 86 * s,
          cardY + cardH - 42 * s,
          172 * s,
          30 * s,
          C.coralSoft,
          'توازن عند نقطة المنتصف',
          C.cream,
          14.5 * s,
          eqA
        );
      },
    },

    // =====================================================================
    // 06. IMPACT SPEEDOMETER GAUGE — مؤشر الأثر الفعلي
    // =====================================================================
    {
      id: 'impact-gauge',
      num: '06',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'مؤشر الأثر الفعلي',
      titleEn: 'Impact Speedometer Gauge',
      useCase: 'قياس نسبة التأثير أو الأداء الكلي عبر عداد نصف دائري تفاعلي',
      is3D: false,
      duration: 4.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'مؤشر الأثر الفعلي', 'قياس النسبة المحققة من الأثر الكلي', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 14 * s;
        const cardH = Math.min(310 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.3, 0.8, t));

        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);

        const cx = CX;
        const cy = cardY + cardH * 0.62;
        const rad = Math.min(W * 0.37, cardH * 0.46);

        // Animated progress to 88%
        const sweepP = easeOutCubic(invLerp(0.85, 3.05, t));
        const targetPct = 88;
        const curPct = sweepP * targetPct;
        const activeRatio = curPct / 100;

        // 24 segmented semi-circular arc from PI (left) to 0 (right)
        const segCount = 24;
        const gapRad = 0.032;
        const totalArc = Math.PI;
        const segSpan = (totalArc - gapRad * (segCount - 1)) / segCount;

        if (cardA > 0.01) {
          ctx.save();
          ctx.globalAlpha = cardA;
          ctx.lineCap = 'round';
          ctx.lineWidth = 16 * s;

          for (let i = 0; i < segCount; i++) {
            const a0 = Math.PI + i * (segSpan + gapRad);
            const a1 = a0 + segSpan;
            const segMidFrac = (i + 0.5) / segCount;
            const isLit = segMidFrac <= activeRatio;

            if (isLit) {
              // Smooth color interpolation from slate to coral across lit arc
              const cFrac = clamp(segMidFrac / 0.88, 0, 1);
              const r = Math.round(lerp(58, 255, cFrac));
              const g = Math.round(lerp(80, 107, cFrac));
              const b = Math.round(lerp(107, 91, cFrac));
              ctx.strokeStyle = `rgb(${r},${g},${b})`;
            } else {
              ctx.strokeStyle = C.slateSoft;
            }

            ctx.beginPath();
            ctx.arc(cx, cy, rad, a0, a1);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Animated needle + coral hub
        const needleAngle = Math.PI + activeRatio * Math.PI;
        const tipX = cx + Math.cos(needleAngle) * (rad - 22 * s);
        const tipY = cy + Math.sin(needleAngle) * (rad - 22 * s);
        drawCoralGlow(ctx, tipX, tipY, 22 * s, cardA * sweepP * 0.7);

        if (cardA > 0.01) {
          ctx.save();
          ctx.globalAlpha = cardA;
          ctx.translate(cx, cy);
          ctx.rotate(needleAngle);

          // Tapered cream needle
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.moveTo(rad - 20 * s, 0);
          ctx.lineTo(-10 * s, -4.5 * s);
          ctx.lineTo(-10 * s, 4.5 * s);
          ctx.closePath();
          ctx.fill();

          // Hub
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(0, 0, 11 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = C.navy;
          ctx.beginPath();
          ctx.arc(0, 0, 4.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Scale min/max labels
        drawSub(ctx, '0%', cx - rad, cy + 24 * s, 14 * s, C.creamMuted, 'center', cardA * 0.75);
        drawSub(ctx, '100%', cx + rad, cy + 24 * s, 14 * s, C.creamMuted, 'center', cardA * 0.75);

        // Live percentage counter ticking to 88%
        const pctNum = Math.round(curPct);
        drawDisplay(ctx, `${pctNum}%`, cx, cy - 36 * s, 36 * s, C.cream, 'center', cardA);

        // Bottom summary row
        const sumA = easeOutCubic(invLerp(2.4, 3.1, t));
        const botY = cardY + cardH - 28 * s;
        drawSub(ctx, 'أثر استراتيجي مرتفع', xR - 24 * s, botY, 15.5 * s, C.cream, 'right', sumA);
        drawSub(ctx, 'المستهدف: 75%', xL + 24 * s, botY, 14.5 * s, C.coral, 'left', sumA);
      },
    },

    // =====================================================================
    // 07. SIGNAL VS NOISE FILTER — الإشارة مقابل الضوضاء
    // =====================================================================
    {
      id: 'signal-noise',
      num: '07',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'الإشارة مقابل الضوضاء',
      titleEn: 'Signal vs Noise Filter',
      useCase: 'فصل العناصر الجوهرية المؤثرة عن المشتتات والضوضاء المحيطة',
      is3D: false,
      duration: 5.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'الإشارة مقابل الضوضاء', 'تصفية المشتتات لإبراز الإشارات الأساسية', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 14 * s;
        const cardH = Math.min(310 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.3, 0.8, t));

        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);

        const padX = 24 * s;
        const areaL = xL + padX;
        const areaR = xR - padX;
        const areaW = areaR - areaL;
        const baseY = cardY + cardH - 64 * s;
        const maxBarH = cardH - 120 * s;

        const barCount = 18;
        const signalIndices = new Set([4, 9, 13]);
        const slotW = areaW / barCount;
        const barW = Math.max(6 * s, slotW * 0.54);

        // Horizontal filter sweep across RTL (from right areaR to left areaL)
        const sweepP = easeInOutCubic(invLerp(1.65, 3.05, t));
        const sweepX = lerp(areaR + 10 * s, areaL - 10 * s, sweepP);
        const sweepActive = t >= 1.55 && t <= 3.35;
        const sweepA = sweepActive
          ? easeOutCubic(invLerp(1.55, 1.85, t)) * (1 - easeOutCubic(invLerp(3.05, 3.35, t)))
          : 0;

        // Top Legend (clean sequential fade-out then fade-in, zero overlap!)
        const preA = cardA * (1 - easeOutCubic(invLerp(2.35, 2.7, t)));
        const postA = easeOutCubic(invLerp(2.75, 3.3, t));
        drawSub(ctx, '3 إشارات جوهرية', xR - padX, cardY + 38 * s, 15 * s, C.coral, 'right', postA);
        drawSub(ctx, 'ضوضاء 15%', xL + padX, cardY + 38 * s, 14.5 * s, C.creamMuted, 'left', postA);
        drawSub(ctx, 'تذبذب عشوائي غير مفلتر', CX, cardY + 38 * s, 15 * s, C.creamMuted, 'center', preA);

        // 15% noise floor dashed guide
        if (postA > 0.01) {
          const floorY = baseY - maxBarH * 0.15;
          ctx.save();
          ctx.globalAlpha = postA * 0.45;
          ctx.strokeStyle = C.line;
          ctx.setLineDash([4 * s, 4 * s]);
          ctx.lineWidth = 1 * s;
          ctx.beginPath();
          ctx.moveTo(areaL, floorY);
          ctx.lineTo(areaR, floorY);
          ctx.stroke();
          ctx.restore();
        }

        // Draw 18 waveform bars
        const signalHeights = { 4: 0.84, 9: 0.96, 13: 0.78 };
        for (let i = 0; i < barCount; i++) {
          const bx = areaL + i * slotW + (slotW - barW) * 0.5;
          const bCenter = bx + barW * 0.5;
          const isSignal = signalIndices.has(i);

          // Chaotic multi-sine noise height before filter
          const chaos = 0.28 + 0.52 * (
            0.5 +
            0.28 * Math.sin(t * 5.2 + i * 1.7) +
            0.22 * Math.cos(t * 7.8 + i * 2.9)
          );

          // Per-bar filter progress based on RTL horizontal sweep crossing bCenter
          const barFiltered = clamp((sweepX <= bCenter ? 1 : 0) * (sweepP > 0 ? 1 : 0), 0, 1);
          const localFilter = easeOutCubic(invLerp(bCenter + 18 * s, bCenter - 18 * s, sweepX)) * (sweepP > 0.01 ? 1 : 0);

          let frac;
          if (isSignal) {
            const target = signalHeights[i] + Math.sin(t * 2.5 + i) * 0.025 * localFilter;
            frac = lerp(chaos, target, localFilter);
          } else {
            const suppressed = 0.15 * (0.85 + 0.15 * Math.sin(t * 3.0 + i));
            frac = lerp(chaos, suppressed, localFilter);
          }

          const bh = maxBarH * frac;
          const by = baseY - bh;

          if (isSignal && localFilter > 0.4) {
            drawCoralGlow(ctx, bCenter, by + bh * 0.35, 24 * s, cardA * localFilter * 0.45);
          }

          if (cardA > 0.01) {
            ctx.save();
            ctx.globalAlpha = cardA * (isSignal ? 1 : lerp(0.8, 0.48, localFilter));
            if (isSignal && localFilter > 0.1) {
              const r = Math.round(lerp(58, 255, localFilter));
              const g = Math.round(lerp(80, 107, localFilter));
              const b = Math.round(lerp(107, 91, localFilter));
              ctx.fillStyle = `rgb(${r},${g},${b})`;
            } else {
              ctx.fillStyle = C.slate;
            }
            ctx.beginPath();
            ctx.roundRect(bx, by, barW, bh, 999);
            ctx.fill();
            ctx.restore();
          }
        }

        // Crisp filter sweep beam
        if (sweepA > 0.01) {
          drawCoralGlow(ctx, sweepX, cardY + cardH * 0.5, 36 * s, sweepA * 0.5);
          ctx.save();
          ctx.globalAlpha = sweepA;
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 2.2 * s;
          ctx.beginPath();
          ctx.moveTo(sweepX, cardY + 56 * s);
          ctx.lineTo(sweepX, baseY + 8 * s);
          ctx.stroke();
          ctx.restore();
        }

        // Bottom caption
        drawSub(ctx, 'تُحذف الضوضاء ويبقى الأثر الصافي', CX, cardY + cardH - 22 * s, 15 * s, C.cream, 'center', postA);
      },
    },

    // =====================================================================
    // 08. PARETO PRINCIPLE BLOCK — قاعدة 80 / 20
    // =====================================================================
    {
      id: 'pareto-80-20',
      num: '08',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'قاعدة 80 / 20',
      titleEn: 'Pareto Principle Block',
      useCase: 'توضيح كيف تصنع 20% من الأسباب 80% من النتائج',
      is3D: false,
      duration: 5.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.56, 0.45);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'قاعدة 80 / 20', 'أقلية الأسباب تصنع أغلبية النتائج', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(318 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.3, 0.8, t));

        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);

        // 10 columns x 10 rows = 100 crisp rounded cells (clean, bold on 9:16!)
        const padX = 20 * s;
        const gridW = W - padX * 2;
        const cols = 10;
        const rows = 10;
        const cellGap = 4.5 * s;
        const maxGridH = 148 * s;
        const cellW = (gridW - cellGap * (cols - 1)) / cols;
        const cellH = Math.min(cellW * 0.56, (maxGridH - cellGap * (rows - 1)) / rows);
        const gridH = rows * cellH + (rows - 1) * cellGap;
        const gridX = xL + padX;
        const gridY = cardY + 46 * s;

        // Top labels above 20% coral block (top 2 rows = 20 cells) and 80% slate block
        const coralLabelA = easeOutCubic(invLerp(0.55, 1.15, t));
        const slateLabelA = easeOutCubic(invLerp(1.2, 1.85, t));
        drawSub(ctx, '20% من الأسباب', gridX + gridW, gridY - 14 * s, 14.5 * s, C.coral, 'right', coralLabelA);
        drawSub(ctx, '80% البقية', gridX, gridY - 14 * s, 14.5 * s, C.creamMuted, 'left', slateLabelA);

        // Draw 100 cells: top 2 rows (20 coral cells) illuminate FIRST right-to-left
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const cx = gridX + c * (cellW + cellGap);
            const cy = gridY + r * (cellH + cellGap);
            const isCoral = r < 2;

            let cellA;
            if (isCoral) {
              const order = r * 10 + (9 - c);
              cellA = easeOutBack(invLerp(0.45 + order * 0.038, 0.78 + order * 0.038, t), 1.15);
            } else {
              const order = (r - 2) * 0.06 + (9 - c) * 0.02;
              cellA = easeOutCubic(invLerp(1.25 + order, 1.7 + order, t));
            }

            if (cellA > 0.01) {
              ctx.save();
              ctx.globalAlpha = cardA * clamp(cellA, 0, 1);
              ctx.fillStyle = isCoral ? C.coral : C.slate;
              ctx.beginPath();
              ctx.roundRect(cx, cy, cellW, cellH, 3.5 * s);
              ctx.fill();
              ctx.restore();
            }
          }
        }

        // Smooth coral connector dropping from grid center to result card
        const brkP = easeOutCubic(invLerp(1.9, 2.75, t));
        const brkTopY = gridY + gridH + 10 * s;
        const resultBoxY = brkTopY + 24 * s;
        const resultBoxH = Math.max(76 * s, cardY + cardH - resultBoxY - 16 * s);

        if (brkP > 0.01) {
          ctx.save();
          ctx.globalAlpha = brkP;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2.2 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(CX, brkTopY);
          ctx.lineTo(CX, lerp(brkTopY, resultBoxY - 4 * s, brkP));
          ctx.stroke();
          ctx.restore();
        }

        // Result Hero Callout: 80% من النتائج (spacious 2-row layout, zero overlap!)
        const resA = easeOutCubic(invLerp(2.35, 3.05, t));
        drawCoralGlow(ctx, CX, resultBoxY + resultBoxH * 0.5, 84 * s, resA * 0.28);
        drawGlass(ctx, gridX, resultBoxY, gridW, resultBoxH, resA, 16 * s, true);
        drawDisplay(ctx, '80% من النتائج', CX, resultBoxY + resultBoxH * 0.48, 25 * s, C.coral, 'center', resA);
        drawSub(ctx, 'أثر مضاعف ٤× من أهم 20% فقط', CX, resultBoxY + resultBoxH * 0.80, 14.5 * s, C.cream, 'center', resA * 0.92);
      },
    },

    // =====================================================================
    // 09. 3-TIER COMPARISON CARDS — مقارنة الخيارات
    // =====================================================================
    {
      id: 'option-tiers',
      num: '09',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'مقارنة الخيارات',
      titleEn: '3-Tier Comparison Cards',
      useCase: 'ترشيح الخيار الأمثل من بين ثلاث باقات أو مستويات مقارنة',
      is3D: false,
      duration: 5.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'مقارنة الخيارات', 'اختيار التوازن الأمثل بين التكلفة والقيمة', t);

        const safeBottom = h * 0.83;
        const avail = safeBottom - topY - 14 * s;
        const gap = 14 * s;
        const rowH = Math.min(96 * s, (avail - gap * 2) / 3);
        const startY = topY + 12 * s;

        const tiers = [
          { name: 'أساسي', sub: 'مزايا محدودة للبداية', fill: 0.42, pct: '42%', isBest: false },
          { name: 'متقدم', sub: 'توازن مثالي للأداء والتكلفة', fill: 0.86, pct: '86%', isBest: true },
          { name: 'احترافي', sub: 'قدرات قصوى بتكلفة أعلى', fill: 0.96, pct: '96%', isBest: false },
        ];

        // Focus shift beat at t=2.35..3.15
        const focusP = easeOutCubic(invLerp(2.35, 3.1, t));
        const popScale = lerp(1.0, 1.03, easeOutBack(invLerp(2.35, 3.1, t), 1.4));

        for (let i = 0; i < tiers.length; i++) {
          const item = tiers[i];
          const inP = easeOutCubic(invLerp(0.35 + i * 0.22, 0.95 + i * 0.22, t));
          const barP = easeOutCubic(invLerp(0.8 + i * 0.22, 1.9 + i * 0.22, t));
          const rowA = inP * (item.isBest ? 1 : lerp(1, 0.36, focusP));
          const ry = startY + i * (rowH + gap);

          const scale = item.isBest ? popScale : lerp(1, 0.985, focusP);
          const rw = W * scale;
          const rx = CX - rw * 0.5;
          const padX = 20 * s;

          if (item.isBest && focusP > 0.05) {
            drawCoralGlow(ctx, CX, ry + rowH * 0.5, 110 * s, focusP * 0.25);
          }

          drawGlass(ctx, rx, ry, rw, rowH, rowA, 18 * s, item.isBest && focusP > 0.2);

          // Title & sub-text (RTL right-aligned)
          const titleColor = item.isBest && focusP > 0.3 ? C.cream : C.cream;
          drawDisplay(ctx, item.name, rx + rw - padX, ry + 34 * s, 21 * s, titleColor, 'right', rowA);
          drawSub(ctx, item.sub, rx + rw - padX, ry + 56 * s, 14 * s, C.creamMuted, 'right', rowA * 0.9);

          // Left side: percentage initially, then coral "الأفضل" badge pops on middle row
          if (item.isBest && focusP > 0.05) {
            const badgeP = easeOutBack(invLerp(2.45, 3.1, t), 1.6);
            const bw = 74 * s * clamp(badgeP, 0.2, 1.08);
            const bh = 26 * s * clamp(badgeP, 0.2, 1.08);
            drawPill(ctx, rx + padX, ry + 16 * s, bw, bh, C.coral, 'الأفضل', '#FFFFFF', 14 * s, focusP);
          } else {
            drawSub(ctx, item.pct, rx + padX, ry + 34 * s, 15 * s, C.creamMuted, 'left', rowA);
          }

          // Animated RTL fill bar at bottom of row
          const barY = ry + rowH - 20 * s;
          const barMaxW = rw - padX * 2;
          const curFillW = barMaxW * item.fill * barP;

          if (rowA > 0.01) {
            ctx.save();
            ctx.globalAlpha = rowA;
            ctx.fillStyle = C.slateSoft;
            ctx.beginPath();
            ctx.roundRect(rx + padX, barY, barMaxW, 8 * s, 999);
            ctx.fill();

            if (curFillW > 1) {
              if (item.isBest && focusP > 0.1) {
                const grad = ctx.createLinearGradient(rx + rw - padX, 0, rx + rw - padX - curFillW, 0);
                grad.addColorStop(0, C.coral);
                grad.addColorStop(1, C.cream);
                ctx.fillStyle = grad;
              } else {
                ctx.fillStyle = C.slate;
              }
              ctx.beginPath();
              ctx.roundRect(rx + rw - padX - curFillW, barY, curFillW, 8 * s, 999);
              ctx.fill();
            }
            ctx.restore();
          }
        }
      },
    },

    // =====================================================================
    // 10. WEIGHTED PROS & CONS METER — المزايا والتحديات
    // =====================================================================
    {
      id: 'pros-cons',
      num: '10',
      cat: 'comparisons',
      catLabel: 'مقارنات ونسب',
      titleAr: 'المزايا والتحديات',
      titleEn: 'Weighted Pros & Cons Meter',
      useCase: 'مقارنة الكفة الراجحة للمزايا مقابل التحديات بنسب واضحة',
      is3D: false,
      duration: 5.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مقارنات ونسب', 'المزايا والتحديات', 'تقييم الكفة الراجحة بناءً على الأثر الفعلي', t);

        const safeBottom = h * 0.83;
        const meterCardY = topY + 12 * s;
        const meterCardH = 118 * s;
        const meterA = easeOutCubic(invLerp(0.3, 0.8, t));

        drawGlass(ctx, xL, meterCardY, W, meterCardH, meterA, 22 * s);

        const padX = 20 * s;
        const barX = xL + padX;
        const barW = W - padX * 2;
        const barY = meterCardY + 64 * s;
        const barH = 22 * s;

        // Tug-of-war split bar expanding from center outward to full barW
        const expandP = easeOutCubic(invLerp(0.75, 1.85, t));
        const tugP = easeInOutCubic(invLerp(1.25, 2.55, t));

        // Starts 50/50 split at center, then tugs to 78% Right (المزايا) vs 22% Left (التحديات)
        const rightFrac = lerp(0.50, 0.78, tugP);
        const curTotalW = barW * expandP;
        const curL = CX - curTotalW * 0.5;
        const curR = CX + curTotalW * 0.5;
        const splitX = lerp(curR, curL, rightFrac);

        // Live percentage counters
        const prosPct = Math.round(lerp(50, 78, tugP) * expandP);
        const consPct = Math.round(lerp(50, 22, tugP) * expandP);
        const lblA = easeOutCubic(invLerp(0.85, 1.4, t));
        drawSub(ctx, `المزايا ${prosPct}%`, xR - padX, meterCardY + 42 * s, 17 * s, C.coral, 'right', lblA);
        drawSub(ctx, `التحديات ${consPct}%`, xL + padX, meterCardY + 42 * s, 16 * s, C.creamMuted, 'left', lblA);

        if (meterA > 0.01 && curTotalW > 4) {
          ctx.save();
          ctx.globalAlpha = meterA;
          ctx.beginPath();
          ctx.roundRect(curL, barY, curTotalW, barH, 999);
          ctx.clip();

          // Left portion: التحديات (Slate)
          ctx.fillStyle = C.slate;
          ctx.fillRect(curL, barY, Math.max(0, splitX - curL), barH);

          // Right portion: المزايا (Coral -> Cream gradient)
          const prosGrad = ctx.createLinearGradient(curR, 0, splitX, 0);
          prosGrad.addColorStop(0, C.coral);
          prosGrad.addColorStop(1, C.cream);
          ctx.fillStyle = prosGrad;
          ctx.fillRect(splitX, barY, Math.max(0, curR - splitX), barH);

          // Crisp vertical equilibrium divider at 78/22 split
          ctx.fillStyle = C.navy;
          ctx.fillRect(splitX - 1.5 * s, barY, 3 * s, barH);
          ctx.restore();
        }

        // 3 staggered bullet callouts beneath
        const bulletsY = meterCardY + meterCardH + 14 * s;
        const bulletsAvail = safeBottom - bulletsY;
        const bGap = 10 * s;
        const bRowH = Math.min(54 * s, (bulletsAvail - bGap * 2) / 3);

        const bullets = [
          { text: 'عائد تشغيلي أسرع خلال الأسابيع الأولى', isPro: true },
          { text: 'خفض الأخطاء المتكررة ورفع جودة المخرجات', isPro: true },
          { text: 'تحدي التأسيس الأولي يُسترد في مدة وجيزة', isPro: false },
        ];

        for (let i = 0; i < bullets.length; i++) {
          const b = bullets[i];
          const bP = easeOutCubic(invLerp(2.15 + i * 0.32, 2.75 + i * 0.32, t));
          const by = bulletsY + i * (bRowH + bGap) + lerp(14 * s, 0, bP);

          drawGlass(ctx, xL, by, W, bRowH, bP, 16 * s, b.isPro && i === 0);

          if (bP > 0.01) {
            ctx.save();
            ctx.globalAlpha = bP;
            ctx.fillStyle = b.isPro ? C.coral : C.slate;
            ctx.beginPath();
            ctx.arc(xR - 22 * s, by + bRowH * 0.5, 5 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          drawSub(
            ctx,
            b.text,
            xR - 36 * s,
            by + bRowH * 0.58,
            15 * s,
            b.isPro ? C.cream : C.creamMuted,
            'right',
            bP
          );
        }
      },
    },
  ]);
})();
