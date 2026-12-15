// =========================================================================
//  COMPACT OVERLAY PACK 2 — Steps & Workflows (11–20)
//  Category: 'steps' ('خطوات وتدفقات')
//  9:16 Talking-Head Arabic RTL · Brand Dark · Shape-Diverse Open-Air
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    box, env, drawSoftAura, drawDisc, drawDisplay, drawSub, drawPill,
    register,
  } = OV;

  const CAT = 'steps';
  const CAT_LABEL = 'خطوات وتدفقات';
  const DUR = 4.4;

  function drawChevronLeft(ctx, cx, cy, size, color, alpha = 1) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.shadowColor = C.shadow;
    ctx.shadowBlur = 6;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, size * 0.3);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.4, cy - size * 0.65);
    ctx.lineTo(cx - size * 0.45, cy);
    ctx.lineTo(cx + size * 0.4, cy + size * 0.65);
    ctx.stroke();
    ctx.restore();
  }

  function drawDot(ctx, x, y, r, fill, alpha = 1, glow = null, glowBlur = 0) {
    if (alpha <= 0.005 || r <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    if (glow && glowBlur > 0) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = glowBlur;
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLine(ctx, x1, y1, x2, y2, color, lw, alpha = 1, glow = null, glowBlur = 0) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.shadowColor = glow || C.shadow;
    ctx.shadowBlur = glow ? glowBlur : 6;
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawWingPill(ctx, cx, cy, pw, ph, bg, borderCol, alpha, glow = null, glowBlur = 0) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.shadowColor = glow || C.shadow;
    ctx.shadowBlur = glow ? glowBlur : 16;
    ctx.shadowOffsetY = glow ? 0 : 5;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(cx - pw * 0.5, cy - ph * 0.5, pw, ph, 999);
    ctx.fill();
    if (borderCol) {
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  register([
    // ---------------------------------------------------------------------
    // 11. 3 INDEPENDENT FLOATING PILLS
    // ---------------------------------------------------------------------
    {
      id: 'ov11-three-pills',
      num: '11',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: '3 خطوات عائمة',
      titleEn: '3 Independent Floating Pills',
      useCase: 'عرض 3 خطوات متتالية عبر كبسولات عائمة مستقلة بتدرج قطري مفتوح فوق الفيديو دون أي صندوق يجمعها.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 126);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        // Gentle diagonal/horizontal RTL cascade with generous open air
        const pills = [
          { text: '01 الفكرة', cx: b.R - 54 * s, cy: y + 26 * s, delay: 0.20, isCoral: false },
          { text: '02 النظام', cx: b.CX, cy: y + 60 * s, delay: 0.72, isCoral: false },
          { text: '03 التنفيذ', cx: b.L + 54 * s, cy: y + 94 * s, delay: 1.24, isCoral: true },
        ];

        pills.forEach(pItem => {
          const p = easeOutBack(invLerp(pItem.delay, pItem.delay + 0.44, t), 1.25);
          const pa = a * clamp(p, 0, 1);
          if (pa <= 0.005) return;

          const sc = lerp(0.76, 1, clamp(p, 0, 1.06));
          const floatY = (1 - clamp(p, 0, 1)) * 10 * s;
          const py = pItem.cy + floatY;

          if (pItem.isCoral) {
            const pulse = 0.5 + 0.5 * Math.sin((t - 1.7) * 4.2);
            drawSoftAura(ctx, pItem.cx, py, (66 + 8 * pulse) * s, 30 * s, pa * 0.95, 'coral');
          } else {
            drawSoftAura(ctx, pItem.cx, py, 60 * s, 26 * s, pa * 0.45, 'navy');
          }

          ctx.save();
          ctx.translate(pItem.cx, py);
          ctx.scale(sc, sc);
          ctx.translate(-pItem.cx, -py);

          const bg = pItem.isCoral ? C.coral : C.overlayGlass;
          const fg = pItem.isCoral ? C.navy : C.cream;
          drawPill(ctx, pItem.text, pItem.cx, py, 36 * s, bg, fg, pa, s, 98);

          ctx.restore();
        });
      },
    },

    // ---------------------------------------------------------------------
    // 12. FRAMELESS FLOATING CHECKS
    // ---------------------------------------------------------------------
    {
      id: 'ov12-check-list',
      num: '12',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'قائمة التحقق العائمة',
      titleEn: 'Frameless Floating Checks',
      useCase: 'إبراز نقطتين صائبتين وشطب خطأ شائع عبر نصوص وشارات دائرية عائمة مباشرة فوق الفيديو بلا إطار.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 128);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        // Soft radial scrim only — zero box!
        drawSoftAura(ctx, b.CX, y + 62 * s, 165 * s, 72 * s, a, 'navy');

        const rows = [
          { text: 'فكرة واضحة ومحددة', ok: true, badgeBg: C.coral, markCol: C.navy, delay: 0.22 },
          { text: 'تنفيذ عملي سريع', ok: true, badgeBg: C.cream, markCol: C.navy, delay: 0.68 },
          { text: 'حشو وتفاصيل زائدة', ok: false, badgeBg: C.slate, markCol: C.cream, delay: 1.14 },
        ];

        const rowGap = 36 * s;
        const startY = y + 26 * s;
        const badgeR = 11 * s;

        rows.forEach((row, i) => {
          const p = easeOutBack(invLerp(row.delay, row.delay + 0.42, t), 1.18);
          const ra = a * clamp(p, 0, 1);
          if (ra <= 0.005) return;

          const ry = startY + i * rowGap;
          const slideX = (1 - clamp(p, 0, 1.04)) * 18 * s;
          const strikeP = row.ok ? 0 : easeOutQuart(invLerp(1.58, 2.15, t));
          const dim = row.ok ? 1 : lerp(0.96, 0.56, strikeP);

          const badgeX = b.R - 36 * s + slideX;
          const markP = easeOutCubic(invLerp(row.delay + 0.1, row.delay + 0.46, t));

          if (row.ok && i === 0) {
            drawSoftAura(ctx, badgeX, ry, 24 * s, 24 * s, ra * 0.75, 'coral');
          }

          ctx.save();
          ctx.globalAlpha = ra * dim;
          ctx.shadowColor = C.shadow;
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 3;
          ctx.fillStyle = row.badgeBg;
          ctx.beginPath();
          ctx.arc(badgeX, ry, badgeR, 0, Math.PI * 2);
          ctx.fill();

          if (markP > 0.02) {
            ctx.shadowColor = 'transparent';
            ctx.strokeStyle = row.markCol;
            ctx.lineWidth = 2.3 * s;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            if (row.ok) {
              ctx.moveTo(badgeX - 4.5 * s, ry + 0.3 * s);
              ctx.lineTo(badgeX - 1.2 * s, ry + 3.6 * s);
              ctx.lineTo(badgeX + 4.8 * s, ry - 3.4 * s);
            } else {
              const d = 3.8 * s;
              ctx.moveTo(badgeX - d, ry - d);
              ctx.lineTo(badgeX + d, ry + d);
              ctx.moveTo(badgeX + d, ry - d);
              ctx.lineTo(badgeX - d, ry + d);
            }
            ctx.stroke();
          }
          ctx.restore();

          const textX = badgeX - 20 * s;
          const textY = ry + 6 * s;
          const maxTextW = b.W - 84 * s;

          if (row.ok) {
            drawDisplay(ctx, row.text, textX, textY, 17 * s, C.cream, 'right', ra, maxTextW);
          } else {
            drawSub(ctx, row.text, textX, textY, 16 * s, C.creamMuted, 'right', ra * dim, maxTextW);
            if (strikeP > 0.01) {
              ctx.save();
              ctx.font = `600 ${16 * s}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
              const measured = Math.min(maxTextW, ctx.measureText(row.text).width);
              const lineY = ry + 0.5 * s;
              ctx.globalAlpha = ra * 0.92;
              ctx.shadowColor = C.coralGlow;
              ctx.shadowBlur = 8;
              ctx.strokeStyle = C.coral;
              ctx.lineWidth = 2.2 * s;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(textX + 3 * s, lineY);
              ctx.lineTo(textX - measured * strikeP - 3 * s, lineY);
              ctx.stroke();
              ctx.restore();
            }
          }
        });
      },
    },

    // ---------------------------------------------------------------------
    // 13. 3 FLOATING CIRCULAR NODES
    // ---------------------------------------------------------------------
    {
      id: 'ov13-three-nodes',
      num: '13',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'مدخل ← ذكاء ← نتيجة',
      titleEn: '3 Floating Circular Nodes',
      useCase: 'توضيح مسار المعالجة الذكية عبر 3 دوائر زجاجية عائمة متصلة بأسهم مرجانية متحركة.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 122);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        const cy = y + 60 * s;
        const nodes = [
          { label: 'مدخل', cx: b.R - 42 * s, r: 34 * s, delay: 0.20, isMid: false },
          { label: 'ذكاء', cx: b.CX, r: 40 * s, delay: 0.78, isMid: true },
          { label: 'نتيجة', cx: b.L + 42 * s, r: 34 * s, delay: 1.36, isMid: false },
        ];

        // Animated glowing Coral arrows (RTL)
        for (let i = 0; i < 2; i++) {
          const arrowDelay = 0.50 + i * 0.58;
          const ap = easeOutCubic(invLerp(arrowDelay, arrowDelay + 0.38, t));
          if (ap <= 0.01) continue;

          const xStart = nodes[i].cx - nodes[i].r - 6 * s;
          const xEnd = nodes[i + 1].cx + nodes[i + 1].r + 7 * s;
          const curX = lerp(xStart, xEnd, ap);

          drawLine(ctx, xStart, cy, curX, cy, C.coral, 2.4 * s, a * 0.95, C.coralGlow, 10 * s);
          if (ap > 0.72) {
            drawChevronLeft(ctx, curX + 2 * s, cy, 6 * s, C.coral, a * invLerp(0.72, 1, ap));
          }

          if (t > arrowDelay + 0.42) {
            const loopP = ((t - (arrowDelay + 0.42)) * 1.1) % 1;
            const px = lerp(xStart, xEnd, loopP);
            const pa = Math.sin(loopP * Math.PI);
            drawDot(ctx, px, cy, 3.2 * s, C.cream, a * pa, C.coralGlow, 10 * s);
          }
        }

        // 3 free-floating circular glass discs
        nodes.forEach(nd => {
          const p = easeOutBack(invLerp(nd.delay, nd.delay + 0.44, t), 1.25);
          const na = a * clamp(p, 0, 1);
          if (na <= 0.005) return;

          const sc = lerp(0.75, 1, clamp(p, 0, 1.06));
          if (nd.isMid) {
            const pulse = 0.5 + 0.5 * Math.sin((t - 1.1) * 4.0);
            drawSoftAura(ctx, nd.cx, cy, (56 + 6 * pulse) * s, (56 + 6 * pulse) * s, na, 'coral');
          }

          ctx.save();
          ctx.translate(nd.cx, cy);
          ctx.scale(sc, sc);
          ctx.translate(-nd.cx, -cy);

          drawDisc(ctx, nd.cx, cy, nd.r, na);

          // Crisp rim (middle node ringed in Coral)
          ctx.save();
          ctx.globalAlpha = na;
          ctx.strokeStyle = nd.isMid ? C.coral : C.line;
          ctx.lineWidth = (nd.isMid ? 2.6 : 1.3) * s;
          if (nd.isMid) {
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 14 * s;
          }
          ctx.beginPath();
          ctx.arc(nd.cx, cy, nd.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          drawDisplay(
            ctx,
            nd.label,
            nd.cx,
            cy + 6 * s,
            (nd.isMid ? 17 : 15) * s,
            nd.isMid ? C.coral : C.cream,
            'center',
            na,
            nd.r * 1.65
          );
          ctx.restore();
        });
      },
    },

    // ---------------------------------------------------------------------
    // 14. OPEN-AIR HORIZONTAL LINE
    // ---------------------------------------------------------------------
    {
      id: 'ov14-bare-timeline',
      num: '14',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'الخط الزمني العائم',
      titleEn: 'Open-Air Horizontal Timeline',
      useCase: 'استعراض 4 محطات زمنية من 2023 إلى 2026 فوق خط أفقي رفيع عائم مباشرة في الهواء الطلق.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 120);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        const lineY = y + 60 * s;
        const trackR = b.R - 22 * s;
        const trackL = b.L + 22 * s;

        drawSoftAura(ctx, b.CX, lineY, 168 * s, 46 * s, a * 0.85, 'navy');

        // Bare horizontal Cream hairline drawing RTL
        const lineP = easeInOutCubic(invLerp(0.24, 1.90, t));
        const curX = lerp(trackR, trackL, lineP);

        drawLine(ctx, trackR, lineY, trackL, lineY, C.line, 1.6 * s, a * 0.55);
        if (lineP > 0.01) {
          drawLine(ctx, trackR, lineY, curX, lineY, C.cream, 2.4 * s, a * 0.95);
        }

        const years = [
          { yr: '2023', above: true, isCoral: false },
          { yr: '2024', above: false, isCoral: false },
          { yr: '2025', above: true, isCoral: false },
          { yr: '2026', above: false, isCoral: true },
        ];

        years.forEach((item, i) => {
          const frac = i / 3;
          const dx = lerp(trackR, trackL, frac);
          const triggerT = lerp(0.30, 1.80, frac);
          const dp = easeOutBack(invLerp(triggerT, triggerT + 0.36, t), 1.3);
          const da = a * clamp(dp, 0, 1);
          if (da <= 0.005) return;

          const sc = lerp(0.4, 1, clamp(dp, 0, 1.08));
          if (item.isCoral) {
            const pulse = 0.5 + 0.5 * Math.sin((t - 1.9) * 4.2);
            drawSoftAura(ctx, dx, lineY, (22 + 5 * pulse) * s, (22 + 5 * pulse) * s, da, 'coral');
            drawDot(ctx, dx, lineY, 8 * s * sc, C.coral, da, C.coralGlow, 14 * s);
            drawDot(ctx, dx, lineY, 2.8 * s * sc, C.cream, da);
          } else {
            drawDot(ctx, dx, lineY, 6 * s * sc, C.cream, da, 'rgba(244, 237, 224, 0.5)', 10 * s);
            drawDot(ctx, dx, lineY, 2.4 * s * sc, C.navy, da);
          }

          const labelY = item.above ? lineY - 18 * s : lineY + 30 * s;
          if (item.isCoral) {
            drawDisplay(ctx, item.yr, dx, labelY, 17 * s, C.coral, 'center', da, 64 * s);
          } else {
            drawSub(ctx, item.yr, dx, labelY, 14 * s, C.cream, 'center', da * 0.95, 60 * s);
          }
        });
      },
    },

    // ---------------------------------------------------------------------
    // 15. OPEN-AIR MINI TREE
    // ---------------------------------------------------------------------
    {
      id: 'ov15-branch-tree',
      num: '15',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'شجرة التفويض العائمة',
      titleEn: 'Open-Air Mini Tree',
      useCase: 'بيان تفويض المهام من المنسّق إلى 3 مهام مستقلة عبر خطوط متعامدة حرة دون أي صندوق خارجي.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 130);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        drawSoftAura(ctx, b.CX, y + 64 * s, 155 * s, 58 * s, a * 0.55, 'navy');

        const topY = y + 22 * s;
        const topH = 32 * s;
        const topP = easeOutBack(invLerp(0.16, 0.56, t), 1.25);
        const topA = a * clamp(topP, 0, 1);

        if (topA > 0.005) {
          drawSoftAura(ctx, b.CX, topY, 64 * s, 26 * s, topA * 0.85, 'coral');
          const sc = lerp(0.8, 1, clamp(topP, 0, 1.05));
          ctx.save();
          ctx.translate(b.CX, topY);
          ctx.scale(sc, sc);
          ctx.translate(-b.CX, -topY);
          drawPill(ctx, 'المنسّق', b.CX, topY, topH, C.coral, C.navy, topA, s, 96);
          ctx.restore();
        }

        // 3 independent floating bottom pills (RTL)
        const subY = y + 100 * s;
        const subH = 32 * s;
        const subCenters = [b.R - 46 * s, b.CX, b.L + 46 * s];
        const stemStartY = topY + topH * 0.5 + 2 * s;
        const busY = y + 60 * s;
        const stemEndY = subY - subH * 0.5 - 2 * s;

        const stemP = easeOutCubic(invLerp(0.45, 0.80, t));
        const busP = easeOutCubic(invLerp(0.72, 1.12, t));
        const dropP = easeOutCubic(invLerp(1.02, 1.36, t));

        ctx.save();
        ctx.globalAlpha = a * 0.92;
        ctx.shadowColor = C.shadow;
        ctx.shadowBlur = 6;
        ctx.strokeStyle = C.creamMuted;
        ctx.lineWidth = 1.9 * s;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (stemP > 0.01) {
          ctx.beginPath();
          ctx.moveTo(b.CX, stemStartY);
          ctx.lineTo(b.CX, lerp(stemStartY, busY, stemP));
          ctx.stroke();
        }
        if (busP > 0.01) {
          const halfSpan = (subCenters[0] - subCenters[2]) * 0.5 * busP;
          ctx.beginPath();
          ctx.moveTo(b.CX - halfSpan, busY);
          ctx.lineTo(b.CX + halfSpan, busY);
          ctx.stroke();
        }
        if (dropP > 0.01) {
          subCenters.forEach(cx => {
            ctx.beginPath();
            ctx.moveTo(cx, busY);
            ctx.lineTo(cx, lerp(busY, stemEndY, dropP));
            ctx.stroke();
          });
        }
        ctx.restore();

        // Flowing Coral pulse signals down the tree
        if (t > 1.50) {
          const lp = ((t - 1.50) * 0.9) % 1;
          if (lp < 0.3) {
            const py = lerp(stemStartY, busY, lp / 0.3);
            drawDot(ctx, b.CX, py, 3 * s, C.coral, a, C.coralGlow, 8 * s);
          } else if (lp < 0.7) {
            const hp = (lp - 0.3) / 0.4;
            drawDot(ctx, lerp(b.CX, subCenters[0], hp), busY, 2.8 * s, C.coral, a, C.coralGlow, 8 * s);
            drawDot(ctx, lerp(b.CX, subCenters[2], hp), busY, 2.8 * s, C.coral, a, C.coralGlow, 8 * s);
          } else {
            const vp = (lp - 0.7) / 0.3;
            const py = lerp(busY, stemEndY, vp);
            const pa = a * (1 - vp * 0.5);
            subCenters.forEach(cx => {
              drawDot(ctx, cx, py, 2.8 * s, C.coral, pa, C.coralGlow, 8 * s);
            });
          }
        }

        const agents = [
          { label: 'بحث', delay: 1.15 },
          { label: 'كتابة', delay: 1.29 },
          { label: 'مراجعة', delay: 1.43 },
        ];

        agents.forEach((ag, i) => {
          const p = easeOutBack(invLerp(ag.delay, ag.delay + 0.38, t), 1.22);
          const aa = a * clamp(p, 0, 1);
          if (aa <= 0.005) return;

          const cx = subCenters[i];
          const sc = lerp(0.78, 1, clamp(p, 0, 1.05));
          ctx.save();
          ctx.translate(cx, subY);
          ctx.scale(sc, sc);
          ctx.translate(-cx, -subY);
          drawPill(ctx, ag.label, cx, subY, subH, C.overlayGlass, C.cream, aa, s, 76);
          ctx.restore();
        });
      },
    },

    // ---------------------------------------------------------------------
    // 16. DIAMOND + TWO WINGS
    // ---------------------------------------------------------------------
    {
      id: 'ov16-diamond-split',
      num: '16',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'قرار سريع',
      titleEn: 'Diamond + Two Wings',
      useCase: 'تفريع قرار فوري من نقطة معين مرجانية وسط الشاشة إلى مسارين عائمين يميناً ويساراً.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 118);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        const cy = y + 58 * s;
        const dHalf = 22 * s;
        const wingW = 102 * s;
        const wingH = 38 * s;
        const rightCX = b.R - wingW * 0.5;
        const leftCX = b.L + wingW * 0.5;

        // Animated lines splitting right & left from diamond
        const lineP = easeOutCubic(invLerp(0.42, 0.88, t));
        if (lineP > 0.01) {
          const rStart = b.CX + dHalf + 2 * s;
          const rEnd = rightCX - wingW * 0.5 - 3 * s;
          drawLine(ctx, rStart, cy, lerp(rStart, rEnd, lineP), cy, C.coral, 2.2 * s, a * 0.95, C.coralGlow, 8 * s);

          const lStart = b.CX - dHalf - 2 * s;
          const lEnd = leftCX + wingW * 0.5 + 3 * s;
          drawLine(ctx, lStart, cy, lerp(lStart, lEnd, lineP), cy, C.creamMuted, 2 * s, a * 0.85);
        }

        // Right floating wing pill: نعم: عميق (Coral accent)
        const rP = easeOutBack(invLerp(0.75, 1.18, t), 1.2);
        const rA = a * clamp(rP, 0, 1);
        if (rA > 0.005) {
          const sc = lerp(0.8, 1, clamp(rP, 0, 1.05));
          const pulse = 0.5 + 0.5 * Math.sin((t - 1.3) * 4.0);
          ctx.save();
          ctx.translate(rightCX, cy);
          ctx.scale(sc, sc);
          ctx.translate(-rightCX, -cy);
          drawWingPill(ctx, rightCX, cy, wingW, wingH, C.overlayGlass, C.coral, rA, C.coralGlow, (10 + 5 * pulse) * s);
          drawDisplay(ctx, 'نعم: عميق', rightCX, cy + 5 * s, 14 * s, C.coral, 'center', rA, wingW - 16 * s);
          ctx.restore();
        }

        // Left floating wing pill: لا: سريع (Slate/Navy glass)
        const lP = easeOutBack(invLerp(0.92, 1.35, t), 1.18);
        const lA = a * clamp(lP, 0, 1);
        if (lA > 0.005) {
          const sc = lerp(0.8, 1, clamp(lP, 0, 1.05));
          ctx.save();
          ctx.translate(leftCX, cy);
          ctx.scale(sc, sc);
          ctx.translate(-leftCX, -cy);
          drawWingPill(ctx, leftCX, cy, wingW, wingH, C.overlayGlass, C.line, lA);
          drawSub(ctx, 'لا: سريع', leftCX, cy + 5 * s, 14 * s, C.cream, 'center', lA, wingW - 16 * s);
          ctx.restore();
        }

        // Center rotated Coral diamond ("؟")
        const dP = easeOutBack(invLerp(0.16, 0.58, t), 1.3);
        const dA = a * clamp(dP, 0, 1);
        if (dA > 0.005) {
          const sc = lerp(0.55, 1, clamp(dP, 0, 1.08));
          drawSoftAura(ctx, b.CX, cy, 40 * s, 40 * s, dA * 0.9, 'coral');

          ctx.save();
          ctx.globalAlpha = dA;
          ctx.translate(b.CX, cy);
          ctx.scale(sc, sc);
          ctx.rotate(Math.PI * 0.25);
          ctx.shadowColor = C.coralGlow;
          ctx.shadowBlur = 16 * s;
          ctx.fillStyle = C.coral;
          const side = dHalf * 1.414;
          ctx.beginPath();
          ctx.roundRect(-side * 0.5, -side * 0.5, side, side, 6 * s);
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, '؟', b.CX, cy + 7 * s, 21 * s, C.navy, 'center', dA, 28 * s);
        }
      },
    },

    // ---------------------------------------------------------------------
    // 17. PURE CIRCULAR LOOP
    // ---------------------------------------------------------------------
    {
      id: 'ov17-flywheel-ring',
      num: '17',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'دائرة التحسين',
      titleEn: 'Pure Circular Loop',
      useCase: 'تمثيل دورة التحسين المستمر عبر حلقة زجاجية عائمة بأسهم دائرية ومراحل حرة في الهواء الطلق.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 126);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        const ringCX = b.L + 58 * s;
        const ringCY = y + 62 * s;
        const discR = 48 * s;
        const loopR = 31 * s;

        const discP = easeOutBack(invLerp(0.15, 0.58, t), 1.18);
        const da = a * clamp(discP, 0, 1);

        if (da > 0.005) {
          drawDisc(ctx, ringCX, ringCY, discR, da);
        }

        const activeIdx = Math.floor(clamp((t - 0.35) / 1.15, 0, 2.99));
        const orbitAngle = -Math.PI * 0.5 + t * 2.15;

        // 3 curved arrows forming the circular loop
        const segGap = 0.34;
        const segSpan = (Math.PI * 2) / 3 - segGap;
        const arcDrawP = easeOutCubic(invLerp(0.24, 0.85, t));

        ctx.save();
        ctx.globalAlpha = da;
        for (let i = 0; i < 3; i++) {
          const startA = -Math.PI * 0.5 + i * ((Math.PI * 2) / 3) + segGap * 0.5;
          const endA = startA + segSpan * arcDrawP;
          const isActive = i === activeIdx;

          ctx.strokeStyle = isActive ? C.coral : C.creamMuted;
          ctx.lineWidth = (isActive ? 3.2 : 2.2) * s;
          ctx.lineCap = 'round';
          ctx.shadowColor = isActive ? C.coralGlow : 'transparent';
          ctx.shadowBlur = isActive ? 10 * s : 0;
          ctx.beginPath();
          ctx.arc(ringCX, ringCY, loopR, startA, endA);
          ctx.stroke();

          if (arcDrawP > 0.7) {
            const ax = ringCX + Math.cos(endA) * loopR;
            const ay = ringCY + Math.sin(endA) * loopR;
            const tang = endA + Math.PI * 0.5;
            const headLen = 5.5 * s;
            ctx.fillStyle = isActive ? C.coral : C.creamMuted;
            ctx.beginPath();
            ctx.moveTo(ax + Math.cos(tang) * 2 * s, ay + Math.sin(tang) * 2 * s);
            ctx.lineTo(ax - Math.cos(tang - 0.55) * headLen, ay - Math.sin(tang - 0.55) * headLen);
            ctx.lineTo(ax - Math.cos(tang + 0.55) * headLen, ay - Math.sin(tang + 0.55) * headLen);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Orbiting Coral dot
        if (arcDrawP > 0.25) {
          const dotX = ringCX + Math.cos(orbitAngle) * loopR;
          const dotY = ringCY + Math.sin(orbitAngle) * loopR;
          drawDot(ctx, dotX, dotY, 5.2 * s, C.coral, da, C.coralGlow, 12 * s);
          drawDot(ctx, dotX, dotY, 2 * s, C.cream, da);
        }
        ctx.restore();

        drawDisplay(ctx, `0${activeIdx + 1}`, ringCX, ringCY + 6 * s, 16 * s, C.cream, 'center', da, 38 * s);

        // Right side: bare floating Arabic step labels over subtle aura
        const rightAreaX = b.R - 10 * s;
        const rightMaxW = b.W - 122 * s;
        drawSoftAura(ctx, b.R - 80 * s, ringCY, 102 * s, 56 * s, a * 0.9, 'navy');

        const steps = ['خطّط', 'نفّذ', 'طوّر'];
        steps.forEach((lbl, i) => {
          const sp = easeOutBack(invLerp(0.28 + i * 0.18, 0.68 + i * 0.18, t), 1.15);
          const sa = a * clamp(sp, 0, 1);
          if (sa <= 0.005) return;

          const sy = y + 32 * s + i * 33 * s;
          const isActive = i === activeIdx;
          const dotX = rightAreaX - 6 * s;

          if (isActive) {
            drawSoftAura(ctx, dotX, sy - 5 * s, 18 * s, 14 * s, sa * 0.85, 'coral');
          }
          drawDot(
            ctx,
            dotX,
            sy - 5 * s,
            (isActive ? 4.5 : 3) * s,
            isActive ? C.coral : C.slate,
            sa,
            isActive ? C.coralGlow : null,
            isActive ? 10 * s : 0
          );

          if (isActive) {
            drawDisplay(ctx, lbl, dotX - 14 * s, sy, 18.5 * s, C.coral, 'right', sa, rightMaxW - 22 * s);
          } else {
            drawSub(ctx, lbl, dotX - 14 * s, sy, 16 * s, C.creamMuted, 'right', sa * 0.88, rightMaxW - 22 * s);
          }
        });

        drawSub(ctx, 'خطّط · نفّذ · طوّر', rightAreaX, y + 122 * s, 11.5 * s, C.creamMuted, 'right', a * 0.72, rightMaxW);
      },
    },

    // ---------------------------------------------------------------------
    // 18. TWO BARE RACING LINES
    // ---------------------------------------------------------------------
    {
      id: 'ov18-bare-race',
      num: '18',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'التوازي مقابل التسلسل',
      titleEn: 'Two Bare Racing Lines',
      useCase: 'مقارنة سرعة التوازي مقابل التسلسل عبر خطي تقدم رفيعين يتسابقان مباشرة فوق الفيديو.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 118);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        drawSoftAura(ctx, b.CX, y + 58 * s, 166 * s, 54 * s, a * 0.9, 'navy');

        const labelW = 58 * s;
        const timeW = 42 * s;
        const trackR = b.R - labelW - 10 * s;
        const trackL = b.L + timeW + 10 * s;

        // Top Racing Line: متوازي 5ث (glowing Coral)
        const parY = y + 36 * s;
        const parP = easeOutQuart(invLerp(0.38, 1.42, t));
        const parDone = easeOutBack(invLerp(1.26, 1.62, t), 1.2);
        const parCurX = lerp(trackR, trackL, parP);

        drawDisplay(ctx, 'متوازي', b.R, parY + 5 * s, 15.5 * s, C.coral, 'right', a, labelW);
        drawLine(ctx, trackR, parY, trackL, parY, C.line, 2 * s, a * 0.45);
        if (parP > 0.01) {
          drawLine(ctx, trackR, parY, parCurX, parY, C.coral, 4.4 * s, a, C.coralGlow, 14 * s);
          drawDot(ctx, parCurX, parY, 4.6 * s, C.cream, a, C.coralGlow, 12 * s);
        }
        drawDisplay(ctx, '5ث', b.L, parY + 5 * s, 16 * s, C.coral, 'left', a * clamp(0.45 + 0.55 * parDone, 0, 1), timeW);

        // Bottom Racing Line: متسلسل 15ث (Slate)
        const seqY = y + 84 * s;
        const seqP = easeInOutCubic(invLerp(0.38, 3.35, t));
        const seqCurX = lerp(trackR, trackL, seqP);

        drawSub(ctx, 'متسلسل', b.R, seqY + 5 * s, 14.5 * s, C.creamMuted, 'right', a * 0.95, labelW);
        drawLine(ctx, trackR, seqY, trackL, seqY, C.line, 2 * s, a * 0.35);
        if (seqP > 0.01) {
          drawLine(ctx, trackR, seqY, seqCurX, seqY, C.slate, 4.2 * s, a * 0.95);
          drawDot(ctx, seqCurX, seqY, 3.6 * s, C.creamMuted, a * 0.9);
        }
        drawSub(ctx, '15ث', b.L, seqY + 5 * s, 14 * s, C.creamMuted, 'left', a * 0.85, timeW);
      },
    },

    // ---------------------------------------------------------------------
    // 19. OPEN-AIR FUNNEL SILHOUETTE
    // ---------------------------------------------------------------------
    {
      id: 'ov19-open-funnel',
      num: '19',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'قمع تصفية الأفكار',
      titleEn: 'Open-Air Funnel Silhouette',
      useCase: 'تصوير تصفية 100 فكرة إلى 3 أفكار رابحة عبر مجسم قمع أفقي شفاف عائم بدون أي إطار مستطيل.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 122);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        const cy = y + 60 * s;
        const mouthX = b.R - 64 * s;
        const spoutX = b.L + 66 * s;
        const mouthHalf = 42 * s;
        const spoutHalf = 11 * s;

        const funnelP = easeOutCubic(invLerp(0.16, 0.74, t));
        if (funnelP > 0.02) {
          const curSpoutX = lerp(mouthX, spoutX, funnelP);
          const curHalf = lerp(mouthHalf, spoutHalf, funnelP);

          drawSoftAura(ctx, spoutX - 24 * s, cy, 46 * s, 32 * s, a * funnelP * 0.85, 'coral');

          ctx.save();
          ctx.globalAlpha = a * 0.92;
          ctx.shadowColor = C.shadow;
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 6;

          ctx.beginPath();
          ctx.moveTo(mouthX, cy - mouthHalf);
          ctx.bezierCurveTo(
            lerp(mouthX, curSpoutX, 0.45), cy - mouthHalf * 0.92,
            lerp(mouthX, curSpoutX, 0.65), cy - curHalf * 1.15,
            curSpoutX, cy - curHalf
          );
          ctx.lineTo(curSpoutX, cy + curHalf);
          ctx.bezierCurveTo(
            lerp(mouthX, curSpoutX, 0.65), cy + curHalf * 1.15,
            lerp(mouthX, curSpoutX, 0.45), cy + mouthHalf * 0.92,
            mouthX, cy + mouthHalf
          );
          ctx.closePath();

          const fg = ctx.createLinearGradient(mouthX, cy, curSpoutX, cy);
          fg.addColorStop(0, 'rgba(20, 33, 61, 0.72)');
          fg.addColorStop(0.62, 'rgba(58, 80, 107, 0.56)');
          fg.addColorStop(1, 'rgba(255, 107, 91, 0.34)');
          ctx.fillStyle = fg;
          ctx.fill();

          ctx.shadowColor = 'transparent';
          const sg = ctx.createLinearGradient(mouthX, cy, curSpoutX, cy);
          sg.addColorStop(0, C.line);
          sg.addColorStop(0.65, C.creamMuted);
          sg.addColorStop(1, C.coral);
          ctx.strokeStyle = sg;
          ctx.lineWidth = 1.8 * s;
          ctx.stroke();
          ctx.restore();
        }

        // Smooth glowing particles squeezing RTL through the funnel
        const particleCount = 10;
        for (let i = 0; i < particleCount; i++) {
          const phase = ((t * 0.58 + i / particleCount) % 1);
          const fade = Math.sin(phase * Math.PI);
          if (fade <= 0.05 || t < 0.45) continue;

          const px = lerp(mouthX + 4 * s, spoutX - 4 * s, phase);
          const lane = Math.sin(i * 2.37) * 0.76;
          const halfAtP = lerp(mouthHalf, spoutHalf, Math.pow(phase, 0.85));
          const py = cy + lane * halfAtP * (1 - phase * 0.35);
          const isCoral = phase > 0.62;
          const r = lerp(3.4, 2.5, phase) * s;

          drawDot(
            ctx,
            px,
            py,
            r,
            isCoral ? C.coral : C.cream,
            a * fade * 0.92,
            isCoral ? C.coralGlow : null,
            isCoral ? 9 * s : 0
          );
        }

        // Right open-air label: 100 فكرة
        const rA = a * easeOutCubic(invLerp(0.22, 0.62, t));
        drawSoftAura(ctx, b.R - 24 * s, cy, 42 * s, 30 * s, rA * 0.85, 'navy');
        drawDisplay(ctx, '100', b.R, cy - 2 * s, 22 * s, C.cream, 'right', rA, 58 * s);
        drawSub(ctx, 'فكرة', b.R, cy + 17 * s, 13.5 * s, C.creamMuted, 'right', rA, 58 * s);

        // Left open-air Coral result: 3 رابحة
        const lP = easeOutBack(invLerp(0.95, 1.40, t), 1.25);
        const lA = a * clamp(lP, 0, 1);
        drawDisplay(ctx, '3', b.L, cy - 2 * s, 25 * s, C.coral, 'left', lA, 56 * s);
        drawDisplay(ctx, 'رابحة', b.L, cy + 18 * s, 14 * s, C.coral, 'left', lA, 56 * s);
      },
    },

    // ---------------------------------------------------------------------
    // 20. FLOATING FORMULA CHIPS
    // ---------------------------------------------------------------------
    {
      id: 'ov20-equation-pills',
      num: '20',
      cat: CAT,
      catLabel: CAT_LABEL,
      titleAr: 'معادلة النتيجة',
      titleEn: 'Floating Formula Chips',
      useCase: 'اختصار أي معادلة نجاح في 3 كبسولات عائمة تترابط بعلامتي جمع ومساواة مرجانيتين.',
      is3D: false,
      duration: DUR,
      render(ctx, w, h, t, anchorY) {
        const b = box(w, h, anchorY, 114);
        const s = b.s;
        const e = env(t, DUR, s);
        const a = e.alpha;
        if (a <= 0.005) return;
        const y = b.Y + e.dy;

        const cy = y + 56 * s;
        const pillH = 38 * s;

        // RTL layout: [وضوح] + [نظام] = [نتيجة]
        const x1 = b.R - 42 * s;
        const xPlus = b.R - 97 * s;
        const x2 = b.CX + 2 * s;
        const xEq = b.L + 100 * s;
        const xRes = b.L + 44 * s;

        // Pill 1: وضوح
        const p1 = easeOutBack(invLerp(0.18, 0.56, t), 1.22);
        const a1 = a * clamp(p1, 0, 1);
        if (a1 > 0.005) {
          const sc = lerp(0.75, 1, clamp(p1, 0, 1.06));
          ctx.save();
          ctx.translate(x1, cy);
          ctx.scale(sc, sc);
          ctx.translate(-x1, -cy);
          drawPill(ctx, 'وضوح', x1, cy, pillH, C.overlayGlass, C.cream, a1, s, 74);
          ctx.restore();
        }

        // Bare Coral '+'
        const pPlus = easeOutBack(invLerp(0.46, 0.78, t), 1.3);
        const aPlus = a * clamp(pPlus, 0, 1);
        drawDisplay(ctx, '+', xPlus, cy + 7 * s, 23 * s, C.coral, 'center', aPlus, 24 * s);

        // Pill 2: نظام
        const p2 = easeOutBack(invLerp(0.68, 1.06, t), 1.22);
        const a2 = a * clamp(p2, 0, 1);
        if (a2 > 0.005) {
          const sc = lerp(0.75, 1, clamp(p2, 0, 1.06));
          ctx.save();
          ctx.translate(x2, cy);
          ctx.scale(sc, sc);
          ctx.translate(-x2, -cy);
          drawPill(ctx, 'نظام', x2, cy, pillH, C.overlayGlass, C.cream, a2, s, 74);
          ctx.restore();
        }

        // Bare Coral '='
        const pEq = easeOutBack(invLerp(0.96, 1.28, t), 1.3);
        const aEq = a * clamp(pEq, 0, 1);
        drawDisplay(ctx, '=', xEq, cy + 7 * s, 23 * s, C.coral, 'center', aEq, 24 * s);

        // Pill 3: Glowing Coral result 'نتيجة'
        const pRes = easeOutBack(invLerp(1.20, 1.62, t), 1.3);
        const aRes = a * clamp(pRes, 0, 1);
        if (aRes > 0.005) {
          const pulse = 0.5 + 0.5 * Math.sin((t - 1.7) * 4.2);
          drawSoftAura(ctx, xRes, cy, (56 + 7 * pulse) * s, 28 * s, aRes, 'coral');

          const sc = lerp(0.72, 1, clamp(pRes, 0, 1.08));
          ctx.save();
          ctx.translate(xRes, cy);
          ctx.scale(sc, sc);
          ctx.translate(-xRes, -cy);
          drawPill(ctx, 'نتيجة', xRes, cy, pillH + 2 * s, C.coral, C.navy, aRes, s, 80);
          ctx.restore();
        }
      },
    },
  ]);
})();
