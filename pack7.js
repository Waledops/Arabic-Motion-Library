// =========================================================================
//  PACK 7 — METAPHORS & VISUALS (Templates 61–70)
//  Category: 'visuals' ("استعارات وبصريات")
//  Mix: 7 × 2D + 3 × 3D | Palette: Brand Dark (Navy, Slate, Cream, Coral)
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack, easeGravityDrop,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
    draw3DSphere, register,
  } = window.MG;

  const CAT_ID = 'visuals';
  const CAT_LABEL = 'استعارات وبصريات';

  // Strict Brand Dark 3D RGB shading palettes
  const PAL = {
    slateDark: [32, 48, 76],
    slateLight: [110, 138, 175],
    creamDark: [200, 192, 178],
    creamLight: [248, 243, 232],
    coralDark: [182, 56, 44],
    coralLight: [255, 130, 115],
  };

  function drawCoralGlow(ctx, x, y, r, alpha = 1) {
    if (alpha <= 0.005 || r <= 0.5) return;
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

  function measureSubWidth(ctx, text, size) {
    ctx.save();
    ctx.direction = 'rtl';
    ctx.font = `600 ${size}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
    const w = ctx.measureText(text).width;
    ctx.restore();
    return w;
  }

  function drawAutoPill(ctx, cx, cy, minW, h, fill, text, textColor, fontSize, alpha = 1, s = 1, maxW = Infinity) {
    const tw = measureSubWidth(ctx, text, fontSize);
    const pw = Math.min(maxW, Math.max(minW, tw + 26 * s));
    drawPill(ctx, cx - pw * 0.5, cy - h * 0.5, pw, h, fill, text, textColor, fontSize, alpha);
    return pw;
  }

  // Shared 3D geometry helpers
  function rotPoint(v, rx, ry, rz) {
    const cX = Math.cos(rx), sX = Math.sin(rx);
    const cY = Math.cos(ry), sY = Math.sin(ry);
    const cZ = Math.cos(rz), sZ = Math.sin(rz);
    const x1 = v[0] * cY + v[2] * sY;
    const y1 = v[1];
    const z1 = -v[0] * sY + v[2] * cY;
    const y2 = y1 * cX - z1 * sX;
    const z2 = y1 * sX + z1 * cX;
    return [x1 * cZ - y2 * sZ, x1 * sZ + y2 * cZ, z2];
  }

  function projPoint(v, cx, cy, fov) {
    if (!fov) return [cx + v[0], cy + v[1], v[2], 1];
    const k = fov / Math.max(40, fov - v[2]);
    return [cx + v[0] * k, cy + v[1] * k, v[2], k];
  }

  function shadeRGB(darkRGB, lightRGB, shade) {
    const t = clamp(shade, 0, 1);
    const r = Math.round(lerp(darkRGB[0], lightRGB[0], t));
    const g = Math.round(lerp(darkRGB[1], lightRGB[1], t));
    const b = Math.round(lerp(darkRGB[2], lightRGB[2], t));
    return `rgb(${r},${g},${b})`;
  }

  function pushTri(tris, p0, p1, p2, darkRGB, lightRGB, fov = 0, shadeBias = 0, faceAlpha = 1) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const wx = p2[0] - p0[0], wy = p2[1] - p0[1], wz = p2[2] - p0[2];
    const nx = uy * wz - uz * wy;
    const ny = uz * wx - ux * wz;
    const nz = ux * wy - uy * wx;

    if (fov) {
      const mx = (p0[0] + p1[0] + p2[0]) / 3;
      const my = (p0[1] + p1[1] + p2[1]) / 3;
      const mz = (p0[2] + p1[2] + p2[2]) / 3;
      const vis = nx * (-mx) + ny * (-my) + nz * (fov - mz);
      if (vis <= 0) return;
    } else if (nz <= 0) {
      return;
    }

    const nl = Math.hypot(nx, ny, nz) || 1;
    const dot = (nx / nl) * 0.40 + (ny / nl) * -0.78 + (nz / nl) * 0.48;
    const shade = clamp((dot + 0.55) / 1.55 + shadeBias, 0, 1);
    tris.push({
      p0, p1, p2,
      z: (p0[2] + p1[2] + p2[2]) / 3,
      shade,
      darkRGB,
      lightRGB,
      faceAlpha,
    });
  }

  function pushQuad(tris, p0, p1, p2, p3, darkRGB, lightRGB, fov = 0, shadeBias = 0, faceAlpha = 1) {
    pushTri(tris, p0, p1, p2, darkRGB, lightRGB, fov, shadeBias, faceAlpha);
    pushTri(tris, p0, p2, p3, darkRGB, lightRGB, fov, shadeBias, faceAlpha);
  }

  function drawTris(ctx, tris, cx, cy, fov = 0, alpha = 1) {
    if (alpha <= 0.005 || !tris.length) return;
    tris.sort((a, b) => a.z - b.z);
    ctx.save();
    for (let i = 0; i < tris.length; i++) {
      const f = tris[i];
      const q0 = projPoint(f.p0, cx, cy, fov);
      const q1 = projPoint(f.p1, cx, cy, fov);
      const q2 = projPoint(f.p2, cx, cy, fov);
      const col = shadeRGB(f.darkRGB, f.lightRGB, f.shade);
      ctx.globalAlpha = clamp(alpha * f.faceAlpha, 0, 1);
      ctx.beginPath();
      ctx.moveTo(q0[0], q0[1]);
      ctx.lineTo(q1[0], q1[1]);
      ctx.lineTo(q2[0], q2[1]);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
    ctx.restore();
  }

  register([
    // =====================================================================
    // 61. radar-skills — خريطة المهارات (5-Axis Radar Chart, 2D)
    // =====================================================================
    {
      id: 'radar-skills',
      num: 61,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'خريطة المهارات',
      titleEn: '5-Axis Radar Chart',
      useCase: 'استخدم هذا القالب عند تحليل توازن المهارات أو مقارنة كفاءة منتج عبر خمسة محاور مترابطة في منتصف الفيديو. يمكنك تعديل تسميات المحاور الخمسة وتغيير قيمها من 0 إلى 1 لإبراز نقاط القوة باللون المرجاني.',
      is3D: false,
      duration: 5.6,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'خريطة المهارات', 'توازن القدرات يصنع الأثر الكامل', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(324 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        const axes = [
          { label: 'الوضوح', val: 0.90 },
          { label: 'السرعة', val: 0.82 },
          { label: 'الدقة', val: 0.88 },
          { label: 'الإبداع', val: 0.94 },
          { label: 'المرونة', val: 0.78 },
        ];

        const cx = CX;
        const cy = cardY + cardH * 0.48;
        const maxR = Math.min(W * 0.255, cardH * 0.295);
        const webA = easeOutCubic(invLerp(0.45, 1.15, t));

        // 3 concentric pentagonal Soft Tonal Glass web rings
        const ringRatios = [0.36, 0.68, 1.0];
        ctx.save();
        for (let rIdx = 0; rIdx < ringRatios.length; rIdx++) {
          const rr = maxR * ringRatios[rIdx];
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
            const px = cx + Math.cos(ang) * rr;
            const py = cy + Math.sin(ang) * rr;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.globalAlpha = clamp(webA * (rIdx === 2 ? 0.9 : 0.65), 0, 1);
          ctx.fillStyle = rIdx === 0 ? 'rgba(244, 237, 224, 0.045)' : 'rgba(244, 237, 224, 0.022)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(244, 237, 224, 0.16)';
          ctx.lineWidth = (rIdx === 2 ? 1.4 : 1.0) * s;
          ctx.stroke();
        }

        // Radial axis spokes
        ctx.strokeStyle = 'rgba(244, 237, 224, 0.14)';
        ctx.lineWidth = 1.0 * s;
        ctx.globalAlpha = clamp(webA, 0, 1);
        for (let i = 0; i < 5; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
          ctx.stroke();
        }
        ctx.restore();

        // Animated coral-tinted radar polygon expanding smoothly from center
        const polyPts = [];
        for (let i = 0; i < 5; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          const pGrow = easeOutBack(invLerp(0.95 + i * 0.14, 2.05 + i * 0.14, t), 1.05);
          const settleBreath = invLerp(2.3, 3.0, t) * Math.sin(t * 2.2 + i * 1.1) * 0.018;
          const mag = clamp(axes[i].val * pGrow + settleBreath, 0, 1.04) * maxR;
          polyPts.push({
            x: cx + Math.cos(ang) * mag,
            y: cy + Math.sin(ang) * mag,
            ang,
          });
        }

        const polyA = easeOutCubic(invLerp(0.95, 1.45, t));
        if (polyA > 0.01) {
          drawCoralGlow(ctx, cx, cy, maxR * 0.95, polyA * 0.45);
          ctx.save();
          ctx.globalAlpha = clamp(polyA, 0, 1);
          ctx.beginPath();
          polyPts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.closePath();

          const pg = ctx.createRadialGradient(cx, cy, 4 * s, cx, cy, maxR);
          pg.addColorStop(0, 'rgba(255, 107, 91, 0.42)');
          pg.addColorStop(1, 'rgba(255, 107, 91, 0.18)');
          ctx.fillStyle = pg;
          ctx.fill();
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2.4 * s;
          ctx.lineJoin = 'round';
          ctx.stroke();

          // Vertex nodes
          for (let i = 0; i < polyPts.length; i++) {
            const p = polyPts[i];
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4.6 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = C.cream;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.0 * s, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Axis labels placed cleanly inside card margins
        const lblOffset = [
          { dx: 0, dy: -maxR - 14 * s },
          { dx: maxR + 28 * s, dy: -maxR * 0.30 },
          { dx: maxR * 0.72 + 12 * s, dy: maxR * 0.88 + 14 * s },
          { dx: -maxR * 0.72 - 12 * s, dy: maxR * 0.88 + 14 * s },
          { dx: -maxR - 28 * s, dy: -maxR * 0.30 },
        ];
        for (let i = 0; i < 5; i++) {
          const la = easeOutCubic(invLerp(0.65 + i * 0.10, 1.25 + i * 0.10, t));
          const lx = clamp(cx + lblOffset[i].dx, xL + 36 * s, xL + W - 36 * s);
          const ly = cy + lblOffset[i].dy;
          drawSub(ctx, axes[i].label, lx, ly, 13.5 * s, C.cream, 'center', la);
        }

        // Bottom summary pill inside card
        const sumP = easeOutCubic(invLerp(2.2, 2.95, t));
        const avgPct = Math.round(lerp(0, 86, easeOutQuart(invLerp(1.0, 2.7, t))));
        drawAutoPill(
          ctx, cx, cardY + cardH - 26 * s, 128 * s, 26 * s,
          C.coralSoft, `توازن الأداء: ${avgPct}%`, C.cream, 13 * s, sumP, s, W - 32 * s
        );
      },
    },

    // =====================================================================
    // 62. battery-energy — شحن الإنتاجية (Segmented Battery Fill, 2D)
    // =====================================================================
    {
      id: 'battery-energy',
      num: 62,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'شحن الإنتاجية',
      titleEn: 'Segmented Battery Fill',
      useCase: 'مثالي لمشاهد شحن الإنتاجية أو شرح مراحل التدرج من البداية حتى الوصول للذروة في مقاطع التطوير الذاتي. عدّل النسبة المستهدفة وتسميات مراحل الشحن لتتطابق مع خطوات القصة التي تشرحها.',
      is3D: false,
      duration: 5.4,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.44, 0.50);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'شحن الإنتاجية', 'طاقة متراكمة تصل بك للذروة', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(312 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        // Progress 0 -> 100% smoothly across 5 bars
        const chargeP = easeInOutCubic(invLerp(0.85, 3.85, t));
        const pct = Math.round(chargeP * 100);
        const isFull = pct >= 99;
        const fullPulse = isFull ? 0.5 + 0.5 * Math.sin((t - 3.8) * 4.5) : 0;

        // Battery shell on left side of card (RTL layout balances big counter on right)
        const batW = 108 * s;
        const capH = 11 * s;
        const capW = 44 * s;
        const batH = Math.min(212 * s, cardH - 58 * s);
        const batX = xL + 28 * s;
        const batY = cardY + (cardH - batH - capH) * 0.5 + capH + 2 * s;

        if (isFull) {
          drawCoralGlow(ctx, batX + batW * 0.5, batY + 34 * s, 96 * s, 0.55 + fullPulse * 0.25);
        }

        // Terminal cap
        ctx.save();
        ctx.globalAlpha = clamp(cardA, 0, 1);
        ctx.fillStyle = isFull ? C.coral : C.glassFillStrong;
        ctx.beginPath();
        ctx.roundRect(batX + (batW - capW) * 0.5, batY - capH - 3 * s, capW, capH, [6 * s, 6 * s, 2 * s, 2 * s]);
        ctx.fill();
        ctx.restore();

        // Battery glass shell
        drawGlass(ctx, batX, batY, batW, batH, cardA, 20 * s, false);

        // 5 internal bars lighting up sequentially from bottom (0) to top (4)
        const pad = 12 * s;
        const barGap = 8 * s;
        const barW = batW - pad * 2;
        const barH = (batH - pad * 2 - barGap * 4) / 5;

        for (let i = 0; i < 5; i++) {
          const barY = batY + batH - pad - barH * (i + 1) - barGap * i;
          const segStart = i * 0.2;
          const segFill = easeOutCubic(invLerp(segStart, segStart + 0.18, chargeP));
          const isTopCoral = i === 4;

          // Unlit slot backdrop
          ctx.save();
          ctx.globalAlpha = clamp(cardA, 0, 1);
          ctx.fillStyle = 'rgba(244, 237, 224, 0.06)';
          ctx.beginPath();
          ctx.roundRect(batX + pad, barY, barW, barH, 8 * s);
          ctx.fill();
          ctx.restore();

          // Lit bar
          if (segFill > 0.01) {
            ctx.save();
            ctx.globalAlpha = clamp(cardA * segFill, 0, 1);
            if (isTopCoral) {
              const cg = ctx.createLinearGradient(batX + pad, barY, batX + pad + barW, barY + barH);
              cg.addColorStop(0, '#FF8A7D');
              cg.addColorStop(1, C.coral);
              ctx.fillStyle = cg;
            } else {
              const bg = ctx.createLinearGradient(batX + pad, barY, batX + pad + barW, barY + barH);
              bg.addColorStop(0, C.cream);
              bg.addColorStop(1, C.creamMuted);
              ctx.fillStyle = bg;
            }
            const curH = Math.max(4 * s, barH * segFill);
            ctx.beginPath();
            ctx.roundRect(batX + pad, barY + (barH - curH), barW, curH, 8 * s);
            ctx.fill();
            ctx.restore();
          }
        }

        // Right-column live counter & milestone status (RTL aligned inside card)
        const infoR = xR - 24 * s;
        const infoMidY = cardY + cardH * 0.44;
        const counterCol = isFull ? C.coral : C.cream;

        drawSub(ctx, 'مؤشر الطاقة', infoR, infoMidY - 50 * s, 14 * s, C.creamMuted, 'right', cardA);
        drawDisplay(ctx, `${pct}%`, infoR, infoMidY + 4 * s, 46 * s, counterCol, 'right', cardA);

        const stageLabel = pct < 25 ? 'تهيئة المسار'
          : pct < 55 ? 'بناء الزخم'
          : pct < 90 ? 'تدفق مستمر'
          : 'طاقة مكتملة';

        const pillW = Math.min(132 * s, xR - (batX + batW) - 36 * s);
        drawPill(
          ctx, infoR - pillW, infoMidY + 26 * s, pillW, 28 * s,
          isFull ? C.coral : C.slateSoft, stageLabel,
          isFull ? '#FFFFFF' : C.cream, 13 * s, cardA
        );

        drawSub(ctx, '٥ مستويات تركيز', infoR, infoMidY + 80 * s, 12.5 * s, C.creamMuted, 'right', cardA * 0.85);
      },
    },

    // =====================================================================
    // 63. magnet-pull — قوة الجذب (Core Magnet Pull, 2D)
    // =====================================================================
    {
      id: 'magnet-pull',
      num: 63,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'قوة الجذب',
      titleEn: 'Core Magnet Pull',
      useCase: 'استخدمه لتوضيح كيف يجذب العرض القوي أو الفكرة المحورية انتباه الجمهور تلقائياً دون مجهود إضافي. غيّر عبارة النواة المرجانية في الوسط والكلمات المحيطة لتناسب موضوعك التسويقي أو التعليمي.',
      is3D: false,
      duration: 5.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.51);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'قوة الجذب', 'القيمة الواضحة تستقطب الانتباه', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(324 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        const cx = CX;
        const cy = cardY + cardH * 0.50;
        const maxFieldR = Math.min(W * 0.44, cardH * 0.44);

        // Clip magnetic field inside Soft Tonal Glass frame
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(xL + 4 * s, cardY + 4 * s, W - 8 * s, cardH - 8 * s, 20 * s);
        ctx.clip();

        // Concentric pulsing attraction rings (inward wave)
        const fieldA = easeOutCubic(invLerp(0.45, 1.1, t));
        for (let i = 0; i < 3; i++) {
          const phase = (t * 0.42 + i / 3) % 1;
          const r = lerp(maxFieldR, 38 * s, phase);
          const ringA = Math.sin(phase * Math.PI) * 0.24 * fieldA;
          ctx.save();
          ctx.globalAlpha = clamp(ringA, 0, 1);
          ctx.strokeStyle = i === 0 ? C.coral : C.cream;
          ctx.lineWidth = 1.2 * s;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 16 smooth particles gliding along curved paths toward the central core
        const numParticles = 16;
        const pEnter = easeOutCubic(invLerp(0.6, 1.35, t));
        for (let i = 0; i < numParticles; i++) {
          const baseAng = (i / numParticles) * Math.PI * 2 + (i % 2) * 0.16;
          const speed = 0.28 + (i % 3) * 0.055;
          const prog = (t * speed + i * 0.19) % 1;
          const easedProg = prog * prog * 0.55 + prog * 0.45; // accelerate near core
          const rStart = maxFieldR * (0.94 + (i % 2) * 0.12);
          const rEnd = 36 * s;

          // Draw curved trajectory ribbon tail + glowing particle head
          const steps = 7;
          ctx.save();
          for (let k = 0; k < steps; k++) {
            const subP = clamp(easedProg - (steps - 1 - k) * 0.032, 0, 1);
            const r = lerp(rStart, rEnd, subP);
            const swirl = (1 - subP) * 0.52 * (i % 2 === 0 ? 1 : -1);
            const ang = baseAng + swirl;
            const px = cx + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r;
            const tailRatio = (k + 1) / steps;
            const fadeIO = Math.sin(clamp(prog, 0, 1) * Math.PI);
            ctx.globalAlpha = clamp(pEnter * fadeIO * tailRatio * 0.85, 0, 1);
            ctx.fillStyle = subP > 0.55 ? C.coral : C.cream;
            const rad = lerp(1.6 * s, 4.2 * s, tailRatio) * (1 - subP * 0.25);
            ctx.beginPath();
            ctx.arc(px, py, Math.max(0.5, rad), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 4 Subtle outer context labels gently breathing near edges
        const edgeTags = [
          { text: 'انتباه', dx: W * 0.34, dy: -cardH * 0.34 },
          { text: 'اهتمام', dx: -W * 0.34, dy: -cardH * 0.34 },
          { text: 'ثقة', dx: W * 0.34, dy: cardH * 0.34 },
          { text: 'قرار', dx: -W * 0.34, dy: cardH * 0.34 },
        ];
        edgeTags.forEach((tg, idx) => {
          const ta = easeOutCubic(invLerp(0.85 + idx * 0.14, 1.45 + idx * 0.14, t));
          const drift = Math.sin(t * 2.1 + idx) * 3.5 * s;
          drawAutoPill(
            ctx, cx + tg.dx - Math.sign(tg.dx) * drift, cy + tg.dy - Math.sign(tg.dy) * drift * 0.6,
            58 * s, 24 * s, C.slateSoft, tg.text, C.creamMuted, 11.5 * s, ta * 0.9, s
          );
        });

        // Central pulsing coral core
        const coreScale = easeOutBack(invLerp(0.35, 1.05, t), 1.25);
        const pulse = 1 + Math.sin(t * 3.2) * 0.04;
        const coreR = Math.max(1, 44 * s * coreScale * pulse);

        drawCoralGlow(ctx, cx, cy, coreR * 2.1, cardA * 0.85);
        ctx.save();
        ctx.globalAlpha = clamp(cardA, 0, 1);
        const cg = ctx.createRadialGradient(cx - coreR * 0.25, cy - coreR * 0.25, coreR * 0.1, cx, cy, coreR);
        cg.addColorStop(0, '#FF8E81');
        cg.addColorStop(0.65, C.coral);
        cg.addColorStop(1, '#CC4335');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const txtA = easeOutCubic(invLerp(0.55, 1.1, t));
        drawDisplay(ctx, 'العرض', cx, cy - 3 * s, 17 * s, '#FFFFFF', 'center', txtA);
        drawDisplay(ctx, 'القوي', cx, cy + 17 * s, 17 * s, '#FFFFFF', 'center', txtA);

        ctx.restore();
      },
    },

    // =====================================================================
    // 64. bridge-gap — جسر الوصول للهدف (Gap Bridging Span, 2D)
    // =====================================================================
    {
      id: 'bridge-gap',
      num: 64,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'جسر الوصول للهدف',
      titleEn: 'Gap Bridging Span',
      useCase: 'مناسب تماماً عند الانتقال من وصف المشكلة الحالية إلى تقديم الحل أو الخطة العملية التي توصل للهدف. يمكنك تخصيص نصّي البداية والهدف وضبط توقيت بناء الجسر ليتزامن مع ذروة التعليق الصوتي.',
      is3D: false,
      duration: 5.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.52);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'جسر الوصول للهدف', 'الخطة العملية تختصر المسافة', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(310 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        const padX = 18 * s;
        const innerL = xL + padX;
        const innerR = xR - padX;
        const cliffW = 84 * s;
        const cliffH = 114 * s;
        const deckY = cardY + cardH * 0.54;

        const rightCliffX = innerR - cliffW;
        const leftCliffX = innerL;

        // Cliff entry animations
        const cRightP = easeOutCubic(invLerp(0.45, 1.05, t));
        const cLeftP = easeOutCubic(invLerp(0.60, 1.20, t));
        const rightSlide = (1 - cRightP) * 16 * s;
        const leftSlide = (1 - cLeftP) * 16 * s;

        // Right cliff: الوضع الحالي
        drawGlass(ctx, rightCliffX, deckY + rightSlide, cliffW, cliffH, cRightP, 18 * s, true);
        drawSub(ctx, 'الوضع', rightCliffX + cliffW * 0.5, deckY + 40 * s + rightSlide, 14 * s, C.creamMuted, 'center', cRightP);
        drawSub(ctx, 'الحالي', rightCliffX + cliffW * 0.5, deckY + 60 * s + rightSlide, 14 * s, C.cream, 'center', cRightP);

        // Left cliff: الهدف
        const goalArrive = easeOutCubic(invLerp(4.2, 4.7, t));
        if (goalArrive > 0.01) {
          drawCoralGlow(ctx, leftCliffX + cliffW * 0.5, deckY, 72 * s, goalArrive * 0.65);
        }
        drawGlass(ctx, leftCliffX, deckY + leftSlide, cliffW, cliffH, cLeftP, 18 * s, true);

        // Coral summit bar on Goal cliff
        ctx.save();
        ctx.globalAlpha = clamp(cLeftP, 0, 1);
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.roundRect(leftCliffX + 12 * s, deckY + leftSlide, cliffW - 24 * s, 5 * s, 999);
        ctx.fill();
        ctx.restore();

        drawDisplay(ctx, 'الهدف', leftCliffX + cliffW * 0.5, deckY + 52 * s + leftSlide, 19 * s, goalArrive > 0.2 ? C.coral : C.cream, 'center', cLeftP);

        // Gap boundaries between right cliff and left cliff
        const spanR = rightCliffX - 4 * s;
        const spanL = leftCliffX + cliffW + 4 * s;
        const spanW = spanR - spanL;

        // Subtle dashed gap indicator before bridge builds
        const gapHintA = easeOutCubic(invLerp(0.85, 1.35, t)) * (1 - easeOutCubic(invLerp(2.1, 2.8, t)));
        if (gapHintA > 0.01) {
          ctx.save();
          ctx.globalAlpha = clamp(gapHintA * 0.7, 0, 1);
          ctx.strokeStyle = C.line;
          ctx.lineWidth = 1.4 * s;
          ctx.setLineDash([4 * s, 5 * s]);
          ctx.beginPath();
          ctx.moveTo(spanR, deckY + 12 * s);
          ctx.lineTo(spanL, deckY + 12 * s);
          ctx.stroke();
          ctx.restore();
          drawSub(ctx, 'فجوة التنفيذ', CX, deckY + 34 * s, 12.5 * s, C.creamMuted, 'center', gapHintA);
        }

        // Sleek segmented coral bridge drawing smoothly from right -> left
        const segCount = 6;
        const segGap = 4 * s;
        const segW = (spanW - segGap * (segCount - 1)) / segCount;
        const segH = 9 * s;
        for (let i = 0; i < segCount; i++) {
          const s0 = 1.35 + i * 0.22;
          const pSeg = easeOutBack(invLerp(s0, s0 + 0.42, t), 1.15);
          if (pSeg <= 0.01) continue;
          const sx = spanR - (i + 1) * segW - i * segGap;
          const archOffset = Math.sin(((i + 0.5) / segCount) * Math.PI) * -6 * s;
          const sy = deckY + archOffset + (1 - clamp(pSeg, 0, 1.2)) * -18 * s;

          ctx.save();
          ctx.globalAlpha = clamp(pSeg, 0, 1);
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(sx, sy, segW, segH, 4 * s);
          ctx.fill();

          // Subtle support strut
          ctx.fillStyle = 'rgba(255, 107, 91, 0.24)';
          ctx.beginPath();
          ctx.roundRect(sx + segW * 0.35, sy + segH, segW * 0.3, 10 * s, 2 * s);
          ctx.fill();
          ctx.restore();
        }

        // Glowing dot crossing smoothly across the bridge (right -> left)
        const crossP = easeInOutCubic(invLerp(2.85, 4.45, t));
        if (t >= 2.65) {
          const dotA = easeOutCubic(invLerp(2.65, 2.95, t));
          const startX = rightCliffX + cliffW * 0.5;
          const endX = leftCliffX + cliffW * 0.5;
          const dotX = lerp(startX, endX, crossP);
          // Follow slight arch over bridge span
          const overBridge = invLerp(spanR, spanL, dotX);
          const archLift = (overBridge > 0 && overBridge < 1) ? Math.sin(overBridge * Math.PI) * -6 * s : 0;
          const dotY = deckY - 12 * s + archLift;

          drawCoralGlow(ctx, dotX, dotY, 26 * s, dotA * 0.9);
          ctx.save();
          ctx.globalAlpha = clamp(dotA, 0, 1);
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.arc(dotX, dotY, 7.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(dotX, dotY, 4.0 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Top contextual label above bridge
        const tagP = easeOutCubic(invLerp(1.6, 2.3, t));
        drawAutoPill(
          ctx, CX, cardY + 34 * s, 118 * s, 26 * s,
          goalArrive > 0.4 ? C.coral : C.slateSoft,
          goalArrive > 0.4 ? 'تم عبور الفجوة' : 'جسر التنفيذ',
          goalArrive > 0.4 ? '#FFFFFF' : C.cream,
          12.5 * s, tagP, s
        );
      },
    },

    // =====================================================================
    // 65. focus-lens — التدقيق في التفاصيل (Magnifying Lens Sweep, 2D)
    // =====================================================================
    {
      id: 'focus-lens',
      num: 65,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'التدقيق في التفاصيل',
      titleEn: 'Magnifying Lens Sweep',
      useCase: 'استخدم هذا القالب عندما تريد توجيه عين المشاهد من وسط فوضى البيانات إلى نقطة واحدة حاسمة تصنع الفارق. استبدل عبارة البطاقة المضاءة تحت العدسة لتعكس التفصيل الدقيق الذي تتحدث عنه.',
      is3D: false,
      duration: 5.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.48, 0.50);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'التدقيق في التفاصيل', 'عنصر واحد يصنع الفارق الحقيقي', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(320 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        // 3x3 muted slate data card grid
        const cols = 3, rows = 3;
        const gap = 10 * s;
        const gridW = W - 40 * s;
        const gridH = cardH - 74 * s;
        const tileW = (gridW - gap * (cols - 1)) / cols;
        const tileH = (gridH - gap * (rows - 1)) / rows;
        const gridX = xL + 20 * s;
        const gridY = cardY + 22 * s;

        const targetR = 1, targetC = 1; // Center card is the focal point

        function drawTile(r, c, illuminated, alpha) {
          const tx = gridX + c * (tileW + gap);
          const ty = gridY + r * (tileH + gap);
          ctx.save();
          ctx.globalAlpha = clamp(alpha, 0, 1);
          ctx.fillStyle = illuminated ? 'rgba(58, 80, 107, 0.85)' : 'rgba(40, 59, 87, 0.55)';
          ctx.beginPath();
          ctx.roundRect(tx, ty, tileW, tileH, 12 * s);
          ctx.fill();

          if (illuminated) {
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(tx + 12 * s, ty + 10 * s, tileW - 24 * s, 4 * s, 999);
            ctx.fill();
          } else {
            // Muted placeholder bars inside non-focal cards
            ctx.fillStyle = 'rgba(184, 196, 212, 0.22)';
            ctx.beginPath();
            ctx.roundRect(tx + 12 * s, ty + tileH * 0.34, tileW - 24 * s, 6 * s, 3 * s);
            ctx.fill();
            ctx.fillStyle = 'rgba(184, 196, 212, 0.14)';
            ctx.beginPath();
            ctx.roundRect(tx + 18 * s, ty + tileH * 0.56, tileW - 36 * s, 5 * s, 3 * s);
            ctx.fill();
          }
          ctx.restore();

          if (illuminated) {
            drawSub(ctx, 'التفصيل', tx + tileW * 0.5, ty + tileH * 0.53, 12 * s, C.cream, 'center', alpha);
            drawDisplay(ctx, 'الحاسم', tx + tileW * 0.5, ty + tileH * 0.78, 13.5 * s, C.coral, 'center', alpha);
          }
        }

        const gridEnter = easeOutCubic(invLerp(0.45, 1.05, t));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            drawTile(r, c, false, gridEnter);
          }
        }

        // Smooth lens sweep path across grid -> locks onto center card
        const tileCenter = (r, c) => ({
          x: gridX + c * (tileW + gap) + tileW * 0.5,
          y: gridY + r * (tileH + gap) + tileH * 0.5,
        });
        const p0 = tileCenter(0, 2);
        const p1 = tileCenter(2, 2);
        const p2 = tileCenter(2, 0);
        const pTarget = tileCenter(targetR, targetC);

        let lx = p0.x, ly = p0.y;
        if (t < 1.55) {
          const u = easeInOutCubic(invLerp(0.75, 1.55, t));
          lx = lerp(p0.x, p1.x, u);
          ly = lerp(p0.y, p1.y, u);
        } else if (t < 2.35) {
          const u = easeInOutCubic(invLerp(1.55, 2.35, t));
          lx = lerp(p1.x, p2.x, u);
          ly = lerp(p1.y, p2.y, u);
        } else {
          const u = easeOutBack(invLerp(2.35, 3.25, t), 0.9);
          lx = lerp(p2.x, pTarget.x, u);
          ly = lerp(p2.y, pTarget.y, u);
        }

        const lensA = easeOutCubic(invLerp(0.65, 1.15, t));
        const lockP = easeOutCubic(invLerp(3.0, 3.65, t));
        const lensR = (48 + lockP * 4) * s;

        if (lensA > 0.01) {
          if (lockP > 0.05) {
            drawCoralGlow(ctx, lx, ly, lensR * 1.65, lockP * 0.6);
          }

          // Illuminated clipped view inside magnifying lens
          ctx.save();
          ctx.beginPath();
          ctx.arc(lx, ly, lensR - 3 * s, 0, Math.PI * 2);
          ctx.clip();

          ctx.fillStyle = C.navyDeep;
          ctx.fillRect(lx - lensR, ly - lensR, lensR * 2, lensR * 2);

          // Magnified scale around lens center
          ctx.translate(lx, ly);
          ctx.scale(1.16, 1.16);
          ctx.translate(-lx, -ly);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const isFocus = (r === targetR && c === targetC);
              drawTile(r, c, isFocus, lensA);
            }
          }
          ctx.restore();

          // Cream + Coral glass lens ring & handle (kept inside card bounds)
          ctx.save();
          ctx.globalAlpha = clamp(lensA, 0, 1);

          // Handle at bottom-left of lens
          const hAng = Math.PI * 0.75;
          const hx1 = lx + Math.cos(hAng) * lensR;
          const hy1 = ly + Math.sin(hAng) * lensR;
          const hx2 = lx + Math.cos(hAng) * (lensR + 24 * s);
          const hy2 = ly + Math.sin(hAng) * (lensR + 24 * s);
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 6 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(hx1, hy1);
          ctx.lineTo(hx2, hy2);
          ctx.stroke();

          // Outer cream ring + inner coral accent ring
          ctx.strokeStyle = C.cream;
          ctx.lineWidth = 3.5 * s;
          ctx.beginPath();
          ctx.arc(lx, ly, lensR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.arc(lx, ly, lensR - 4 * s, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Bottom status pill
        drawAutoPill(
          ctx, CX, cardY + cardH - 24 * s, 134 * s, 26 * s,
          lockP > 0.5 ? C.coral : C.slateSoft,
          lockP > 0.5 ? 'تم رصد التفصيل الحاسم' : 'جارٍ فحص البيانات...',
          lockP > 0.5 ? '#FFFFFF' : C.creamMuted,
          12 * s, cardA, s, W - 32 * s
        );
      },
    },

    // =====================================================================
    // 66. puzzle-fit — القطعة المفقودة (Missing Piece Snap-In, 2D)
    // =====================================================================
    {
      id: 'puzzle-fit',
      num: 66,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'القطعة المفقودة',
      titleEn: 'Missing Piece Snap-In',
      useCase: 'مثالي لشرح العنصر الناقص الذي يكمل منظومة العمل أو الاستراتيجية المفقودة في مقاطع الأعمال. خصّص عناوين القطع الثلاث الثابتة والقطعة المرجانية المتحركة لتربط بين أجزاء فكرتك بسلاسة.',
      is3D: false,
      duration: 5.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.50);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'القطعة المفقودة', 'خطوة واحدة تكمل الصورة الكاملة', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(316 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        // 2x2 geometric rounded tile grid centered inside card
        const gap = 12 * s;
        const tileS = Math.min(110 * s, (cardH - 76 * s - gap) * 0.5);
        const gridW = tileS * 2 + gap;
        const gridX = CX - gridW * 0.5;
        const gridY = cardY + 22 * s;

        const placedTiles = [
          { row: 0, col: 1, label: 'الفكرة', delay: 0.45 },
          { row: 0, col: 0, label: 'المحتوى', delay: 0.65 },
          { row: 1, col: 1, label: 'التنفيذ', delay: 0.85 },
        ];

        placedTiles.forEach(item => {
          const p = easeOutCubic(invLerp(item.delay, item.delay + 0.5, t));
          const tx = gridX + item.col * (tileS + gap);
          const ty = gridY + item.row * (tileS + gap) + (1 - p) * 10 * s;
          drawGlass(ctx, tx, ty, tileS, tileS, p, 18 * s, true);
          drawSub(ctx, item.label, tx + tileS * 0.5, ty + tileS * 0.56, 16 * s, C.cream, 'center', p);
        });

        // Empty slot (row 1, col 0 - bottom-left)
        const slotX = gridX;
        const slotY = gridY + tileS + gap;
        const snapT = 3.25;
        const snapP = easeOutCubic(invLerp(snapT, snapT + 0.45, t));

        ctx.save();
        ctx.globalAlpha = clamp(cardA * (1 - snapP), 0, 1);
        ctx.fillStyle = 'rgba(13, 23, 43, 0.45)';
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.4 * s;
        ctx.setLineDash([5 * s, 5 * s]);
        ctx.beginPath();
        ctx.roundRect(slotX, slotY, tileS, tileS, 18 * s);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawSub(ctx, '؟', slotX + tileS * 0.5, slotY + tileS * 0.58, 22 * s, C.creamMuted, 'center', cardA * (1 - snapP) * 0.7);

        // Snap pulse ring
        if (t >= snapT && t <= snapT + 1.1) {
          const rp = invLerp(snapT, snapT + 1.0, t);
          ctx.save();
          ctx.globalAlpha = clamp((1 - rp) * 0.65, 0, 1);
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2.4 * s;
          const exp = rp * 18 * s;
          ctx.beginPath();
          ctx.roundRect(slotX - exp, slotY - exp, tileS + exp * 2, tileS + exp * 2, 18 * s + exp);
          ctx.stroke();
          ctx.restore();
        }

        // 4th Coral tile ('الاستراتيجية') gliding smoothly and snapping in
        const enterA = easeOutCubic(invLerp(1.15, 1.65, t));
        const glideP = easeInOutCubic(invLerp(1.65, snapT, t));
        const bounce = t > snapT ? Math.sin(Math.min(1, (t - snapT) / 0.45) * Math.PI) * 0.05 : 0;

        const startX = Math.max(xL + 16 * s, slotX - 22 * s);
        const startY = slotY - 26 * s;
        const curX = lerp(startX, slotX, glideP);
        const curY = lerp(startY, slotY, glideP);
        const rot = lerp(-0.16, 0, glideP);
        const tileScale = lerp(1.06, 1.0, glideP) + bounce;

        if (enterA > 0.01) {
          const tcx = curX + tileS * 0.5;
          const tcy = curY + tileS * 0.5;
          drawCoralGlow(ctx, tcx, tcy, tileS * 0.9, enterA * (0.45 + snapP * 0.35));

          ctx.save();
          ctx.globalAlpha = clamp(enterA, 0, 1);
          ctx.translate(tcx, tcy);
          ctx.rotate(rot);
          ctx.scale(tileScale, tileScale);

          const cg = ctx.createLinearGradient(-tileS * 0.5, -tileS * 0.5, tileS * 0.5, tileS * 0.5);
          cg.addColorStop(0, '#FF8375');
          cg.addColorStop(1, C.coral);
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.roundRect(-tileS * 0.5, -tileS * 0.5, tileS, tileS, 18 * s);
          ctx.fill();

          ctx.direction = 'rtl';
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${14.5 * s}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText('الاستراتيجية', 0, 5 * s);
          ctx.restore();
        }

        // Bottom completion badge
        drawAutoPill(
          ctx, CX, cardY + cardH - 24 * s, 130 * s, 26 * s,
          snapP > 0.5 ? C.coral : C.slateSoft,
          snapP > 0.5 ? 'اكتملت المنظومة' : 'القطعة المكمّلة',
          snapP > 0.5 ? '#FFFFFF' : C.creamMuted,
          12.5 * s, cardA, s, W - 32 * s
        );
      },
    },

    // =====================================================================
    // 67. compass-dir — البوصلة الصحيحة (True North Compass, 2D)
    // =====================================================================
    {
      id: 'compass-dir',
      num: 67,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'البوصلة الصحيحة',
      titleEn: 'True North Compass',
      useCase: 'استخدمه في مقدمات الفيديوهات التحليلية لتأكيد أهمية وضوح الوجهة والهدف قبل البدء بالتنفيذ. عدّل عبارة الهدف الواضح في الأعلى لتمثل النتيجة النهائية التي تبحث عنها الفئة المستهدفة.',
      is3D: false,
      duration: 5.8,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'البوصلة الصحيحة', 'تحديد الاتجاه الصحيح يسبق السرعة', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(320 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        const cx = CX;
        const cy = cardY + cardH * 0.54;
        const dialR = Math.min(W * 0.29, cardH * 0.31);

        // Lock progress onto True North (0 rad)
        const settleP = invLerp(0.8, 3.6, t);
        const lockA = easeOutCubic(invLerp(3.2, 3.85, t));

        // Top True North target badge inside glass card
        const northY = cardY + 26 * s;
        drawAutoPill(
          ctx, cx, northY, 118 * s, 26 * s,
          lockA > 0.3 ? C.coral : C.slateSoft,
          'الهدف الواضح',
          lockA > 0.3 ? '#FFFFFF' : C.cream,
          13 * s, cardA, s, W - 32 * s
        );

        if (lockA > 0.05) {
          drawCoralGlow(ctx, cx, cy - dialR, 42 * s, lockA * 0.75);
        }

        // Minimalist circular Soft Tonal Glass compass dial
        const dialA = easeOutCubic(invLerp(0.45, 1.05, t));
        ctx.save();
        ctx.globalAlpha = clamp(dialA, 0, 1);

        ctx.fillStyle = C.glassFill;
        ctx.beginPath();
        ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(244, 237, 224, 0.04)';
        ctx.beginPath();
        ctx.arc(cx, cy, dialR * 0.76, 0, Math.PI * 2);
        ctx.fill();

        // 24 radial tick marks
        for (let i = 0; i < 24; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI * 2) / 24;
          const isMajor = i % 6 === 0;
          const isNorth = i === 0;
          const r1 = dialR - (isMajor ? 14 * s : 8 * s);
          const r2 = dialR - 3 * s;
          ctx.strokeStyle = isNorth ? C.coral : isMajor ? C.cream : 'rgba(244, 237, 224, 0.25)';
          ctx.lineWidth = (isNorth ? 2.6 : isMajor ? 1.8 : 1.0) * s;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.restore();

        // Cardinal hints (Right=شرق, Left=غرب, Bottom=جنوب)
        drawSub(ctx, 'شرق', cx + dialR + 22 * s, cy + 4 * s, 12 * s, C.creamMuted, 'center', dialA * 0.8);
        drawSub(ctx, 'غرب', cx - dialR - 22 * s, cy + 4 * s, 12 * s, C.creamMuted, 'center', dialA * 0.8);
        drawSub(ctx, 'جنوب', cx, cy + dialR + 18 * s, 12 * s, C.creamMuted, 'center', dialA * 0.8);

        // Damped oscillating needle settling steadily onto True North (angle 0)
        const swing = Math.sin(settleP * Math.PI * 3.5) * Math.exp(-settleP * 3.8) * 1.35;
        const needleAng = (1 - easeOutCubic(invLerp(0.55, 1.15, t))) * -0.9 + swing * (1 - clamp((t - 3.6) * 2, 0, 1));
        const nLen = dialR * 0.72;
        const nHalfW = 9 * s;

        ctx.save();
        ctx.globalAlpha = clamp(dialA, 0, 1);
        ctx.translate(cx, cy);
        ctx.rotate(needleAng);

        // Coral North tip
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.moveTo(0, -nLen);
        ctx.lineTo(nHalfW, 0);
        ctx.lineTo(-nHalfW, 0);
        ctx.closePath();
        ctx.fill();

        // Cream/Slate South tail
        ctx.fillStyle = C.creamMuted;
        ctx.beginPath();
        ctx.moveTo(0, nLen * 0.72);
        ctx.lineTo(nHalfW, 0);
        ctx.lineTo(-nHalfW, 0);
        ctx.closePath();
        ctx.fill();

        // Center cream pivot pin
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.arc(0, 0, 6.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.navyDeep;
        ctx.beginPath();
        ctx.arc(0, 0, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },

    // =====================================================================
    // 68. iso-staircase-3d — درجات الإتقان (3D Isometric Rising Steps, 3D)
    // =====================================================================
    {
      id: 'iso-staircase-3d',
      num: 68,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'درجات الإتقان',
      titleEn: '3D Isometric Rising Steps',
      useCase: 'رائع لتبسيط رحلة النمو التراكمي على أربع مراحل متصاعدة من التأسيس حتى الريادة بأسلوب ثلاثي الأبعاد. استبدل مسميات الدرجات الأربع بمراحل رحلتك الخاصة واضبط سرعة الصعود لتتوافق مع الإلقاء.',
      is3D: true,
      duration: 6.2,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.44, 0.54);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'درجات الإتقان', 'التراكم المستمر يصنع القمة', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(324 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        // True 30° isometric projection helper
        // Rising right-to-left (native RTL progression: البداية bottom-right -> الريادة top-left)
        const COS30 = Math.cos(Math.PI / 6);
        const SIN30 = 0.5;
        const originX = CX + 56 * s;
        const originY = cardY + cardH * 0.75;

        function iso(ix, iy, iz) {
          return [
            originX + (ix - iz) * COS30,
            originY + (ix + iz) * SIN30 - iy,
          ];
        }

        function drawIsoBox(ix0, iz0, dx, dz, height, topCol, leftCol, rightCol, alpha) {
          if (alpha <= 0.01 || height <= 0.5) return;
          const p000 = iso(ix0, 0, iz0);
          const p100 = iso(ix0 + dx, 0, iz0);
          const p101 = iso(ix0 + dx, 0, iz0 + dz);
          const p001 = iso(ix0, 0, iz0 + dz);

          const p010 = iso(ix0, height, iz0);
          const p110 = iso(ix0 + dx, height, iz0);
          const p111 = iso(ix0 + dx, height, iz0 + dz);
          const p011 = iso(ix0, height, iz0 + dz);

          ctx.save();
          ctx.globalAlpha = clamp(alpha, 0, 1);

          // Left face (+Z front-left in screen space: x0..x0+dx at z0+dz)
          ctx.beginPath();
          ctx.moveTo(p001[0], p001[1]);
          ctx.lineTo(p101[0], p101[1]);
          ctx.lineTo(p111[0], p111[1]);
          ctx.lineTo(p011[0], p011[1]);
          ctx.closePath();
          ctx.fillStyle = leftCol;
          ctx.fill();

          // Right face (+X front-right in screen space: z0..z0+dz at x0+dx)
          ctx.beginPath();
          ctx.moveTo(p100[0], p100[1]);
          ctx.lineTo(p101[0], p101[1]);
          ctx.lineTo(p111[0], p111[1]);
          ctx.lineTo(p110[0], p110[1]);
          ctx.closePath();
          ctx.fillStyle = rightCol;
          ctx.fill();

          // Top face
          ctx.beginPath();
          ctx.moveTo(p010[0], p010[1]);
          ctx.lineTo(p110[0], p110[1]);
          ctx.lineTo(p111[0], p111[1]);
          ctx.lineTo(p011[0], p011[1]);
          ctx.closePath();
          ctx.fillStyle = topCol;
          ctx.fill();

          // Crisp isometric ridge highlight
          ctx.strokeStyle = 'rgba(244, 237, 224, 0.22)';
          ctx.lineWidth = 0.8 * s;
          ctx.stroke();
          ctx.restore();
        }

        const steps = [
          { label: 'البداية', h: 36 * s, delay: 0.55, isTop: false },
          { label: 'الممارسة', h: 68 * s, delay: 1.05, isTop: false },
          { label: 'الإتقان', h: 100 * s, delay: 1.55, isTop: false },
          { label: 'الريادة', h: 134 * s, delay: 2.05, isTop: true },
        ];

        const stepW = 54 * s;
        const stepD = 50 * s;

        // Subtle base ground shadow under steps
        ctx.save();
        ctx.globalAlpha = clamp(cardA * 0.45, 0, 1);
        ctx.fillStyle = C.navyDeep;
        ctx.beginPath();
        ctx.ellipse(CX, originY + 26 * s, 118 * s, 26 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Render steps back-to-front (step 3 is backmost at ix = -3*stepW, step 0 is frontmost at ix = 0)
        for (let i = steps.length - 1; i >= 0; i--) {
          const st = steps[i];
          const p = easeOutBack(invLerp(st.delay, st.delay + 0.65, t), 1.05);
          const curH = Math.max(0, st.h * clamp(p, 0, 1.06));
          const ix = -i * (stepW * 0.92);
          const iz = -i * (stepD * 0.14);

          const topCol = st.isTop ? '#FF887A' : '#6D88AD';
          const leftCol = st.isTop ? C.coral : '#445E80';
          const rightCol = st.isTop ? '#B84235' : '#263854';

          drawIsoBox(ix, iz, stepW, stepD, curH, topCol, leftCol, rightCol, invLerp(st.delay, st.delay + 0.25, t));
        }

        // Labels cleanly below/above each step
        for (let i = 0; i < steps.length; i++) {
          const st = steps[i];
          const la = easeOutCubic(invLerp(st.delay + 0.25, st.delay + 0.75, t));
          const ix = -i * (stepW * 0.92);
          const iz = -i * (stepD * 0.14);
          const frontCorner = iso(ix + stepW * 0.5, 0, iz + stepD);
          const lx = clamp(frontCorner[0] + (i === 0 ? 10 * s : i === 3 ? -8 * s : 0), xL + 40 * s, xL + W - 40 * s);
          const ly = frontCorner[1] + 18 * s;
          drawSub(ctx, st.label, lx, ly, 12.5 * s, st.isTop ? C.coral : C.cream, 'center', la);
        }

        // Glowing 3D Coral Sphere dropping onto the summit (step 3)
        const summitIdx = 3;
        const sumIx = -summitIdx * (stepW * 0.92) + stepW * 0.5;
        const sumIz = -summitIdx * (stepD * 0.14) + stepD * 0.5;
        const sumTop = iso(sumIx, steps[summitIdx].h, sumIz);

        const dropP = easeGravityDrop(invLerp(2.75, 3.65, t));
        if (t >= 2.7) {
          const ballR = 16 * s;
          const hover = t > 3.7 ? Math.sin((t - 3.7) * 2.6) * 3.5 * s : 0;
          const restY = sumTop[1] - ballR * 0.85;
          const curY = lerp(cardY + 18 * s, restY, dropP) + hover;
          const curX = sumTop[0];

          // Elliptical contact shadow on summit face
          ctx.save();
          ctx.globalAlpha = clamp(dropP * 0.45, 0, 1);
          ctx.fillStyle = C.navyDeep;
          ctx.beginPath();
          ctx.ellipse(sumTop[0], sumTop[1], ballR * 0.85, ballR * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          drawCoralGlow(ctx, curX, curY, ballR * 2.6, clamp(dropP, 0, 1) * 0.85);
          draw3DSphere(ctx, curX, curY, ballR, true);
        }
      },
    },

    // =====================================================================
    // 69. prism-split-3d — تفكيك الفكرة (3D Prism Light Split, 3D)
    // =====================================================================
    {
      id: 'prism-split-3d',
      num: 69,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'تفكيك الفكرة',
      titleEn: '3D Prism Light Split',
      useCase: 'استخدمه عند تفكيك فكرة رئيسية واحدة إلى ثلاثة مسارات أو مكونات عملية واضحة أمام المشاهد. غيّر نص الشعاع الداخل وتسميات المسارات الثلاثة مع إبقاء المسار الأهم باللون المرجاني.',
      is3D: true,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.52, 0.50);
        const L = layout(w, h);
        const { s, L: xL, R: xR, W } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'تفكيك الفكرة', 'فكرة واحدة تتحول لمسارات واضحة', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(316 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        // Prism placed slightly right of center so 3 output tracks have generous room on the left
        const prismX = xL + W * 0.57;
        const prismY = cardY + cardH * 0.51;

        const inStartX = xR - 20 * s;
        const inHitX = prismX + 16 * s;
        const outStartX = prismX - 18 * s;
        const outEndX = xL + 104 * s;

        // 1. Incoming Cream Beam (right -> prism)
        const beamInP = easeOutCubic(invLerp(0.75, 1.75, t));
        if (beamInP > 0.01) {
          const curHitX = lerp(inStartX, inHitX, beamInP);
          ctx.save();
          ctx.globalAlpha = clamp(cardA, 0, 1);
          const bg = ctx.createLinearGradient(inStartX, prismY, curHitX, prismY);
          bg.addColorStop(0, 'rgba(244, 237, 224, 0.15)');
          bg.addColorStop(1, C.cream);
          ctx.strokeStyle = bg;
          ctx.lineWidth = 4.5 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(inStartX, prismY);
          ctx.lineTo(curHitX, prismY);
          ctx.stroke();
          ctx.restore();

          drawSub(ctx, 'الفكرة', inStartX - 18 * s, prismY - 14 * s, 13 * s, C.cream, 'center', easeOutCubic(invLerp(0.8, 1.3, t)));
        }

        // 2. Diverging 3 refracted tracks (prism -> left pills)
        const tracks = [
          { label: 'محتوى', dy: -74 * s, col: C.cream, isCoral: false, delay: 1.85 },
          { label: 'نظام', dy: 0, col: C.coral, isCoral: true, delay: 2.05 },
          { label: 'توزيع', dy: 74 * s, col: C.creamMuted, isCoral: false, delay: 2.25 },
        ];

        tracks.forEach((tr, idx) => {
          const bp = easeOutCubic(invLerp(tr.delay, tr.delay + 0.95, t));
          if (bp <= 0.01) return;
          const endX = lerp(outStartX, outEndX, bp);
          const endY = lerp(prismY, prismY + tr.dy, bp);

          if (tr.isCoral) {
            drawCoralGlow(ctx, lerp(outStartX, outEndX, 0.55), prismY, 48 * s, bp * 0.45);
          }

          ctx.save();
          ctx.globalAlpha = clamp(cardA * (tr.isCoral ? 0.95 : 0.72), 0, 1);
          ctx.strokeStyle = tr.col;
          ctx.lineWidth = (tr.isCoral ? 4.2 : 2.6) * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(outStartX, prismY);
          ctx.lineTo(endX, endY);
          ctx.stroke();

          // Traveling photon pulse after beam lands
          if (bp > 0.95) {
            const ph = ((t * 0.65 + idx * 0.28) % 1);
            const px = lerp(outStartX, outEndX, ph);
            const py = lerp(prismY, prismY + tr.dy, ph);
            ctx.fillStyle = tr.isCoral ? '#FFFFFF' : C.cream;
            ctx.beginPath();
            ctx.arc(px, py, 3 * s, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          // Left-aligned pill cleanly inside card
          const pillA = easeOutCubic(invLerp(tr.delay + 0.55, tr.delay + 1.05, t));
          const pillW = 74 * s;
          drawPill(
            ctx, xL + 18 * s, prismY + tr.dy - 14 * s, pillW, 28 * s,
            tr.isCoral ? C.coral : C.slateSoft,
            tr.label,
            tr.isCoral ? '#FFFFFF' : C.cream,
            13 * s, pillA
          );
        });

        // 3. Centered 3D Faceted Triangular Prism (rendered above beams for authentic glass refraction)
        const prismEnter = easeOutBack(invLerp(0.35, 1.05, t), 1.1);
        const prismScale = Math.max(0.01, prismEnter);
        const rx = 0.24 + Math.sin(t * 1.3) * 0.06;
        const ry = -0.34 + Math.cos(t * 1.1) * 0.08;
        const rz = 0.03;

        const R3 = 44 * s * prismScale;
        const D3 = 22 * s * prismScale;
        // Equilateral triangle vertices in XY, extruded along Z
        const baseTri = [
          [0, -R3 * 1.05],
          [R3 * 0.92, R3 * 0.68],
          [-R3 * 0.92, R3 * 0.68],
        ];
        const fVerts = baseTri.map(([vx, vy]) => rotPoint([vx, vy, +D3], rx, ry, rz));
        const bVerts = baseTri.map(([vx, vy]) => rotPoint([vx, vy, -D3], rx, ry, rz));

        const tris = [];
        // Front face (CCW in +Y down means CW [0,1,2] points +Z)
        pushTri(tris, fVerts[0], fVerts[1], fVerts[2], PAL.slateDark, PAL.creamLight, 460, 0.12, 0.58);
        // Back face
        pushTri(tris, bVerts[0], bVerts[2], bVerts[1], PAL.slateDark, PAL.slateLight, 460, -0.05, 0.45);
        // 3 side quad faces
        for (let i = 0; i < 3; i++) {
          const ni = (i + 1) % 3;
          pushQuad(tris, fVerts[i], bVerts[i], bVerts[ni], fVerts[ni], PAL.slateDark, PAL.creamLight, 460, 0.04, 0.68);
        }

        const refractPulse = easeOutCubic(invLerp(1.6, 2.2, t));
        if (refractPulse > 0.01) {
          drawCoralGlow(ctx, prismX - 6 * s, prismY, 38 * s, refractPulse * 0.42);
        }

        drawTris(ctx, tris, prismX, prismY, 460, cardA);

        // Specular cream prism edge highlights
        ctx.save();
        ctx.globalAlpha = clamp(cardA * 0.55, 0, 1);
        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const q = projPoint(fVerts[i], prismX, prismY, 460);
          if (i === 0) ctx.moveTo(q[0], q[1]);
          else ctx.lineTo(q[0], q[1]);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      },
    },

    // =====================================================================
    // 70. coin-flip-3d — وجهان لعملة واحدة (3D Spinning Coin, 3D)
    // =====================================================================
    {
      id: 'coin-flip-3d',
      num: 70,
      cat: CAT_ID,
      catLabel: CAT_LABEL,
      titleAr: 'وجهان لعملة واحدة',
      titleEn: '3D Spinning Coin',
      useCase: 'مثالي لإظهار العلاقة بين مفهومين متلازمين مثل الجهد والنتيجة أو التكلفة والقيمة بحركة دوران ثلاثية الأبعاد. عدّل وجهي العملة في الكود لعرض أي ثنائية مقارنة تخدم رسالتك الأساسية.',
      is3D: true,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: xL, W, CX } = L;
        const topY = drawHeader(ctx, L, CAT_LABEL, 'وجهان لعملة واحدة', 'لا نتائج استثنائية بدون جهد', t);

        const safeBottom = h * 0.83;
        const cardY = topY + 12 * s;
        const cardH = Math.min(316 * s, safeBottom - cardY);
        const cardA = easeOutCubic(invLerp(0.25, 0.78, t));
        drawGlass(ctx, xL, cardY, W, cardH, cardA, 24 * s);
        if (cardA <= 0.01) return;

        const cx = CX;
        const baseCy = cardY + cardH * 0.44;
        const R = 68 * s;
        const thick = 14 * s;
        const fov = 440;

        // Smooth flip choreography: starts on Slate/Cream ('الجهد') -> flips cleanly 3 half-turns -> lands on Coral ('النتيجة')
        const enterP = easeOutBack(invLerp(0.35, 1.0, t), 1.1);
        const flipP = easeInOutCubic(invLerp(1.15, 4.35, t));
        const theta = flipP * Math.PI * 3; // 0 -> 3π (Slate front -> Coral back -> Slate -> Coral!)
        const lift = Math.sin(flipP * Math.PI) * 20 * s;
        const tiltX = 0.16 + Math.sin(t * 1.4) * 0.04;
        const coinScale = Math.max(0.01, enterP);
        const cy = baseCy - lift;

        const cosT = Math.cos(theta);
        const isCoralFace = cosT < 0;

        // Dynamic floor shadow responsive to perspective foreshortening and height
        const shadowY = cardY + cardH * 0.74;
        const shadowW = R * (0.28 + Math.abs(cosT) * 0.68) * (1 - lift / (120 * s));
        ctx.save();
        ctx.globalAlpha = clamp(cardA * 0.55, 0, 1);
        ctx.fillStyle = C.navyDeep;
        ctx.beginPath();
        ctx.ellipse(cx, shadowY, Math.max(4 * s, shadowW), 10 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (isCoralFace) {
          drawCoralGlow(ctx, cx, cy, R * 1.85, cardA * Math.abs(cosT) * 0.55);
        }

        // Build 3D extruded coin geometry (36 rim segments)
        const segs = 36;
        const tris = [];
        const halfT = (thick * 0.5) * coinScale;
        const rCoin = R * coinScale;

        const fPts = [];
        const bPts = [];
        for (let i = 0; i < segs; i++) {
          const ang = (i / segs) * Math.PI * 2;
          const px = Math.cos(ang) * rCoin;
          const py = Math.sin(ang) * rCoin;
          fPts.push(rotPoint([px, py, +halfT], tiltX, theta, 0));
          bPts.push(rotPoint([px, py, -halfT], tiltX, theta, 0));
        }

        const fCenter = rotPoint([0, 0, +halfT], tiltX, theta, 0);
        const bCenter = rotPoint([0, 0, -halfT], tiltX, theta, 0);

        // Front face (Slate + Cream) & Back face (Coral)
        for (let i = 0; i < segs; i++) {
          const ni = (i + 1) % segs;
          pushTri(tris, fCenter, fPts[i], fPts[ni], PAL.slateDark, PAL.slateLight, fov, 0.08);
          pushTri(tris, bCenter, bPts[ni], bPts[i], PAL.coralDark, PAL.coralLight, fov, 0.08);
          // Rim thickness quad
          pushQuad(tris, fPts[i], bPts[i], bPts[ni], fPts[ni], PAL.creamDark, PAL.creamLight, fov, 0.05);
        }

        drawTris(ctx, tris, cx, cy, fov, cardA);

        // Inner bevel ring & crisp non-mirrored perspective-foreshortened Arabic face text
        const absCos = Math.abs(cosT);
        if (absCos > 0.14) {
          const faceZ = isCoralFace ? -halfT - 0.5 : +halfT + 0.5;
          const faceCenter = projPoint(rotPoint([0, 0, faceZ], tiltX, theta, 0), cx, cy, fov);

          ctx.save();
          ctx.globalAlpha = clamp(cardA * invLerp(0.14, 0.35, absCos), 0, 1);
          ctx.translate(faceCenter[0], faceCenter[1]);
          ctx.scale(absCos, 1);

          // Inner engraved ring
          ctx.strokeStyle = isCoralFace ? 'rgba(255, 255, 255, 0.45)' : 'rgba(244, 237, 224, 0.42)';
          ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          ctx.arc(0, 0, rCoin * 0.78, 0, Math.PI * 2);
          ctx.stroke();

          ctx.direction = 'rtl';
          ctx.fillStyle = isCoralFace ? '#FFFFFF' : C.cream;
          ctx.font = `800 ${24 * s}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(isCoralFace ? 'النتيجة' : 'الجهد', 0, 8 * s);
          ctx.restore();
        }

        // Bottom dual-state indicator pills showing both sides cleanly inside card
        const pillY = cardY + cardH - 26 * s;
        const pillW = 92 * s;
        const gapP = 16 * s;
        drawPill(
          ctx, cx + gapP * 0.5, pillY - 14 * s, pillW, 28 * s,
          !isCoralFace ? C.cream : C.slateSoft,
          'الجهد',
          !isCoralFace ? C.navyDeep : C.creamMuted,
          13 * s, cardA
        );
        drawPill(
          ctx, cx - gapP * 0.5 - pillW, pillY - 14 * s, pillW, 28 * s,
          isCoralFace ? C.coral : C.slateSoft,
          'النتيجة',
          isCoralFace ? '#FFFFFF' : C.creamMuted,
          13 * s, cardA
        );
      },
    },
  ]);
})();
