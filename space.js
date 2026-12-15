/* Space backdrop: twinkling stars + asteroids drifting through the whole sky.
   Rocks are lit by the Sun hidden behind the Earth: each rock's lit side
   always faces the Sun, even while it tumbles. */
(() => {
    const landing = document.getElementById('landing');
    const earthEl = document.getElementById('earth');
    const back  = document.getElementById('space-back');
    const front = document.getElementById('space-front');
    const bctx = back.getContext('2d');
    const fctx = front.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W, H, dpr, cx, cy, R, sunX, sunY, stars = [], rocks = [];
    const rand = (a, b) => a + Math.random() * (b - a);

    /* A craggy outline: two layers of radial noise, stretched into an oval */
    function makeRock(z) {
        const n = 16 + Math.floor(Math.random() * 6);
        const ph1 = rand(0, 6.28), ph2 = rand(0, 6.28);
        const stretch = rand(0.62, 1);
        const pts = [];
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            const r = 0.8 + 0.14 * Math.sin(a * 3 + ph1) + 0.08 * Math.sin(a * 5 + ph2) + rand(-0.07, 0.07);
            pts.push([Math.cos(a) * r, Math.sin(a) * r * stretch]);
        }
        const craters = Array.from({ length: Math.floor(rand(2, 5)) }, () => {
            const a = rand(0, 6.28), d = rand(0, 0.5);
            return { x: Math.cos(a) * d, y: Math.sin(a) * d * stretch, r: rand(0.1, 0.24) };
        });
        const big = Math.random() < 0.1;
        return {
            z, pts, craters,
            size: (big ? rand(14, 24) : rand(2.5, 10)) * (0.45 + z * 0.75),
            x: rand(0, W), y: rand(0, H),
            vx: rand(-9, 4) * z, vy: rand(-3, 7) * z,       // slow common drift
            rot: rand(0, 6.28),
            spin: rand(-0.35, 0.35) * (1.1 - z * 0.5),
            tone: rand(0.8, 1.15)
        };
    }

    function layout() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const oW = W, oH = H;
        W = window.innerWidth; H = window.innerHeight;
        [back, front].forEach(c => {
            c.width = W * dpr; c.height = H * dpr;
            c.style.width = W + 'px'; c.style.height = H + 'px';
        });
        const r = earthEl.getBoundingClientRect();
        cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width / 2;
        sunX = cx + R * 0.04; sunY = cy + R * 0.2;               // Sun: just below centre, behind the Earth
        landing.style.setProperty('--cx', cx + 'px');
        landing.style.setProperty('--cy', cy + 'px');

        stars = Array.from({ length: Math.round(W * H / 6500) }, () => ({
            x: Math.random() * W, y: Math.random() * H,
            r: rand(0.3, 1.4), p: rand(0, 6.28), s: rand(0.6, 2)
        }));
        if (!rocks.length) {
            const count = W < 600 ? 45 : 85;
            rocks = Array.from({ length: count }, () => makeRock(rand(0.25, 1)));
        } else if (oW) {
            rocks.forEach(k => { k.x *= W / oW; k.y *= H / oH; });
        }
    }

    function drawRock(ctx, k) {
        const s = k.size;
        // direction from this rock toward the Sun, in the rock's own (rotated) frame
        const dx = sunX - k.x, dy = sunY - k.y, len = Math.hypot(dx, dy) || 1;
        const c = Math.cos(-k.rot), sn = Math.sin(-k.rot);
        const lx = (dx / len) * c - (dy / len) * sn;
        const ly = (dx / len) * sn + (dy / len) * c;

        ctx.save();
        ctx.translate(k.x, k.y);
        ctx.rotate(k.rot);
        ctx.globalAlpha = 0.35 + 0.65 * k.z;

        ctx.beginPath();
        k.pts.forEach(([px, py], i) => i ? ctx.lineTo(px * s, py * s) : ctx.moveTo(px * s, py * s));
        ctx.closePath();

        const g = ctx.createLinearGradient(lx * s, ly * s, -lx * s, -ly * s);
        const L = Math.min(78 * k.tone, 90);
        g.addColorStop(0,    `hsl(38, 38%, ${L}%)`);          // sun-warmed edge
        g.addColorStop(0.35, `hsl(30, 12%, ${L * 0.55}%)`);
        g.addColorStop(0.7,  `hsl(220, 14%, ${L * 0.2}%)`);   // terminator
        g.addColorStop(1,    `hsl(225, 25%, 4%)`);            // night side
        ctx.fillStyle = g;
        ctx.fill();

        // craters: dark bowl with a lit lip on the sun-facing side
        if (s > 5) {
            ctx.save(); ctx.clip();
            for (const cr of k.craters) {
                const rr = cr.r * s;
                ctx.fillStyle = 'rgba(6, 8, 14, .38)';
                ctx.beginPath(); ctx.arc(cr.x * s, cr.y * s, rr, 0, 6.28); ctx.fill();
                ctx.strokeStyle = 'rgba(255, 226, 170, .32)';
                ctx.lineWidth = Math.max(0.5, rr * 0.22);
                ctx.beginPath();
                const a0 = Math.atan2(-ly, -lx);                 // lip faces away from the light-facing wall
                ctx.arc(cr.x * s, cr.y * s, rr, a0 - 1.1, a0 + 1.1); ctx.stroke();
            }
            ctx.restore();
        }
        ctx.restore();
    }

    let last = performance.now();
    function frame(now) {
        const dt = Math.min((now - last) / 1000, 0.05); last = now;
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0); bctx.clearRect(0, 0, W, H);
        fctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.clearRect(0, 0, W, H);

        for (const s of stars) {
            bctx.globalAlpha = still ? 0.7 : 0.55 + 0.45 * Math.sin(now / 1000 * s.s + s.p);
            bctx.fillStyle = '#EAF4FF';
            bctx.beginPath(); bctx.arc(s.x, s.y, s.r, 0, 6.28); bctx.fill();
        }

        const pad = 30;
        for (const k of rocks) {
            if (!still) {
                k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.spin * dt;
                if (k.x < -pad) k.x = W + pad; else if (k.x > W + pad) k.x = -pad;
                if (k.y < -pad) k.y = H + pad; else if (k.y > H + pad) k.y = -pad;
            }
            // anything over the Earth's disc is drawn behind it, so it never floats over the globe
            const overEarth = Math.hypot(k.x - cx, k.y - cy) < R * 1.1 + k.size;
            drawRock(overEarth || k.z < 0.45 ? bctx : fctx, k);
        }
        requestAnimationFrame(frame);
    }

    /* glowing stars that fade in and out, as in the reference template */
    (function glowStars() {
        const box = document.getElementById('starlight');
        const n = window.innerWidth < 600 ? 50 : 120;
        for (let i = 0; i < n; i++) {
            const s = document.createElement('i');
            const size = 1 + Math.random() * 2.6, d = Math.random() * 2;
            s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
                              `animation-duration:${2 + d * 1.5}s;animation-delay:${-d * 3}s`;
            box.appendChild(s);
        }
    })();

    layout();
    window.addEventListener('resize', layout);
    requestAnimationFrame(frame);
})();
