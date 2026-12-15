/* Star-field background, as in the reference Three.js globe:
   8,000 white points scattered through a big cube, drifting very slowly. */
(() => {
    const cv = document.getElementById('stars');
    const landing = document.getElementById('landing');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
    } catch (e) { return; }                       // no WebGL: the plain black sky stays

    renderer.setClearColor(0x000000, 1);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 3;

    const count = window.innerWidth < 600 ? 4000 : 8000;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        let x, y, z;
        do {                                       // keep stars away from the camera so none shows as a big square
            x = (Math.random() - 0.5) * 2000; y = (Math.random() - 0.5) * 2000; z = (Math.random() - 0.5) * 2000;
        } while (x * x + y * y + (z - 3) * (z - 3) < 150 * 150);
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: true }));
    scene.add(stars);

    function resize() {
        const w = window.innerWidth, h = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
    }
    resize();
    window.addEventListener('resize', resize);
    if (still) return;

    (function loop() {
        if (landing.classList.contains('gone')) { renderer.dispose(); return; }
        stars.rotation.y += 0.0001;
        renderer.render(scene, camera);
        requestAnimationFrame(loop);
    })();
})();
