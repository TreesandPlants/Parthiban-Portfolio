/* About section: scroll reveals, sticky-nav behaviour and the "air" scene
   (drifting clouds, dandelion seeds on the wind, a few birds). */
(() => {
    const sec = document.getElementById('about');
    const cv = sec.querySelector('canvas.air');
    const ctx = cv.getContext('2d');
    const nav = document.querySelector('.nav');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (a, b) => a + Math.random() * (b - a);
    const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

    /* ---- scroll reveals */
    const rise = [...document.querySelectorAll('.rise')];
    if ('IntersectionObserver' in window && !reduced) {
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
        rise.forEach(el => io.observe(el));
    } else rise.forEach(el => el.classList.add('in'));

    /* ---- nav: frosted once you scroll, and highlight the section you are in */
    const onScroll = () => nav.classList.toggle('solid', window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const links = [...nav.querySelectorAll('nav a')];
    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver(es => es.forEach(e => {
            if (!e.isIntersecting) return;
            links.forEach(a => a.removeAttribute('aria-current'));
            const a = links.find(l => l.getAttribute('href') === '#' + e.target.id);
            if (a) a.setAttribute('aria-current', 'true');
        }), { rootMargin: '-45% 0px -50% 0px' });
        ['about', 'skills', 'projects', 'certifications', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });
    }

    /* ---- air scene */
    let W, H, dpr, clouds = [], seeds = [], birds = [];

    function makeCloud() {                                    // a wide, flat cumulus built from soft blobs
        const w = 360, h = 180, c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d'), blobs = [];
        for (let i = 0; i < 8; i++) blobs.push({ x: w / 2 + rand(-.22, .22) * w, y: h * .55 + rand(-.08, .04) * h, r: rand(.14, .22) * h * 1.5 });
        for (let i = 0; i < 40; i++) { const a = rand(0, 6.28), d = rand(.12, .42) * w * .5; blobs.push({ x: w / 2 + Math.cos(a) * d * 1.5, y: h * .55 + Math.sin(a) * d * .42, r: rand(.05, .11) * h * 1.6 }); }
        const paint = (b, dy, s) => { const gr = g.createRadialGradient(b.x, b.y + dy, 0, b.x, b.y + dy, b.r); s.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y + dy, b.r, 0, 6.28); g.fill(); };
        blobs.forEach(b => paint(b, b.r * .35, [[0, 'rgba(120,150,190,.45)'], [1, 'rgba(120,150,190,0)']]));
        blobs.forEach(b => paint(b, -b.r * .1, [[0, 'rgba(255,255,255,.95)'], [.6, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]));
        return c;
    }
    const sprites = Array.from({ length: 4 }, makeCloud);

    function setup() {
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = sec.clientWidth; H = sec.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        const n = W < 700 ? 9 : 15;
        clouds = Array.from({ length: n }, (_, i) => {
            const depth = rand(.25, 1);                               // 1 = near (big, fast, strong)
            return { spr: sprites[i % sprites.length], x: rand(-200, W), y: rand(.1, .95) * H, w: (260 + depth * 520) * (W < 700 ? .6 : 1), v: 4 + depth * 14, depth, a: .35 + depth * .55 };
        });
        seeds = Array.from({ length: W < 700 ? 10 : 18 }, () => ({ x: rand(0, W), y: rand(.3, .95) * H, ph: rand(0, 6.28), sz: rand(5, 10), v: rand(10, 24) }));
        birds = Array.from({ length: 4 }, () => ({ x: rand(-100, W), y: rand(.38, .66) * H, sz: rand(7, 12), v: rand(18, 34), ph: rand(0, 6.28) }));
    }
    setup();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 200); });

    function draw(t, dt) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const rel = (window.scrollY + window.innerHeight / 2) - (sec.offsetTop + H / 2);      // scroll parallax

        for (const c of clouds.slice().sort((a, b) => a.depth - b.depth)) {
            if (!reduced) { c.x += c.v * dt; if (c.x > W + 40) c.x = -c.w; }
            const y = c.y - rel * c.depth * .12;
            const fade = smooth(.08 * H, .3 * H, c.y);                // clouds rise out of the dark forest edge
            ctx.globalAlpha = c.a * fade;
            ctx.drawImage(c.spr, c.x, y - c.w * .25, c.w, c.w * .5);
        }

        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = .8;
        for (const s of seeds) {                                      // dandelion seeds
            if (!reduced) { s.x += s.v * dt; s.ph += dt * 1.4; if (s.x > W + 20) { s.x = -20; s.y = rand(.3, .95) * H; } }
            const x = s.x, y = s.y + Math.sin(s.ph) * 14 - rel * .05;
            ctx.beginPath();
            for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * s.sz, y + Math.sin(a) * s.sz * .8); }
            ctx.stroke();
            ctx.beginPath(); ctx.arc(x, y, 1.2, 0, 6.28); ctx.fill();
        }

        ctx.strokeStyle = 'rgba(14,58,54,.6)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for (const b of birds) {                                      // gliding birds
            if (!reduced) { b.x += b.v * dt; b.ph += dt * 5; if (b.x > W + 30) { b.x = -30; b.y = rand(.38, .66) * H; } }
            const f = Math.sin(b.ph), x = b.x, y = b.y + Math.sin(b.ph * .3) * 6 - rel * .08, s = b.sz;
            ctx.beginPath();
            ctx.moveTo(x - s, y - f * s * .5); ctx.quadraticCurveTo(x - s * .5, y - s * .55 - f * s * .35, x, y);
            ctx.quadraticCurveTo(x + s * .5, y - s * .55 - f * s * .35, x + s, y - f * s * .5);
            ctx.stroke();
        }
    }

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
    if (reduced) window.addEventListener('scroll', () => draw(0, 0), { passive: true });
})();