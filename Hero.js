/* Hero: forest canopy at sunrise.
   - five procedurally drawn canopy layers (far, hazy and pale -> near, dark and deep)
   - mouse parallax, drifting fireflies, letter-by-letter name reveal */
(() => {
    const hero = document.getElementById('hero');
    const layers = [...hero.querySelectorAll('.layer')];
    const motes = document.getElementById('motes');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (a, b) => a + Math.random() * (b - a);

    /* ---- name: split into letters for the staggered reveal */
    const nameEl = document.getElementById('name');
    const txt = nameEl.textContent;
    nameEl.textContent = '';
    [...txt].forEach((ch, i) => {
        const s = document.createElement('span');
        s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
        s.textContent = ch === ' ' ? '\u00A0' : ch;
        s.style.setProperty('--k', i);
        nameEl.appendChild(s);
    });

    /* ---- canopy layers */
    //   y: ridge height (fraction of hero height)   r: crown size   rim: strength of the golden edge light
    const SPEC = [
        { y: .60, amp: .030, r: 34, top: '#8fb7a6', bot: '#6c9a8b', rim: .9 },
        { y: .655, amp: .035, r: 42, top: '#5f9b7c', bot: '#3d7561', rim: .8 },
        { y: .73, amp: .045, r: 54, top: '#3b7a53', bot: '#25594a', rim: .6 },
        { y: .82, amp: .050, r: 70, top: '#1f5a3a', bot: '#123f30', rim: .4 },
        { y: .92, amp: .045, r: 92, top: '#0f3a25', bot: '#071d13', rim: .25 }
    ];

    function paintLayer(cv, spec, idx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = Math.round(hero.clientWidth * 1.08), H = hero.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        const g = cv.getContext('2d');
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);

        const scale = Math.max(0.6, Math.min(1.3, W / 1440));
        const R = spec.r * scale;
        const p1 = rand(0, 9), p2 = rand(0, 9);
        const ridge = x => spec.y * H + spec.amp * H * (Math.sin(x * .0042 + p1) * .6 + Math.sin(x * .0115 + p2) * .4);

        // solid body below the crowns so there are no gaps
        const body = g.createLinearGradient(0, spec.y * H, 0, H);
        body.addColorStop(0, spec.bot); body.addColorStop(1, spec.bot);
        g.fillStyle = body;
        g.beginPath(); g.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) g.lineTo(x, ridge(x) + R * .5);
        g.lineTo(W, H); g.closePath(); g.fill();

        // round tree crowns along the ridge
        for (let x = -R; x < W + R; x += R * rand(.55, .85)) {
            const r = R * rand(.8, 1.25), cy = ridge(x) + rand(-r * .25, r * .25);
            const grad = g.createLinearGradient(0, cy - r, 0, cy + r);
            grad.addColorStop(0, spec.top); grad.addColorStop(1, spec.bot);
            g.fillStyle = grad;
            g.beginPath(); g.arc(x, cy, r, 0, 6.283); g.fill();

            // per-crown tint so neighbouring trees differ
            g.fillStyle = Math.random() < .5 ? `rgba(255,255,255,${rand(.02, .09)})` : `rgba(0,0,0,${rand(.04, .14)})`;
            g.beginPath(); g.arc(x, cy, r, 0, 6.283); g.fill();

            // leaf clusters: lots of small dabs, lighter toward the top, darker toward the bottom
            for (let k = 0; k < 16; k++) {
                const a = rand(0, 6.283), d = Math.sqrt(Math.random()) * r * .9, cr = r * rand(.06, .17);
                const px = x + Math.cos(a) * d, py = cy + Math.sin(a) * d;
                const up = (cy - py) / r;                       // -1 (bottom) .. 1 (top)
                g.fillStyle = up > 0 ? `rgba(255,236,170,${.03 + up * .08})` : `rgba(0,0,0,${.05 - up * .08})`;
                g.beginPath(); g.arc(px, py, cr, 0, 6.283); g.fill();
            }
            // golden edge light on some crowns only (the sun is behind the canopy)
            if (Math.random() < .45) {
                g.strokeStyle = `rgba(255, 214, 140, ${.22 * spec.rim})`;
                g.lineWidth = Math.max(1, r * .045);
                g.beginPath(); g.arc(x, cy, r - g.lineWidth / 2, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
            }
        }
    }

    function paintAll() { layers.forEach((cv, i) => paintLayer(cv, SPEC[i], i)); }
    paintAll();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(paintAll, 150); });

    /* ---- fireflies / pollen drifting through the light */
    const mctx = motes.getContext('2d');
    let MW, MH, bugs = [];
    const spriteC = document.createElement('canvas'); spriteC.width = spriteC.height = 32;
    (() => {
        const s = spriteC.getContext('2d'), gr = s.createRadialGradient(16, 16, 0, 16, 16, 16);
        gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(.25, 'rgba(255,214,120,.55)'); gr.addColorStop(1, 'rgba(255,200,100,0)');
        s.fillStyle = gr; s.fillRect(0, 0, 32, 32);
    })();
    function sizeMotes() {
        MW = motes.width = hero.clientWidth; MH = motes.height = hero.clientHeight;
        bugs = Array.from({ length: MW < 600 ? 22 : 44 }, () => ({
            x: rand(0, MW), y: rand(MH * .4, MH * .98), s: rand(5, 13), v: rand(4, 14),
            ph: rand(0, 6.28), sp: rand(.5, 1.6), dr: rand(8, 26)
        }));
    }
    sizeMotes(); window.addEventListener('resize', sizeMotes);

    /* ---- mouse parallax (the near canopy moves most) */
    let tx = 0, ty = 0, cx = 0, cy = 0;
    if (!reduced) {
        window.addEventListener('pointermove', e => {
            tx = e.clientX / window.innerWidth - .5; ty = e.clientY / window.innerHeight - .5;
        });
    }

    let running = false, last = performance.now();
    function frame(now) {
        const dt = Math.min((now - last) / 1000, .05); last = now;
        cx += (tx - cx) * .06; cy += (ty - cy) * .06;
        layers.forEach(cv => {
            const d = +cv.dataset.depth;
            cv.style.transform = `translate3d(${-cx * d * 1.6}px, ${-cy * d * .5}px, 0)`;
        });

        mctx.clearRect(0, 0, MW, MH);
        for (const b of bugs) {
            b.y -= b.v * dt; b.ph += b.sp * dt;
            const x = b.x + Math.sin(b.ph) * b.dr;
            if (b.y < MH * .35) { b.y = MH * 1.02; b.x = rand(0, MW); }
            mctx.globalAlpha = (.35 + .65 * Math.abs(Math.sin(b.ph * 1.3))) * Math.min(1, (b.y - MH * .35) / (MH * .15));
            mctx.drawImage(spriteC, x - b.s, b.y - b.s, b.s * 2, b.s * 2);
        }
        requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; last = performance.now(); if (reduced) { frame(last); } else requestAnimationFrame(frame); }

    // only animate once the hero is actually showing
    if (hero.classList.contains('visible')) start();
    else new MutationObserver((_, o) => { if (hero.classList.contains('visible')) { start(); o.disconnect(); } })
        .observe(hero, { attributes: true, attributeFilter: ['class'] });
})();