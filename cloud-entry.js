/* Atmosphere fly-through: the camera dives into the Earth and clouds rush past it,
   streaming outward from the centre of the screen. Once the screen is full of cloud
   the page underneath is swapped, and the clouds scatter away to reveal it. */
window.cloudEntry = (() => {
    const root = document.getElementById('smog');
    const veil = root.querySelector('.veil');
    const cv = root.querySelector('canvas');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const T_COVER = 2.5;                 // seconds until the screen is fully covered
    const T_END = T_COVER + 2.2;         // seconds until the clouds are gone
    const rand = (a, b) => a + Math.random() * (b - a);
    const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

    /* A lumpy cumulus puff: a few big blobs for the body, many small ones for the cauliflower edge,
       with grey-blue shading underneath and bright white on top */
    function makeSprite() {
        const S = 320, c = document.createElement('canvas');
        c.width = c.height = S;
        const g = c.getContext('2d');
        const blobs = [];
        for (let i = 0; i < 9; i++) {
            const a = rand(0, 6.28), d = Math.random() * S * 0.14;
            blobs.push({ x: S / 2 + Math.cos(a) * d, y: S / 2 + Math.sin(a) * d * 0.6, r: rand(0.14, 0.22) * S });
        }
        for (let i = 0; i < 46; i++) {
            const a = rand(0, 6.28), d = rand(0.1, 0.36) * S;
            blobs.push({ x: S / 2 + Math.cos(a) * d, y: S / 2 + Math.sin(a) * d * 0.62, r: rand(0.04, 0.11) * S });
        }
        const paint = (b, dy, stops) => {
            const gr = g.createRadialGradient(b.x, b.y + dy, 0, b.x, b.y + dy, b.r);
            stops.forEach(([o, col]) => gr.addColorStop(o, col));
            g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y + dy, b.r, 0, 6.28); g.fill();
        };
        blobs.forEach(b => paint(b, b.r * 0.35, [[0, 'rgba(128,156,196,.5)'], [1, 'rgba(128,156,196,0)']]));
        blobs.forEach(b => paint(b, -b.r * 0.1, [[0, 'rgba(255,255,255,.9)'], [.6, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]));
        return c;
    }

    function start(onCovered) {
        const ctx = cv.getContext('2d');
        let W, H, F, cx, cy;
        function size() {
            W = cv.width = window.innerWidth; H = cv.height = window.innerHeight;
            cx = W / 2; cy = H / 2; F = Math.min(W, H) * 0.95;
        }
        size();

        if (reduced) {                                   // no motion: a quick soft white fade instead
            veil.style.transition = 'opacity .35s ease';
            veil.style.opacity = 1;
            setTimeout(() => { onCovered(); veil.style.opacity = 0; }, 400);
            setTimeout(() => root.remove(), 1200);
            return;
        }

        const sprites = Array.from({ length: 6 }, makeSprite);
        const N = W < 600 ? 120 : 210;
        const spawn = (far) => {
            const a = rand(0, 6.28), r = Math.pow(Math.random(), 0.7) * 2.6 + 0.05;
            return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: far ? rand(11, 15) : 0.4 + Math.pow(Math.random(), 1.6) * 13.6,
                     s: rand(0.22, 0.7), spr: sprites[(Math.random() * sprites.length) | 0] };
        };
        const puffs = Array.from({ length: N }, () => spawn(false));

        let covered = false, t0 = null, last = 0;
        (function frame() {
            const now = performance.now();
            if (t0 === null) { t0 = now; last = now; }
            const t = (now - t0) / 1000, dt = Math.min((now - last) / 1000, 0.05);
            last = now;

            if (!covered && t >= T_COVER) { covered = true; onCovered(); }

            // blue-white sky behind the puffs: thickens, then lifts after the swap
            veil.style.opacity = covered
                ? 1 - smooth(T_COVER, T_COVER + 1.8, t)
                : smooth(0.5, 2.1, t);

            // the camera speeds up as it dives
            const speed = 2 + 10 * Math.pow(Math.min(t, T_COVER) / T_COVER, 2);
            const master = smooth(0, 1, t) * (1 - smooth(T_COVER + 0.2, T_END, t));
            const stretch = 1 + 0.4 * smooth(0.6, T_COVER, t);        // streaking along the direction of travel

            ctx.clearRect(0, 0, W, H);
            for (const p of puffs) {
                p.z -= speed * dt;
                if (p.z < 0.12) {
                    if (covered) { p.dead = true; continue; }
                    Object.assign(p, spawn(true));
                }
            }
            puffs.sort((a, b) => b.z - a.z);                          // far first, near last
            for (const p of puffs) {
                if (p.dead) continue;
                const k = F / p.z;
                const sx = cx + p.x * k, sy = cy + p.y * k, w = p.s * k * 2;
                if (sx + w < 0 || sx - w > W || sy + w < 0 || sy - w > H) continue;
                const alpha = master * Math.min(1, (15 - p.z) / 4) * smooth(0.1, 0.5, p.z);
                if (alpha < 0.01) continue;
                ctx.save();
                ctx.translate(sx, sy);
                ctx.rotate(Math.atan2(sy - cy, sx - cx));
                ctx.scale(stretch, 1);
                ctx.globalAlpha = alpha;
                ctx.drawImage(p.spr, -w / 2, -w / 2, w, w);
                ctx.restore();
            }

            if (t < T_END) requestAnimationFrame(frame);
            else root.remove();
        })();
    }

    return { start };
})();
