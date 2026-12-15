/* Skills section: the underwater scene (waves, light rays, bubbles, fish, kelp) and the depth gauge. */
(() => {
    const sec = document.getElementById('skills');
    const cv = sec.querySelector('canvas.sea');
    const ctx = cv.getContext('2d');
    const gaugeNum = sec.querySelector('.gauge-in b');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (a, b) => a + Math.random() * (b - a);
    const TAU = Math.PI * 2;

    let W, H, dpr, bubbles = [], schools = [], kelp = [];

    function setup() {
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = sec.clientWidth; H = sec.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        bubbles = Array.from({ length: W < 700 ? 22 : 42 }, () => newBubble(true));
        schools = Array.from({ length: W < 700 ? 3 : 5 }, () => {
            const dir = Math.random() < .5 ? 1 : -1, n = Math.floor(rand(3, 6));
            return { dir, x: rand(0, W), y: rand(.3, .82) * H, v: rand(14, 30), s: rand(7, 13), ph: rand(0, 9),
                     dark: Math.random() < .4,
                     fish: Array.from({ length: n }, () => ({ dx: rand(-60, 60), dy: rand(-26, 26), k: rand(.8, 1.2), ph: rand(0, 6) })) };
        });
        kelp = Array.from({ length: W < 700 ? 9 : 18 }, () => ({ x: rand(0, W), h: rand(110, 260), ph: rand(0, 6), w: rand(4, 8), a: rand(.55, .9) }));
    }
    function newBubble(anywhere) {
        return { x: rand(0, W), y: anywhere ? rand(.08, 1) * H : H + 10, r: rand(1.5, 6), v: rand(18, 46), ph: rand(0, 6), a: rand(.25, .6) };
    }
    setup();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 200); });

    function fish(x, y, s, dir, wag, col) {
        ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * .38, 0, 0, TAU); ctx.fill();                         // body
        ctx.beginPath(); ctx.moveTo(-s * .85, 0); ctx.lineTo(-s * 1.65, -s * .5 + wag); ctx.lineTo(-s * 1.65, s * .5 + wag); ctx.closePath(); ctx.fill();   // tail
        ctx.restore();
    }

    function draw(t, dt) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        // light rays slanting down from the surface (softened where the browser supports canvas blur)
        ctx.filter = 'blur(10px)';
        for (let i = 0; i < 7; i++) {
            const x0 = (i + .4) / 7 * W * 1.15 - W * .05 + Math.sin(t * .25 + i * 1.7) * 36, w0 = 30 + (i % 3) * 22, bot = H * .62;
            const g = ctx.createLinearGradient(0, 0, 0, bot);
            g.addColorStop(0, 'rgba(210,250,255,.16)'); g.addColorStop(1, 'rgba(210,250,255,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + w0, 0); ctx.lineTo(x0 + w0 + 230, bot); ctx.lineTo(x0 + 70, bot); ctx.closePath(); ctx.fill();
        }
        ctx.filter = 'none';

        // waves at the surface
        const waves = [
            { y: .035, a: 9,  l: 260, s: .6,  c: 'rgba(170,228,240,.6)' },
            { y: .052, a: 12, l: 340, s: -.45, c: 'rgba(60,170,200,.5)' },
            { y: .072, a: 10, l: 430, s: .35, c: 'rgba(20,110,150,.45)' }
        ];
        waves.forEach((w, wi) => {
            const g = ctx.createLinearGradient(0, H * w.y - w.a, 0, H * w.y + H * .16);
            g.addColorStop(0, w.c); g.addColorStop(1, 'rgba(10,90,130,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H * w.y + H * .16);
            const pts = [];
            for (let x = 0; x <= W + 8; x += 8) {
                const y = H * w.y + Math.sin((x / w.l + t * w.s) * TAU) * w.a + Math.sin((x / (w.l * .47) - t * w.s * 1.3) * TAU) * w.a * .35;
                pts.push([x, y]); ctx.lineTo(x, y);
            }
            ctx.lineTo(W + 8, H * w.y + H * .16); ctx.closePath(); ctx.fill();
            if (wi === 0) {                                              // bright foam line on the first crest
                ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.6; ctx.beginPath();
                pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
            }
        });

        // fish schools
        for (const sc of schools) {
            if (!reduced) { sc.x += sc.dir * sc.v * dt; sc.ph += dt; if (sc.x > W + 160 && sc.dir > 0) { sc.x = -160; sc.y = rand(.3, .82) * H; } if (sc.x < -160 && sc.dir < 0) { sc.x = W + 160; sc.y = rand(.3, .82) * H; } }
            const col = sc.dark ? 'rgba(4,38,60,.55)' : 'rgba(190,235,245,.3)';
            for (const f of sc.fish) {
                fish(sc.x + f.dx, sc.y + f.dy + Math.sin(sc.ph * 1.2 + f.ph) * 8, sc.s * f.k, sc.dir, Math.sin(t * 7 + f.ph) * sc.s * .22, col);
            }
        }

        // bubbles
        ctx.lineWidth = 1;
        for (const b of bubbles) {
            if (!reduced) { b.y -= b.v * dt; b.ph += dt * 2; if (b.y < H * .06) Object.assign(b, newBubble(false)); }
            const x = b.x + Math.sin(b.ph) * 7;
            ctx.strokeStyle = `rgba(220,248,255,${b.a})`; ctx.fillStyle = `rgba(220,248,255,${b.a * .18})`;
            ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = `rgba(255,255,255,${b.a})`; ctx.beginPath(); ctx.arc(x - b.r * .35, b.y - b.r * .35, b.r * .22, 0, TAU); ctx.fill();
        }

        // kelp swaying along the sea floor
        ctx.lineCap = 'round';
        for (const k of kelp) {
            const seg = 9, step = k.h / seg;
            ctx.strokeStyle = `rgba(10,${70 + k.w * 6},${60 + k.w * 4},${k.a})`;
            ctx.lineWidth = k.w;
            ctx.beginPath(); ctx.moveTo(k.x, H);
            let px = k.x, py = H;
            for (let i = 1; i <= seg; i++) {
                const sway = Math.sin(t * .9 + k.ph + i * .55) * (i * 2.6);
                const nx = k.x + sway, ny = H - i * step;
                ctx.quadraticCurveTo(px, (py + ny) / 2, nx, ny); px = nx; py = ny;
            }
            ctx.stroke();
        }
    }

    // depth gauge: 0 m at the surface, ~40 m at the bottom of the section
    function gauge() {
        const p = (window.scrollY + window.innerHeight * .4 - sec.offsetTop) / sec.offsetHeight;
        gaugeNum.textContent = Math.max(0, Math.min(40, Math.round(p * 40)));
    }
    window.addEventListener('scroll', gauge, { passive: true }); gauge();

    let inView = false, running = false, last = performance.now();
    function loop(now) {
        const dt = Math.min((now - last) / 1000, .05); last = now;
        draw(now / 1000, dt);
        if (inView && !reduced) requestAnimationFrame(loop); else running = false;
    }
    function run() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
    draw(0, 0);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView) run(); }, { rootMargin: '100px' }).observe(sec);
    }
})();