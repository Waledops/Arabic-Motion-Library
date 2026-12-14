// =========================================================================
//  PACK 4 — EDITORIAL & CONCEPTS (Templates 31–40)
//  Category: 'editorial' ('نصوص ومفاهيم')
//  Design System: Brand Dark (60% Navy/Slate, 30% Cream, 10% Coral)
// =========================================================================

(() => {
  const {
    C, clamp, lerp, invLerp,
    easeOutCubic, easeOutQuart, easeInOutCubic, easeOutBack,
    drawBg, layout, drawDisplay, drawSub, drawGlass, drawHeader,
  } = MG;

  function measureTextWidth(ctx, text, font) {
    ctx.save();
    ctx.direction = 'rtl';
    ctx.font = font;
    const w = ctx.measureText(text).width;
    ctx.restore();
    return w;
  }

  function displayFont(size) {
    return `800 ${size}px "Tajawal ExtraBold", "Tajawal", "Segoe UI", sans-serif`;
  }

  function subFont(size) {
    return `600 ${size}px "Segoe UI Semibold", "Segoe UI", "Tajawal", sans-serif`;
  }

  function drawCoralBadge(ctx, text, rx, cy, size, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const f = subFont(size);
    const tw = Math.max(54 * (size / 14), measureTextWidth(ctx, text, f) + 22 * (size / 14));
    const th = size + 10 * (size / 14);
    ctx.fillStyle = C.coral;
    ctx.beginPath();
    ctx.roundRect(rx - tw, cy - th * 0.5, tw, th, 999);
    ctx.fill();
    ctx.restore();
    drawSub(ctx, text, rx - tw * 0.5, cy + size * 0.34, size, '#FFFFFF', 'center', alpha);
  }

  function drawMutedBadge(ctx, text, rx, cy, size, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const f = subFont(size);
    const tw = Math.max(54 * (size / 14), measureTextWidth(ctx, text, f) + 22 * (size / 14));
    const th = size + 10 * (size / 14);
    ctx.fillStyle = C.slateSoft;
    ctx.beginPath();
    ctx.roundRect(rx - tw, cy - th * 0.5, tw, th, 999);
    ctx.fill();
    ctx.restore();
    drawSub(ctx, text, rx - tw * 0.5, cy + size * 0.34, size, C.creamMuted, 'center', alpha);
  }

  MG.register([
    // =====================================================================
    // 31. key-quote — الفكرة الجوهرية (Highlighted Key Quote)
    // =====================================================================
    {
      id: 'key-quote',
      num: 31,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'الفكرة الجوهرية',
      titleEn: 'Highlighted Key Quote',
      useCase: 'إبراز قاعدة ذهبية أو اقتباس محوري بتمرير قلم تمييز مرجاني خلف العبارة الأهم',
      is3D: false,
      duration: 5.2,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.52, 0.44);
        const L = layout(w, h);
        const { s, R, W, CX } = L;
        const topY = drawHeader(ctx, L, 'اقتباس محوري', 'الفكرة الجوهرية', 'عندما تختصر الفكرة تصبح أشد تأثيراً', t);

        const maxBottom = h * 0.825;
        const cardY = topY + 20 * s;
        const cardH = Math.min(286 * s, maxBottom - cardY);

        const cardP = easeOutCubic(invLerp(0.32, 0.85, t));
        const cardSlide = (1 - cardP) * 20 * s;
        drawGlass(ctx, L.L, cardY + cardSlide, W, cardH, cardP, 24 * s, false);

        if (cardP <= 0.01) return;

        // Soft ambient coral glow behind quote mark
        const qP = easeOutBack(invLerp(0.48, 1.05, t), 1.25);
        ctx.save();
        ctx.globalAlpha = clamp(qP, 0, 1) * 0.9;
        const qX = R - 24 * s;
        const qY = cardY + cardSlide + 54 * s;
        const glow = ctx.createRadialGradient(qX - 18 * s, qY - 12 * s, 0, qX - 18 * s, qY - 12 * s, 56 * s);
        glow.addColorStop(0, C.coralSoft);
        glow.addColorStop(1, 'rgba(255, 107, 91, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(qX - 18 * s, qY - 12 * s, 56 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Large stylized coral quotation mark
        ctx.save();
        ctx.globalAlpha = clamp(qP, 0, 1);
        ctx.translate(qX, qY);
        const qScale = lerp(0.7, 1, clamp(qP, 0, 1.1));
        ctx.scale(qScale, qScale);
        drawDisplay(ctx, '”', 0, 0, 66 * s, C.coral, 'right', 1);
        ctx.restore();

        // Three Arabic quote lines
        const lines = [
          { text: 'في عالمٍ يزدحم بالتفاصيل والمشتتات،', start: 0.72, isKey: false },
          { text: 'الوضوح يتفوق على التعقيد', start: 1.02, isKey: true },
          { text: 'في كل رسالةٍ تترك أثراً حقيقياً.', start: 1.32, isKey: false },
        ];

        const textR = R - 26 * s;
        const baseLineY = cardY + cardSlide + 106 * s;
        const lineGap = 44 * s;

        lines.forEach((ln, idx) => {
          const p = easeOutCubic(invLerp(ln.start, ln.start + 0.5, t));
          const ly = baseLineY + idx * lineGap + (1 - p) * 12 * s;
          if (p <= 0.01) return;

          if (ln.isKey) {
            const hlP = easeInOutCubic(invLerp(1.65, 2.45, t));
            const keySize = 22.5 * s;
            const keyW = measureTextWidth(ctx, ln.text, displayFont(keySize));
            const padX = 10 * s;
            const barFullW = Math.min(W - 44 * s, keyW + padX * 2);
            const curW = barFullW * hlP;
            const barH = 32 * s;
            const barRight = textR + padX;

            if (curW > 1) {
              ctx.save();
              ctx.globalAlpha = p;
              // Coral marker highlight behind text
              ctx.fillStyle = 'rgba(255, 107, 91, 0.24)';
              ctx.beginPath();
              ctx.roundRect(barRight - curW, ly - 23 * s, curW, barH, 8 * s);
              ctx.fill();

              // Crisp coral underline sweep
              ctx.fillStyle = C.coral;
              ctx.beginPath();
              ctx.roundRect(barRight - curW, ly + 8 * s, curW, 3 * s, 999);
              ctx.fill();
              ctx.restore();
            }

            drawDisplay(ctx, ln.text, textR, ly, keySize, C.cream, 'right', p);
          } else {
            drawSub(ctx, ln.text, textR, ly, 16.5 * s, C.creamMuted, 'right', p);
          }
        });

        // Bottom subtle editorial divider & caption
        const footP = easeOutCubic(invLerp(2.3, 2.9, t));
        if (footP > 0.01) {
          const divY = cardY + cardSlide + cardH - 52 * s;
          ctx.save();
          ctx.globalAlpha = footP;
          ctx.fillStyle = C.line;
          ctx.fillRect(L.L + 26 * s, divY, (W - 52 * s) * footP, 1 * s);
          ctx.restore();

          drawSub(ctx, 'مبدأ التصميم التحريري', textR, divY + 28 * s, 14.5 * s, C.creamMuted, 'right', footP * 0.85);
          drawSub(ctx, '٠١', L.L + 26 * s, divY + 28 * s, 14.5 * s, C.coral, 'left', footP);
        }
      },
    },

    // =====================================================================
    // 32. quick-checklist — قائمة التحقق السريع (Animated Checklist)
    // =====================================================================
    {
      id: 'quick-checklist',
      num: 32,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'قائمة التحقق السريع',
      titleEn: 'Animated Checklist',
      useCase: 'مقارنة سريعة بين الممارسات الصحيحة والخطأ الشائع الذي يجب تجنبه',
      is3D: false,
      duration: 5.4,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.47);
        const L = layout(w, h);
        const { s, R, W } = L;
        const topY = drawHeader(ctx, L, 'معايير الجودة', 'قائمة التحقق السريع', 'ثلاث ممارسات صحيحة وخطأ واحد شائع', t);

        const items = [
          { title: 'فكرة واحدة في كل مشهد', sub: 'يمنع تشتيت ذهن المتابع', good: true, coralCheck: false },
          { title: 'تباين مريح بين النص والخلفية', sub: 'يسهّل القراءة على الهاتف', good: true, coralCheck: false },
          { title: 'إيقاع بصري يبرز الأهم', sub: 'يوجه الانتباه نحو الهدف', good: true, coralCheck: true },
          { title: 'حشو الشاشة بنصوص طويلة', sub: 'يُفقد المقطع جاذبيته فوراً', good: false, coralCheck: true },
        ];

        const maxBottom = h * 0.825;
        const startY = topY + 14 * s;
        const gap = 11 * s;
        const rowH = Math.min(64 * s, (maxBottom - startY - gap * 3) / 4);

        items.forEach((item, idx) => {
          const enterStart = 0.42 + idx * 0.34;
          const enterP = easeOutCubic(invLerp(enterStart, enterStart + 0.45, t));
          if (enterP <= 0.005) return;

          const ry = startY + idx * (rowH + gap);
          const slideX = (1 - enterP) * 24 * s;

          // Row 4 dims after its X is drawn
          const avoidP = item.good ? 0 : easeInOutCubic(invLerp(2.45, 3.15, t));
          const rowAlpha = enterP * (item.good ? 1 : lerp(1, 0.46, avoidP));

          drawGlass(ctx, L.L + slideX, ry, W, rowH, rowAlpha, 16 * s, !item.good && avoidP < 0.5);

          // Badge circle on the right
          const badgeR = 16 * s;
          const bx = R - 28 * s + slideX;
          const by = ry + rowH * 0.5;

          ctx.save();
          ctx.globalAlpha = rowAlpha;
          ctx.fillStyle = item.good
            ? (item.coralCheck ? C.coralSoft : C.glassFillStrong)
            : (avoidP > 0.05 ? C.coralSoft : C.glassFillStrong);
          ctx.beginPath();
          ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Animated Checkmark or X
          const iconStart = enterStart + 0.32;
          const iconP = easeOutCubic(invLerp(iconStart, iconStart + 0.4, t));
          if (iconP > 0.01) {
            ctx.save();
            ctx.globalAlpha = item.good ? enterP : lerp(enterP, 0.88, avoidP);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 2.6 * s;

            if (item.good) {
              ctx.strokeStyle = item.coralCheck ? C.coral : C.cream;
              const p0 = [bx - 6.5 * s, by + 0.5 * s];
              const p1 = [bx - 1.5 * s, by + 5.5 * s];
              const p2 = [bx + 7 * s, by - 5 * s];
              ctx.beginPath();
              ctx.moveTo(p0[0], p0[1]);
              if (iconP < 0.45) {
                const u = iconP / 0.45;
                ctx.lineTo(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u));
              } else {
                const u = (iconP - 0.45) / 0.55;
                ctx.lineTo(p1[0], p1[1]);
                ctx.lineTo(lerp(p1[0], p2[0], u), lerp(p1[1], p2[1], u));
              }
              ctx.stroke();
            } else {
              const xDrawP = easeOutCubic(invLerp(2.15, 2.7, t));
              if (xDrawP > 0.01) {
                ctx.strokeStyle = C.coral;
                const d = 5.5 * s;
                const leg1 = clamp(xDrawP * 2, 0, 1);
                const leg2 = clamp((xDrawP - 0.45) * 2, 0, 1);
                ctx.beginPath();
                ctx.moveTo(bx - d, by - d);
                ctx.lineTo(lerp(bx - d, bx + d, leg1), lerp(by - d, by + d, leg1));
                ctx.stroke();
                if (leg2 > 0.01) {
                  ctx.beginPath();
                  ctx.moveTo(bx + d, by - d);
                  ctx.lineTo(lerp(bx + d, bx - d, leg2), lerp(by - d, by + d, leg2));
                  ctx.stroke();
                }
              }
            }
            ctx.restore();
          }

          // Text block strictly contained inside row with comfortable left/right padding
          const textR = bx - badgeR - 12 * s;
          const titleY = ry + rowH * 0.44;
          const subY = ry + rowH * 0.77;
          drawDisplay(ctx, item.title, textR, titleY, 15.5 * s, C.cream, 'right', rowAlpha);
          drawSub(ctx, item.sub, textR, subY, 13.5 * s, C.creamMuted, 'right', rowAlpha * 0.88);

          // Animated strikethrough on row 4 when X appears
          if (!item.good && avoidP > 0.01) {
            const titleW = measureTextWidth(ctx, item.title, displayFont(15.5 * s));
            const strikeW = Math.min(titleW, textR - (L.L + 16 * s)) * avoidP;
            ctx.save();
            ctx.globalAlpha = avoidP * 0.85;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 2 * s;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(textR, titleY - 5 * s);
            ctx.lineTo(textR - strikeW, titleY - 5 * s);
            ctx.stroke();
            ctx.restore();
          }
        });
      },
    },

    // =====================================================================
    // 33. prompt-chat-ui — هندسة الأمر الذكي (Prompt -> Smart Response UI)
    // =====================================================================
    {
      id: 'prompt-chat-ui',
      num: 33,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'هندسة الأمر الذكي',
      titleEn: 'Prompt to Smart Response UI',
      useCase: 'توضيح تحول الأمر الدقيق إلى مخرج ذكي ومنظم داخل واجهة محادثة',
      is3D: false,
      duration: 5.6,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.46);
        const L = layout(w, h);
        const { s, R, W } = L;
        const topY = drawHeader(ctx, L, 'هندسة الأوامر', 'هندسة الأمر الذكي', 'من مدخل محدد إلى نتيجة احترافية', t);

        const maxBottom = h * 0.825;
        let curY = topY + 14 * s;

        // 1. User prompt bubble (full-width aligned so text never overflows!)
        const promptP = easeOutBack(invLerp(0.38, 0.95, t), 1.15);
        const bubW = W;
        const bubH = 74 * s;
        const bubX = R - bubW + (1 - clamp(promptP, 0, 1.05)) * 22 * s;

        if (promptP > 0.01) {
          ctx.save();
          ctx.globalAlpha = clamp(promptP, 0, 1);
          ctx.fillStyle = C.glassFillStrong;
          ctx.beginPath();
          ctx.roundRect(bubX, curY, bubW, bubH, [18 * s, 4 * s, 18 * s, 18 * s]);
          ctx.fill();

          const lg = ctx.createLinearGradient(bubX, curY, bubX, curY + bubH);
          lg.addColorStop(0, C.glassTop);
          lg.addColorStop(0.35, 'rgba(244, 237, 224, 0)');
          ctx.fillStyle = lg;
          ctx.fill();
          ctx.restore();

          drawCoralBadge(ctx, 'أنت', bubX + bubW - 14 * s, curY + 21 * s, 13.5 * s, clamp(promptP, 0, 1));
          drawDisplay(ctx, 'أمر واضح ومحدد', bubX + bubW - 72 * s, curY + 26 * s, 16.5 * s, C.cream, 'right', clamp(promptP, 0, 1));
          drawSub(ctx, 'لخّص الفكرة في 3 نقاط عملية ومباشرة', bubX + bubW - 16 * s, curY + 55 * s, 14 * s, C.creamMuted, 'right', clamp(promptP, 0, 1));
        }

        curY += bubH + 14 * s;

        // 2. Typing indicator (pulsing 3 dots) that fades out as AI card unfolds
        const dotsIn = easeOutCubic(invLerp(0.95, 1.3, t));
        const dotsOut = 1 - easeInOutCubic(invLerp(1.95, 2.25, t));
        const dotsA = dotsIn * dotsOut;

        if (dotsA > 0.01) {
          const pillW = 74 * s;
          const pillH = 34 * s;
          drawGlass(ctx, L.L, curY, pillW, pillH, dotsA, 17 * s, false);
          for (let i = 0; i < 3; i++) {
            const wave = Math.sin(t * 7.5 - i * 0.9);
            const dotY = curY + pillH * 0.5 - Math.max(0, wave) * 4 * s;
            const dotX = L.L + 22 * s + i * 15 * s;
            ctx.save();
            ctx.globalAlpha = dotsA * (0.45 + 0.55 * (wave * 0.5 + 0.5));
            ctx.fillStyle = i === 1 ? C.coral : C.cream;
            ctx.beginPath();
            ctx.arc(dotX, dotY, 3.6 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // 3. Rich Soft Tonal Glass AI Response Card unfolding below
        const respP = easeOutQuart(invLerp(2.0, 2.85, t));
        if (respP > 0.01) {
          const respH = Math.min(198 * s, maxBottom - curY);
          const curH = Math.max(24 * s, respH * respP);
          drawGlass(ctx, L.L, curY, W, curH, respP, [4 * s, 20 * s, 20 * s, 20 * s], false);

          ctx.save();
          ctx.beginPath();
          ctx.roundRect(L.L, curY, W, curH, [4 * s, 20 * s, 20 * s, 20 * s]);
          ctx.clip();

          // Header inside AI card
          const hdrP = easeOutCubic(invLerp(2.15, 2.6, t));
          ctx.save();
          ctx.globalAlpha = hdrP;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(R - 22 * s, curY + 26 * s, 4.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, 'الاستجابة الذكية', R - 34 * s, curY + 31 * s, 16.5 * s, C.cream, 'right', hdrP);
          drawSub(ctx, 'مخرج منظم', L.L + 20 * s, curY + 31 * s, 14 * s, C.coral, 'left', hdrP * 0.9);

          // Divider
          ctx.save();
          ctx.globalAlpha = hdrP * 0.7;
          ctx.fillStyle = C.line;
          ctx.fillRect(L.L + 20 * s, curY + 46 * s, W - 40 * s, 1 * s);
          ctx.restore();

          // 3 concise bullet points strictly inside card padding
          const bullets = [
            'تحديد الهدف في جملة واحدة',
            'ترتيب الخطوات حسب الأولوية',
            'حذف الحشو لسرعة التنفيذ',
          ];

          bullets.forEach((txt, i) => {
            const bp = easeOutCubic(invLerp(2.45 + i * 0.28, 2.9 + i * 0.28, t));
            if (bp <= 0.01) return;
            const by = curY + 76 * s + i * 33 * s + (1 - bp) * 8 * s;

            ctx.save();
            ctx.globalAlpha = bp;
            ctx.fillStyle = i === 0 ? C.coral : C.creamMuted;
            ctx.beginPath();
            ctx.arc(R - 23 * s, by - 5 * s, 3 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            drawSub(ctx, txt, R - 35 * s, by, 14.5 * s, i === 0 ? C.cream : C.creamMuted, 'right', bp);
          });

          // Bottom summary chip
          const chipP = easeOutCubic(invLerp(3.35, 3.85, t));
          if (chipP > 0.01 && respH > 170 * s) {
            const chipY = curY + respH - 28 * s;
            ctx.save();
            ctx.globalAlpha = chipP;
            ctx.fillStyle = C.coralSoft;
            ctx.beginPath();
            ctx.roundRect(R - 178 * s, chipY - 12 * s, 158 * s, 24 * s, 999);
            ctx.fill();
            ctx.restore();
            drawSub(ctx, 'جاهز للتطبيق المباشر', R - 99 * s, chipY + 5 * s, 14 * s, C.coral, 'center', chipP);
          }

          ctx.restore();
        }
      },
    },

    // =====================================================================
    // 34. keyword-spotlight — الكلمة المفتاحية (Spotlight Keyword Reveal)
    // =====================================================================
    {
      id: 'keyword-spotlight',
      num: 34,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'الكلمة المفتاحية',
      titleEn: 'Spotlight Keyword Reveal',
      useCase: 'تركيز انتباه المشاهد على جملة محورية واحدة وسط فقرة نصية كاملة',
      is3D: false,
      duration: 5.2,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.46);
        const L = layout(w, h);
        const { s, R, W, CX } = L;
        const topY = drawHeader(ctx, L, 'تركيز بصري', 'الكلمة المفتاحية', 'اجعل المعنى الأساسي يقفز أمام القارئ', t);

        const maxBottom = h * 0.825;
        const cardY = topY + 20 * s;
        const cardH = Math.min(276 * s, maxBottom - cardY);

        const cardP = easeOutCubic(invLerp(0.32, 0.85, t));
        drawGlass(ctx, L.L, cardY, W, cardH, cardP, 24 * s, false);
        if (cardP <= 0.01) return;

        const lines = [
          { text: 'كثرة العناصر لا تصنع قيمة حقيقية،', key: false },
          { text: 'وإضافة تفاصيل زائدة تشتت الانتباه؛', key: false },
          { text: 'البساطة هي القوة', key: true },
          { text: 'التي تمنح رسالتك حضوراً لا يُنسى.', key: false },
        ];

        const textReveal = easeOutCubic(invLerp(0.55, 1.2, t));
        const spotLock = easeOutBack(invLerp(1.45, 2.35, t), 1.1);
        const spotSweep = easeInOutCubic(invLerp(1.3, 2.2, t));

        const textR = R - 26 * s;
        const firstLineY = cardY + 66 * s;
        const lineStep = 48 * s;
        const keyIdx = 2;
        const keyY = firstLineY + keyIdx * lineStep;

        // Ambient dimness shifts when spotlight locks
        const dimOthers = lerp(0.52, 0.26, clamp(spotSweep, 0, 1));

        // Sweeping coral spotlight glow & pill locking onto key phrase
        if (spotSweep > 0.01) {
          const keyFont = displayFont(23 * s);
          const kw = measureTextWidth(ctx, lines[keyIdx].text, keyFont);
          const pillW = kw + 32 * s;
          const pillH = 42 * s;
          const targetX = textR - kw - 16 * s;
          const targetY = keyY - 29 * s;

          // Sweep from top-left toward target position
          const curX = lerp(L.L + 22 * s, targetX, clamp(spotLock, 0, 1.06));
          const curY = lerp(cardY + 26 * s, targetY, clamp(spotLock, 0, 1.06));

          // Soft halo behind pill
          ctx.save();
          ctx.globalAlpha = clamp(spotSweep, 0, 1) * 0.85;
          const halo = ctx.createRadialGradient(
            curX + pillW * 0.5, curY + pillH * 0.5, 4 * s,
            curX + pillW * 0.5, curY + pillH * 0.5, pillW * 0.82
          );
          halo.addColorStop(0, C.coralGlow);
          halo.addColorStop(1, 'rgba(255, 107, 91, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(curX + pillW * 0.5, curY + pillH * 0.5, pillW * 0.82, 0, Math.PI * 2);
          ctx.fill();

          // Crisp coral spotlight pill
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(curX, curY, pillW, pillH, 999);
          ctx.fill();
          ctx.restore();
        }

        // Render the 4 paragraph lines
        lines.forEach((ln, idx) => {
          const ly = firstLineY + idx * lineStep;
          if (!ln.key) {
            // Subtle soft-focus blur simulation using dual low-alpha micro-offsets
            const blurAlpha = textReveal * dimOthers;
            drawSub(ctx, ln.text, textR - 1.2 * s, ly, 16.5 * s, C.creamMuted, 'right', blurAlpha * 0.35);
            drawSub(ctx, ln.text, textR + 1.2 * s, ly, 16.5 * s, C.creamMuted, 'right', blurAlpha * 0.35);
            drawSub(ctx, ln.text, textR, ly, 16.5 * s, C.creamMuted, 'right', blurAlpha);
          } else {
            const keyA = clamp(textReveal, 0, 1);
            const focusP = clamp(spotSweep, 0, 1);
            const col = focusP > 0.45 ? C.cream : C.creamMuted;
            const alpha = lerp(dimOthers, 1, focusP) * keyA;
            drawDisplay(ctx, ln.text, textR, ly, 23 * s, col, 'right', alpha);
          }
        });

        // Bottom subtle editorial cue
        const cueP = easeOutCubic(invLerp(2.5, 3.1, t));
        drawSub(ctx, 'فكرة محورية واحدة تغني عن فقرة كاملة', CX, cardY + cardH - 26 * s, 14.5 * s, C.creamMuted, 'center', cueP * 0.85);
      },
    },

    // =====================================================================
    // 35. myth-vs-reality — الخرافة مقابل الحقيقة (Myth vs Reality Card Swap)
    // =====================================================================
    {
      id: 'myth-vs-reality',
      num: 35,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'الخرافة مقابل الحقيقة',
      titleEn: 'Myth vs Reality Card Swap',
      useCase: 'تصحيح مفهوم مغلوط وتقديم الحقيقة العملية بأسلوب بصري حاسم',
      is3D: false,
      duration: 5.4,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, R, W } = L;
        const topY = drawHeader(ctx, L, 'تصحيح مفاهيم', 'الخرافة مقابل الحقيقة', 'تجاوز المعتقد الخاطئ نحو الفهم الصحيح', t);

        const maxBottom = h * 0.825;
        const availH = maxBottom - (topY + 14 * s);
        const gap = 16 * s;
        const cardH = Math.min(134 * s, (availH - gap) * 0.5);

        // --- TOP CARD: الخرافة ---
        const mythIn = easeOutCubic(invLerp(0.38, 0.92, t));
        const strikeP = easeInOutCubic(invLerp(1.3, 1.95, t));
        const mythDim = lerp(1, 0.5, strikeP);
        const mythY = topY + 14 * s - strikeP * 5 * s + (1 - mythIn) * 18 * s;

        if (mythIn > 0.01) {
          drawGlass(ctx, L.L, mythY, W, cardH, mythIn * mythDim, 20 * s, true);
          drawMutedBadge(ctx, 'الخرافة', R - 20 * s, mythY + 28 * s, 14 * s, mythIn * mythDim);

          const mythTitle = 'النجاح يعني ساعات عمل أطول';
          const mythTitleY = mythY + cardH * 0.61;
          drawDisplay(ctx, mythTitle, R - 20 * s, mythTitleY, 18.5 * s, C.cream, 'right', mythIn * mythDim);
          drawSub(ctx, 'جهد متواصل دون تحسين الطريقة', R - 20 * s, mythY + cardH * 0.84, 14 * s, C.creamMuted, 'right', mythIn * mythDim * 0.9);

          // Animated coral strikethrough across myth headline
          if (strikeP > 0.01) {
            const tw = Math.min(measureTextWidth(ctx, mythTitle, displayFont(18.5 * s)), W - 40 * s);
            const sx = R - 20 * s;
            const sy = mythTitleY - 6 * s;
            ctx.save();
            ctx.globalAlpha = mythIn * 0.92;
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 3 * s;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx - tw * strikeP, sy);
            ctx.stroke();
            ctx.restore();
          }
        }

        // --- BOTTOM CARD: الحقيقة ---
        const realP = easeOutBack(invLerp(1.95, 2.68, t), 1.15);
        if (realP > 0.01) {
          const realY = topY + 14 * s + cardH + gap + (1 - clamp(realP, 0, 1.06)) * 34 * s;
          const realA = clamp(realP, 0, 1);

          drawGlass(ctx, L.L, realY, W, cardH, realA, 20 * s, false);

          // Subtle coral inner glow + right accent bar (clipped cleanly)
          ctx.save();
          ctx.globalAlpha = realA;
          ctx.beginPath();
          ctx.roundRect(L.L, realY, W, cardH, 20 * s);
          ctx.clip();

          const g = ctx.createRadialGradient(R - 30 * s, realY + 30 * s, 0, R - 30 * s, realY + 30 * s, W * 0.7);
          g.addColorStop(0, 'rgba(255, 107, 91, 0.14)');
          g.addColorStop(1, 'rgba(255, 107, 91, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(L.L, realY, W, cardH);

          // Coral vertical bar on RTL right edge
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(R - 5 * s, realY + 18 * s, 5 * s, cardH - 36 * s, 999);
          ctx.fill();
          ctx.restore();

          drawCoralBadge(ctx, 'الحقيقة', R - 22 * s, realY + 28 * s, 14 * s, realA);
          drawDisplay(ctx, 'النظام الذكي يضاعف أثرك', R - 22 * s, realY + cardH * 0.61, 19 * s, C.cream, 'right', realA);
          drawSub(ctx, 'التركيز يصنع نتائج أكبر بجهد أذكى', R - 22 * s, realY + cardH * 0.84, 14 * s, C.creamMuted, 'right', realA);
        }
      },
    },

    // =====================================================================
    // 36. success-equation — معادلة النجاح (Visual Equation Builder)
    // =====================================================================
    {
      id: 'success-equation',
      num: 36,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'معادلة النجاح',
      titleEn: 'Visual Equation Builder',
      useCase: 'تبسيط أي منهجية نجاح إلى عناصر مركبة تقود إلى نتيجة واضحة',
      is3D: false,
      duration: 5.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, R, W, CX } = L;
        const topY = drawHeader(ctx, L, 'منهجية العمل', 'معادلة النجاح', 'عناصر بسيطة تصنع نتيجة استثنائية', t);

        const maxBottom = h * 0.825;
        const startY = topY + 12 * s;
        const blocks = [
          { title: 'فكرة واضحة', role: 'البداية الصحيحة', start: 0.42 },
          { title: 'نظام ذكي', role: 'أداة التنفيذ', start: 0.88 },
          { title: 'استمرارية', role: 'سر التراكم', start: 1.34 },
        ];

        const blockH = 48 * s;
        const gap = 22 * s;

        blocks.forEach((b, i) => {
          const bp = easeOutBack(invLerp(b.start, b.start + 0.48, t), 1.15);
          if (bp > 0.01) {
            const by = startY + i * (blockH + gap) + (1 - clamp(bp, 0, 1.05)) * 16 * s;
            const ba = clamp(bp, 0, 1);
            drawGlass(ctx, L.L, by, W, blockH, ba, 16 * s, i === 1);

            // Number dot on right
            ctx.save();
            ctx.globalAlpha = ba;
            ctx.fillStyle = C.glassFillStrong;
            ctx.beginPath();
            ctx.arc(R - 26 * s, by + blockH * 0.5, 13 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            drawSub(ctx, String(i + 1), R - 26 * s, by + blockH * 0.5 + 5 * s, 14 * s, C.cream, 'center', ba);

            drawDisplay(ctx, b.title, R - 50 * s, by + blockH * 0.5 + 6 * s, 18.5 * s, C.cream, 'right', ba);
            drawSub(ctx, b.role, L.L + 20 * s, by + blockH * 0.5 + 5 * s, 14.5 * s, C.creamMuted, 'left', ba * 0.9);
          }

          // Animated "+" badge between blocks
          if (i < blocks.length - 1) {
            const plusP = easeOutBack(invLerp(b.start + 0.32, b.start + 0.65, t), 1.4);
            if (plusP > 0.01) {
              const py = startY + (i + 1) * blockH + i * gap + gap * 0.5;
              const pr = 10 * s * clamp(plusP, 0, 1.1);
              ctx.save();
              ctx.globalAlpha = clamp(plusP, 0, 1);
              ctx.fillStyle = C.slateSoft;
              ctx.beginPath();
              ctx.arc(CX, py, pr, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = C.cream;
              ctx.lineWidth = 2 * s;
              ctx.lineCap = 'round';
              const d = 4.5 * s * clamp(plusP, 0, 1);
              ctx.beginPath();
              ctx.moveTo(CX - d, py);
              ctx.lineTo(CX + d, py);
              ctx.moveTo(CX, py - d);
              ctx.lineTo(CX, py + d);
              ctx.stroke();
              ctx.restore();
            }
          }
        });

        // Animated horizontal equals divider
        const eqY = startY + 3 * blockH + 2 * gap + 22 * s;
        const eqP = easeInOutCubic(invLerp(1.88, 2.42, t));
        if (eqP > 0.01) {
          ctx.save();
          ctx.globalAlpha = eqP;
          ctx.strokeStyle = C.lineStrong;
          ctx.lineWidth = 1.5 * s;
          const halfSpan = (W * 0.44) * eqP;
          ctx.beginPath();
          ctx.moveTo(CX - halfSpan, eqY);
          ctx.lineTo(CX - 20 * s, eqY);
          ctx.moveTo(CX + 20 * s, eqY);
          ctx.lineTo(CX + halfSpan, eqY);
          ctx.stroke();

          ctx.fillStyle = C.glassFillStrong;
          ctx.beginPath();
          ctx.arc(CX, eqY, 13 * s, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 2.2 * s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(CX - 5.5 * s, eqY - 3 * s);
          ctx.lineTo(CX + 5.5 * s, eqY - 3 * s);
          ctx.moveTo(CX - 5.5 * s, eqY + 3 * s);
          ctx.lineTo(CX + 5.5 * s, eqY + 3 * s);
          ctx.stroke();
          ctx.restore();
        }

        // Bold glowing coral result pill
        const resP = easeOutBack(invLerp(2.35, 3.05, t), 1.3);
        if (resP > 0.01) {
          const resY = eqY + 22 * s;
          const resH = Math.min(70 * s, maxBottom - resY);
          const sc = lerp(0.88, 1, clamp(resP, 0, 1.08));
          const rw = W * sc;
          const rx = CX - rw * 0.5;
          const ry = resY + (resH * (1 - sc)) * 0.5;
          const rh = resH * sc;

          // Warm coral radial glow
          ctx.save();
          ctx.globalAlpha = clamp(resP, 0, 1) * (0.75 + 0.15 * Math.sin(t * 3.2));
          const glow = ctx.createRadialGradient(CX, resY + resH * 0.5, 10 * s, CX, resY + resH * 0.5, W * 0.58);
          glow.addColorStop(0, C.coralGlow);
          glow.addColorStop(1, 'rgba(255, 107, 91, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(L.L - 20 * s, resY - 24 * s, W + 40 * s, resH + 48 * s);
          ctx.restore();

          // Coral result pill
          ctx.save();
          ctx.globalAlpha = clamp(resP, 0, 1);
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(rx, ry, rw, rh, 20 * s);
          ctx.fill();

          const sheen = ctx.createLinearGradient(rx, ry, rx, ry + rh);
          sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
          sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sheen;
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, 'نتائج استثنائية', CX, resY + resH * 0.48, 22 * s, '#FFFFFF', 'center', clamp(resP, 0, 1));
          drawSub(ctx, 'الأثر التراكمي للوضوح والانضباط', CX, resY + resH * 0.8, 14.5 * s, C.cream, 'center', clamp(resP, 0, 1) * 0.92);
        }
      },
    },

    // =====================================================================
    // 37. venn-sweetspot — نقطة التقاطع الذهبية (Venn Diagram Sweet Spot)
    // =====================================================================
    {
      id: 'venn-sweetspot',
      num: 37,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'نقطة التقاطع الذهبية',
      titleEn: 'Venn Diagram Sweet Spot',
      useCase: 'توضيح التقاء عاملين رئيسيين لتوليد منطقة القيمة والتميز',
      is3D: false,
      duration: 5.4,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.5);
        const L = layout(w, h);
        const { s, CX } = L;
        const topY = drawHeader(ctx, L, 'مناطق القيمة', 'نقطة التقاطع الذهبية', 'حيث يلتقي الإتقان مع الشغف الحقيقي', t);

        const maxBottom = h * 0.825;
        const stageMidY = lerp(topY + 10 * s, maxBottom - 44 * s, 0.48);
        const rad = Math.min(98 * s, L.W * 0.33);

        const enterP = easeOutCubic(invLerp(0.35, 1.0, t));
        const glideP = easeInOutCubic(invLerp(1.05, 2.35, t));
        const offset = lerp(96 * s, 50 * s, glideP);

        const rightX = CX + offset;
        const leftX = CX - offset;

        if (enterP > 0.01) {
          // Right circle: المهارة (slate)
          ctx.save();
          ctx.globalAlpha = enterP;
          ctx.fillStyle = 'rgba(58, 80, 107, 0.58)';
          ctx.beginPath();
          ctx.arc(rightX, stageMidY, rad * lerp(0.84, 1, enterP), 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = C.line;
          ctx.lineWidth = 1.2 * s;
          ctx.stroke();
          ctx.restore();

          // Left circle: الشغف (cream-glass)
          ctx.save();
          ctx.globalAlpha = enterP;
          ctx.fillStyle = 'rgba(244, 237, 224, 0.12)';
          ctx.beginPath();
          ctx.arc(leftX, stageMidY, rad * lerp(0.84, 1, enterP), 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = C.line;
          ctx.lineWidth = 1.2 * s;
          ctx.stroke();
          ctx.restore();

          // Warm coral intersection lens (clipped to both circles)
          const glowP = easeOutCubic(invLerp(1.75, 2.65, t));
          if (glowP > 0.01) {
            const pulse = 0.88 + 0.12 * Math.sin(t * 3.4);
            ctx.save();
            ctx.globalAlpha = enterP * glowP;
            ctx.beginPath();
            ctx.arc(rightX, stageMidY, rad, 0, Math.PI * 2);
            ctx.clip();

            const ig = ctx.createRadialGradient(CX, stageMidY, 4 * s, CX, stageMidY, rad * 0.88);
            ig.addColorStop(0, `rgba(255, 107, 91, ${0.88 * pulse})`);
            ig.addColorStop(1, 'rgba(255, 107, 91, 0.38)');
            ctx.fillStyle = ig;
            ctx.beginPath();
            ctx.arc(leftX, stageMidY, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Outer circle labels (pushed cleanly toward outer halves)
          const outerLabelShift = lerp(0, 20 * s, glideP);
          drawDisplay(ctx, 'المهارة', rightX + outerLabelShift, stageMidY - 2 * s, 19 * s, C.cream, 'center', enterP);
          drawSub(ctx, 'ما تتقنه', rightX + outerLabelShift, stageMidY + 21 * s, 14 * s, C.creamMuted, 'center', enterP * 0.9);

          drawDisplay(ctx, 'الشغف', leftX - outerLabelShift, stageMidY - 2 * s, 19 * s, C.cream, 'center', enterP);
          drawSub(ctx, 'ما تحبه', leftX - outerLabelShift, stageMidY + 21 * s, 14 * s, C.creamMuted, 'center', enterP * 0.9);

          // Intersection label pill floating neatly above/onto center with hairline link
          const sweetP = easeOutBack(invLerp(2.35, 3.05, t), 1.2);
          if (sweetP > 0.01) {
            const pillY = stageMidY + rad + 26 * s;
            // Hairline connector from intersection center down to pill
            ctx.save();
            ctx.globalAlpha = clamp(sweetP, 0, 1);
            ctx.strokeStyle = C.coral;
            ctx.lineWidth = 1.6 * s;
            ctx.beginPath();
            ctx.moveTo(CX, stageMidY + 14 * s);
            ctx.lineTo(CX, pillY - 18 * s);
            ctx.stroke();

            ctx.fillStyle = C.coral;
            ctx.beginPath();
            ctx.arc(CX, stageMidY, 4.5 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Result Soft Tonal Glass pill with coral accent
            const pw = 216 * s;
            const ph = 42 * s;
            drawGlass(ctx, CX - pw * 0.5, pillY - ph * 0.5, pw, ph, clamp(sweetP, 0, 1), 999, true);
            drawDisplay(ctx, 'نقطة التميز', CX, pillY + 6 * s, 18 * s, C.coral, 'center', clamp(sweetP, 0, 1));
          }
        }
      },
    },

    // =====================================================================
    // 38. target-bullseye — دقة الاستهداف (Target Bullseye Rings)
    // =====================================================================
    {
      id: 'target-bullseye',
      num: 38,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'دقة الاستهداف',
      titleEn: 'Target Bullseye Rings',
      useCase: 'تضييق نطاق الجمهور من العموم إلى الشريحة المثالية الأكثر تأثيراً',
      is3D: false,
      duration: 5.6,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.54);
        const L = layout(w, h);
        const { s, R, CX } = L;
        const topY = drawHeader(ctx, L, 'تحديد الجمهور', 'دقة الاستهداف', 'كلما ضاق النطاق ارتفع العائد والتأثير', t);

        const maxBottom = h * 0.825;
        const availH = maxBottom - (topY + 12 * s);
        const maxR = Math.min(118 * s, (availH - 58 * s) * 0.5);
        const cy = topY + 16 * s + maxR;

        const rings = [
          { r: maxR, label: 'الجميع', fill: 'rgba(244, 237, 224, 0.05)', stroke: C.line, start: 0.42 },
          { r: maxR * 0.74, label: 'المهتمون', fill: 'rgba(58, 80, 107, 0.34)', stroke: C.line, start: 0.82 },
          { r: maxR * 0.48, label: 'الجمهور الدقيق', fill: 'rgba(58, 80, 107, 0.62)', stroke: C.lineStrong, start: 1.22 },
        ];

        // Draw outer 3 concentric rings expanding smoothly
        rings.forEach((rg) => {
          const p = easeOutBack(invLerp(rg.start, rg.start + 0.55, t), 1.12);
          if (p <= 0.01) return;
          const rCur = Math.max(1, rg.r * clamp(p, 0, 1.06));
          ctx.save();
          ctx.globalAlpha = clamp(p, 0, 1);
          ctx.fillStyle = rg.fill;
          ctx.beginPath();
          ctx.arc(CX, cy, rCur, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = rg.stroke;
          ctx.lineWidth = 1.2 * s;
          ctx.stroke();
          ctx.restore();
        });

        // Ring labels placed cleanly along top vertical axis inside each band
        rings.forEach((rg, idx) => {
          const lp = easeOutCubic(invLerp(rg.start + 0.25, rg.start + 0.65, t));
          if (lp <= 0.01) return;
          const nextR = idx < rings.length - 1 ? rings[idx + 1].r : maxR * 0.22;
          const midR = (rg.r + nextR) * 0.5;
          drawSub(ctx, rg.label, CX, cy - midR + 5 * s, 14 * s, idx === 2 ? C.cream : C.creamMuted, 'center', lp);
        });

        // Coral center bullseye
        const bullP = easeOutBack(invLerp(1.7, 2.35, t), 1.35);
        if (bullP > 0.01) {
          const bullR = maxR * 0.21 * clamp(bullP, 0, 1.1);
          const pulse = 1 + 0.06 * Math.sin(t * 4);

          ctx.save();
          ctx.globalAlpha = clamp(bullP, 0, 1) * 0.85;
          const glow = ctx.createRadialGradient(CX, cy, 0, CX, cy, bullR * 2.5 * pulse);
          glow.addColorStop(0, C.coralGlow);
          glow.addColorStop(1, 'rgba(255, 107, 91, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(CX, cy, bullR * 2.5 * pulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = clamp(bullP, 0, 1);
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(CX, cy, bullR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Hairline pointer from bullseye down to crisp target pill
        const ptrP = easeOutCubic(invLerp(2.25, 2.95, t));
        if (ptrP > 0.01) {
          const pillY = cy + maxR + 28 * s;
          const kneeX = CX + 34 * s;
          const kneeY = cy + maxR * 0.66;

          ctx.save();
          ctx.globalAlpha = ptrP;
          ctx.strokeStyle = C.coral;
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.moveTo(CX, cy);
          ctx.lineTo(lerp(CX, kneeX, ptrP), lerp(cy, kneeY, ptrP));
          if (ptrP > 0.45) {
            const u = (ptrP - 0.45) / 0.55;
            ctx.lineTo(lerp(kneeX, CX + 70 * s, u), lerp(kneeY, pillY - 18 * s, u));
          }
          ctx.stroke();
          ctx.restore();

          const lblP = easeOutCubic(invLerp(2.55, 3.1, t));
          if (lblP > 0.01) {
            const pw = 224 * s;
            const ph = 42 * s;
            drawGlass(ctx, CX - pw * 0.5, pillY - ph * 0.5, pw, ph, lblP, 999, true);
            drawCoralBadge(ctx, 'الهدف', CX + pw * 0.5 - 8 * s, pillY, 14 * s, lblP);
            drawDisplay(ctx, 'عميلك المثالي', CX - 28 * s, pillY + 6 * s, 18 * s, C.cream, 'center', lblP);
          }
        }
      },
    },

    // =====================================================================
    // 39. notification-stack — تشتت الإشعارات (Notification Overload Stack)
    // =====================================================================
    {
      id: 'notification-stack',
      num: 39,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'تشتت الإشعارات',
      titleEn: 'Notification Overload Stack',
      useCase: 'تجسيد فوضى المقاطعات الرقمية ثم استعادة السيطرة عبر وضع التركيز',
      is3D: false,
      duration: 5.5,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, R, W, CX } = L;
        const topY = drawHeader(ctx, L, 'إدارة الانتباه', 'تشتت الإشعارات', 'أربع مقاطعات صغيرة تسرق ساعة من يومك', t);

        const notifs = [
          { title: 'رسالة جديدة', sub: 'رد سريع مطلوب في المحادثة', time: 'الآن', start: 0.4 },
          { title: 'تنبيه', sub: 'تذكير باجتماع يبدأ خلال ١٠ دقائق', time: 'منذ ١ د', start: 0.78 },
          { title: 'تحديث', sub: 'تمت إضافة تعديلات جديدة على الملف', time: 'منذ ٣ د', start: 1.16 },
          { title: 'إشعار', sub: '١٢ تفاعلاً جديداً على المنشور الأخير', time: 'منذ ٥ د', start: 1.54 },
        ];

        const maxBottom = h * 0.825;
        const startY = topY + 14 * s;
        const gap = 10 * s;
        const rowH = Math.min(56 * s, (maxBottom - startY - gap * 3) / 4);

        const shieldP = easeOutBack(invLerp(2.45, 3.25, t), 1.15);
        const dimFactor = lerp(1, 0.24, clamp(shieldP, 0, 1));

        notifs.forEach((n, idx) => {
          const p = easeOutBack(invLerp(n.start, n.start + 0.44, t), 1.25);
          if (p <= 0.005) return;

          const ny = startY + idx * (rowH + gap) - (1 - clamp(p, 0, 1.08)) * 20 * s;
          const sc = lerp(0.95, 1, clamp(p, 0, 1.05)) * lerp(1, 0.97, clamp(shieldP, 0, 1));
          const nw = W * sc;
          const nx = CX - nw * 0.5;
          const alpha = clamp(p, 0, 1) * dimFactor;

          drawGlass(ctx, nx, ny, nw, rowH, alpha, 16 * s, false);

          // Coral unread dot on right
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.arc(nx + nw - 20 * s, ny + rowH * 0.5, 4.5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, n.title, nx + nw - 34 * s, ny + rowH * 0.44, 16 * s, C.cream, 'right', alpha);
          drawSub(ctx, n.sub, nx + nw - 34 * s, ny + rowH * 0.77, 14 * s, C.creamMuted, 'right', alpha * 0.9);
          drawSub(ctx, n.time, nx + 18 * s, ny + rowH * 0.44, 14 * s, C.creamMuted, 'left', alpha * 0.75);
        });

        // Coral "وضع التركيز" shield locking over the dimmed stack
        if (shieldP > 0.01) {
          const sa = clamp(shieldP, 0, 1);
          const midY = startY + (rowH * 4 + gap * 3) * 0.5;
          const cardW = W * 0.88 * lerp(0.88, 1, clamp(shieldP, 0, 1.06));
          const cardH = 112 * s * lerp(0.88, 1, clamp(shieldP, 0, 1.06));
          const cx = CX - cardW * 0.5;
          const cy = midY - cardH * 0.5;

          // Subtle coral glow behind shield
          ctx.save();
          ctx.globalAlpha = sa * 0.85;
          const glow = ctx.createRadialGradient(CX, midY, 8 * s, CX, midY, cardW * 0.65);
          glow.addColorStop(0, C.coralGlow);
          glow.addColorStop(1, 'rgba(255, 107, 91, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(L.L, cy - 30 * s, W, cardH + 60 * s);
          ctx.restore();

          // High-clarity opaque-glass Focus Shield card (+25%+ higher opacity so it stands out cleanly!)
          ctx.save();
          ctx.globalAlpha = sa;
          ctx.shadowColor = C.shadow;
          ctx.shadowBlur = 28 * s;
          ctx.shadowOffsetY = 10 * s;
          ctx.fillStyle = 'rgba(22, 36, 66, 0.92)';
          ctx.beginPath();
          ctx.roundRect(cx, cy, cardW, cardH, 22 * s);
          ctx.fill();
          ctx.shadowColor = 'transparent';
          const topSheen = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
          topSheen.addColorStop(0, 'rgba(244, 237, 224, 0.16)');
          topSheen.addColorStop(0.35, 'rgba(244, 237, 224, 0)');
          ctx.fillStyle = topSheen;
          ctx.fill();
          ctx.restore();

          // Minimal geometric shield icon in coral
          const icX = CX;
          const icY = cy + 28 * s;
          ctx.save();
          ctx.globalAlpha = sa;
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.moveTo(icX, icY - 12 * s);
          ctx.lineTo(icX + 12 * s, icY - 7 * s);
          ctx.lineTo(icX + 10 * s, icY + 5 * s);
          ctx.quadraticCurveTo(icX, icY + 14 * s, icX, icY + 14 * s);
          ctx.quadraticCurveTo(icX, icY + 14 * s, icX - 10 * s, icY + 5 * s);
          ctx.lineTo(icX - 12 * s, icY - 7 * s);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, 'وضع التركيز', CX, cy + 68 * s, 21 * s, C.cream, 'center', sa);
          drawSub(ctx, 'تم إسكات جميع المشتتات مؤقتاً', CX, cy + 94 * s, 14.5 * s, C.creamMuted, 'center', sa);
        }
      },
    },

    // =====================================================================
    // 40. code-diff — قبل وبعد التعديل (Rule / Prompt Diff Highlight)
    // =====================================================================
    {
      id: 'code-diff',
      num: 40,
      cat: 'editorial',
      catLabel: 'نصوص ومفاهيم',
      titleAr: 'قبل وبعد التعديل',
      titleEn: 'Rule / Prompt Diff Highlight',
      useCase: 'مقارنة تحريرية واضحة توضح ما تم حذفه وما تم اعتماده لتحسين القاعدة أو الأمر',
      is3D: false,
      duration: 5.4,
      render(ctx, w, h, t) {
        drawBg(ctx, w, h, 0.5, 0.48);
        const L = layout(w, h);
        const { s, R, W } = L;
        const topY = drawHeader(ctx, L, 'تحسين الصياغة', 'قبل وبعد التعديل', 'حذف الحشو يضاعف وضوح التعليمات', t);

        const maxBottom = h * 0.825;
        const panelY = topY + 14 * s;
        const panelH = Math.min(286 * s, maxBottom - panelY);
        const panelP = easeOutCubic(invLerp(0.32, 0.85, t));

        drawGlass(ctx, L.L, panelY, W, panelH, panelP, 22 * s, false);
        if (panelP <= 0.01) return;

        // Top editorial diff header inside panel
        const hdrP = easeOutCubic(invLerp(0.45, 0.9, t));
        drawSub(ctx, 'مراجعة القاعدة', R - 20 * s, panelY + 30 * s, 14.5 * s, C.creamMuted, 'right', hdrP);
        drawSub(ctx, '٢+  ٢-', L.L + 20 * s, panelY + 30 * s, 14 * s, C.coral, 'left', hdrP);

        ctx.save();
        ctx.globalAlpha = hdrP;
        ctx.fillStyle = C.line;
        ctx.fillRect(L.L + 18 * s, panelY + 44 * s, W - 36 * s, 1 * s);
        ctx.restore();

        const padX = 16 * s;
        const stripW = W - padX * 2;
        const stripH = 44 * s;
        const stripX = L.L + padX;

        // 2 dim struck-through "removed" lines
        const removed = [
          { text: 'أوامر طويلة وعشوائية', start: 0.72 },
          { text: 'تفاصيل متكررة تشتت السياق', start: 1.02 },
        ];

        removed.forEach((ln, idx) => {
          const p = easeOutCubic(invLerp(ln.start, ln.start + 0.45, t));
          const strikeP = easeInOutCubic(invLerp(ln.start + 0.35, ln.start + 0.85, t));
          if (p <= 0.01) return;

          const sy = panelY + 58 * s + idx * (stripH + 8 * s);
          const dimA = p * lerp(0.9, 0.52, strikeP);

          ctx.save();
          ctx.globalAlpha = dimA;
          ctx.fillStyle = 'rgba(40, 59, 87, 0.45)';
          ctx.beginPath();
          ctx.roundRect(stripX, sy, stripW, stripH, 12 * s);
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, '-', R - 30 * s, sy + 28 * s, 18 * s, C.creamMuted, 'right', dimA);
          drawSub(ctx, ln.text, R - 48 * s, sy + 27 * s, 15.5 * s, C.creamMuted, 'right', dimA);

          if (strikeP > 0.01) {
            const tw = measureTextWidth(ctx, ln.text, subFont(15.5 * s));
            const sx = R - 48 * s;
            const lineY = sy + 22 * s;
            ctx.save();
            ctx.globalAlpha = p * 0.65;
            ctx.strokeStyle = C.creamMuted;
            ctx.lineWidth = 1.6 * s;
            ctx.beginPath();
            ctx.moveTo(sx, lineY);
            ctx.lineTo(sx - tw * strikeP, lineY);
            ctx.stroke();
            ctx.restore();
          }
        });

        // Subtle divider between removed & added blocks
        const divY = panelY + 58 * s + 2 * (stripH + 8 * s) + 4 * s;
        const divP = easeOutCubic(invLerp(1.6, 2.1, t));
        if (divP > 0.01) {
          ctx.save();
          ctx.globalAlpha = divP * 0.7;
          ctx.fillStyle = C.line;
          ctx.fillRect(stripX, divY, stripW * divP, 1 * s);
          ctx.restore();
        }

        // 2 illuminated coral-accented "added" lines
        const added = [
          { text: 'هدف واحد واضح ودقيق', start: 1.92 },
          { text: 'صياغة موجزة قابلة للتنفيذ', start: 2.34 },
        ];

        added.forEach((ln, idx) => {
          const p = easeOutBack(invLerp(ln.start, ln.start + 0.52, t), 1.15);
          if (p <= 0.01) return;

          const sy = divY + 12 * s + idx * (stripH + 8 * s) + (1 - clamp(p, 0, 1.05)) * 14 * s;
          const a = clamp(p, 0, 1);

          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = C.coralSoft;
          ctx.beginPath();
          ctx.roundRect(stripX, sy, stripW, stripH, 12 * s);
          ctx.fill();

          // Coral indicator bar on RTL right edge
          ctx.fillStyle = C.coral;
          ctx.beginPath();
          ctx.roundRect(stripX + stripW - 4 * s, sy + 8 * s, 4 * s, stripH - 16 * s, 999);
          ctx.fill();
          ctx.restore();

          drawDisplay(ctx, '+', R - 30 * s, sy + 28 * s, 18 * s, C.coral, 'right', a);
          drawDisplay(ctx, ln.text, R - 48 * s, sy + 28 * s, 16.5 * s, C.cream, 'right', a);
        });
      },
    },
  ]);
})();
