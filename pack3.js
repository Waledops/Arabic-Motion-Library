// =========================================================================
//  PACK 3 — DATA & GROWTH (Templates 21–30)
//  Official Brand Dark System | 9:16 Arabic RTL | Soft Tonal Glass
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
    register,
  } = MG;

  // Shared subtle chart gridline helper (never harsh outlines)
  function drawGridLines(ctx, xL, xR, yTop, yBot, count, alpha = 1) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.strokeStyle = 'rgba(244, 237, 224, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= count; i++) {
      const y = lerp(yTop, yBot, i / count);
      ctx.beginPath();
      ctx.moveTo(xL, y);
      ctx.lineTo(xR, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Shared subtle pill badge helper (soft fill, zero outline)
  function drawPill(ctx, cx, cy, w, h, fill, alpha = 1) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(cx - w * 0.5, cy - h * 0.5, w, h, 999);
    ctx.fill();
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 21. exponential-curve — قوة التراكم الأسي
  // -----------------------------------------------------------------------
  const t21 = {
    id: 'exponential-curve',
    num: 21,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'قوة التراكم الأسي',
    titleEn: 'Compounding Exponential Curve',
    useCase: 'إبراز أثر الاستمرارية والتراكم طويل المدى في النتائج والعوائد',
    is3D: false,
    duration: 4.6,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.32, 0.54);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'بيانات ونمو',
        'قوة التراكم الأسي',
        'النتائج تتضاعف حين يستمر البناء',
        t
      );

      const cardY = topY + 6 * s;
      const cardH = Math.min(H_SAFE(L) - cardY, 324 * s);
      const cardA = easeOutCubic(invLerp(0.15, 0.65, t));
      drawGlass(ctx, L.L, cardY, L.W, cardH, cardA, 22 * s, false);

      const padX = 22 * s;
      const gxL = L.L + padX;
      const gxR = L.R - padX;
      const gyTop = cardY + 34 * s;
      const gyBot = cardY + cardH - 54 * s;

      drawGridLines(ctx, gxL, gxR, gyTop, gyBot, 4, cardA);

      // Subtle baseline
      if (cardA > 0.01) {
        ctx.save();
        ctx.globalAlpha = cardA * 0.6;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath();
        ctx.moveTo(gxL, gyBot);
        ctx.lineTo(gxR, gyBot);
        ctx.stroke();
        ctx.restore();
      }

      // Exponential curve draws smoothly from bottom-right to top-left
      const prog = easeInOutCubic(invLerp(0.45, 2.7, t));
      const steps = 64;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * prog;
        const px = lerp(gxR, gxL, u);
        const py = lerp(gyBot, gyTop + 10 * s, Math.pow(u, 2.65));
        pts.push([px, py]);
      }

      if (prog > 0.005 && pts.length > 1) {
        const last = pts[pts.length - 1];

        // Soft gradient fill beneath curve
        ctx.save();
        const fg = ctx.createLinearGradient(0, gyTop, 0, gyBot);
        fg.addColorStop(0, 'rgba(255, 107, 91, 0.30)');
        fg.addColorStop(0.7, 'rgba(255, 107, 91, 0.08)');
        fg.addColorStop(1, 'rgba(255, 107, 91, 0.0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(gxR, gyBot);
        for (const [px, py] of pts) ctx.lineTo(px, py);
        ctx.lineTo(last[0], gyBot);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Sleek Coral curve
        ctx.save();
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 4 * s;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = C.coralGlow;
        ctx.shadowBlur = 14 * s;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
        ctx.restore();

        // Endpoint glow + dot
        const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
        const haloR = (11 + pulse * 5) * s;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 107, 91, 0.24)';
        ctx.beginPath();
        ctx.arc(last[0], last[1], haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(last[0], last[1], 5.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.arc(last[0], last[1], 2.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Glowing endpoint badge (10×) positioned cleanly inside upper-right open area of chart
      const badgeP = easeOutBack(invLerp(2.35, 3.05, t));
      if (badgeP > 0.01) {
        const bx = gxL + 54 * s;
        const by = gyTop + 18 * s;
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(badgeP, badgeP);
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.roundRect(-34 * s, -16 * s, 68 * s, 32 * s, 999);
        ctx.fill();
        ctx.restore();
        drawDisplay(ctx, '10×', bx, by + 6 * s, 17 * s, '#FFFFFF', 'center', clamp(badgeP, 0, 1));
      }

      // Axis / footer labels cleanly spaced inside chart bounds (14*s)
      const lblA = easeOutCubic(invLerp(0.6, 1.3, t));
      drawSub(ctx, 'البداية', gxR, gyBot + 26 * s, 14 * s, C.creamMuted, 'right', lblA);
      drawSub(ctx, 'التراكم', (gxL + gxR) * 0.5, gyBot + 26 * s, 14 * s, C.creamMuted, 'center', lblA);
      drawSub(ctx, 'القمة', gxL, gyBot + 26 * s, 14 * s, C.coral, 'left', easeOutCubic(invLerp(2.0, 2.7, t)));
    },
  };

  // -----------------------------------------------------------------------
  // 22. linear-vs-exp — النمو الخطي مقابل الأسي
  // -----------------------------------------------------------------------
  const t22 = {
    id: 'linear-vs-exp',
    num: 22,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'النمو الخطي مقابل الأسي',
    titleEn: 'Linear vs Exponential Race',
    useCase: 'مقارنة الجهد التقليدي المحدود ببناء نظام قابل للتوسع',
    is3D: false,
    duration: 4.8,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.34, 0.54);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'مقارنة أداء',
        'النمو الخطي مقابل الأسي',
        'الفرق الحقيقي يظهر بعد نقطة التحول',
        t
      );

      const cardY = topY + 6 * s;
      const cardH = Math.min(H_SAFE(L) - cardY, 326 * s);
      const cardA = easeOutCubic(invLerp(0.15, 0.65, t));
      drawGlass(ctx, L.L, cardY, L.W, cardH, cardA, 22 * s, false);

      const padX = 22 * s;
      const gxL = L.L + padX;
      const gxR = L.R - padX;
      const gyTop = cardY + 34 * s;
      const gyBot = cardY + cardH - 56 * s;
      const plotH = gyBot - gyTop;

      drawGridLines(ctx, gxL, gxR, gyTop, gyBot, 4, cardA);

      const raceP = easeInOutCubic(invLerp(0.45, 2.8, t));
      const steps = 60;

      const expYAt = u => lerp(gyBot, gyTop + 8 * s, Math.pow(u, 2.85));
      const linYAt = u => lerp(gyBot, gyBot - plotH * 0.34, u);

      if (raceP > 0.005) {
        const endX = lerp(gxR, gxL, raceP);
        const linEndY = linYAt(raceP);
        const expEndY = expYAt(raceP);

        // Linear muted slate/creamMuted straight line
        ctx.save();
        ctx.strokeStyle = C.creamMuted;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 3 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gxR, gyBot);
        ctx.lineTo(endX, linEndY);
        ctx.stroke();
        ctx.fillStyle = C.slate;
        ctx.beginPath();
        ctx.arc(endX, linEndY, 5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.creamMuted;
        ctx.beginPath();
        ctx.arc(endX, linEndY, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Exponential coral curve with soft under-fill
        ctx.save();
        const fg = ctx.createLinearGradient(0, gyTop, 0, gyBot);
        fg.addColorStop(0, 'rgba(255, 107, 91, 0.24)');
        fg.addColorStop(1, 'rgba(255, 107, 91, 0.0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(gxR, gyBot);
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * raceP;
          ctx.lineTo(lerp(gxR, gxL, u), expYAt(u));
        }
        ctx.lineTo(endX, gyBot);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 4 * s;
        ctx.lineCap = 'round';
        ctx.shadowColor = C.coralGlow;
        ctx.shadowBlur = 14 * s;
        ctx.beginPath();
        ctx.moveTo(gxR, gyBot);
        for (let i = 1; i <= steps; i++) {
          const u = (i / steps) * raceP;
          ctx.lineTo(lerp(gxR, gxL, u), expYAt(u));
        }
        ctx.stroke();
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(endX, expEndY, 5.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Curve labels
      const lblA = easeOutCubic(invLerp(1.3, 2.0, t));
      drawSub(ctx, 'النظام الذكي', gxL + 66 * s, gyTop + 26 * s, 14.5 * s, C.coral, 'right', lblA);
      drawSub(ctx, 'الجهد العادي', gxL + 84 * s, linYAt(1) + 22 * s, 14.5 * s, C.creamMuted, 'right', lblA);

      // Vertical Gap Callout ("الفجوة") at peak
      const gapP = easeOutCubic(invLerp(2.7, 3.45, t));
      if (gapP > 0.01) {
        const vx = gxL + 8 * s;
        const yTop = expYAt(1);
        const yBot = linYAt(1);
        const yMid = (yTop + yBot) * 0.5;
        const curTop = lerp(yMid, yTop, gapP);
        const curBot = lerp(yMid, yBot, gapP);

        ctx.save();
        ctx.globalAlpha = gapP;
        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 1.6 * s;
        ctx.setLineDash([4 * s, 4 * s]);
        ctx.beginPath();
        ctx.moveTo(vx, curTop);
        ctx.lineTo(vx, curBot);
        ctx.stroke();
        ctx.setLineDash([]);

        // End ticks
        ctx.beginPath();
        ctx.moveTo(vx - 5 * s, curTop);
        ctx.lineTo(vx + 5 * s, curTop);
        ctx.moveTo(vx - 5 * s, curBot);
        ctx.lineTo(vx + 5 * s, curBot);
        ctx.stroke();
        ctx.restore();

        const pillA = easeOutBack(invLerp(2.95, 3.55, t));
        if (pillA > 0.01) {
          const px = vx + 42 * s;
          drawPill(ctx, px, yMid, 64 * s, 28 * s, C.coralSoft, clamp(pillA, 0, 1));
          drawSub(ctx, 'الفجوة', px, yMid + 5 * s, 14.5 * s, C.coral, 'center', clamp(pillA, 0, 1));
        }
      }

      // Footer legend inside card
      const footA = easeOutCubic(invLerp(0.7, 1.4, t));
      drawSub(ctx, 'نمو متراكم بمضاعفات مستمرة', gxR, cardY + cardH - 18 * s, 14.5 * s, C.creamMuted, 'right', footA);
    },
  };

  // -----------------------------------------------------------------------
  // 23. bar-leaderboard — أعلى النتائج أداءً
  // -----------------------------------------------------------------------
  const t23 = {
    id: 'bar-leaderboard',
    num: 23,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'أعلى النتائج أداءً',
    titleEn: 'Animated Horizontal Bar Leaderboard',
    useCase: 'ترتيب القنوات أو المنتجات أو الاستراتيجيات من الأعلى للأدنى',
    is3D: false,
    duration: 4.6,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.5);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'ترتيب الأداء',
        'أعلى النتائج أداءً',
        'قياس الكفاءة عبر 5 مسارات رئيسية',
        t
      );

      const items = [
        { label: 'المحتوى القصير', pct: 96, hero: true },
        { label: 'البريد المباشر', pct: 78, hero: false },
        { label: 'الظهور العضوي', pct: 64, hero: false },
        { label: 'الشراكات', pct: 51, hero: false },
        { label: 'الإعلانات الممولة', pct: 39, hero: false },
      ];

      const startY = topY + 4 * s;
      const availH = Math.min(H_SAFE(L) - startY, 336 * s);
      const gap = 10 * s;
      const rowH = (availH - gap * (items.length - 1)) / items.length;

      items.forEach((item, i) => {
        const rowA = easeOutCubic(invLerp(0.25 + i * 0.16, 0.72 + i * 0.16, t));
        const slideX = (1 - rowA) * 20 * s;
        const ry = startY + i * (rowH + gap);

        drawGlass(ctx, L.L + slideX, ry, L.W, rowH, rowA, 16 * s, item.hero);

        if (rowA <= 0.01) return;

        const barP = easeOutQuart(invLerp(0.45 + i * 0.18, 1.9 + i * 0.18, t));
        const livePct = Math.round(item.pct * barP);

        const padX = 16 * s;
        const innerR = L.R + slideX - padX;
        const innerL = L.L + slideX + padX;
        const innerW = innerR - innerL;

        // Top row inside card: RTL title on right, live % on left
        const textY = ry + rowH * 0.42;
        drawSub(
          ctx,
          item.label,
          innerR,
          textY,
          15 * s,
          item.hero ? C.cream : C.creamMuted,
          'right',
          rowA
        );
        drawDisplay(
          ctx,
          `\u200E${livePct}%`,
          innerL,
          textY + 1 * s,
          16.5 * s,
          item.hero ? C.coral : C.cream,
          'left',
          rowA
        );

        // Progress bar growing right-to-left
        const trackY = ry + rowH * 0.64;
        const trackH = 10 * s;
        ctx.save();
        ctx.globalAlpha = rowA;
        ctx.fillStyle = 'rgba(13, 23, 43, 0.58)';
        ctx.beginPath();
        ctx.roundRect(innerL, trackY, innerW, trackH, 999);
        ctx.fill();

        const fillW = Math.max(trackH, innerW * (item.pct / 100) * barP);
        if (barP > 0.01) {
          if (item.hero) {
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 12 * s;
            ctx.fillStyle = C.coral;
          } else {
            const bg = ctx.createLinearGradient(innerR, 0, innerR - fillW, 0);
            bg.addColorStop(0, C.slate);
            bg.addColorStop(1, C.creamMuted);
            ctx.fillStyle = bg;
            ctx.globalAlpha = rowA * 0.85;
          }
          ctx.beginPath();
          ctx.roundRect(innerR - fillW, trackY, fillW, trackH, 999);
          ctx.fill();
        }
        ctx.restore();
      });
    },
  };

  // -----------------------------------------------------------------------
  // 24. donut-breakdown — توزيع الوقت الفعلي
  // -----------------------------------------------------------------------
  const t24 = {
    id: 'donut-breakdown',
    num: 24,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'توزيع الوقت الفعلي',
    titleEn: 'Donut / Ring Breakdown',
    useCase: 'توضيح كيفية توزيع الوقت أو الميزانية بالنسب المئوية',
    is3D: false,
    duration: 4.6,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.45);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'تحليل الموارد',
        'توزيع الوقت الفعلي',
        'أين تذهب ساعات العمل الأسبوعية؟',
        t
      );

      const cardY = topY + 6 * s;
      const cardH = Math.min(H_SAFE(L) - cardY, 336 * s);
      const cardA = easeOutCubic(invLerp(0.15, 0.6, t));
      drawGlass(ctx, L.L, cardY, L.W, cardH, cardA, 22 * s, false);

      const segs = [
        { pct: 55, label: 'التنفيذ والعمليات', color: C.slate, t0: 0.45, t1: 1.55 },
        { pct: 30, label: 'التخطيط والتطوير', color: C.cream, t0: 1.30, t1: 2.25 },
        { pct: 15, label: 'الإبداع والابتكار', color: C.coral, t0: 2.05, t1: 2.75, glow: true },
      ];

      const ringCY = cardY + 106 * s;
      const ringR = 72 * s;
      const ringW = 22 * s;
      const gapAng = 0.045;
      const startBase = -Math.PI * 0.5;

      // Track ring
      if (cardA > 0.01) {
        ctx.save();
        ctx.globalAlpha = cardA;
        ctx.strokeStyle = 'rgba(13, 23, 43, 0.55)';
        ctx.lineWidth = ringW;
        ctx.beginPath();
        ctx.arc(L.CX, ringCY, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw 3 clockwise segments
      let accPct = 0;
      let displayedTotal = 0;
      segs.forEach(seg => {
        const p = easeOutCubic(invLerp(seg.t0, seg.t1, t));
        displayedTotal += seg.pct * p;

        const segSpan = (seg.pct / 100) * Math.PI * 2 - gapAng;
        const a0 = startBase + (accPct / 100) * Math.PI * 2 + gapAng * 0.5;
        const a1 = a0 + segSpan * p;

        if (p > 0.01) {
          ctx.save();
          if (seg.glow) {
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 14 * s;
          }
          ctx.strokeStyle = seg.color;
          ctx.lineWidth = ringW;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(L.CX, ringCY, ringR, a0, a1);
          ctx.stroke();
          ctx.restore();
        }
        accPct += seg.pct;
      });

      // Big center stat inside ring
      const centerA = easeOutCubic(invLerp(0.35, 0.9, t));
      drawDisplay(
        ctx,
        `\u200E${Math.round(displayedTotal)}%`,
        L.CX,
        ringCY + 8 * s,
        30 * s,
        C.cream,
        'center',
        centerA
      );
      drawSub(
        ctx,
        'إجمالي الوقت',
        L.CX,
        ringCY + 28 * s,
        14 * s,
        C.creamMuted,
        'center',
        centerA
      );

      // Aligned 3-item Arabic legend below
      const legStartY = cardY + 206 * s;
      const legRowH = 38 * s;
      const padX = 20 * s;

      segs.forEach((seg, i) => {
        const itemA = easeOutCubic(invLerp(0.75 + i * 0.25, 1.35 + i * 0.25, t));
        const ry = legStartY + i * legRowH;
        if (itemA <= 0.01) return;

        // Subtle divider above rows 2 & 3
        if (i > 0) {
          ctx.save();
          ctx.globalAlpha = itemA * 0.5;
          ctx.strokeStyle = 'rgba(244, 237, 224, 0.1)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(L.L + padX, ry - 4 * s);
          ctx.lineTo(L.R - padX, ry - 4 * s);
          ctx.stroke();
          ctx.restore();
        }

        // Color dot on right
        ctx.save();
        ctx.globalAlpha = itemA;
        if (seg.glow) {
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 8 * s;
        }
        ctx.fillStyle = seg.color;
        ctx.beginPath();
        ctx.arc(L.R - padX - 6 * s, ry + 15 * s, 6 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawSub(
          ctx,
          seg.label,
          L.R - padX - 20 * s,
          ry + 20 * s,
          15 * s,
          i === 2 ? C.cream : C.creamMuted,
          'right',
          itemA
        );
        drawDisplay(
          ctx,
          `\u200E${seg.pct}%`,
          L.L + padX,
          ry + 21 * s,
          16 * s,
          i === 2 ? C.coral : C.cream,
          'left',
          itemA
        );
      });
    },
  };

  // -----------------------------------------------------------------------
  // 25. milestone-timeline — الخط الزمني للتطور
  // -----------------------------------------------------------------------
  const t25 = {
    id: 'milestone-timeline',
    num: 25,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'الخط الزمني للتطور',
    titleEn: 'Vertical Milestone Timeline',
    useCase: 'سرد رحلة النمو السنوية أو مراحل تطور المشروع خطوة بخطوة',
    is3D: false,
    duration: 5.0,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.72, 0.52);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'رحلة النمو',
        'الخط الزمني للتطور',
        'أربع محطات صنعت الفارق الفعلي',
        t
      );

      const milestones = [
        { year: '2023', title: 'التأسيس وبناء الهوية', sub: 'انطلاق الفكرة وتجربة السوق' },
        { year: '2024', title: 'إطلاق النسخة الأولى', sub: 'الوصول لأول 1,000 مستخدم' },
        { year: '2025', title: 'التوسع والأتمتة', sub: 'مضاعفة العائد ثلاث مرات' },
        { year: '2026', title: 'الريادة والانتشار', sub: 'تحقيق النمو الأسي المستدام', hero: true },
      ];

      const startY = topY + 6 * s;
      const availH = Math.min(H_SAFE(L) - startY, 336 * s);
      const gap = 12 * s;
      const cardH = (availH - gap * (milestones.length - 1)) / milestones.length;

      const spineX = L.R - 12 * s;
      const firstNodeY = startY + cardH * 0.5;
      const lastNodeY = startY + (milestones.length - 1) * (cardH + gap) + cardH * 0.5;

      // Vertical hairline spine drawing downward on the right margin
      const spineP = easeInOutCubic(invLerp(0.25, 2.85, t));
      const spineCurY = lerp(firstNodeY, lastNodeY, spineP);

      ctx.save();
      ctx.strokeStyle = 'rgba(244, 237, 224, 0.12)';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(spineX, firstNodeY);
      ctx.lineTo(spineX, lastNodeY);
      ctx.stroke();

      if (spineP > 0.01) {
        const sg = ctx.createLinearGradient(0, firstNodeY, 0, lastNodeY);
        sg.addColorStop(0, C.slate);
        sg.addColorStop(0.75, C.creamMuted);
        sg.addColorStop(1, C.coral);
        ctx.strokeStyle = sg;
        ctx.lineWidth = 2.5 * s;
        ctx.beginPath();
        ctx.moveTo(spineX, firstNodeY);
        ctx.lineTo(spineX, spineCurY);
        ctx.stroke();
      }
      ctx.restore();

      const cardRight = spineX - 20 * s;
      const cardW = cardRight - L.L;

      milestones.forEach((m, i) => {
        const cy = startY + i * (cardH + gap);
        const ny = cy + cardH * 0.5;
        const trigT = 0.35 + i * 0.72;
        const nodeP = easeOutBack(invLerp(trigT, trigT + 0.45, t));
        const cardP = easeOutCubic(invLerp(trigT + 0.06, trigT + 0.56, t));

        // Node dot on spine
        if (nodeP > 0.01) {
          ctx.save();
          if (m.hero) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
            ctx.fillStyle = 'rgba(255, 107, 91, 0.25)';
            ctx.beginPath();
            ctx.arc(spineX, ny, (10 + pulse * 4) * s * clamp(nodeP, 0, 1.15), 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 12 * s;
            ctx.fillStyle = C.coral;
          } else {
            ctx.fillStyle = C.slate;
          }
          ctx.beginPath();
          ctx.arc(spineX, ny, 7.5 * s * clamp(nodeP, 0, 1.15), 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = m.hero ? '#FFFFFF' : C.cream;
          ctx.beginPath();
          ctx.arc(spineX, ny, 2.8 * s * clamp(nodeP, 0, 1.15), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Milestone Glass Card
        const slideX = (1 - cardP) * -18 * s;
        drawGlass(ctx, L.L + slideX, cy, cardW, cardH, cardP, 16 * s, !!m.hero);
        if (cardP <= 0.01) return;

        // Coral accent pill for 2026 / slate pill for earlier years
        const padX = 14 * s;
        const yearX = L.L + slideX + padX + 28 * s;
        drawPill(
          ctx,
          yearX,
          ny,
          56 * s,
          26 * s,
          m.hero ? C.coral : 'rgba(58, 80, 107, 0.55)',
          cardP
        );
        drawDisplay(
          ctx,
          m.year,
          yearX,
          ny + 5 * s,
          14.5 * s,
          m.hero ? '#FFFFFF' : C.cream,
          'center',
          cardP
        );

        const textR = cardRight + slideX - padX;
        drawDisplay(ctx, m.title, textR, ny - 4 * s, 16 * s, C.cream, 'right', cardP);
        drawSub(ctx, m.sub, textR, ny + 18 * s, 14 * s, m.hero ? C.coral : C.creamMuted, 'right', cardP);
      });
    },
  };

  // -----------------------------------------------------------------------
  // 26. hero-stat-spark — نمو بنسبة 340%
  // -----------------------------------------------------------------------
  const t26 = {
    id: 'hero-stat-spark',
    num: 26,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'نمو بنسبة 340%',
    titleEn: 'Hero Stat Counter + Sparkline',
    useCase: 'إبراز قفزة نمو كبرى خلال فترة زمنية قصيرة',
    is3D: false,
    duration: 4.5,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.45);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'مؤشر الإنجاز',
        'نمو بنسبة 340%',
        'صافي النمو المتحقق في الربع الأخير',
        t
      );

      const cardY = topY + 6 * s;
      const cardH = Math.min(H_SAFE(L) - cardY, 330 * s);
      const cardA = easeOutCubic(invLerp(0.15, 0.6, t));
      drawGlass(ctx, L.L, cardY, L.W, cardH, cardA, 24 * s, false);

      const padX = 22 * s;
      const innerR = L.R - padX;
      const innerL = L.L + padX;

      // Delta pill ("↑ خلال 90 يوماً")
      const pillP = easeOutBack(invLerp(0.35, 0.9, t));
      if (pillP > 0.01) {
        const pw = 136 * s;
        const ph = 30 * s;
        const px = innerR - pw * 0.5;
        const py = cardY + 34 * s;
        drawPill(ctx, px, py, pw, ph, C.coralSoft, clamp(pillP, 0, 1));
        drawSub(ctx, '↑ خلال 90 يوماً', px, py + 5 * s, 14.5 * s, C.coral, 'center', clamp(pillP, 0, 1));
      }

      // Massive animated Cream numeral counting 0% -> +340%
      const numP = easeOutQuart(invLerp(0.45, 2.35, t));
      const val = Math.round(340 * numP);
      const numA = easeOutCubic(invLerp(0.3, 0.75, t));
      drawDisplay(
        ctx,
        `\u200E+${val}%`,
        innerR,
        cardY + 124 * s,
        64 * s,
        C.cream,
        'right',
        numA
      );
      drawSub(
        ctx,
        'زيادة في العائد الشهري الصافي',
        innerR,
        cardY + 152 * s,
        15.5 * s,
        C.creamMuted,
        'right',
        easeOutCubic(invLerp(0.6, 1.2, t))
      );

      // Rising Coral Sparkline in lower section of card
      const sxL = innerL;
      const sxR = innerR;
      const syTop = cardY + 186 * s;
      const syBot = cardY + cardH - 46 * s;

      // Faint baseline
      if (cardA > 0.01) {
        ctx.save();
        ctx.globalAlpha = cardA * 0.45;
        ctx.strokeStyle = C.line;
        ctx.setLineDash([4 * s, 5 * s]);
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.moveTo(sxL, syBot);
        ctx.lineTo(sxR, syBot);
        ctx.stroke();
        ctx.restore();
      }

      // 13-point organic rising sparkline (right-to-left RTL progression)
      const samples = [0.06, 0.14, 0.11, 0.22, 0.20, 0.34, 0.31, 0.48, 0.45, 0.64, 0.72, 0.86, 1.0];
      const sparkP = easeInOutCubic(invLerp(0.75, 2.75, t));
      const maxIdx = sparkP * (samples.length - 1);

      if (sparkP > 0.01) {
        const pts = [];
        const whole = Math.floor(maxIdx);
        const frac = maxIdx - whole;
        const ptAt = (idx, v) => [
          lerp(sxR, sxL, idx / (samples.length - 1)),
          lerp(syBot, syTop, v),
        ];

        for (let i = 0; i <= whole; i++) pts.push(ptAt(i, samples[i]));
        if (whole < samples.length - 1) {
          const v = lerp(samples[whole], samples[whole + 1], frac);
          pts.push(ptAt(maxIdx, v));
        }

        const last = pts[pts.length - 1];

        // Soft gradient fill
        ctx.save();
        const sg = ctx.createLinearGradient(0, syTop, 0, syBot);
        sg.addColorStop(0, 'rgba(255, 107, 91, 0.32)');
        sg.addColorStop(1, 'rgba(255, 107, 91, 0.0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], syBot);
        for (const [px, py] of pts) ctx.lineTo(px, py);
        ctx.lineTo(last[0], syBot);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Sparkline stroke
        ctx.save();
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 3.8 * s;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = C.coralGlow;
        ctx.shadowBlur = 12 * s;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
        ctx.restore();

        // Glowing endpoint dot
        const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 107, 91, 0.25)';
        ctx.beginPath();
        ctx.arc(last[0], last[1], (9 + pulse * 4) * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(last[0], last[1], 4.8 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const footA = easeOutCubic(invLerp(1.1, 1.8, t));
      drawSub(ctx, 'اليوم 1', sxR, syBot + 24 * s, 14 * s, C.creamMuted, 'right', footA);
      drawSub(ctx, 'اليوم 90', sxL, syBot + 24 * s, 14 * s, C.coral, 'left', footA);
    },
  };

  // -----------------------------------------------------------------------
  // 27. consistency-heatmap — خريطة الاستمرارية
  // -----------------------------------------------------------------------
  const t27 = {
    id: 'consistency-heatmap',
    num: 27,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'خريطة الاستمرارية',
    titleEn: 'Consistency Heatmap Grid',
    useCase: 'إظهار الالتزام اليومي وبناء العادات على مدار 6 أسابيع',
    is3D: false,
    duration: 4.8,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.52);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'تتبع العادات',
        'خريطة الاستمرارية',
        'الالتزام اليومي يصنع النتائج الكبيرة',
        t
      );

      // Top counter strip
      const stripY = topY + 4 * s;
      const stripH = 58 * s;
      const stripA = easeOutCubic(invLerp(0.15, 0.6, t));
      drawGlass(ctx, L.L, stripY, L.W, stripH, stripA, 16 * s, false);

      const streakP = easeOutCubic(invLerp(0.45, 3.05, t));
      const streakNum = Math.round(28 * streakP);
      drawDisplay(
        ctx,
        `${streakNum} يوماً متواصلاً`,
        L.R - 18 * s,
        stripY + 37 * s,
        21 * s,
        C.coral,
        'right',
        stripA
      );
      drawSub(
        ctx,
        'أطول سلسلة',
        L.L + 18 * s,
        stripY + 36 * s,
        14.5 * s,
        C.creamMuted,
        'left',
        stripA
      );

      // 7x6 Heatmap Glass Card
      const gridCardY = stripY + stripH + 12 * s;
      const gridCardH = Math.min(H_SAFE(L) - gridCardY, 268 * s);
      const gridA = easeOutCubic(invLerp(0.25, 0.75, t));
      drawGlass(ctx, L.L, gridCardY, L.W, gridCardH, gridA, 22 * s, false);

      // 42-day state pattern: 0 = navy-dim missed, 1 = slate active, 2 = coral streak highlight
      // Exactly 28 consecutive days (indices 14..41) active, with the final 7-day peak week in Coral!
      const pattern = [
        1, 0, 1, 1, 0, 1, 0,
        0, 1, 1, 0, 1, 0, 1,
        1, 1, 1, 1, 1, 1, 1,
        1, 1, 1, 1, 1, 1, 1,
        1, 1, 1, 1, 1, 1, 1,
        2, 2, 2, 2, 2, 2, 2,
      ];

      const cols = 7;
      const rows = 6;
      const padX = 20 * s;
      const gap = 7 * s;
      const gridW = L.W - padX * 2;
      const cellW = (gridW - gap * (cols - 1)) / cols;
      const cellH = Math.min(cellW * 0.78, (gridCardH - 76 * s - gap * (rows - 1)) / rows);
      const actualGridW = cols * cellW + (cols - 1) * gap;
      const gStartX = L.CX - actualGridW * 0.5;
      const gStartY = gridCardY + 42 * s;

      // Day headers (RTL right-to-left)
      const days = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
      days.forEach((d, c) => {
        const cx = gStartX + (cols - 1 - c) * (cellW + gap) + cellW * 0.5;
        drawSub(ctx, d, cx, gridCardY + 28 * s, 14 * s, C.creamMuted, 'center', gridA);
      });

      // Cells illuminating in staggered beats
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const state = pattern[idx];
          const beatT = 0.4 + idx * 0.058;
          const cellP = easeOutBack(invLerp(beatT, beatT + 0.34, t), 1.2);
          if (cellP <= 0.01) continue;

          // RTL column placement: day 0 on right
          const x = gStartX + (cols - 1 - c) * (cellW + gap);
          const y = gStartY + r * (cellH + gap);
          const sc = clamp(cellP, 0, 1.08);
          const cx = x + cellW * 0.5;
          const cy = y + cellH * 0.5;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(sc, sc);
          ctx.globalAlpha = clamp(cellP, 0, 1);

          if (state === 2) {
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 10 * s;
            ctx.fillStyle = C.coral;
          } else if (state === 1) {
            ctx.fillStyle = C.slate;
          } else {
            ctx.fillStyle = 'rgba(13, 23, 43, 0.72)';
          }

          ctx.beginPath();
          ctx.roundRect(-cellW * 0.5, -cellH * 0.5, cellW, cellH, 6 * s);
          ctx.fill();
          ctx.restore();
        }
      }

      // Legend at bottom of heatmap card
      const legY = gStartY + rows * (cellH + gap) + 16 * s;
      const legA = easeOutCubic(invLerp(1.6, 2.3, t));
      const legItems = [
        { label: 'غائب', color: 'rgba(13, 23, 43, 0.85)', x: L.R - padX },
        { label: 'يوم نشط', color: C.slate, x: L.CX + 20 * s },
        { label: 'ذروة الالتزام', color: C.coral, x: L.L + padX + 74 * s },
      ];
      legItems.forEach(li => {
        if (legA <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = legA;
        ctx.fillStyle = li.color;
        ctx.beginPath();
        ctx.roundRect(li.x - 12 * s, legY - 10 * s, 12 * s, 12 * s, 3 * s);
        ctx.fill();
        ctx.restore();
        drawSub(ctx, li.label, li.x - 18 * s, legY, 14 * s, C.creamMuted, 'right', legA);
      });
    },
  };

  // -----------------------------------------------------------------------
  // 28. priority-matrix — مصفوفة الأولويات
  // -----------------------------------------------------------------------
  const t28 = {
    id: 'priority-matrix',
    num: 28,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'مصفوفة الأولويات',
    titleEn: '2×2 Priority Matrix',
    useCase: 'تصنيف المهام حسب الأثر والجهد لاختيار المهام الأعلى عائداً',
    is3D: false,
    duration: 4.8,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.35, 0.45);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'اتخاذ القرار',
        'مصفوفة الأولويات',
        'ركّز طاقتك في المربع الأعلى أثراً',
        t
      );

      // Animated axis header labels
      const axisA = easeOutCubic(invLerp(0.2, 0.85, t));
      const axisTopY = topY + 12 * s;
      const gap = 10 * s;
      const qW = (L.W - gap) * 0.5;
      const rightColCX = L.R - qW * 0.5;
      const leftColCX = L.L + qW * 0.5;

      drawSub(ctx, 'جهد قليل', rightColCX, axisTopY, 15 * s, C.coral, 'center', axisA);
      drawSub(ctx, 'جهد كبير', leftColCX, axisTopY, 15 * s, C.creamMuted, 'center', axisA);

      const gridY = axisTopY + 14 * s;
      const availH = Math.min(H_SAFE(L) - gridY - 26 * s, 286 * s);
      const qH = (availH - gap) * 0.5;

      const quads = [
        // Top-right: High Impact / Low Effort (Hero Coral tint)
        { x: L.L + qW + gap, y: gridY, title: 'أثر عالٍ / جهد قليل', tag: 'نفّذ الآن', hero: true },
        // Top-left: High Impact / High Effort
        { x: L.L, y: gridY, title: 'أثر عالٍ / جهد كبير', tag: 'خطّط له', hero: false },
        // Bottom-right: Low Impact / Low Effort
        { x: L.L + qW + gap, y: gridY + qH + gap, title: 'أثر قليل / جهد قليل', tag: 'فوّضه', hero: false },
        // Bottom-left: Low Impact / High Effort
        { x: L.L, y: gridY + qH + gap, title: 'أثر قليل / جهد كبير', tag: 'تجنّبه', hero: false },
      ];

      quads.forEach((q, i) => {
        const qa = easeOutCubic(invLerp(0.25 + i * 0.14, 0.85 + i * 0.14, t));
        drawGlass(ctx, q.x, q.y, qW, qH, qa, 18 * s, q.hero);
        if (q.hero && qa > 0.01) {
          ctx.save();
          ctx.globalAlpha = qa;
          ctx.fillStyle = C.coralSoft;
          ctx.beginPath();
          ctx.roundRect(q.x, q.y, qW, qH, 18 * s);
          ctx.fill();
          ctx.restore();
        }
        drawSub(
          ctx,
          q.title,
          q.x + qW - 12 * s,
          q.y + 26 * s,
          14 * s,
          q.hero ? C.coral : C.cream,
          'right',
          qa
        );
        drawSub(
          ctx,
          q.tag,
          q.x + qW - 12 * s,
          q.y + 46 * s,
          14 * s,
          q.hero ? C.cream : C.creamMuted,
          'right',
          qa
        );
      });

      // Crosshair axes animating outward from center
      const crossP = easeInOutCubic(invLerp(0.45, 1.35, t));
      if (crossP > 0.01) {
        const midX = L.L + qW + gap * 0.5;
        const midY = gridY + qH + gap * 0.5;
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = C.lineStrong;
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath();
        ctx.moveTo(midX - (L.W * 0.5) * crossP, midY);
        ctx.lineTo(midX + (L.W * 0.5) * crossP, midY);
        ctx.moveTo(midX, midY - (availH * 0.5) * crossP);
        ctx.lineTo(midX, midY + (availH * 0.5) * crossP);
        ctx.stroke();
        ctx.restore();
      }

      // Bottom axis labels
      drawSub(ctx, 'أثر عالٍ ↑  في الأعلى', L.R, gridY + availH + 22 * s, 14 * s, C.creamMuted, 'right', axisA);
      drawSub(ctx, 'أثر منخفض ↓  في الأسفل', L.L, gridY + availH + 22 * s, 14 * s, C.creamMuted, 'left', axisA);

      // 5 floating task dots settling into the quadrants
      const dots = [
        { q: 0, ox: 0.34, oy: 0.68, sx: -50, sy: -40, coral: true, delay: 1.25 },
        { q: 0, ox: 0.68, oy: 0.76, sx: -20, sy: 45, coral: true, delay: 1.55 },
        { q: 1, ox: 0.42, oy: 0.70, sx: 45, sy: -30, coral: false, delay: 1.85 },
        { q: 2, ox: 0.52, oy: 0.68, sx: -35, sy: 30, coral: false, delay: 2.10 },
        { q: 3, ox: 0.48, oy: 0.72, sx: 30, sy: 35, coral: false, delay: 2.35 },
      ];

      dots.forEach((d, idx) => {
        const q = quads[d.q];
        const targetX = q.x + qW * d.ox;
        const targetY = q.y + qH * d.oy;
        const dp = easeOutBack(invLerp(d.delay, d.delay + 0.7, t), 1.3);
        if (dp <= 0.01) return;

        const settle = clamp(dp, 0, 1);
        const bob = settle >= 0.99 ? Math.sin(t * 2.6 + idx * 1.4) * 2.5 * s : 0;
        const cx = lerp(targetX + d.sx * s, targetX, dp);
        const cy = lerp(targetY + d.sy * s, targetY, dp) + bob;

        ctx.save();
        ctx.globalAlpha = clamp(dp * 1.2, 0, 1);
        if (d.coral) {
          ctx.fillStyle = 'rgba(255, 107, 91, 0.28)';
          ctx.beginPath();
          ctx.arc(cx, cy, 14 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 10 * s;
          ctx.fillStyle = C.coral;
        } else {
          ctx.fillStyle = C.slate;
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 8 * s, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.arc(cx, cy, 3 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    },
  };

  // -----------------------------------------------------------------------
  // 29. bell-curve — منحنى التوزيع الطبيعي
  // -----------------------------------------------------------------------
  const t29 = {
    id: 'bell-curve',
    num: 29,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'منحنى التوزيع الطبيعي',
    titleEn: 'Bell Curve Top 1%',
    useCase: 'إبراز التميز الاستثنائي لأعلى 1% مقارنة بالمتوسط العام',
    is3D: false,
    duration: 4.8,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.65, 0.52);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'إحصاءات التميز',
        'منحنى التوزيع الطبيعي',
        'أين يقع الأداء الاستثنائي مقارنة بالعامة؟',
        t
      );

      const cardY = topY + 6 * s;
      const cardH = Math.min(H_SAFE(L) - cardY, 326 * s);
      const cardA = easeOutCubic(invLerp(0.15, 0.6, t));
      drawGlass(ctx, L.L, cardY, L.W, cardH, cardA, 22 * s, false);

      const padX = 20 * s;
      const gxL = L.L + padX;
      const gxR = L.R - padX;
      const gyTop = cardY + 54 * s;
      const gyBot = cardY + cardH - 64 * s;
      const plotH = gyBot - gyTop;

      drawGridLines(ctx, gxL, gxR, gyTop, gyBot, 4, cardA);

      // Gaussian bell curve drawing left-to-right
      const gauss = u => Math.exp(-0.5 * Math.pow((u - 0.5) / 0.165, 2));
      const splitU = 0.81; // extreme right tail boundary
      const drawP = easeInOutCubic(invLerp(0.4, 2.55, t));

      const steps = 80;
      const pt = u => [lerp(gxL, gxR, u), gyBot - gauss(u) * plotH * 0.92];

      if (drawP > 0.005) {
        // 1. Main Slate body (0 .. min(drawP, splitU))
        const bodyEnd = Math.min(drawP, splitU);
        ctx.save();
        const bg = ctx.createLinearGradient(0, gyTop, 0, gyBot);
        bg.addColorStop(0, 'rgba(58, 80, 107, 0.68)');
        bg.addColorStop(1, 'rgba(58, 80, 107, 0.12)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(gxL, gyBot);
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * bodyEnd;
          const [px, py] = pt(u);
          ctx.lineTo(px, py);
        }
        ctx.lineTo(lerp(gxL, gxR, bodyEnd), gyBot);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 2. Extreme Coral tail (splitU .. drawP)
        if (drawP > splitU) {
          ctx.save();
          const cg = ctx.createLinearGradient(0, gyBot - plotH * 0.35, 0, gyBot);
          cg.addColorStop(0, 'rgba(255, 107, 91, 0.72)');
          cg.addColorStop(1, 'rgba(255, 107, 91, 0.22)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.moveTo(lerp(gxL, gxR, splitU), gyBot);
          for (let i = 0; i <= 28; i++) {
            const u = lerp(splitU, drawP, i / 28);
            const [px, py] = pt(u);
            ctx.lineTo(px, py);
          }
          ctx.lineTo(lerp(gxL, gxR, drawP), gyBot);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Curve outline stroke (creamMuted up to splitU, coral after splitU)
        ctx.save();
        ctx.lineWidth = 3.2 * s;
        ctx.lineCap = 'round';
        ctx.strokeStyle = C.creamMuted;
        ctx.beginPath();
        const [sx, sy] = pt(0);
        ctx.moveTo(sx, sy);
        for (let i = 1; i <= steps; i++) {
          const u = (i / steps) * bodyEnd;
          const [px, py] = pt(u);
          ctx.lineTo(px, py);
        }
        ctx.stroke();

        if (drawP > splitU) {
          ctx.strokeStyle = C.coral;
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 12 * s;
          ctx.beginPath();
          const [tx0, ty0] = pt(splitU);
          ctx.moveTo(tx0, ty0);
          for (let i = 1; i <= 28; i++) {
            const u = lerp(splitU, drawP, i / 28);
            const [px, py] = pt(u);
            ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Baseline
      if (cardA > 0.01) {
        ctx.save();
        ctx.globalAlpha = cardA * 0.65;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath();
        ctx.moveTo(gxL, gyBot);
        ctx.lineTo(gxR, gyBot);
        ctx.stroke();
        ctx.restore();
      }

      // Center average hairline + label
      const avgA = easeOutCubic(invLerp(1.2, 1.85, t));
      if (avgA > 0.01) {
        const [mx, my] = pt(0.5);
        ctx.save();
        ctx.globalAlpha = avgA * 0.55;
        ctx.strokeStyle = C.creamMuted;
        ctx.setLineDash([4 * s, 4 * s]);
        ctx.lineWidth = 1.3 * s;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx, gyBot);
        ctx.stroke();
        ctx.restore();
        drawSub(ctx, 'المتوسط العام', mx, gyBot + 22 * s, 14.5 * s, C.creamMuted, 'center', avgA);
      }

      // Vertical callout hairline + "أفضل 1%" badge on right tail
      const tailP = easeOutBack(invLerp(2.35, 3.05, t));
      if (tailP > 0.01) {
        const callX = lerp(gxL, gxR, splitU + 0.04);
        const [, curveY] = pt(splitU + 0.04);
        const badgeY = gyTop + 12 * s;

        ctx.save();
        ctx.globalAlpha = clamp(tailP, 0, 1);
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.moveTo(callX, gyBot);
        ctx.lineTo(callX, lerp(curveY, badgeY + 14 * s, clamp(tailP, 0, 1)));
        ctx.stroke();
        ctx.restore();

        const bx = Math.min(callX, gxR - 42 * s);
        ctx.save();
        ctx.translate(bx, badgeY);
        ctx.scale(tailP, tailP);
        ctx.shadowColor = C.coralGlow;
        ctx.shadowBlur = 14 * s;
        drawPill(ctx, 0, 0, 86 * s, 30 * s, C.coral, 1);
        ctx.restore();
        drawDisplay(ctx, 'أفضل 1%', bx, badgeY + 5 * s, 14.5 * s, '#FFFFFF', 'center', clamp(tailP, 0, 1));
      }

      // Footer note
      drawSub(
        ctx,
        'القمة تتسع لمن يتقن التفاصيل',
        gxR,
        cardY + cardH - 16 * s,
        14.5 * s,
        C.creamMuted,
        'right',
        easeOutCubic(invLerp(1.6, 2.3, t))
      );
    },
  };

  // -----------------------------------------------------------------------
  // 30. retention-curve — منحنى الاحتفاظ بالانتباه
  // -----------------------------------------------------------------------
  const t30 = {
    id: 'retention-curve',
    num: 30,
    cat: 'data',
    catLabel: 'بيانات ونمو',
    titleAr: 'منحنى الاحتفاظ بالانتباه',
    titleEn: 'Attention Retention Curve',
    useCase: 'إثبات أثر الموشن جرافيك على بقاء المشاهد في الثواني الأولى',
    is3D: false,
    duration: 5.0,
    render(ctx, w, h, t) {
      drawBg(ctx, w, h, 0.5, 0.52);
      const L = layout(w, h);
      const { s } = L;
      const topY = drawHeader(
        ctx, L, 'جودة المشاهدة',
        'منحنى الاحتفاظ بالانتباه',
        'الاختبار الحقيقي يبدأ في الثواني الأولى',
        t
      );

      const cardY = topY + 6 * s;
      const cardH = Math.min(H_SAFE(L) - cardY, 330 * s);
      const cardA = easeOutCubic(invLerp(0.15, 0.6, t));
      drawGlass(ctx, L.L, cardY, L.W, cardH, cardA, 22 * s, false);

      const padX = 22 * s;
      const gxL = L.L + padX;
      const gxR = L.R - padX;
      const gyTop = cardY + 54 * s;
      const gyBot = cardY + cardH - 76 * s;
      const plotW = gxR - gxL;
      const plotH = gyBot - gyTop;

      drawGridLines(ctx, gxL, gxR, gyTop, gyBot, 4, cardA);

      // Glowing "أول 3 ثوانٍ" hook zone band on left (0s..~6s visually clear)
      const hookA = easeOutCubic(invLerp(0.35, 1.0, t));
      const hookW = plotW * 0.16;
      if (hookA > 0.01) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 3.8);
        ctx.save();
        ctx.globalAlpha = hookA * pulse;
        const hg = ctx.createLinearGradient(gxL, gyTop, gxL, gyBot);
        hg.addColorStop(0, 'rgba(255, 107, 91, 0.26)');
        hg.addColorStop(1, 'rgba(255, 107, 91, 0.05)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.roundRect(gxL, gyTop, hookW, plotH, 8 * s);
        ctx.fill();
        ctx.restore();

        drawPill(ctx, gxL + hookW * 0.5 + 18 * s, gyTop - 16 * s, 96 * s, 26 * s, C.coralSoft, hookA);
        drawSub(ctx, 'أول 3 ثوانٍ', gxL + hookW * 0.5 + 18 * s, gyTop - 11 * s, 14 * s, C.coral, 'center', hookA);
      }

      // Retention equations over u in [0, 1] (0s -> 60s)
      const coralRet = u => 0.96 - 0.12 * (1 - Math.exp(-u * 6)) - 0.18 * Math.pow(u, 0.85);
      const mutedRet = u => 0.94 - 0.56 * (1 - Math.exp(-u * 9)) - 0.24 * Math.pow(u, 0.7);

      const prog = easeInOutCubic(invLerp(0.65, 3.0, t));
      const steps = 64;

      if (prog > 0.005) {
        const endX = lerp(gxL, gxR, prog);
        const endMutedY = gyBot - mutedRet(prog) * plotH;
        const endCoralY = gyBot - coralRet(prog) * plotH;

        // Muted dropping curve ("فيديو تقليدي")
        ctx.save();
        ctx.strokeStyle = C.creamMuted;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2.8 * s;
        ctx.setLineDash([6 * s, 5 * s]);
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * prog;
          const px = lerp(gxL, gxR, u);
          const py = gyBot - mutedRet(u) * plotH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = C.creamMuted;
        ctx.beginPath();
        ctx.arc(endX, endMutedY, 4.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // High-holding Coral curve ("مع موشن جرافيك") + soft gradient fill
        ctx.save();
        const cg = ctx.createLinearGradient(0, gyTop, 0, gyBot);
        cg.addColorStop(0, 'rgba(255, 107, 91, 0.24)');
        cg.addColorStop(1, 'rgba(255, 107, 91, 0.0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(gxL, gyBot);
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * prog;
          ctx.lineTo(lerp(gxL, gxR, u), gyBot - coralRet(u) * plotH);
        }
        ctx.lineTo(endX, gyBot);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 4 * s;
        ctx.lineCap = 'round';
        ctx.shadowColor = C.coralGlow;
        ctx.shadowBlur = 12 * s;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * prog;
          const px = lerp(gxL, gxR, u);
          const py = gyBot - coralRet(u) * plotH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(endX, endCoralY, 5.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Live endpoint % readouts once near end
        const endA = easeOutCubic(invLerp(2.45, 3.1, t));
        drawDisplay(ctx, '\u200E66%', endX - 10 * s, endCoralY - 12 * s, 16 * s, C.coral, 'right', endA);
        drawSub(ctx, '\u200E14%', endX - 10 * s, endMutedY - 10 * s, 14.5 * s, C.creamMuted, 'right', endA);
      }

      // Time ticks 0s -> 60s
      const tickA = easeOutCubic(invLerp(0.5, 1.1, t));
      drawSub(ctx, '\u200E0s', gxL, gyBot + 22 * s, 14 * s, C.coral, 'left', tickA);
      drawSub(ctx, '\u200E30s', gxL + plotW * 0.5, gyBot + 22 * s, 14 * s, C.creamMuted, 'center', tickA);
      drawSub(ctx, '\u200E60s', gxR, gyBot + 22 * s, 14 * s, C.creamMuted, 'right', tickA);

      // Legend row inside card bottom
      const legY = cardY + cardH - 22 * s;
      const legA = easeOutCubic(invLerp(0.9, 1.5, t));
      if (legA > 0.01) {
        // Right item: Coral
        ctx.save();
        ctx.globalAlpha = legA;
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.arc(gxR - 6 * s, legY - 5 * s, 5.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawSub(ctx, 'مع موشن جرافيك', gxR - 18 * s, legY, 14.5 * s, C.cream, 'right', legA);

        // Left item: Muted
        ctx.save();
        ctx.globalAlpha = legA * 0.8;
        ctx.fillStyle = C.creamMuted;
        ctx.beginPath();
        ctx.arc(gxL + 106 * s, legY - 5 * s, 5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawSub(ctx, 'فيديو تقليدي', gxL + 94 * s, legY, 14.5 * s, C.creamMuted, 'right', legA);
      }
    },
  };

  function H_SAFE(L) {
    return L.H * 0.83;
  }

  register([t21, t22, t23, t24, t25, t26, t27, t28, t29, t30]);
})();
