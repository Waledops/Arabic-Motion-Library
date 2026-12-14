// =========================================================================
//  PACK 2 — Systems & Flows (Templates 11–20)
//  Category: 'systems' ('أنظمة وتدفقات')
//  Strict Brand Dark Design System — 9:16 Arabic RTL
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack, easeGravityDrop,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
  } = window.MG;

  // Shared helper: soft coral pill/card with optional inner top highlight
  function drawCoralCard(ctx, x, y, cw, ch, alpha = 1, radius = 20, s = 1) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.shadowColor = C.coralGlow;
    ctx.shadowBlur = 22 * s;
    const g = ctx.createLinearGradient(x, y, x, y + ch);
    g.addColorStop(0, '#FF7B6D');
    g.addColorStop(1, '#E25344');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, radius);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Soft inner top sheen
    const sheen = ctx.createLinearGradient(x, y, x, y + ch);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    sheen.addColorStop(0.32, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fill();
    ctx.restore();
  }

  // Shared helper: glowing coral dot
  function drawGlowDot(ctx, x, y, r, color = C.coral, glow = C.coralGlow, alpha = 1) {
    if (alpha <= 0.005 || r <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 3.1);
    halo.addColorStop(0, glow);
    halo.addColorStop(1, 'rgba(255, 107, 91, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Shared helper: evaluate point on quadratic/linear polyline for traveling pulses
  function samplePolyline(pts, p) {
    const u = clamp(p, 0, 1);
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push(len);
      total += len;
    }
    if (total <= 0.001) return pts[0];
    let target = u * total;
    for (let i = 0; i < segs.length; i++) {
      if (target <= segs[i] || i === segs.length - 1) {
        const local = segs[i] > 0 ? target / segs[i] : 0;
        return [
          lerp(pts[i][0], pts[i + 1][0], local),
          lerp(pts[i][1], pts[i + 1][1], local),
        ];
      }
      target -= segs[i];
    }
    return pts[pts.length - 1];
  }

  // Draw partial polyline by normalized progress [0..1]
  function strokePolylineProgress(ctx, pts, progress, color, width, alpha = 1) {
    const u = clamp(progress, 0, 1);
    if (u <= 0.005 || alpha <= 0.005) return;
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push(len);
      total += len;
    }
    let rem = u * total;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < segs.length; i++) {
      if (rem <= 0) break;
      if (rem >= segs[i]) {
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
        rem -= segs[i];
      } else {
        const f = segs[i] > 0 ? rem / segs[i] : 0;
        ctx.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f));
        rem = 0;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  MG.register([
    // =====================================================================
    // 11. delegation-tree — هيكل التفويض الذكي
    // =====================================================================
    {
      id: 'delegation-tree',
      num: 11,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'هيكل التفويض الذكي',
      titleEn: 'Orchestrator → Sub-Agents Tree',
      useCase: 'شرح توزيع المهام من المنسّق الذكي إلى وكلاء متخصصين',
      is3D: false,
      duration: 5.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.38);
        const L = layout(w, h);
        const { s, L: left, R, W, CX, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'هيكل التفويض الذكي',
          'منسّق مركزي يوزّع المهام على الوكلاء',
          t
        );

        const maxY = H * 0.825;
        const stageTop = topY + 12 * s;
        const stageH = maxY - stageTop;

        // Root orchestrator card (Coral)
        const rootW = W * 0.72;
        const rootH = Math.min(76 * s, stageH * 0.24);
        const rootX = CX - rootW * 0.5;
        const rootY = stageTop;
        const rootP = easeOutBack(invLerp(0.35, 1.05, t), 1.15);
        const rootA = easeOutCubic(invLerp(0.35, 0.85, t));

        ctx.save();
        const rScale = lerp(0.88, 1, rootP);
        ctx.translate(CX, rootY + rootH * 0.5);
        ctx.scale(rScale, rScale);
        ctx.translate(-CX, -(rootY + rootH * 0.5));
        drawCoralCard(ctx, rootX, rootY, rootW, rootH, rootA, 18 * s, s);
        drawSub(ctx, 'Opus 5.5', CX, rootY + rootH * 0.38, 14 * s, 'rgba(255,255,255,0.88)', 'center', rootA);
        drawDisplay(ctx, 'المنسّق', CX, rootY + rootH * 0.78, 23 * s, '#FFFFFF', 'center', rootA);
        ctx.restore();

        // 3 symmetrical Sub-Agent cards spanning full width L.W (RTL order: بحث right, كتابة center, مراجعة left)
        const gap = 10 * s;
        const cardW = (W - gap * 2) / 3;
        const stemH = stageH * 0.20;
        const cardsY = rootY + rootH + stemH;
        const cardsH = maxY - cardsY;

        const agents = [
          { title: 'بحث', sub: 'جمع المصادر', step: '٠١', delay: 1.55, x: R - cardW },
          { title: 'كتابة', sub: 'صياغة النص', step: '٠٢', delay: 1.80, x: CX - cardW * 0.5 },
          { title: 'مراجعة', sub: 'تدقيق الجودة', step: '٠٣', delay: 2.05, x: left },
        ];

        const busY = rootY + rootH + stemH * 0.48;
        const trunkStart = [CX, rootY + rootH + 2 * s];
        const stemDraw = easeInOutCubic(invLerp(0.95, 1.9, t));

        // Orthogonal stems
        agents.forEach((ag, idx) => {
          const cx = ag.x + cardW * 0.5;
          const pts = [
            trunkStart,
            [CX, busY],
            [cx, busY],
            [cx, cardsY - 2 * s],
          ];
          strokePolylineProgress(ctx, pts, stemDraw, C.line, 2.2 * s, 0.85);

          // Active coral pulse traveling down each stem
          const pulseCycle = ((t - 1.5 - idx * 0.28) % 2.6) / 1.3;
          if (t > 1.5 + idx * 0.28 && pulseCycle >= 0 && pulseCycle <= 1) {
            const pPt = samplePolyline(pts, easeInOutCubic(pulseCycle));
            drawGlowDot(ctx, pPt[0], pPt[1], 3.8 * s, C.coral, C.coralGlow, 1);
          }
        });

        // Subtle joint dot at T-junction
        if (stemDraw > 0.35) {
          drawGlowDot(ctx, CX, busY, 3.2 * s, C.cream, 'rgba(244,237,224,0.28)', easeOutCubic(invLerp(0.35, 0.65, stemDraw)));
        }

        // Render 3 sub-agent Soft Tonal Glass cards
        agents.forEach((ag, idx) => {
          const cardA = easeOutCubic(invLerp(ag.delay, ag.delay + 0.55, t));
          const slideY = (1 - easeOutQuart(invLerp(ag.delay, ag.delay + 0.65, t))) * 18 * s;
          const cy = cardsY + slideY;
          const cx = ag.x + cardW * 0.5;

          drawGlass(ctx, ag.x, cy, cardW, cardsH, cardA, 18 * s, false);

          // Top small coral focus dot inside each card when active
          const activePhase = easeOutCubic(invLerp(ag.delay + 0.45, ag.delay + 1.0, t));
          const pulse = 0.5 + 0.5 * Math.sin((t - idx * 0.6) * 3.2);

          if (cardA > 0.05) {
            // Subtle inner slate header chip
            ctx.save();
            ctx.globalAlpha = cardA * 0.7;
            ctx.fillStyle = C.slateSoft;
            ctx.beginPath();
            ctx.roundRect(ag.x + 10 * s, cy + 12 * s, cardW - 20 * s, 28 * s, 10 * s);
            ctx.fill();
            ctx.restore();

            drawSub(ctx, `وكيل ${ag.step}`, cx, cy + 31 * s, 14 * s, C.creamMuted, 'center', cardA);
            drawDisplay(ctx, ag.title, cx, cy + cardsH * 0.54, 21 * s, C.cream, 'center', cardA);
            drawSub(ctx, ag.sub, cx, cy + cardsH * 0.71, 14 * s, C.creamMuted, 'center', cardA * 0.9);

            // Bottom progress indicator pill inside card
            const barW = cardW - 24 * s;
            const barX = ag.x + 12 * s;
            const barY = cy + cardsH - 22 * s;
            ctx.save();
            ctx.globalAlpha = cardA * 0.35;
            ctx.fillStyle = C.slate;
            ctx.beginPath();
            ctx.roundRect(barX, barY, barW, 5 * s, 99);
            ctx.fill();
            ctx.globalAlpha = cardA * activePhase;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(barX + barW * (1 - activePhase), barY, barW * activePhase, 5 * s, 99);
            ctx.fill();
            ctx.restore();

            if (activePhase > 0.2) {
              drawGlowDot(ctx, cx, cy + 2 * s, (2.6 + pulse * 0.8) * s, C.coral, C.coralGlow, cardA * activePhase);
            }
          }
        });
      },
    },

    // =====================================================================
    // 12. vertical-pipeline — مسار العمل في 4 خطوات
    // =====================================================================
    {
      id: 'vertical-pipeline',
      num: 12,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'مسار العمل في 4 خطوات',
      titleEn: '4-Step Vertical Pipeline',
      useCase: 'عرض مراحل تنفيذ أي عملية متسلسلة خطوة بخطوة',
      is3D: false,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.75, 0.5);
        const L = layout(w, h);
        const { s, L: left, R, W, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'مسار العمل في ٤ خطوات',
          'تقدّم متسلسل من الجمع حتى النشر',
          t
        );

        const maxY = H * 0.825;
        const startY = topY + 12 * s;
        const gap = 12 * s;
        const rowH = (maxY - startY - gap * 3) / 4;

        const steps = [
          { num: '1', title: 'جمع', sub: 'استيراد البيانات والمصادر الأولية', start: 0.65 },
          { num: '2', title: 'تحليل', sub: 'فرز الأنماط واستخلاص الرؤى', start: 1.70 },
          { num: '3', title: 'تنفيذ', sub: 'توليد المخرجات وبناء الحل', start: 2.75 },
          { num: '4', title: 'نشر', sub: 'الإطلاق النهائي ومتابعة الأداء', start: 3.80 },
        ];

        // Vertical rail centered along the right-edge circles inside full-width rows
        const circleR = 19 * s;
        const railX = R - 28 * s;
        const firstCY = startY + rowH * 0.5;
        const lastCY = startY + 3 * (rowH + gap) + rowH * 0.5;

        // Draw cards first (full width L.W)
        steps.forEach((st, i) => {
          const rowY = startY + i * (rowH + gap);
          const cardIn = easeOutQuart(invLerp(0.35 + i * 0.14, 0.95 + i * 0.14, t));
          const active = easeOutCubic(invLerp(st.start, st.start + 0.55, t));
          const offsetX = (1 - cardIn) * 24 * s;

          drawGlass(ctx, left + offsetX, rowY, W, rowH, cardIn, 18 * s, active > 0.5);

          // Subtle coral left-edge accent bar when step activates
          if (active > 0.02) {
            ctx.save();
            ctx.globalAlpha = cardIn * active * 0.9;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(left + offsetX + 10 * s, rowY + rowH * 0.28, 4 * s, rowH * 0.44, 99);
            ctx.fill();
            ctx.restore();
          }

          // Text aligned right of the numbered circle
          const textR = railX - circleR - 16 * s + offsetX;
          drawDisplay(
            ctx,
            st.title,
            textR,
            rowY + rowH * 0.46,
            21 * s,
            active > 0.4 ? C.cream : C.creamMuted,
            'right',
            cardIn
          );
          drawSub(
            ctx,
            st.sub,
            textR,
            rowY + rowH * 0.76,
            14.5 * s,
            C.creamMuted,
            'right',
            cardIn * 0.92
          );
        });

        // Vertical progress track on right edge (between circle centers)
        const trackAlpha = easeOutCubic(invLerp(0.45, 1.0, t));
        ctx.save();
        ctx.globalAlpha = trackAlpha;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 3 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(railX, firstCY);
        ctx.lineTo(railX, lastCY);
        ctx.stroke();

        // Animated coral progress fill along the vertical rail
        const railProg = easeInOutCubic(invLerp(0.75, 4.15, t));
        if (railProg > 0.005) {
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 3.5 * s;
          ctx.beginPath();
          ctx.moveTo(railX, firstCY);
          ctx.lineTo(railX, lerp(firstCY, lastCY, railProg));
          ctx.stroke();
        }
        ctx.restore();

        // Numbered circles lighting up sequentially in coral
        steps.forEach((st, i) => {
          const cy = startY + i * (rowH + gap) + rowH * 0.5;
          const cardIn = easeOutCubic(invLerp(0.35 + i * 0.14, 0.85 + i * 0.14, t));
          const active = easeOutCubic(invLerp(st.start, st.start + 0.45, t));

          ctx.save();
          ctx.globalAlpha = cardIn;

          // Base slate circle covering track
          ctx.fillStyle = C.slateSoft;
          ctx.beginPath();
          ctx.arc(railX, cy, circleR, 0, Math.PI * 2);
          ctx.fill();

          if (active > 0.01) {
            ctx.shadowColor = C.coralGlow;
            ctx.shadowBlur = 16 * s * active;
            ctx.globalAlpha = cardIn * active;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.arc(railX, cy, circleR * lerp(0.75, 1, active), 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
          ctx.restore();

          drawDisplay(
            ctx,
            st.num,
            railX,
            cy + 6.5 * s,
            17 * s,
            active > 0.4 ? '#FFFFFF' : C.creamMuted,
            'center',
            cardIn
          );
        });
      },
    },

    // =====================================================================
    // 13. feedback-loop — دائرة التحسين المستمر
    // =====================================================================
    {
      id: 'feedback-loop',
      num: 13,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'دائرة التحسين المستمر',
      titleEn: 'Flywheel Feedback Cycle',
      useCase: 'توضيح دورة التطوير والتعلّم المستمر في المنتجات والأنظمة',
      is3D: false,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.56);
        const L = layout(w, h);
        const { s, W, CX, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'دائرة التحسين المستمر',
          'حلقة متجددة ترفع الجودة في كل دورة',
          t
        );

        const maxY = H * 0.825;
        const availH = maxY - (topY + 12 * s);
        const cy = topY + 12 * s + availH * 0.5;
        const cx = CX;
        const ringR = Math.min(W * 0.34, availH * 0.35);

        // Soft background circular track
        const ringAlpha = easeOutCubic(invLerp(0.35, 0.95, t));
        ctx.save();
        ctx.globalAlpha = ringAlpha * 0.45;
        ctx.strokeStyle = C.slate;
        ctx.lineWidth = 6 * s;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Center Soft Tonal Glass emblem
        const centerA = easeOutBack(invLerp(0.3, 1.0, t), 1.15);
        const centerR = ringR * 0.42;
        ctx.save();
        ctx.globalAlpha = clamp(centerA, 0, 1);
        ctx.fillStyle = C.glassFill;
        ctx.beginPath();
        ctx.arc(cx, cy, centerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawDisplay(ctx, 'نمو', cx, cy + 4 * s, 21 * s, C.cream, 'center', centerA);
        drawSub(ctx, 'مستمر', cx, cy + 25 * s, 14 * s, C.coral, 'center', centerA);

        // 4 nodes clockwise: Top (-90°), Right (0°), Bottom (90°), Left (180°)
        const nodes = [
          { label: 'خطّط', sub: 'تحديد الهدف', angle: -Math.PI / 2, delay: 0.45 },
          { label: 'نفّذ', sub: 'تطبيق عملي', angle: 0, delay: 0.70 },
          { label: 'قِس', sub: 'رصد النتائج', angle: Math.PI / 2, delay: 0.95 },
          { label: 'طوّر', sub: 'تحسين مستمر', angle: Math.PI, delay: 1.20 },
        ];

        // Clockwise curved arrows between nodes
        const gapAngle = 0.34;
        for (let i = 0; i < 4; i++) {
          const a0 = nodes[i].angle + gapAngle;
          const a1 = nodes[i].angle + Math.PI / 2 - gapAngle;
          const arcProg = easeInOutCubic(invLerp(1.1 + i * 0.28, 1.85 + i * 0.28, t));
          if (arcProg > 0.01) {
            const curA1 = lerp(a0, a1, arcProg);
            ctx.save();
            ctx.globalAlpha = 0.85;
            ctx.strokeStyle = C.lineStrong;
            ctx.lineWidth = 2.6 * s;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, a0, curA1);
            ctx.stroke();

            // Arrowhead at tip
            const tx = cx + Math.cos(curA1) * ringR;
            const ty = cy + Math.sin(curA1) * ringR;
            const tangent = curA1 + Math.PI / 2;
            const headLen = 8 * s;
            ctx.fillStyle = C.cream;
            ctx.beginPath();
            ctx.moveTo(tx + Math.cos(tangent) * 3 * s, ty + Math.sin(tangent) * 3 * s);
            ctx.lineTo(
              tx - Math.cos(tangent - 0.55) * headLen,
              ty - Math.sin(tangent - 0.55) * headLen
            );
            ctx.lineTo(
              tx - Math.cos(tangent + 0.55) * headLen,
              ty - Math.sin(tangent + 0.55) * headLen
            );
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // Orbiting glowing coral energy dot + fading trail
        const orbitStart = 1.65;
        let orbAngle = -Math.PI / 2;
        if (t > orbitStart) {
          const orbA = easeOutCubic(invLerp(orbitStart, orbitStart + 0.4, t));
          orbAngle = -Math.PI / 2 + (t - orbitStart) * 1.45;

          // Coral comet trail
          ctx.save();
          ctx.globalAlpha = orbA * 0.55;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 4 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, orbAngle - 0.55, orbAngle);
          ctx.stroke();
          ctx.restore();

          const ox = cx + Math.cos(orbAngle) * ringR;
          const oy = cy + Math.sin(orbAngle) * ringR;
          drawGlowDot(ctx, ox, oy, 6 * s, C.coral, C.coralGlow, orbA);
        }

        // Render the 4 node Soft Tonal Glass pills
        const pillW = 94 * s;
        const pillH = 56 * s;
        nodes.forEach((nd) => {
          const nx = cx + Math.cos(nd.angle) * ringR;
          const ny = cy + Math.sin(nd.angle) * ringR;
          const nA = easeOutBack(invLerp(nd.delay, nd.delay + 0.55, t), 1.2);
          const nFade = easeOutCubic(invLerp(nd.delay, nd.delay + 0.45, t));

          // Proximity glow when orbiting coral dot passes node
          let hit = 0;
          if (t > orbitStart) {
            const diff = Math.atan2(Math.sin(orbAngle - nd.angle), Math.cos(orbAngle - nd.angle));
            hit = clamp(1 - Math.abs(diff) / 0.55, 0, 1);
          }

          ctx.save();
          const sc = lerp(0.84, 1 + hit * 0.05, clamp(nA, 0, 1.1));
          ctx.translate(nx, ny);
          ctx.scale(sc, sc);
          ctx.translate(-nx, -ny);

          drawGlass(ctx, nx - pillW * 0.5, ny - pillH * 0.5, pillW, pillH, nFade, 16 * s, hit > 0.25);

          if (hit > 0.05) {
            ctx.save();
            ctx.globalAlpha = nFade * hit * 0.28;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(nx - pillW * 0.5, ny - pillH * 0.5, pillW, pillH, 16 * s);
            ctx.fill();
            ctx.restore();
          }

          drawDisplay(
            ctx,
            nd.label,
            nx,
            ny - 1 * s,
            19 * s,
            hit > 0.45 ? C.coral : C.cream,
            'center',
            nFade
          );
          drawSub(ctx, nd.sub, nx, ny + 18 * s, 14 * s, C.creamMuted, 'center', nFade * 0.9);
          ctx.restore();
        });
      },
    },

    // =====================================================================
    // 14. input-ai-output — المدخلات والمعالجة والمخرجات
    // =====================================================================
    {
      id: 'input-ai-output',
      num: 14,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'المدخلات والمعالجة والمخرجات',
      titleEn: 'Input → Core → Output',
      useCase: 'تبسيط كيف يحوّل الذكاء الاصطناعي مدخلات متعددة إلى نتيجة مركزة',
      is3D: false,
      duration: 5.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.54);
        const L = layout(w, h);
        const { s, L: left, R, W, CX, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'المدخلات والمعالجة والمخرجات',
          'تحويل المصادر المتفرقة إلى نتيجة جاهزة',
          t
        );

        const maxY = H * 0.825;
        const stageTop = topY + 12 * s;
        const stageH = maxY - stageTop;

        // 3 incoming slate chips across full width L.W (RTL: نص right, بيانات center, سياق left)
        const gap = 10 * s;
        const chipW = (W - gap * 2) / 3;
        const chipH = 52 * s;
        const chipsY = stageTop;
        const chips = [
          { label: 'نص', x: R - chipW, delay: 0.35 },
          { label: 'بيانات', x: CX - chipW * 0.5, delay: 0.50 },
          { label: 'سياق', x: left, delay: 0.65 },
        ];

        const coreY = stageTop + stageH * 0.47;
        const coreR = Math.min(54 * s, stageH * 0.165);
        const outH = Math.min(82 * s, stageH * 0.25);
        const outY = maxY - outH;

        // Converging curved flow paths from chips to central core
        const flowProg = easeInOutCubic(invLerp(0.85, 1.85, t));
        chips.forEach((ch, idx) => {
          const sx = ch.x + chipW * 0.5;
          const sy = chipsY + chipH;
          const ex = CX;
          const ey = coreY - coreR + 4 * s;
          const cpy1 = lerp(sy, ey, 0.45);
          const cpy2 = lerp(sy, ey, 0.72);

          if (flowProg > 0.01) {
            ctx.save();
            ctx.globalAlpha = flowProg * 0.65;
            ctx.strokeStyle = C.line;
            ctx.lineWidth = 2.2 * s;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.bezierCurveTo(sx, cpy1, ex, cpy2, ex, ey);
            ctx.stroke();
            ctx.restore();
          }

          // Streaming data dots flowing from chips into the core
          for (let p = 0; p < 2; p++) {
            const u = ((t - 1.0 - idx * 0.22 - p * 0.9) % 1.8) / 1.8;
            if (t > 1.0 + idx * 0.22 && u >= 0 && u <= 1) {
              const b = easeInOutCubic(u);
              const inv = 1 - b;
              const px = inv * inv * inv * sx + 3 * inv * inv * b * sx + 3 * inv * b * b * ex + b * b * b * ex;
              const py = inv * inv * inv * sy + 3 * inv * inv * b * cpy1 + 3 * inv * b * b * cpy2 + b * b * b * ey;
              drawGlowDot(ctx, px, py, 3.2 * s, C.cream, 'rgba(244,237,224,0.45)', Math.sin(u * Math.PI));
            }
          }
        });

        // Render incoming slate chips
        chips.forEach((ch) => {
          const cA = easeOutCubic(invLerp(ch.delay, ch.delay + 0.45, t));
          const cSlide = (1 - easeOutQuart(invLerp(ch.delay, ch.delay + 0.55, t))) * -14 * s;
          ctx.save();
          ctx.globalAlpha = cA;
          ctx.fillStyle = C.slateSoft;
          ctx.beginPath();
          ctx.roundRect(ch.x, chipsY + cSlide, chipW, chipH, 16 * s);
          ctx.fill();
          ctx.restore();
          drawDisplay(ctx, ch.label, ch.x + chipW * 0.5, chipsY + cSlide + chipH * 0.63, 18 * s, C.cream, 'center', cA);
        });

        // Output beam from core down to result card
        const outBeam = easeInOutCubic(invLerp(2.15, 2.85, t));
        if (outBeam > 0.01) {
          const beamTop = coreY + coreR;
          const beamBot = lerp(beamTop, outY, outBeam);
          ctx.save();
          ctx.globalAlpha = outBeam * 0.9;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 3 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(CX, beamTop);
          ctx.lineTo(CX, beamBot);
          ctx.stroke();
          ctx.restore();

          // Traveling coral pulse down to output
          const op = ((t - 2.35) % 1.4) / 1.4;
          if (t > 2.35) {
            const py = lerp(beamTop, outY, easeInOutCubic(op));
            drawGlowDot(ctx, CX, py, 4 * s, C.coral, C.coralGlow, Math.sin(op * Math.PI));
          }
        }

        // Central pulsing coral + glass core
        const coreA = easeOutBack(invLerp(1.05, 1.75, t), 1.2);
        const coreFade = easeOutCubic(invLerp(1.05, 1.55, t));
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.4);

        ctx.save();
        ctx.globalAlpha = coreFade;
        const aura = ctx.createRadialGradient(CX, coreY, coreR * 0.5, CX, coreY, coreR * (1.65 + pulse * 0.25));
        aura.addColorStop(0, C.coralGlow);
        aura.addColorStop(1, 'rgba(255, 107, 91, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(CX, coreY, coreR * 1.9, 0, Math.PI * 2);
        ctx.fill();

        const sc = lerp(0.8, 1 + pulse * 0.03, clamp(coreA, 0, 1.1));
        ctx.translate(CX, coreY);
        ctx.scale(sc, sc);
        ctx.translate(-CX, -coreY);

        // Glass outer shell
        ctx.fillStyle = C.glassFillStrong;
        ctx.beginPath();
        ctx.arc(CX, coreY, coreR, 0, Math.PI * 2);
        ctx.fill();

        // Inner coral ring
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 3.2 * s;
        ctx.beginPath();
        ctx.arc(CX, coreY, coreR - 7 * s, 0, Math.PI * 2);
        ctx.stroke();

        // Coral center badge
        ctx.fillStyle = C.coralSoft;
        ctx.beginPath();
        ctx.arc(CX, coreY, coreR - 11 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawDisplay(ctx, 'النموذج', CX, coreY - 2 * s, 17 * s, C.cream, 'center', coreFade);
        drawSub(ctx, 'الذكي', CX, coreY + 19 * s, 15 * s, C.coral, 'center', coreFade);

        // Crisp Cream Result Card below
        const resA = easeOutCubic(invLerp(2.65, 3.25, t));
        const resSlide = (1 - easeOutQuart(invLerp(2.65, 3.35, t))) * 18 * s;
        if (resA > 0.01) {
          ctx.save();
          ctx.globalAlpha = resA;
          ctx.shadowColor = C.shadow;
          ctx.shadowBlur = 18 * s;
          ctx.fillStyle = C.cream;
          ctx.beginPath();
          ctx.roundRect(left, outY + resSlide, W, outH, 20 * s);
          ctx.fill();
          ctx.shadowBlur = 0;

          // Small coral indicator pill on left side of cream card
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(left + 18 * s, outY + resSlide + outH * 0.5 - 14 * s, 28 * s, 28 * s, 99);
          ctx.fill();

          // Crisp white check inside coral dot
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.6 * s;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          const chkX = left + 32 * s;
          const chkY = outY + resSlide + outH * 0.5;
          ctx.beginPath();
          ctx.moveTo(chkX - 5.5 * s, chkY + 0.5 * s);
          ctx.lineTo(chkX - 1.5 * s, chkY + 4.5 * s);
          ctx.lineTo(chkX + 6 * s, chkY - 4 * s);
          ctx.stroke();
          ctx.restore();

          drawDisplay(
            ctx,
            'مخرج دقيق ومنظّم',
            R - 20 * s,
            outY + resSlide + outH * 0.45,
            20 * s,
            C.navy,
            'right',
            resA
          );
          drawSub(
            ctx,
            'جاهز للاستخدام المباشر خلال ثوانٍ',
            R - 20 * s,
            outY + resSlide + outH * 0.76,
            14.5 * s,
            C.slate,
            'right',
            resA
          );
        }
      },
    },

    // =====================================================================
    // 15. decision-branch — شجرة اتخاذ القرار
    // =====================================================================
    {
      id: 'decision-branch',
      num: 15,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'شجرة اتخاذ القرار',
      titleEn: 'If-Else Decision Branch',
      useCase: 'تمثيل المسارات الشرطية واختيار مستوى المعالجة المناسب',
      is3D: false,
      duration: 5.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, L: left, R, W, CX, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'شجرة اتخاذ القرار',
          'توجيه المسار تلقائياً حسب طبيعة الطلب',
          t
        );

        const maxY = H * 0.825;
        const stageTop = topY + 12 * s;
        const stageH = maxY - stageTop;

        // Top decision diamond/chamfered pill node
        const qW = W * 0.78;
        const qH = 68 * s;
        const qX = CX - qW * 0.5;
        const qY = stageTop;
        const qA = easeOutCubic(invLerp(0.35, 0.9, t));
        const qScale = lerp(0.9, 1, easeOutBack(invLerp(0.35, 1.0, t), 1.15));

        ctx.save();
        ctx.translate(CX, qY + qH * 0.5);
        ctx.scale(qScale, qScale);
        ctx.translate(-CX, -(qY + qH * 0.5));
        // Diamond-chamfered glass pill
        if (qA > 0.01) {
          const cut = 18 * s;
          ctx.save();
          ctx.globalAlpha = qA;
          ctx.fillStyle = C.glassFillStrong;
          ctx.beginPath();
          ctx.moveTo(qX + cut, qY);
          ctx.lineTo(qX + qW - cut, qY);
          ctx.lineTo(qX + qW, qY + qH * 0.5);
          ctx.lineTo(qX + qW - cut, qY + qH);
          ctx.lineTo(qX + cut, qY + qH);
          ctx.lineTo(qX, qY + qH * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        drawSub(ctx, 'شرط التقييم', CX, qY + 24 * s, 14 * s, C.coral, 'center', qA);
        drawDisplay(ctx, 'هل المهمة معقدة؟', CX, qY + 51 * s, 21 * s, C.cream, 'center', qA);
        ctx.restore();

        // Outcome cards geometry (Right = نعم → تفكير عميق, Left = لا → سريع)
        const cardGap = 14 * s;
        const cardW = (W - cardGap) * 0.5;
        const cardH = Math.min(136 * s, stageH * 0.42);
        const cardsY = maxY - cardH;
        const rightCX = R - cardW * 0.5;
        const leftCX = left + cardW * 0.5;

        const branchY = qY + qH + (cardsY - (qY + qH)) * 0.42;
        const branchDraw = easeInOutCubic(invLerp(0.95, 1.75, t));
        const chooseRight = easeOutCubic(invLerp(2.05, 2.75, t));

        const rightPts = [
          [CX, qY + qH + 2 * s],
          [CX, branchY],
          [rightCX, branchY],
          [rightCX, cardsY - 2 * s],
        ];
        const leftPts = [
          [CX, qY + qH + 2 * s],
          [CX, branchY],
          [leftCX, branchY],
          [leftCX, cardsY - 2 * s],
        ];

        // Draw base branches
        strokePolylineProgress(ctx, leftPts, branchDraw, C.line, 2.4 * s, lerp(0.85, 0.35, chooseRight));
        strokePolylineProgress(ctx, rightPts, branchDraw, C.line, 2.4 * s, 0.85);

        // Illuminated Coral Chosen Path (Right: نعم → تفكير عميق)
        if (chooseRight > 0.01) {
          strokePolylineProgress(ctx, rightPts, chooseRight, C.coral, 3.6 * s, 1);
          const pPt = samplePolyline(rightPts, chooseRight);
          if (chooseRight < 0.99) {
            drawGlowDot(ctx, pPt[0], pPt[1], 4.5 * s, C.coral, C.coralGlow, 1);
          } else {
            const loopU = ((t - 2.75) % 1.6) / 1.6;
            const lPt = samplePolyline(rightPts, easeInOutCubic(loopU));
            drawGlowDot(ctx, lPt[0], lPt[1], 4 * s, C.coral, C.coralGlow, Math.sin(loopU * Math.PI));
          }
        }

        // Branch pill badges ("نعم" on right, "لا" on left)
        const badgeA = easeOutCubic(invLerp(1.3, 1.85, t));
        if (badgeA > 0.01) {
          const pillW = 54 * s;
          const pillH = 26 * s;

          // Right badge (نعم)
          ctx.save();
          ctx.globalAlpha = badgeA;
          ctx.fillStyle = chooseRight > 0.4 ? C.coral : C.slateSoft;
          ctx.beginPath();
          ctx.roundRect(rightCX - pillW * 0.5, branchY - pillH * 0.5, pillW, pillH, 99);
          ctx.fill();
          ctx.restore();
          drawSub(ctx, 'نعم', rightCX, branchY + 5 * s, 14 * s, '#FFFFFF', 'center', badgeA);

          // Left badge (لا)
          ctx.save();
          ctx.globalAlpha = badgeA * lerp(1, 0.55, chooseRight);
          ctx.fillStyle = C.slateSoft;
          ctx.beginPath();
          ctx.roundRect(leftCX - pillW * 0.5, branchY - pillH * 0.5, pillW, pillH, 99);
          ctx.fill();
          ctx.restore();
          drawSub(ctx, 'لا', leftCX, branchY + 5 * s, 14 * s, C.creamMuted, 'center', badgeA * lerp(1, 0.55, chooseRight));
        }

        // Left outcome card (لا → سريع)
        const cardsIn = easeOutQuart(invLerp(1.5, 2.1, t));
        const leftAlpha = cardsIn * lerp(1, 0.45, chooseRight);
        drawGlass(ctx, left, cardsY, cardW, cardH, leftAlpha, 20 * s, false);
        drawSub(ctx, 'مسار مختصر', leftCX, cardsY + cardH * 0.30, 14 * s, C.creamMuted, 'center', leftAlpha);
        drawDisplay(ctx, 'سريع', leftCX, cardsY + cardH * 0.58, 22 * s, C.cream, 'center', leftAlpha);
        drawSub(ctx, 'إجابة فورية', leftCX, cardsY + cardH * 0.80, 14 * s, C.creamMuted, 'center', leftAlpha * 0.9);

        // Right outcome card (نعم → تفكير عميق)
        const rightLit = easeOutCubic(invLerp(2.45, 3.05, t));
        drawGlass(ctx, R - cardW, cardsY, cardW, cardH, cardsIn, 20 * s, rightLit > 0.3);

        if (rightLit > 0.02) {
          ctx.save();
          ctx.globalAlpha = cardsIn * rightLit * 0.2;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(R - cardW, cardsY, cardW, cardH, 20 * s);
          ctx.fill();

          // Top coral highlight bar
          ctx.globalAlpha = cardsIn * rightLit;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(R - cardW + 24 * s, cardsY + 8 * s, cardW - 48 * s, 4 * s, 99);
          ctx.fill();
          ctx.restore();
        }

        drawSub(ctx, 'المسار المختار', rightCX, cardsY + cardH * 0.30, 14 * s, rightLit > 0.3 ? C.coral : C.creamMuted, 'center', cardsIn);
        drawDisplay(ctx, 'تفكير عميق', rightCX, cardsY + cardH * 0.58, 20 * s, C.cream, 'center', cardsIn);
        drawSub(ctx, 'تحليل متعدد الخطوات', rightCX, cardsY + cardH * 0.80, 14 * s, C.creamMuted, 'center', cardsIn * 0.95);
      },
    },

    // =====================================================================
    // 16. bottleneck-funnel — عنق الزجاجة في الإنتاجية
    // =====================================================================
    {
      id: 'bottleneck-funnel',
      num: 16,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'عنق الزجاجة في الإنتاجية',
      titleEn: 'Productivity Funnel',
      useCase: 'إظهار أين تتراكم المهام وكيف يركّز القمع المخرجات',
      is3D: false,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.56);
        const L = layout(w, h);
        const { s, W, CX, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'عنق الزجاجة في الإنتاجية',
          'تصفية المهام عبر نقطة الاختناق للتركيز',
          t
        );

        const maxY = H * 0.825;
        const stageTop = topY + 14 * s;
        const stageH = maxY - stageTop;

        const funnelAppear = easeOutQuart(invLerp(0.35, 1.15, t));

        // 3 Soft Tonal Glass trapezoid tiers + focused lower output chamber
        const y0 = stageTop + 26 * s;
        const y1 = stageTop + stageH * 0.33;
        const y2 = stageTop + stageH * 0.55;
        const y3 = stageTop + stageH * 0.70;
        const y4 = maxY - 28 * s;

        const w0 = W * 0.94;
        const w1 = W * 0.56;
        const w2 = W * 0.22; // narrow bottleneck
        const w3 = W * 0.22;
        const w4 = W * 0.44;

        function drawTrap(topW, botW, ty, by, fill, topGlow, alpha) {
          if (alpha <= 0.005) return;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(CX - topW * 0.5, ty);
          ctx.lineTo(CX + topW * 0.5, ty);
          ctx.lineTo(CX + botW * 0.5, by);
          ctx.lineTo(CX - botW * 0.5, by);
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.fill();

          if (topGlow) {
            const lg = ctx.createLinearGradient(0, ty, 0, by);
            lg.addColorStop(0, C.glassTop);
            lg.addColorStop(0.45, 'rgba(244, 237, 224, 0)');
            ctx.fillStyle = lg;
            ctx.fill();
          }
          ctx.restore();
        }

        // Top wide tier
        drawTrap(w0, w1, y0, y1 - 5 * s, C.glassFill, true, funnelAppear);
        // Middle narrowing tier
        drawTrap(w1 - 6 * s, w2, y1, y2 - 5 * s, C.glassFillStrong, true, funnelAppear);
        // Coral Bottleneck neck ("العنق")
        const neckGlow = 0.65 + 0.35 * Math.sin(t * 3.8);
        ctx.save();
        ctx.globalAlpha = funnelAppear;
        ctx.shadowColor = C.coralGlow;
        ctx.shadowBlur = 20 * s * neckGlow;
        drawTrap(w2, w3, y2, y3 - 4 * s, C.coralSoft, false, funnelAppear);
        ctx.shadowBlur = 0;
        // Soft coral throat highlight bars (no box outlines)
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.roundRect(CX - w2 * 0.5 - 4 * s, y2 + 4 * s, 5 * s, y3 - y2 - 12 * s, 99);
        ctx.roundRect(CX + w2 * 0.5 - 1 * s, y2 + 4 * s, 5 * s, y3 - y2 - 12 * s, 99);
        ctx.fill();
        ctx.restore();

        // Lower focused exit chamber
        drawTrap(w3, w4, y3, y4, C.glassFill, true, funnelAppear);

        // Smooth 60fps continuous fluid particles flowing through the funnel (zero shadowBlur lag!)
        const dotCount = 14;
        const flowIn = easeOutCubic(invLerp(0.45, 1.15, t));
        if (flowIn > 0.01) {
          for (let i = 0; i < dotCount; i++) {
            // Smooth continuous phase with constant fluid velocity (no piecewise jumps!)
            const phase = (t * 0.28 + i / dotCount) % 1;
            const seed = Math.sin(i * 12.9898 + 1.7) * 43758.5453;
            const lane = ((seed - Math.floor(seed)) * 2 - 1) * 0.72;

            // Smooth monotonic Y across the entire funnel height
            const py = lerp(y0 - 6 * s, y4 + 4 * s, phase);
            // Smooth continuous funnel radius envelope (wide top -> narrow neck at 0.66 -> focused exit)
            let halfSpan;
            if (phase < 0.62) {
              const u = easeInOutCubic(phase / 0.62);
              halfSpan = lerp(w0 * 0.40, w2 * 0.24, u);
            } else {
              const u = easeInOutCubic((phase - 0.62) / 0.38);
              halfSpan = lerp(w2 * 0.24, w3 * 0.18, u);
            }

            const sway = Math.sin(phase * Math.PI * 3 + i) * 2.5 * s * (1 - phase);
            const px = CX + lane * halfSpan + sway;
            const inNeck = phase > 0.52 && phase < 0.80;
            const dotR = (inNeck ? 4.4 : 3.8) * s;
            const edgeFade = Math.sin(phase * Math.PI);
            const a = funnelAppear * flowIn * clamp(edgeFade * 2.2, 0, 1);

            if (a > 0.01) {
              ctx.save();
              // Fast soft halo without expensive shadowBlur
              ctx.globalAlpha = a * 0.28;
              ctx.fillStyle = inNeck ? C.coral : C.cream;
              ctx.beginPath();
              ctx.arc(px, py, dotR * 2.1, 0, Math.PI * 2);
              ctx.fill();
              // Crisp core particle
              ctx.globalAlpha = a;
              ctx.fillStyle = inNeck ? C.coral : C.cream;
              ctx.beginPath();
              ctx.arc(px, py, dotR, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }

        // Labels
        const labelA = easeOutCubic(invLerp(0.7, 1.35, t));
        drawSub(ctx, 'مدخلات متفرقة', CX, stageTop + 16 * s, 15 * s, C.creamMuted, 'center', labelA);

        // Coral bottleneck badge beside the neck
        const neckCenterY = (y2 + y3) * 0.5;
        const badgeW = 92 * s;
        const badgeH = 30 * s;
        const badgeX = CX + w2 * 0.5 + 16 * s;
        ctx.save();
        ctx.globalAlpha = labelA;
        ctx.fillStyle = C.coral;
        ctx.beginPath();
        ctx.roundRect(badgeX, neckCenterY - badgeH * 0.5, badgeW, badgeH, 99);
        ctx.fill();
        ctx.restore();
        drawSub(ctx, 'العنق', badgeX + badgeW * 0.5, neckCenterY + 5 * s, 15 * s, '#FFFFFF', 'center', labelA);

        drawDisplay(ctx, 'نتائج مركّزة', CX, maxY - 2 * s, 18 * s, C.cream, 'center', labelA);
      },
    },

    // =====================================================================
    // 17. hub-spoke — النظام المترابط
    // =====================================================================
    {
      id: 'hub-spoke',
      num: 17,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'النظام المترابط',
      titleEn: 'Hub & Spoke Ecosystem',
      useCase: 'عرض مركزية النظام وربطه بجميع الأدوات والقنوات',
      is3D: false,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.56);
        const L = layout(w, h);
        const { s, W, CX, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'النظام المترابط',
          'مركز واحد يربط أدوات العمل كلها',
          t
        );

        const maxY = H * 0.825;
        const availH = maxY - (topY + 14 * s);
        const cx = CX;
        const cy = topY + 14 * s + availH * 0.5;

        const satW = 92 * s;
        const satH = 42 * s;
        const rx = W * 0.5 - satW * 0.5 - 2 * s;
        const ry = availH * 0.5 - satH * 0.5 - 4 * s;

        const satellites = [
          { label: 'البريد', angle: -Math.PI / 2 },
          { label: 'المهام', angle: -Math.PI / 6 },
          { label: 'التقويم', angle: Math.PI / 6 },
          { label: 'الملفات', angle: Math.PI / 2 },
          { label: 'التحليل', angle: (5 * Math.PI) / 6 },
          { label: 'النشر', angle: -(5 * Math.PI) / 6 },
        ];

        const hubR = 52 * s;
        const spokeProg = easeInOutCubic(invLerp(0.85, 1.85, t));

        // Spoke lines + traveling coral pulses
        const hitIntensity = new Array(6).fill(0);
        satellites.forEach((sat, idx) => {
          const sx = cx + Math.cos(sat.angle) * rx;
          const sy = cy + Math.sin(sat.angle) * ry;

          if (spokeProg > 0.01) {
            const ex = lerp(cx, sx, spokeProg);
            const ey = lerp(cy, sy, spokeProg);
            ctx.save();
            ctx.globalAlpha = 0.75;
            ctx.strokeStyle = C.line;
            ctx.lineWidth = 2 * s;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(ex, ey);
            ctx.stroke();
            ctx.restore();
          }

          // Traveling data pulse outward from hub to satellite
          const startT = 1.6 + idx * 0.25;
          if (t > startT) {
            const u = ((t - startT) % 2.2) / 1.25;
            if (u >= 0 && u <= 1) {
              const p = easeInOutCubic(u);
              const px = lerp(cx, sx, p);
              const py = lerp(cy, sy, p);
              drawGlowDot(ctx, px, py, 3.8 * s, C.coral, C.coralGlow, Math.sin(u * Math.PI));
              if (u > 0.75) {
                hitIntensity[idx] = Math.sin(((u - 0.75) / 0.25) * Math.PI);
              }
            }
          }
        });

        // Satellite Soft Tonal Glass pills
        satellites.forEach((sat, idx) => {
          const sx = cx + Math.cos(sat.angle) * rx;
          const sy = cy + Math.sin(sat.angle) * ry;
          const sDelay = 1.15 + idx * 0.12;
          const sA = easeOutCubic(invLerp(sDelay, sDelay + 0.45, t));
          const pop = lerp(0.82, 1 + hitIntensity[idx] * 0.05, easeOutBack(invLerp(sDelay, sDelay + 0.55, t), 1.2));

          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(pop, pop);
          ctx.translate(-sx, -sy);
          drawGlass(ctx, sx - satW * 0.5, sy - satH * 0.5, satW, satH, sA, 99, hitIntensity[idx] > 0.3);

          if (hitIntensity[idx] > 0.05) {
            ctx.save();
            ctx.globalAlpha = sA * hitIntensity[idx] * 0.25;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(sx - satW * 0.5, sy - satH * 0.5, satW, satH, 99);
            ctx.fill();
            ctx.restore();
          }

          drawSub(
            ctx,
            sat.label,
            sx,
            sy + 5.5 * s,
            15 * s,
            hitIntensity[idx] > 0.4 ? C.cream : C.creamMuted,
            'center',
            sA
          );
          ctx.restore();
        });

        // Central glowing coral hub
        const hubA = easeOutCubic(invLerp(0.35, 0.9, t));
        const hubScale = lerp(0.76, 1, easeOutBack(invLerp(0.35, 1.05, t), 1.25));
        const breathe = 0.5 + 0.5 * Math.sin(t * 3.0);

        ctx.save();
        ctx.globalAlpha = hubA;
        const glow = ctx.createRadialGradient(cx, cy, hubR * 0.4, cx, cy, hubR * (1.75 + breathe * 0.2));
        glow.addColorStop(0, C.coralGlow);
        glow.addColorStop(1, 'rgba(255, 107, 91, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, hubR * 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(cx, cy);
        ctx.scale(hubScale, hubScale);
        ctx.translate(-cx, -cy);

        const hg = ctx.createRadialGradient(cx - hubR * 0.25, cy - hubR * 0.3, 4 * s, cx, cy, hubR);
        hg.addColorStop(0, '#FF8477');
        hg.addColorStop(1, '#D94D3F');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawDisplay(ctx, 'النظام', cx, cy - 1 * s, 18 * s, '#FFFFFF', 'center', hubA);
        drawSub(ctx, 'المركزي', cx, cy + 19 * s, 14.5 * s, 'rgba(255,255,255,0.9)', 'center', hubA);
      },
    },

    // =====================================================================
    // 18. layered-stack — طبقات النظام
    // =====================================================================
    {
      id: 'layered-stack',
      num: 18,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'طبقات النظام',
      titleEn: 'Layered Architecture Stack',
      useCase: 'شرح البنية الطبقية لأي منصة أو نظام تقني من الأساس إلى الواجهة',
      is3D: false,
      duration: 5.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.55);
        const L = layout(w, h);
        const { s, L: left, R, W, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'طبقات النظام',
          'بنية مترابطة تبدأ من الأساس للواجهة',
          t
        );

        const maxY = H * 0.825;
        const startY = topY + 16 * s;
        const gap = 12 * s;
        const slabH = (maxY - startY - gap * 3) / 4;

        // Ordered bottom-to-top settlement (index 0 is bottom, index 3 is top)
        const layers = [
          { num: '01', title: 'البنية التحتية', sub: 'السحابة والشبكة والأمان', delay: 0.45, topAccent: false },
          { num: '02', title: 'البيانات', sub: 'التخزين والفهرسة الفورية', delay: 1.05, topAccent: false },
          { num: '03', title: 'المنطق الذكي', sub: 'المعالجة واتخاذ القرار', delay: 1.65, topAccent: false },
          { num: '04', title: 'تجربة المستخدم', sub: 'واجهة واضحة وسريعة التفاعل', delay: 2.25, topAccent: true },
        ];

        layers.forEach((ly, idx) => {
          // idx 0 sits at bottom slot (slot 3), idx 3 sits at top slot (slot 0)
          const slot = 3 - idx;
          const targetY = startY + slot * (slabH + gap);
          const dropP = easeGravityDrop(invLerp(ly.delay, ly.delay + 0.72, t));
          const fade = easeOutCubic(invLerp(ly.delay, ly.delay + 0.35, t));
          const curY = lerp(targetY - 48 * s, targetY, dropP);

          if (fade <= 0.01) return;

          // Subtle tonal shadow lip underneath for architectural depth (no harsh gray lines)
          ctx.save();
          ctx.globalAlpha = fade * 0.45;
          ctx.fillStyle = C.navyDeep;
          ctx.beginPath();
          ctx.roundRect(left + 6 * s, curY + 7 * s, W - 12 * s, slabH, 18 * s);
          ctx.fill();
          ctx.restore();

          drawGlass(ctx, left, curY, W, slabH, fade, 18 * s, ly.topAccent);

          // Highlight top layer with coral accent bar + warm glow once settled
          if (ly.topAccent) {
            const hl = easeOutCubic(invLerp(ly.delay + 0.55, ly.delay + 1.1, t));
            if (hl > 0.01) {
              ctx.save();
              ctx.globalAlpha = fade * hl * 0.22;
              ctx.fillStyle = C.coral;
              ctx.beginPath();
              ctx.roundRect(left, curY, W, slabH, 18 * s);
              ctx.fill();

              ctx.globalAlpha = fade * hl;
              ctx.fillStyle = C.coral;
              ctx.beginPath();
              ctx.roundRect(R - 14 * s, curY + slabH * 0.24, 5 * s, slabH * 0.52, 99);
              ctx.fill();
              ctx.restore();
            }
          }

          // Right-aligned title & sub
          drawDisplay(
            ctx,
            ly.title,
            R - 26 * s,
            curY + slabH * 0.46,
            20 * s,
            C.cream,
            'right',
            fade
          );
          drawSub(
            ctx,
            ly.sub,
            R - 26 * s,
            curY + slabH * 0.76,
            14.5 * s,
            C.creamMuted,
            'right',
            fade * 0.92
          );

          // Left-aligned layer index pill
          const pillW = 46 * s;
          const pillH = 28 * s;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.fillStyle = ly.topAccent ? C.coral : C.slateSoft;
          ctx.beginPath();
          ctx.roundRect(left + 16 * s, curY + slabH * 0.5 - pillH * 0.5, pillW, pillH, 99);
          ctx.fill();
          ctx.restore();
          drawSub(
            ctx,
            ly.num,
            left + 16 * s + pillW * 0.5,
            curY + slabH * 0.5 + 5 * s,
            14 * s,
            ly.topAccent ? '#FFFFFF' : C.creamMuted,
            'center',
            fade
          );
        });
      },
    },

    // =====================================================================
    // 19. parallel-vs-seq — التوازي مقابل التسلسل
    // =====================================================================
    {
      id: 'parallel-vs-seq',
      num: 19,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'التوازي مقابل التسلسل',
      titleEn: 'Parallel vs Sequential Lanes',
      useCase: 'مقارنة سرعة التنفيذ المتوازي مع التنفيذ التسلسلي التقليدي',
      is3D: false,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.55);
        const L = layout(w, h);
        const { s, L: left, R, W, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'التوازي مقابل التسلسل',
          'انجاز المهام معاً يختصر ثلثي الوقت',
          t
        );

        const maxY = H * 0.825;
        const startY = topY + 12 * s;
        const panelGap = 14 * s;
        const panelH = (maxY - startY - panelGap) * 0.5;

        const padX = 18 * s;
        const trackW = W - padX * 2;
        const barH = 14 * s;

        // ---- TOP PANEL: Sequential (15 ثانية) ----
        const topPanelA = easeOutCubic(invLerp(0.35, 0.85, t));
        drawGlass(ctx, left, startY, W, panelH, topPanelA, 20 * s, false);

        drawDisplay(ctx, 'تنفيذ متسلسل', R - padX, startY + 34 * s, 19 * s, C.creamMuted, 'right', topPanelA);
        // Time pill on left
        const seqDone = easeOutCubic(invLerp(4.6, 5.1, t));
        ctx.save();
        ctx.globalAlpha = topPanelA;
        ctx.fillStyle = C.slateSoft;
        ctx.beginPath();
        ctx.roundRect(left + padX, startY + 16 * s, 84 * s, 28 * s, 99);
        ctx.fill();
        ctx.restore();
        drawSub(ctx, '15 ثانية', left + padX + 42 * s, startY + 35 * s, 14 * s, seqDone > 0.5 ? C.cream : C.creamMuted, 'center', topPanelA);

        const seqTasks = [
          { label: 'مهمة ١', sT: 0.85, eT: 2.10 },
          { label: 'مهمة ٢', sT: 2.15, eT: 3.40 },
          { label: 'مهمة ٣', sT: 3.45, eT: 4.70 },
        ];
        const laneAreaTop = startY + 58 * s;
        const laneStep = (panelH - 68 * s) / 3;

        seqTasks.forEach((tk, i) => {
          const ly = laneAreaTop + i * laneStep;
          const p = easeInOutCubic(invLerp(tk.sT, tk.eT, t));
          drawSub(ctx, tk.label, R - padX, ly + 11 * s, 14 * s, C.creamMuted, 'right', topPanelA);

          const bx = left + padX;
          const bw = trackW - 64 * s;
          const by = ly + 1 * s;

          ctx.save();
          ctx.globalAlpha = topPanelA * 0.45;
          ctx.fillStyle = C.navyDeep;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, barH, 99);
          ctx.fill();

          if (p > 0.005) {
            ctx.globalAlpha = topPanelA * 0.9;
            ctx.fillStyle = C.slate;
            ctx.beginPath();
            ctx.roundRect(bx + bw * (1 - p), by, bw * p, barH, 99);
            ctx.fill();
          }
          ctx.restore();
        });

        // ---- BOTTOM PANEL: Parallel (5 ثوانٍ) ----
        const botY = startY + panelH + panelGap;
        const botPanelA = easeOutCubic(invLerp(0.55, 1.05, t));
        const parP = easeInOutCubic(invLerp(0.95, 2.35, t));
        const parDone = easeOutCubic(invLerp(2.25, 2.65, t));

        drawGlass(ctx, left, botY, W, panelH, botPanelA, 20 * s, true);
        if (parDone > 0.01) {
          ctx.save();
          ctx.globalAlpha = botPanelA * parDone * 0.14;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(left, botY, W, panelH, 20 * s);
          ctx.fill();
          ctx.restore();
        }

        drawDisplay(ctx, 'تنفيذ متوازي', R - padX, botY + 34 * s, 19 * s, C.cream, 'right', botPanelA);

        // Coral time pill
        ctx.save();
        ctx.globalAlpha = botPanelA;
        ctx.fillStyle = parDone > 0.3 ? C.coral : C.coralSoft;
        ctx.beginPath();
        ctx.roundRect(left + padX, botY + 16 * s, 84 * s, 28 * s, 99);
        ctx.fill();
        ctx.restore();
        drawSub(ctx, '5 ثوانٍ', left + padX + 42 * s, botY + 35 * s, 14 * s, '#FFFFFF', 'center', botPanelA);

        const parTop = botY + 58 * s;
        ['مهمة ١', 'مهمة ٢', 'مهمة ٣'].forEach((label, i) => {
          const ly = parTop + i * laneStep;
          drawSub(ctx, label, R - padX, ly + 11 * s, 14 * s, C.cream, 'right', botPanelA);

          const bx = left + padX;
          const bw = trackW - 64 * s;
          const by = ly + 1 * s;

          ctx.save();
          ctx.globalAlpha = botPanelA * 0.45;
          ctx.fillStyle = C.navyDeep;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, barH, 99);
          ctx.fill();

          if (parP > 0.005) {
            ctx.globalAlpha = botPanelA;
            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.roundRect(bx + bw * (1 - parP), by, bw * parP, barH, 99);
            ctx.fill();
          }
          ctx.restore();
        });
      },
    },

    // =====================================================================
    // 20. context-window — سعة نافذة السياق
    // =====================================================================
    {
      id: 'context-window',
      num: 20,
      cat: 'systems',
      catLabel: 'أنظمة وتدفقات',
      titleAr: 'سعة نافذة السياق',
      titleEn: 'Context Window Memory Meter',
      useCase: 'توضيح كيفية امتلاء ذاكرة النموذج وتقسيمها بين التعليمات والملفات',
      is3D: false,
      duration: 6.0,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.55);
        const L = layout(w, h);
        const { s, L: left, R, W, H } = L;
        const topY = drawHeader(
          ctx, L,
          'أنظمة وتدفقات',
          'سعة نافذة السياق',
          'توزيع الذاكرة النشطة للنموذج أثناء العمل',
          t
        );

        const maxY = H * 0.825;
        const stageTop = topY + 12 * s;

        // 3 blocks: التعليمات (18%), المحادثة (34%), الملفات (30%) => total 82%
        const p1 = easeOutCubic(invLerp(0.55, 1.35, t)) * 0.18;
        const p2 = easeOutCubic(invLerp(1.30, 2.35, t)) * 0.34;
        const p3 = easeOutCubic(invLerp(2.25, 3.45, t)) * 0.30;
        const totalPct = Math.round((p1 + p2 + p3) * 100);

        const meterA = easeOutCubic(invLerp(0.35, 0.9, t));
        const warnP = easeOutCubic(invLerp(3.15, 3.75, t));
        const warnPulse = 0.5 + 0.5 * Math.sin(t * 5.2);

        // Clean 2-tier meter header (zero overlap between percentage, caption, and coral pill!)
        const pctColor = totalPct >= 75 ? C.coral : C.cream;
        drawDisplay(ctx, `${totalPct}%`, R, stageTop + 36 * s, 42 * s, pctColor, 'right', meterA);
        drawSub(ctx, 'من إجمالي السعة المستخدمة', R, stageTop + 60 * s, 14.5 * s, C.creamMuted, 'right', meterA);

        // Warning pill cleanly positioned on the far left of the top row (well clear of percentage & subtitle)
        if (warnP > 0.02) {
          const pw = 112 * s;
          const ph = 28 * s;
          ctx.save();
          ctx.globalAlpha = meterA * warnP * (0.82 + warnPulse * 0.18);
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(left, stageTop + 10 * s, pw, ph, 99);
          ctx.fill();
          ctx.restore();
          drawSub(ctx, 'اقتراب الامتلاء', left + pw * 0.5, stageTop + 29 * s, 13.5 * s, '#FFFFFF', 'center', meterA * warnP);
        }

        // Full-width segmented memory bar (fills RTL from right edge)
        const barY = stageTop + 74 * s;
        const barH = 48 * s;
        drawGlass(ctx, left, barY, W, barH, meterA, 16 * s, false);

        ctx.save();
        ctx.globalAlpha = meterA;
        ctx.beginPath();
        ctx.roundRect(left + 4 * s, barY + 4 * s, W - 8 * s, barH - 8 * s, 13 * s);
        ctx.clip();

        const innerW = W - 8 * s;
        const innerR = R - 4 * s;
        const innerY = barY + 4 * s;
        const innerH = barH - 8 * s;

        const w1 = innerW * p1;
        const w2 = innerW * p2;
        const w3 = innerW * p3;

        if (w1 > 1) {
          ctx.fillStyle = C.slate;
          ctx.fillRect(innerR - w1, innerY, w1, innerH);
        }
        if (w2 > 1) {
          ctx.fillStyle = C.creamMuted;
          ctx.fillRect(innerR - w1 - w2, innerY, w2 - 2 * s, innerH);
        }
        if (w3 > 1) {
          ctx.fillStyle = C.coral;
          ctx.fillRect(innerR - w1 - w2 - w3, innerY, w3 - 2 * s, innerH);
        }
        ctx.restore();

        // Legend & breakdown rows below the segmented bar
        const listTop = barY + barH + 18 * s;
        const rowGap = 10 * s;
        const rowH = (maxY - listTop - rowGap * 2) / 3;

        const segments = [
          {
            label: 'التعليمات',
            desc: 'قواعد النظام والتوجيه الأساسي',
            pct: Math.round(p1 * 100),
            color: C.slate,
            delay: 0.65,
          },
          {
            label: 'المحادثة',
            desc: 'سجل الرسائل والأسئلة المتبادلة',
            pct: Math.round(p2 * 100),
            color: C.creamMuted,
            delay: 1.35,
          },
          {
            label: 'الملفات',
            desc: 'المستندات والأكواد المرفقة',
            pct: Math.round(p3 * 100),
            color: C.coral,
            delay: 2.25,
          },
        ];

        segments.forEach((seg, idx) => {
          const ry = listTop + idx * (rowH + rowGap);
          const rA = easeOutCubic(invLerp(seg.delay, seg.delay + 0.45, t));

          drawGlass(ctx, left, ry, W, rowH, rA, 16 * s, idx === 2 && warnP > 0.3);

          // Swatch dot on right
          const dotX = R - 22 * s;
          const dotY = ry + rowH * 0.5;
          if (idx === 2 && warnP > 0.2) {
            drawGlowDot(ctx, dotX, dotY, 6 * s, seg.color, C.coralGlow, rA);
          } else {
            ctx.save();
            ctx.globalAlpha = rA;
            ctx.fillStyle = seg.color;
            ctx.beginPath();
            ctx.arc(dotX, dotY, 6 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          drawDisplay(ctx, seg.label, R - 40 * s, ry + rowH * 0.45, 18 * s, C.cream, 'right', rA);
          drawSub(ctx, seg.desc, R - 40 * s, ry + rowH * 0.77, 14 * s, C.creamMuted, 'right', rA * 0.9);
          drawDisplay(
            ctx,
            `${seg.pct}%`,
            left + 20 * s,
            ry + rowH * 0.60,
            20 * s,
            idx === 2 ? C.coral : C.cream,
            'left',
            rA
          );
        });
      },
    },
  ]);
})();
