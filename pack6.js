// =========================================================================
//  PACK 6 — HOOKS & PACING (خطافات وإيقاع) — Templates 51–60
//  Category: 'hooks' ('خطافات وإيقاع')
//  Design System: Brand Dark (60% Navy/Slate, 30% Cream, 10% Coral)
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
    register,
  } = MG;

  function displayFont(size) {
    return `800 ${size}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
  }

  function subFont(size) {
    return `600 ${size}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
  }

  function measureTextW(ctx, text, font, dir = 'rtl') {
    ctx.save();
    ctx.direction = dir;
    ctx.font = font;
    const w = ctx.measureText(text).width;
    ctx.restore();
    return w;
  }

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

  function drawPillCentered(ctx, cx, cy, minW, ph, fill, text, textColor, fontSize, alpha = 1, padX = 24) {
    if (alpha <= 0.005) return 0;
    const f = subFont(fontSize);
    const tw = measureTextW(ctx, text, f, 'rtl');
    const pw = Math.max(minW, tw + padX);
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(cx - pw * 0.5, cy - ph * 0.5, pw, ph, 999);
    ctx.fill();
    ctx.restore();
    drawSub(ctx, text, cx, cy + fontSize * 0.34, fontSize, textColor, 'center', alpha);
    return pw;
  }

  function drawPillRight(ctx, rx, cy, minW, ph, fill, text, textColor, fontSize, alpha = 1, padX = 20) {
    if (alpha <= 0.005) return 0;
    const f = subFont(fontSize);
    const tw = measureTextW(ctx, text, f, 'rtl');
    const pw = Math.max(minW, tw + padX);
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(rx - pw, cy - ph * 0.5, pw, ph, 999);
    ctx.fill();
    ctx.restore();
    drawSub(ctx, text, rx - pw * 0.5, cy + fontSize * 0.34, fontSize, textColor, 'center', alpha);
    return pw;
  }

  // Draw a 5-point star path centered at (cx, cy) with outer radius R and inner radius r
  function traceStar(ctx, cx, cy, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? R : r;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // Draw a clean bookmark silhouette centered at (cx, cy)
  function traceBookmark(ctx, cx, cy, bw, bh) {
    const xL = cx - bw * 0.5;
    const xR = cx + bw * 0.5;
    const yT = cy - bh * 0.5;
    const yB = cy + bh * 0.5;
    const notch = bh * 0.25;
    const rad = bw * 0.16;
    ctx.beginPath();
    ctx.moveTo(xL + rad, yT);
    ctx.lineTo(xR - rad, yT);
    ctx.quadraticCurveTo(xR, yT, xR, yT + rad);
    ctx.lineTo(xR, yB);
    ctx.lineTo(cx, yB - notch);
    ctx.lineTo(xL, yB);
    ctx.lineTo(xL, yT + rad);
    ctx.quadraticCurveTo(xL, yT, xL + rad, yT);
    ctx.closePath();
  }

  register([
    // =====================================================================
    // 51. HOOK BIG STAT REVEAL — الرقم الصادم
    // =====================================================================
    {
      id: 'hook-counter',
      num: 51,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'الرقم الصادم',
      titleEn: 'Hook Big Stat Reveal',
      useCase: 'استخدم هذا القالب في الثواني الثلاث الأولى من المقطع لشد انتباه المشاهد بإحصائية صادمة أو نتيجة ملموسة. عدّل الرقم الكبير ونص الخطاف أسفله ليتطابق مع أهم رقم في موضوعك مثل نسبة التوفير أو معدل النجاح.',
      is3D: false,
      duration: 4.6,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.46);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, 'خطاف بصري', 'الرقم الصادم', 'حقيقة سريعة تخطف الانتباه فوراً', t);

        const safeBottom = h * 0.825;
        const cardY = topY + 14 * s;
        const cardH = Math.min(286 * s, safeBottom - cardY);
        const cardP = easeOutCubic(invLerp(0.28, 0.72, t));
        const slideY = (1 - cardP) * 18 * s;

        drawGlass(ctx, xL, cardY + slideY, W, cardH, cardP, 24 * s, false);
        if (cardP <= 0.01) return;

        const cyBase = cardY + slideY;

        // Ambient coral glow behind the hero stat
        const glowA = easeOutCubic(invLerp(0.45, 1.4, t));
        drawCoralGlow(ctx, CX, cyBase + cardH * 0.38, 108 * s, glowA * 0.72);

        // Top eyebrow label inside card
        const tagA = easeOutCubic(invLerp(0.42, 0.9, t));
        drawSub(ctx, 'نسبة التأثير الموثقة', CX, cyBase + 40 * s, 14 * s, C.creamMuted, 'center', tagA * 0.9);

        // Giant Cream + Coral counting number ("87%")
        const countP = easeOutQuart(invLerp(0.45, 1.95, t));
        const val = Math.round(lerp(0, 87, countP));
        const numStr = String(val);
        const pctStr = '%';

        const popP = easeOutBack(invLerp(0.45, 1.25, t), 1.15);
        const statScale = lerp(0.84, 1, clamp(popP, 0, 1.06));
        const numSize = 74 * s;
        const pctSize = 50 * s;

        const numW = measureTextW(ctx, numStr, displayFont(numSize), 'ltr');
        const pctW = measureTextW(ctx, pctStr, displayFont(pctSize), 'ltr');
        const gap = 4 * s;
        const totalW = numW + gap + pctW;

        const statCenterY = cyBase + cardH * 0.44;
        ctx.save();
        ctx.globalAlpha = clamp(invLerp(0.42, 0.75, t), 0, 1);
        ctx.translate(CX, statCenterY);
        ctx.scale(statScale, statScale);
        ctx.textBaseline = 'alphabetic';
        ctx.direction = 'ltr';

        // Draw Cream digits on left, Coral % on right so visual "87%" is exact
        ctx.font = displayFont(numSize);
        ctx.fillStyle = C.cream;
        ctx.textAlign = 'left';
        ctx.fillText(numStr, -totalW * 0.5, 22 * s);

        ctx.font = displayFont(pctSize);
        ctx.fillStyle = C.coral;
        ctx.fillText(pctStr, -totalW * 0.5 + numW + gap, 18 * s);
        ctx.restore();

        // Sweeping Coral underline beneath stat
        const lineP = easeInOutCubic(invLerp(1.15, 2.05, t));
        const lineMaxW = Math.min(W - 64 * s, 210 * s);
        const lineY = cyBase + cardH * 0.59;
        if (lineP > 0.01) {
          const curW = lineMaxW * lineP;
          const xRight = CX + lineMaxW * 0.5;
          const xCur = xRight - curW;
          ctx.save();
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(xCur, lineY, curW, 4.5 * s, 999);
          ctx.fill();

          // Leading cream shimmer tip during sweep
          if (lineP < 0.98) {
            ctx.fillStyle = C.cream;
            ctx.beginPath();
            ctx.arc(xCur + 2 * s, lineY + 2.25 * s, 3.2 * s, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Punchy 1-line Arabic hook caption below
        const capP = easeOutCubic(invLerp(1.5, 2.15, t));
        const capSlide = (1 - capP) * 12 * s;
        drawDisplay(
          ctx,
          'يقررون المتابعة خلال 3 ثوانٍ',
          CX,
          cyBase + cardH * 0.74 + capSlide,
          19 * s,
          C.cream,
          'center',
          capP
        );

        const subP = easeOutCubic(invLerp(1.85, 2.45, t));
        drawSub(
          ctx,
          'الافتتاحية القوية تصنع الفارق كله',
          CX,
          cyBase + cardH * 0.87,
          14 * s,
          C.creamMuted,
          'center',
          subP * 0.88
        );
      },
    },

    // =====================================================================
    // 52. 3-POINT STAGGERED NUMBERED LIST — 3 قواعد ذهبية
    // =====================================================================
    {
      id: 'three-secrets',
      num: 52,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: '3 قواعد ذهبية',
      titleEn: '3-Point Staggered Numbered List',
      useCase: 'مثالي لعرض ثلاث نصائح أو قواعد أو أخطاء شائعة بإيقاع متدرج يحافظ على تركيز المشاهد حتى النقطة الأخيرة. استبدل العناوين الثلاثة والأوصاف القصيرة بما يناسب نقاط شرحك مع إبقاء كل جملة مقتضبة.',
      is3D: false,
      duration: 4.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.56, 0.48);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W } = L;
        const topY = drawHeader(ctx, L, 'قائمة سريعة', '3 قواعد ذهبية', 'مبادئ عملية ترفع جودة رسالتك فوراً', t);

        const safeBottom = h * 0.825;
        const startY = topY + 14 * s;
        const gap = 14 * s;
        const availH = safeBottom - startY;
        const rowH = Math.min(88 * s, (availH - 2 * gap) / 3);

        const rows = [
          { num: '01', title: 'الوضوح', sub: 'فكرة واحدة مباشرة دون حشو', start: 0.38 },
          { num: '02', title: 'البساطة', sub: 'جمل قصيرة سهلة الالتقاط فوراً', start: 1.02 },
          { num: '03', title: 'الاستمرارية', sub: 'إيقاع ثابت يبني ثقة الجمهور', start: 1.66 },
        ];

        // Clip cleanly inside horizontal 8% margins so RTL slide never escapes L.L..L.R
        ctx.save();
        ctx.beginPath();
        ctx.rect(xL, startY - 8 * s, W, availH + 16 * s);
        ctx.clip();

        rows.forEach((row, idx) => {
          const p = easeOutCubic(invLerp(row.start, row.start + 0.52, t));
          if (p <= 0.005) return;

          const ry = startY + idx * (rowH + gap);
          const slideX = (1 - p) * 28 * s;
          const rx = xL + slideX;

          drawGlass(ctx, rx, ry, W, rowH, p, 20 * s, idx === 0);

          // Crisp coral numbered pill on the right edge
          const pillPop = easeOutBack(invLerp(row.start + 0.08, row.start + 0.58, t), 1.3);
          const pillRight = rx + W - 16 * s;
          const pillY = ry + rowH * 0.5;
          const pillW = 46 * s;
          const pillH = 30 * s;

          if (pillPop > 0.01) {
            drawCoralGlow(ctx, pillRight - pillW * 0.5, pillY, 34 * s, p * 0.45);
            ctx.save();
            ctx.globalAlpha = p;
            ctx.translate(pillRight - pillW * 0.5, pillY);
            const sc = clamp(pillPop, 0.6, 1.08);
            ctx.scale(sc, sc);
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, 999);
            ctx.fill();
            ctx.restore();
            drawSub(ctx, row.num, pillRight - pillW * 0.5, pillY + 5 * s, 14 * s, '#FFFFFF', 'center', p);
          }

          // Title & concise subtitle right-aligned inside card with >= 16*s left padding
          const textX = pillRight - pillW - 14 * s;
          const titleA = easeOutCubic(invLerp(row.start + 0.12, row.start + 0.56, t));
          const subA = easeOutCubic(invLerp(row.start + 0.22, row.start + 0.68, t));

          drawDisplay(ctx, row.title, textX, ry + rowH * 0.45, 21 * s, C.cream, 'right', titleA);
          drawSub(ctx, row.sub, textX, ry + rowH * 0.75, 13.8 * s, C.creamMuted, 'right', subA * 0.9);

          // Subtle coral indicator dot on the left inside the row
          const dotA = easeOutCubic(invLerp(row.start + 0.35, row.start + 0.75, t));
          ctx.save();
          ctx.globalAlpha = dotA * 0.75;
          ctx.fillStyle = idx === 2 ? C.coral : C.creamDim;
          ctx.beginPath();
          ctx.arc(rx + 20 * s, ry + rowH * 0.5, 3.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        ctx.restore();
      },
    },

    // =====================================================================
    // 53. PATTERN-INTERRUPT SPLIT STAMP — توقف وفكّر
    // =====================================================================
    {
      id: 'stop-scrolling',
      num: 53,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'توقف وفكّر',
      titleEn: 'Pattern-Interrupt Split Stamp',
      useCase: 'استخدم هذا القالب لكسر رتابة التمرير في بداية الفيديو أو قبل الكشف عن نقطة مفصلية تهم المشاهد. عدّل كلمة التنبيه داخل الشارة المرجانية والعبارة ذات السطرين لتوجيه صدمة ذهنية مرتبطة بمشكلة جمهورك.',
      is3D: false,
      duration: 4.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.46);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;

        // Full-stage centered composition strictly inside h*0.12 .. h*0.825 and L.L .. L.R
        const centerY = h * 0.47;
        const cardH = Math.min(316 * s, h * 0.52);
        const cardY = centerY - cardH * 0.5;
        const cardA = easeOutCubic(invLerp(0.08, 0.45, t));

        // Top subtle eyebrow above the card (inside safe area >= h*0.12)
        drawSub(ctx, 'كسر الإيقاع البصري', CX, cardY - 20 * s, 13 * s, C.creamMuted, 'center', cardA * 0.75);

        drawGlass(ctx, xL, cardY, W, cardH, cardA, 26 * s, false);

        // Phase 1: Coral pill badge ("انتبه!") pops at center then lifts smoothly
        const popP = easeOutBack(invLerp(0.22, 0.78, t), 1.75);
        const liftP = easeInOutCubic(invLerp(0.95, 1.65, t));
        const badgeY = lerp(centerY, cardY + 54 * s, liftP);
        const badgeScale = lerp(0.55, 1, clamp(popP, 0, 1.15));

        if (popP > 0.01) {
          drawCoralGlow(ctx, CX, badgeY, 68 * s, clamp(popP, 0, 1) * (1 - liftP * 0.35));
          ctx.save();
          ctx.translate(CX, badgeY);
          ctx.scale(badgeScale, badgeScale);
          drawPillCentered(ctx, 0, 0, 114 * s, 38 * s, C.coral, 'انتبه!', '#FFFFFF', 17 * s, clamp(popP, 0, 1), 32 * s);
          ctx.restore();
        }

        // Phase 2: Two clean horizontal cream hairlines split outward from center
        const lineExpandP = easeOutCubic(invLerp(0.95, 1.62, t));
        const splitP = easeInOutCubic(invLerp(1.05, 1.85, t));
        const maxLineW = W - 48 * s;
        const curLineW = maxLineW * lineExpandP;
        const topLineY = lerp(centerY + 8 * s, centerY - 38 * s, splitP);
        const botLineY = lerp(centerY + 8 * s, centerY + 68 * s, splitP);

        if (lineExpandP > 0.01) {
          ctx.save();
          ctx.globalAlpha = lineExpandP * 0.85;
          ctx.strokeStyle = C.lineStrong;
          ctx.lineWidth = 1.6 * s;

          ctx.beginPath();
          ctx.moveTo(CX - curLineW * 0.5, topLineY);
          ctx.lineTo(CX + curLineW * 0.5, topLineY);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(CX - curLineW * 0.5, botLineY);
          ctx.lineTo(CX + curLineW * 0.5, botLineY);
          ctx.stroke();

          // Tiny coral center tick on top hairline
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(CX, topLineY, 3 * s * lineExpandP, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Phase 3: Bold 2-line Arabic statement revealed inside the split band
        const bandTop = topLineY + 2 * s;
        const bandH = Math.max(0, botLineY - topLineY - 4 * s);
        const textA = easeOutCubic(invLerp(1.22, 1.88, t));

        if (bandH > 4 * s && textA > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(xL + 16 * s, bandTop, W - 32 * s, bandH);
          ctx.clip();

          const midBandY = (topLineY + botLineY) * 0.5;
          drawDisplay(ctx, 'أنت تضيّع نصف وقتك', CX, midBandY - 6 * s, 24 * s, C.cream, 'center', textA);
          drawDisplay(ctx, 'بسبب هذه العادة اليومية', CX, midBandY + 30 * s, 21.5 * s, C.coral, 'center', textA);
          ctx.restore();
        }

        // Bottom supporting line inside glass card
        const footA = easeOutCubic(invLerp(1.85, 2.45, t));
        drawSub(
          ctx,
          'توقّف لحظة وراجع طريقتك قبل الاستمرار',
          CX,
          cardY + cardH - 26 * s,
          14 * s,
          C.creamMuted,
          'center',
          footA * 0.88
        );
      },
    },

    // =====================================================================
    // 54. ANIMATED CLOCK / TIME-RECLAIMED DIAL — الوقت المُوفَّر
    // =====================================================================
    {
      id: 'time-saved',
      num: 54,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'الوقت المُوفَّر',
      titleEn: 'Animated Clock / Time-Reclaimed Dial',
      useCase: 'مناسب لمقاطع الإنتاجية والأدوات الذكية لإظهار حجم الوقت الذي سيوفره المشاهد أسبوعياً أو شهرياً. غيّر الرقم المستهدف في العداد والنص السفلي لعرض ساعات التوفير أو مدة الإنجاز الجديدة.',
      is3D: false,
      duration: 4.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, 'إنتاجية أسرع', 'الوقت المُوفَّر', 'استعد ساعات عملك المهدورة كل أسبوع', t);

        const safeBottom = h * 0.825;
        const cardY = topY + 12 * s;
        const cardH = Math.min(308 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.72, t));
        const slideY = (1 - cardA) * 16 * s;

        drawGlass(ctx, xL, cardY + slideY, W, cardH, cardA, 24 * s, false);
        if (cardA <= 0.01) return;

        const cyBase = cardY + slideY;
        const dialCX = CX;
        const dialCY = cyBase + cardH * 0.41;
        const dialR = Math.min(76 * s, cardH * 0.255);

        const sweepP = easeInOutCubic(invLerp(0.68, 2.65, t));
        const maxAngle = Math.PI * 1.65; // ~297 degrees clockwise sweep
        const curAngle = maxAngle * sweepP;
        const hoursVal = Math.round(lerp(0, 12, sweepP));

        // Ambient glow behind dial
        drawCoralGlow(ctx, dialCX, dialCY, dialR * 1.45, cardA * sweepP * 0.55);

        // Soft inner circular face
        ctx.save();
        ctx.globalAlpha = cardA;
        ctx.fillStyle = C.glassFillStrong;
        ctx.beginPath();
        ctx.arc(dialCX, dialCY, dialR - 8 * s, 0, Math.PI * 2);
        ctx.fill();

        // Background dial track ring
        ctx.strokeStyle = C.slateSoft;
        ctx.lineWidth = 10 * s;
        ctx.beginPath();
        ctx.arc(dialCX, dialCY, dialR, 0, Math.PI * 2);
        ctx.stroke();

        // 12 minimalist clock ticks
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.5 * s;
        for (let i = 0; i < 12; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI * 2) / 12;
          const r1 = dialR - 15 * s;
          const r2 = dialR - (i % 3 === 0 ? 22 * s : 19 * s);
          ctx.beginPath();
          ctx.moveTo(dialCX + Math.cos(ang) * r1, dialCY + Math.sin(ang) * r1);
          ctx.lineTo(dialCX + Math.cos(ang) * r2, dialCY + Math.sin(ang) * r2);
          ctx.stroke();
        }

        // Sweeping Coral reclaimed-time arc (clockwise from 12 o'clock)
        if (curAngle > 0.02) {
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 10 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(dialCX, dialCY, dialR, -Math.PI / 2, -Math.PI / 2 + curAngle);
          ctx.stroke();

          // Leading cream marker dot at arc tip
          const tipAng = -Math.PI / 2 + curAngle;
          const tx = dialCX + Math.cos(tipAng) * dialR;
          const ty = dialCY + Math.sin(tipAng) * dialR;
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.arc(tx, ty, 3.6 * s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Live ticking counter inside clock dial
        drawDisplay(ctx, String(hoursVal), dialCX, dialCY + 8 * s, 36 * s, C.cream, 'center', cardA);
        drawSub(ctx, 'ساعات', dialCX, dialCY + 28 * s, 13.5 * s, C.coral, 'center', cardA);

        // Bold reclaimed readout below dial
        const resA = easeOutCubic(invLerp(1.6, 2.35, t));
        const resSlide = (1 - resA) * 10 * s;
        drawDisplay(
          ctx,
          `${hoursVal} ساعة / أسبوع`,
          CX,
          cyBase + cardH * 0.80 + resSlide,
          22 * s,
          C.cream,
          'center',
          resA
        );

        const subA = easeOutCubic(invLerp(2.05, 2.65, t));
        drawSub(
          ctx,
          'وقت مُسترد عبر أتمتة المهام المتكررة',
          CX,
          cyBase + cardH * 0.91,
          13.8 * s,
          C.creamMuted,
          'center',
          subA * 0.9
        );
      },
    },

    // =====================================================================
    // 55. 3-CARD ROW -> ACTIVE FOCUS — الخطوة الأهم
    // =====================================================================
    {
      id: 'step-zoom',
      num: 55,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'الخطوة الأهم',
      titleEn: '3-Card Row → Active Focus',
      useCase: 'مثالي عندما تريد مقارنة ثلاثة عناصر أو مراحل ثم عزل العنصر الأهم بصرياً لتوجيه انتباه المشاهد إليه. عدّل أسماء الأعمدة الثلاثة والنص الختامي لإبراز الخيار أو الخطوة المحورية في قصتك.',
      is3D: false,
      duration: 5.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'توجيه الانتباه', 'الخطوة الأهم', 'ثلاث مراحل والحسم في مرحلة واحدة', t);

        const safeBottom = h * 0.825;
        const rowY = topY + 20 * s;
        const rowH = Math.min(234 * s, safeBottom - rowY - 38 * s);
        const gap = 10 * s;
        const colW = (W - gap * 2) / 3;

        // RTL order: rightmost is 01 (الفكرة), center is 02 (التنفيذ), leftmost is 03 (التسويق)
        const pillars = [
          { num: '01', title: 'الفكرة', line1: 'بداية ذكية', line2: 'تحدد هدفك', start: 0.32, isFocus: false },
          { num: '02', title: 'التنفيذ', line1: 'يصنع الأثر', line2: 'بنتائج فعليّة', start: 0.55, isFocus: true },
          { num: '03', title: 'التسويق', line1: 'ينشر القيمة', line2: 'انتشار أوسع', start: 0.78, isFocus: false },
        ];

        const focusP = easeInOutCubic(invLerp(1.65, 2.55, t));

        // Draw outer pillars first so focused center pillar renders cleanly on top
        const drawOrder = [0, 2, 1];
        drawOrder.forEach(idx => {
          const p = pillars[idx];
          const inP = easeOutCubic(invLerp(p.start, p.start + 0.55, t));
          if (inP <= 0.005) return;

          // Position right-to-left: idx 0 -> right, idx 1 -> center, idx 2 -> left
          const px = xR - (idx + 1) * colW - idx * gap;
          const colCX = px + colW * 0.5;
          const colCY = rowY + rowH * 0.5 + (1 - inP) * 20 * s;

          const dimAlpha = p.isFocus ? 1 : lerp(1, 0.35, focusP);
          const scale = p.isFocus ? lerp(1, 1.07, focusP) : lerp(1, 0.96, focusP);

          if (p.isFocus && focusP > 0.01) {
            drawCoralGlow(ctx, colCX, colCY, colW * 0.95, focusP * 0.65);
          }

          ctx.save();
          ctx.translate(colCX, colCY);
          ctx.scale(scale, scale);

          const cardA = inP * dimAlpha;
          drawGlass(ctx, -colW * 0.5, -rowH * 0.5, colW, rowH, cardA, 18 * s, p.isFocus && focusP > 0.3);

          // Coral top accent bar on middle card during focus
          if (p.isFocus && focusP > 0.01) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(-colW * 0.5, -rowH * 0.5, colW, rowH, 18 * s);
            ctx.clip();
            const barW = colW * focusP;
            ctx.fillStyle = C.coral;
            ctx.fillRect(-barW * 0.5, -rowH * 0.5, barW, 5 * s);
            ctx.restore();
          }

          // Numbered pill inside top of pillar
          const pillFill = p.isFocus && focusP > 0.35 ? C.coral : C.slateSoft;
          const pillText = p.isFocus && focusP > 0.35 ? '#FFFFFF' : C.creamMuted;
          drawPillCentered(ctx, 0, -rowH * 0.5 + 34 * s, 42 * s, 24 * s, pillFill, p.num, pillText, 12.5 * s, cardA, 16 * s);

          // Pillar title & short 2-line caption (strictly inside colW - 14*s padding)
          drawDisplay(ctx, p.title, 0, -4 * s, 18.5 * s, C.cream, 'center', cardA);
          drawSub(ctx, p.line1, 0, 28 * s, 11.5 * s, p.isFocus && focusP > 0.4 ? C.cream : C.creamMuted, 'center', cardA * 0.92);
          drawSub(ctx, p.line2, 0, 46 * s, 11.5 * s, C.creamMuted, 'center', cardA * 0.82);

          ctx.restore();
        });

        // Bottom focus callout
        const calloutA = easeOutCubic(invLerp(2.25, 2.9, t));
        const calloutY = Math.min(safeBottom - 4 * s, rowY + rowH + 34 * s);
        drawSub(ctx, 'التنفيذ يصنع 80% من الفارق الحقيقي', CX, calloutY, 14.5 * s, C.coral, 'center', calloutA);
      },
    },

    // =====================================================================
    // 56. EDITORIAL SECTION BUMPER — الفصل الثاني
    // =====================================================================
    {
      id: 'chapter-title',
      num: 56,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'الفصل الثاني',
      titleEn: 'Editorial Section Bumper',
      useCase: 'استخدمه كفاصل تحريري أنيق بين محاور الفيديو الطويل أو القصير لتجديد إيقاع المشاهدة ومنع الملل. عدّل رقم القسم وعنوان الفصل ليتوافق مع تسلسل محاورك مثل المقدمة أو التطبيق أو الخلاصة.',
      is3D: false,
      duration: 4.2,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;

        const centerY = h * 0.47;
        const cardH = Math.min(264 * s, h * 0.44);
        const cardY = centerY - cardH * 0.5;
        const cardA = easeOutCubic(invLerp(0.12, 0.55, t));

        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s, false);
        if (cardA <= 0.01) return;

        // Small coral chapter pill ("القسم 02")
        const pillP = easeOutBack(invLerp(0.28, 0.82, t), 1.35);
        const pillY = cardY + 52 * s;
        if (pillP > 0.01) {
          drawCoralGlow(ctx, CX, pillY, 54 * s, clamp(pillP, 0, 1) * 0.5);
          ctx.save();
          ctx.translate(CX, pillY);
          const sc = clamp(pillP, 0.65, 1.08);
          ctx.scale(sc, sc);
          drawPillCentered(ctx, 0, 0, 96 * s, 30 * s, C.coral, 'القسم 02', '#FFFFFF', 13.5 * s, clamp(pillP, 0, 1), 24 * s);
          ctx.restore();
        }

        // Expanding horizontal hairline rule across card inner width
        const ruleP = easeInOutCubic(invLerp(0.55, 1.35, t));
        const ruleY = cardY + 92 * s;
        const ruleMaxW = W - 44 * s;
        if (ruleP > 0.01) {
          const rw = ruleMaxW * ruleP;
          ctx.save();
          ctx.globalAlpha = ruleP * 0.85;
          ctx.strokeStyle = C.lineStrong;
          ctx.lineWidth = 1.4 * s;
          ctx.beginPath();
          ctx.moveTo(CX - rw * 0.5, ruleY);
          ctx.lineTo(CX + rw * 0.5, ruleY);
          ctx.stroke();

          // Center diamond node on the rule
          ctx.translate(CX, ruleY);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = C.coral;
          ctx.fillRect(-3.5 * s, -3.5 * s, 7 * s, 7 * s);
          ctx.restore();
        }

        // Bold Arabic chapter title gliding cleanly into frame
        const titleP = easeOutCubic(invLerp(0.82, 1.52, t));
        const titleSlide = (1 - titleP) * 20 * s;
        ctx.save();
        ctx.beginPath();
        ctx.rect(xL + 16 * s, ruleY + 8 * s, W - 32 * s, cardH - 115 * s);
        ctx.clip();
        drawDisplay(ctx, 'تحويل الفكرة لواقع', CX, ruleY + 60 * s + titleSlide, 23 * s, C.cream, 'center', titleP);
        const subP = easeOutCubic(invLerp(1.18, 1.82, t));
        drawSub(ctx, 'خطوات عملية لتحويل الفكرة لإنجاز', CX, ruleY + 96 * s + (1 - subP) * 10 * s, 14 * s, C.creamMuted, 'center', subP * 0.9);
        ctx.restore();

        // Chapter progress dots at bottom of bumper card (3 chapters, #2 active)
        const dotsA = easeOutCubic(invLerp(1.45, 2.0, t));
        const dotsY = cardY + cardH - 28 * s;
        ctx.save();
        ctx.globalAlpha = dotsA;
        for (let i = 0; i < 3; i++) {
          // RTL order: i=0 right, i=1 middle active, i=2 left
          const dx = CX + (1 - i) * 16 * s;
          const active = i === 1;
          ctx.fillStyle = active ? C.coral : C.creamDim;
          ctx.beginPath();
          if (active) {
            ctx.roundRect(dx - 9 * s, dotsY - 3 * s, 18 * s, 6 * s, 999);
          } else {
            ctx.arc(dx, dotsY, 3 * s, 0, Math.PI * 2);
          }
          ctx.fill();
        }
        ctx.restore();
      },
    },

    // =====================================================================
    // 57. 5-SEGMENT SCORE REVEAL — تقييم الأداء
    // =====================================================================
    {
      id: 'rating-stars',
      num: 57,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'تقييم الأداء',
      titleEn: '5-Segment Score Reveal',
      useCase: 'مثالي لمقاطع مراجعة المنتجات أو التطبيقات أو تقييم الأفكار وإعطاء خلاصة رقمية سريعة للمشاهد. عدّل النتيجة النهائية وعدد النجوم المعبأة ونص التوصية أسفلها لتناسب تقييمك الفعلي.',
      is3D: false,
      duration: 4.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, 'مراجعة وتقييم', 'تقييم الأداء', 'النتيجة النهائية وفق معايير الجودة', t);

        const safeBottom = h * 0.825;
        const cardY = topY + 14 * s;
        const cardH = Math.min(282 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.28, 0.75, t));
        const slideY = (1 - cardA) * 16 * s;

        drawGlass(ctx, xL, cardY + slideY, W, cardH, cardA, 24 * s, false);
        if (cardA <= 0.01) return;

        const cyBase = cardY + slideY;
        drawSub(ctx, 'الدرجة الإجمالية', CX, cyBase + 40 * s, 14.5 * s, C.creamMuted, 'center', cardA * 0.9);

        // 5 geometric stars filling sequentially right-to-left (4.8/5 -> 4 full + 80% 5th star)
        const starY = cyBase + cardH * 0.34;
        const spacing = 48 * s;
        const outerR = 17.5 * s;
        const innerR = 7.8 * s;
        const fillAmounts = [1, 1, 1, 1, 0.8];

        drawCoralGlow(ctx, CX, starY, 115 * s, easeOutCubic(invLerp(0.7, 2.2, t)) * 0.42);

        for (let i = 0; i < 5; i++) {
          // RTL: index 0 is rightmost, index 4 is leftmost
          const sx = CX + (2 - i) * spacing;
          const starStart = 0.52 + i * 0.28;
          const popP = easeOutBack(invLerp(starStart, starStart + 0.42, t), 1.4);
          const fillP = easeOutCubic(invLerp(starStart + 0.06, starStart + 0.42, t));
          const targetFill = fillAmounts[i];

          ctx.save();
          ctx.globalAlpha = cardA;
          ctx.translate(sx, starY);
          const sc = lerp(0.85, 1, clamp(popP, 0, 1.12));
          ctx.scale(sc, sc);

          // Unfilled slate star base
          traceStar(ctx, 0, 0, outerR, innerR);
          ctx.fillStyle = C.slateSoft;
          ctx.fill();

          // Coral fill right-to-left inside clipped star
          const activeFill = targetFill * fillP;
          if (activeFill > 0.01) {
            ctx.save();
            traceStar(ctx, 0, 0, outerR, innerR);
            ctx.clip();
            const fw = outerR * 2 * activeFill;
            ctx.fillStyle = C.coral;
            ctx.fillRect(outerR - fw, -outerR, fw, outerR * 2);
            ctx.restore();
          }

          ctx.restore();
        }

        // Big Cream score readout ("4.8 / 5")
        const scoreP = easeOutQuart(invLerp(0.6, 2.15, t));
        const curScore = lerp(0, 4.8, scoreP).toFixed(1);
        const scoreY = cyBase + cardH * 0.66;

        const mainSize = 52 * s;
        const denSize = 26 * s;
        const mainStr = curScore;
        const denStr = ' / 5';
        const mainW = measureTextW(ctx, mainStr, displayFont(mainSize), 'ltr');
        const denW = measureTextW(ctx, denStr, displayFont(denSize), 'ltr');
        const totW = mainW + denW;

        ctx.save();
        ctx.globalAlpha = cardA;
        ctx.direction = 'ltr';
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';

        ctx.font = displayFont(mainSize);
        ctx.fillStyle = C.cream;
        ctx.fillText(mainStr, CX - totW * 0.5, scoreY);

        ctx.font = displayFont(denSize);
        ctx.fillStyle = C.creamMuted;
        ctx.fillText(denStr, CX - totW * 0.5 + mainW, scoreY - 2 * s);
        ctx.restore();

        // Summary badge at bottom of card
        const badgeA = easeOutCubic(invLerp(1.9, 2.5, t));
        drawPillCentered(ctx, CX, cyBase + cardH * 0.84, 152 * s, 30 * s, C.coralSoft, 'تقييم ممتاز · يوصى به', C.coral, 13.5 * s, badgeA, 28 * s);
      },
    },

    // =====================================================================
    // 58. AUDIENCE POLL REVEAL — نتيجة الاستطلاع
    // =====================================================================
    {
      id: 'poll-result',
      num: 58,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'نتيجة الاستطلاع',
      titleEn: 'Audience Poll Reveal',
      useCase: 'استخدمه لعرض نتائج استطلاعات المتابعين أو آراء الجمهور بطريقة تفاعلية تثبت صحة فكرتك بأرقام حقيقية. عدّل سؤال الهيدر ونسب التصويت وخيارات الإجابة الثلاثة بما يطابق استبيان جمهورك.',
      is3D: false,
      duration: 5.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, 'تفاعل الجمهور', 'نتيجة الاستطلاع', 'هل تعتمد على التنظيم في عملك؟', t);

        const safeBottom = h * 0.825;
        const startY = topY + 14 * s;
        const gap = 14 * s;
        const availH = safeBottom - startY - 26 * s;
        const rowH = Math.min(76 * s, (availH - 2 * gap) / 3);

        const options = [
          { label: 'نعم بالتأكيد', pct: 74, winner: true, start: 0.42 },
          { label: 'أحياناً', pct: 18, winner: false, start: 0.72 },
          { label: 'لا', pct: 8, winner: false, start: 1.02 },
        ];

        options.forEach((opt, i) => {
          const rowA = easeOutCubic(invLerp(opt.start, opt.start + 0.45, t));
          if (rowA <= 0.005) return;

          const ry = startY + i * (rowH + gap);
          const slideY = (1 - rowA) * 14 * s;
          const yPos = ry + slideY;

          drawGlass(ctx, xL, yPos, W, rowH, rowA, 18 * s, opt.winner);

          // Bar progress wiping smoothly right-to-left
          const fillP = easeOutQuart(invLerp(opt.start + 0.25, opt.start + 1.55, t));
          const barW = W * (opt.pct / 100) * fillP;

          if (barW > 1 * s) {
            ctx.save();
            ctx.globalAlpha = rowA;
            ctx.beginPath();
            ctx.roundRect(xL, yPos, W, rowH, 18 * s);
            ctx.clip();

            // Tonal bar fill from right edge (xR) leftward
            ctx.fillStyle = opt.winner ? 'rgba(255, 107, 91, 0.24)' : 'rgba(58, 80, 107, 0.45)';
            ctx.fillRect(xR - barW, yPos, barW, rowH);

            // Crisp bottom progress accent ribbon inside bar
            ctx.fillStyle = opt.winner ? C.coral : C.slate;
            ctx.fillRect(xR - barW, yPos + rowH - 5 * s, barW, 5 * s);

            // Vertical coral right accent on winner row
            if (opt.winner) {
              ctx.fillStyle = C.coral;
              ctx.fillRect(xR - 5 * s, yPos, 5 * s, rowH);
            }
            ctx.restore();
          }

          // Option label on right, live percentage readout on left
          const curPct = Math.round(opt.pct * fillP);
          const textY = yPos + rowH * 0.56;
          drawDisplay(ctx, opt.label, xR - 18 * s, textY, 18.5 * s, C.cream, 'right', rowA);

          // Live percentage counter (LTR-formatted number + %)
          ctx.save();
          ctx.globalAlpha = rowA;
          ctx.direction = 'ltr';
          ctx.textBaseline = 'alphabetic';
          ctx.textAlign = 'left';
          ctx.font = displayFont(21 * s);
          ctx.fillStyle = opt.winner ? C.coral : C.creamMuted;
          ctx.fillText(`${curPct}%`, xL + 18 * s, textY);
          ctx.restore();

          // Subtle winner pill badge once settled
          if (opt.winner) {
            const winA = easeOutCubic(invLerp(1.75, 2.25, t));
            drawPillCentered(ctx, xL + 98 * s, yPos + rowH * 0.48, 62 * s, 22 * s, C.coral, 'الأغلبية', '#FFFFFF', 11.5 * s, winA, 16 * s);
          }
        });

        // Poll total footnote below cards
        const footA = easeOutCubic(invLerp(1.9, 2.5, t));
        const footY = Math.min(safeBottom, startY + 3 * rowH + 2 * gap + 22 * s);
        drawSub(ctx, 'بناءً على مشاركة 1,240 متابعاً', CX, footY, 13.5 * s, C.creamMuted, 'center', footA * 0.85);
      },
    },

    // =====================================================================
    // 59. MINIMALIST 3-2-1 BEAT — جاهز للبدء؟
    // =====================================================================
    {
      id: 'countdown-321',
      num: 59,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'جاهز للبدء؟',
      titleEn: 'Minimalist 3-2-1 Beat',
      useCase: 'مثالي لتهيئة المشاهد بصرياً قبل كشف مفاجأة أو تحدٍ أو الانتقال إلى تطبيق عملي سريع. يمكنك ضبط توقيت المونتاج على نبضات الأرقام الثلاثة لتتزامن مع المؤثرات الصوتية ثم إطلاق المشهد التالي عند شارة ابدأ.',
      is3D: false,
      duration: 4.4,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, CX } = L;
        const topY = drawHeader(ctx, L, 'عد تنازلي', 'جاهز للبدء؟', 'ركّز في الخطوة التالية قبل الانطلاق', t);

        const safeBottom = h * 0.825;
        const cy = topY + (safeBottom - topY) * 0.50;
        const outerR = Math.min(108 * s, (safeBottom - topY) * 0.34);
        const innerR = outerR * 0.72;

        // 4 rhythmic beats: 3 (0.25s), 2 (1.15s), 1 (2.05s), ابدأ! (2.95s)
        const beats = [
          { start: 0.25, end: 1.15, text: '3', isGo: false },
          { start: 1.15, end: 2.05, text: '2', isGo: false },
          { start: 2.05, end: 2.95, text: '1', isGo: false },
          { start: 2.95, end: 4.40, text: 'ابدأ!', isGo: true },
        ];

        let activeBeat = beats[0];
        for (const b of beats) {
          if (t >= b.start) activeBeat = b;
        }
        const localT = clamp(t - activeBeat.start, 0, activeBeat.end - activeBeat.start);
        const beatDur = activeBeat.end - activeBeat.start;
        const beatU = clamp(localT / beatDur, 0, 1);

        // Ring pulse on every beat onset
        const ringPulse = Math.sin(easeOutCubic(invLerp(0, 0.45, localT)) * Math.PI);
        const outerScale = 1 + ringPulse * 0.045;
        const baseA = easeOutCubic(invLerp(0.08, 0.38, t));

        // Ambient glow stronger on "ابدأ!"
        drawCoralGlow(ctx, CX, cy, outerR * 1.45, baseA * (activeBeat.isGo ? 0.78 : 0.32 + ringPulse * 0.2));

        // Concentric Soft Tonal Glass discs
        ctx.save();
        ctx.translate(CX, cy);
        ctx.scale(outerScale, outerScale);

        ctx.globalAlpha = baseA;
        ctx.fillStyle = C.glassFill;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = C.glassFillStrong;
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.fill();

        // Thin sweeping progress arc per beat (or complete coral ring on "ابدأ!")
        ctx.strokeStyle = activeBeat.isGo ? C.coral : C.lineStrong;
        ctx.lineWidth = 3 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (activeBeat.isGo) {
          const goRingP = easeOutCubic(invLerp(0, 0.45, localT));
          ctx.arc(0, 0, outerR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * goRingP);
        } else {
          ctx.arc(0, 0, outerR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - beatU));
        }
        ctx.stroke();
        ctx.restore();

        // Expanding subtle coral ripple ring on each beat
        const rippleP = easeOutCubic(invLerp(0, 0.72, localT));
        if (t >= 0.25 && rippleP > 0.01 && rippleP < 0.99) {
          ctx.save();
          ctx.globalAlpha = (1 - rippleP) * 0.42;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.arc(CX, cy, lerp(outerR, outerR + 30 * s, rippleP), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Giant numeral or Coral "ابدأ!" pill
        if (t >= activeBeat.start) {
          const popP = easeOutBack(invLerp(0, 0.32, localT), 1.45);
          const outA = activeBeat.isGo ? 1 : 1 - easeInOutCubic(invLerp(beatDur - 0.18, beatDur, localT));
          const itemA = clamp(popP, 0, 1) * outA;

          ctx.save();
          ctx.translate(CX, cy);
          const sc = lerp(0.55, 1, clamp(popP, 0, 1.12));
          ctx.scale(sc, sc);
          if (activeBeat.isGo) {
            drawPillCentered(ctx, 0, 0, 134 * s, 48 * s, C.coral, 'ابدأ!', '#FFFFFF', 24 * s, itemA, 34 * s);
          } else {
            drawDisplay(ctx, activeBeat.text, 0, 24 * s, 72 * s, C.cream, 'center', itemA);
          }
          ctx.restore();
        }
      },
    },

    // =====================================================================
    // 60. EDITORIAL SAVE/FOLLOW END-CARD — احفظ الفيديو الآن
    // =====================================================================
    {
      id: 'cta-save',
      num: 60,
      cat: 'hooks',
      catLabel: 'خطافات وإيقاع',
      titleAr: 'احفظ الفيديو الآن',
      titleEn: 'Editorial Save/Follow End-Card',
      useCase: 'استخدم هذا القالب كشاشة ختامية في آخر ثانيتين من الفيديو لرفع معدل الحفظ والمشاركة لدى الخوارزمية. عدّل عبارة الحث على الإجراء لتتنوع بين الحفظ أو المتابعة أو إرسال المقطع لصديق.',
      is3D: false,
      duration: 4.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.52);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, 'خاتمة تفاعلية', 'احفظ الفيديو الآن', 'احتفظ بهذه الفكرة لتطبيقها لاحقاً', t);

        const safeBottom = h * 0.825;
        const cardY = topY + 14 * s;
        const cardH = Math.min(284 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.72, t));
        const slideY = (1 - cardA) * 18 * s;

        drawGlass(ctx, xL, cardY + slideY, W, cardH, cardA, 24 * s, false);
        if (cardA <= 0.01) return;

        const cyBase = cardY + slideY;
        const iconCX = CX;
        const iconCY = cyBase + cardH * 0.30;

        // Bookmark circular glass badge + coral fill animation
        const badgeP = easeOutBack(invLerp(0.42, 0.98, t), 1.3);
        const fillP = easeInOutCubic(invLerp(1.08, 1.88, t));
        const bounceP = easeOutBack(invLerp(1.72, 2.25, t), 1.6);
        const iconScale = lerp(0.75, 1, clamp(badgeP, 0, 1.06)) * (1 + Math.sin(clamp(invLerp(1.72, 2.15, t), 0, 1) * Math.PI) * 0.12);

        drawCoralGlow(ctx, iconCX, iconCY, 76 * s, fillP * 0.68);

        ctx.save();
        ctx.globalAlpha = clamp(badgeP, 0, 1);
        ctx.translate(iconCX, iconCY);
        ctx.scale(iconScale, iconScale);

        // Circular tonal icon medallion
        ctx.fillStyle = C.glassFillStrong;
        ctx.beginPath();
        ctx.arc(0, 0, 38 * s, 0, Math.PI * 2);
        ctx.fill();

        const bw = 28 * s;
        const bh = 38 * s;

        // Bookmark base silhouette in slate/creamMuted
        traceBookmark(ctx, 0, 0, bw, bh);
        ctx.fillStyle = C.slateSoft;
        ctx.fill();
        ctx.strokeStyle = C.creamMuted;
        ctx.lineWidth = 2 * s;
        ctx.stroke();

        // Rising Coral fill inside bookmark
        if (fillP > 0.01) {
          ctx.save();
          traceBookmark(ctx, 0, 0, bw, bh);
          ctx.clip();
          const fillH = bh * fillP;
          ctx.fillStyle = C.coral;
          ctx.fillRect(-bw * 0.6, bh * 0.5 - fillH, bw * 1.2, fillH + 2 * s);
          ctx.restore();

          // Crisp coral border once filled
          if (fillP > 0.85) {
            ctx.save();
            ctx.globalAlpha = invLerp(0.85, 1, fillP);
            traceBookmark(ctx, 0, 0, bw, bh);
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 2 * s;
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();

        // Subtle celebratory sparkle ticks around bookmark upon fill completion
        if (bounceP > 0.02) {
          const tickP = invLerp(1.75, 2.45, t);
          if (tickP > 0 && tickP < 1) {
            ctx.save();
            ctx.globalAlpha = (1 - tickP) * 0.85;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 2 * s;
            ctx.lineCap = 'round';
            for (let k = 0; k < 6; k++) {
              const ang = (k * Math.PI) / 3 - Math.PI / 6;
              const r1 = lerp(42 * s, 54 * s, tickP);
              const r2 = r1 + 7 * s * (1 - tickP);
              ctx.beginPath();
              ctx.moveTo(iconCX + Math.cos(ang) * r1, iconCY + Math.sin(ang) * r1);
              ctx.lineTo(iconCX + Math.cos(ang) * r2, iconCY + Math.sin(ang) * r2);
              ctx.stroke();
            }
            ctx.restore();
          }
        }

        // Bold Arabic CTA + supporting subline
        const ctaP = easeOutCubic(invLerp(1.15, 1.8, t));
        const ctaSlide = (1 - ctaP) * 12 * s;
        drawDisplay(ctx, 'احفظ المقطع للرجوع إليه', CX, cyBase + cardH * 0.62 + ctaSlide, 22 * s, C.cream, 'center', ctaP);

        const subP = easeOutCubic(invLerp(1.45, 2.05, t));
        drawSub(ctx, 'وشاركه مع من يحتاجه في عمله', CX, cyBase + cardH * 0.76, 14.5 * s, C.creamMuted, 'center', subP * 0.9);

        // Subtle pulsing bottom Coral accent bar
        const barWipe = easeOutCubic(invLerp(1.75, 2.35, t));
        const pulse = 0.74 + 0.26 * Math.sin(Math.max(0, t - 2.35) * 4.2);
        const barMaxW = Math.min(W - 56 * s, 190 * s);
        const curBarW = barMaxW * barWipe;
        if (barWipe > 0.01) {
          ctx.save();
          ctx.globalAlpha = barWipe * pulse;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(CX - curBarW * 0.5, cyBase + cardH - 22 * s, curBarW, 5 * s, 999);
          ctx.fill();
          ctx.restore();
        }
      },
    },
  ]);
})();
