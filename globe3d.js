/* Three.js globe for the landing page.
   Adapted from the reference Three.js Earth: lit sphere + separate cloud layer + atmosphere,
   with the Sun placed BEHIND the planet so only its rim catches the light. */
(() => {
    const btn = document.getElementById('earth');
    const cv = document.getElementById('globe');
    const landing = document.getElementById('landing');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TEX = window.EARTH3D;

    const START_LON = 55;          // longitude facing us at the start (Africa / Asia)
    const PERIOD = 80;             // seconds per full turn
    const TILT = 0.30;             // north pole leans towards us (radians)

    function flatFallback() {
        btn.style.backgroundImage = `url(${TEX.DAY})`;
        btn.style.backgroundSize = 'cover';
    }

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    } catch (e) { flatFallback(); return; }

    const size = btn.offsetWidth;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 3;

    // ---- textures
    const loader = new THREE.TextureLoader();
    const aniso = renderer.capabilities.getMaxAnisotropy();
    const tex = (src, color) => {
        const t = loader.load(src);
        t.anisotropy = aniso;
        if (color) t.encoding = THREE.sRGBEncoding;
        return t;
    };

    // ---- lights, as in the reference globe: soft ambient + one sun from the upper right, in front
    scene.add(new THREE.AmbientLight(0x404040, 1.5));
    const sun = new THREE.DirectionalLight(0xffffff, 1);
    sun.position.set(5, 3, 5);
    scene.add(sun);

    // ---- planet (tilted pivot so the axis leans slightly towards the viewer)
    const pivot = new THREE.Group();
    pivot.rotation.x = TILT;
    scene.add(pivot);

    const earth = new THREE.Mesh(
        new THREE.SphereGeometry(0.992, 96, 96),
        new THREE.MeshPhongMaterial({
            map: tex(TEX.DAY, true),
            normalMap: tex(TEX.NORMAL, false),
            normalScale: new THREE.Vector2(0.7, 0.7),
            specularMap: tex(TEX.SPEC, false),
            specular: new THREE.Color(0x333333),
            shininess: 10
        })
    );
    pivot.add(earth);

    const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(1.0, 96, 96),
        new THREE.MeshPhongMaterial({ map: tex(TEX.CLOUD, true), transparent: true, opacity: 0.45, depthWrite: false })
    );
    pivot.add(clouds);

    // ---- atmosphere: blue haze that brightens towards the rim
    const haze = new THREE.Mesh(
        new THREE.SphereGeometry(1.0, 64, 64),
        new THREE.ShaderMaterial({
            uniforms: { k: { value: 0.7 } },
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
            fragmentShader: 'uniform float k; varying vec3 vN; void main(){ float i = pow(1.0 - abs(vN.z), 3.0); gl_FragColor = vec4(0.42, 0.72, 1.0, 1.0) * i * k; }'
        })
    );
    scene.add(haze);

    // ---- start facing the chosen longitude (centre longitude = -90 degrees - rotation)
    const base = -Math.PI / 2 - START_LON * Math.PI / 180;
    let spin = 0;
    function place() { earth.rotation.y = base + spin; clouds.rotation.y = base + spin * 1.22 + 0.5; }
    place();
    renderer.render(scene, camera);
    if (still) { setTimeout(() => renderer.render(scene, camera), 400); return; }

    let last = performance.now();
    (function loop(now) {
        if (landing.classList.contains('gone')) { renderer.dispose(); return; }   // hero is showing: stop drawing
        spin += ((now - last) / 1000) * (2 * Math.PI / PERIOD);                   // west -> east, like the real Earth
        last = now;
        place();
        haze.material.uniforms.k.value = 0.7 + Math.sin(now * 0.001) * 0.12;      // gentle atmosphere pulse
        renderer.render(scene, camera);
        requestAnimationFrame(loop);
    })(last);
})();
