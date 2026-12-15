import { useEffect, useRef } from "react";

function CloudTransition({ active, onCovered, onComplete }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let W = 0;
    let H = 0;
    let F = 0;

    let frameId = null;
    let disposed = false;
    let covered = false;
    let completed = false;
    let startTime = null;

    const DURATION = 5400;

    const rand = (min, max) => min + Math.random() * (max - min);

    function smooth(a, b, x) {
      x = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    }

    function ease(x) {
      return x < 0.5
        ? 4 * x * x * x
        : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    // --------------------------------------------------
    // 1. Canvas sizing
    // --------------------------------------------------

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      F = Math.max(W, H * 1.3) * 0.9;
    }

    resize();
    window.addEventListener("resize", resize);

    // --------------------------------------------------
    // 2. Create cloud sprites
    // --------------------------------------------------

    function createCloudSprite() {
      const S = 256;

      const spriteCanvas = document.createElement("canvas");
      spriteCanvas.width = S;
      spriteCanvas.height = S;

      const g = spriteCanvas.getContext("2d");

      if (!g) return spriteCanvas;

      // Build a cluster of soft cloud lobes
      for (let i = 0; i < 18; i++) {
        const angle = rand(0, Math.PI * 2);
        const distance = rand(0, S * 0.22);

        const x = S / 2 + Math.cos(angle) * distance * 1.6;
        const y = S / 2 + Math.sin(angle) * distance * 0.7;

        const radius = S * rand(0.13, 0.28);

        const gradient = g.createRadialGradient(
          x, y, 0,
          x, y, radius
        );

        gradient.addColorStop(0, "rgba(255,255,255,0.60)");
        gradient.addColorStop(0.5, "rgba(255,255,255,0.26)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");

        g.fillStyle = gradient;
        g.fillRect(0, 0, S, S);
      }

      // Shade the bottom to give the clouds depth
      g.globalCompositeOperation = "source-atop";

      const shadow = g.createLinearGradient(
        0, S * 0.28,
        0, S * 0.78
      );

      shadow.addColorStop(0, "rgba(255,246,230,0)");
      shadow.addColorStop(1, "rgba(105,128,168,0.65)");

      g.fillStyle = shadow;
      g.fillRect(0, 0, S, S);

      g.globalCompositeOperation = "source-over";

      return spriteCanvas;
    }

    const cloudSprites = Array.from(
      { length: 8 },
      createCloudSprite
    );

    // --------------------------------------------------
    // 3. Create the cloud particle field
    // --------------------------------------------------

    const particles = [];

    for (let i = 0; i < 360; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 32,
        y: (Math.random() - 0.5) * 18,
        z: 5 + Math.random() * 58,
        size: 4 + Math.random() * 5,
        spriteIndex: i % cloudSprites.length,
        drift: (Math.random() - 0.5) * 0.7,
      });
    }

    particles.sort((a, b) => b.z - a.z);

    // --------------------------------------------------
    // 4. Draw the cloud scene
    // --------------------------------------------------

    function draw(progress) {
      if (disposed) return;

      const cam = ease(progress) * 66;

      // Sky background
      const sky = ctx.createLinearGradient(0, 0, 0, H);

      sky.addColorStop(0, "#2a6dc2");
      sky.addColorStop(1, "#a6d4f6");

      ctx.globalAlpha = 1;
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const density =
        0.35 + 0.65 * smooth(0.05, 0.45, progress);

      // Draw distant clouds first
      for (const particle of particles) {
        const depth = particle.z - cam;

        // Cloud has passed behind the camera
        if (depth < 0.6) continue;

        const perspective = F / depth;
        const size = particle.size * perspective * 1.35;

        const driftX = particle.x + particle.drift * progress * 8;

        const screenX = W / 2 + driftX * perspective;
        const screenY = H / 2 + particle.y * perspective * 0.8;

        // Don't draw off-screen clouds
        if (
          screenX < -size ||
          screenX > W + size ||
          screenY < -size ||
          screenY > H + size
        ) {
          continue;
        }

        const alpha =
          smooth(0, 26, 68 - depth) *
          smooth(0.6, 3.2, depth) *
          density;

        if (alpha <= 0.01) continue;

        ctx.globalAlpha = alpha;

        ctx.drawImage(
          cloudSprites[particle.spriteIndex],
          screenX - size / 2,
          screenY - size * 0.36,
          size,
          size * 0.72
        );
      }

      // Soft white atmospheric cover at the scene-switch moment
      const cover =
        smooth(0.3, 0.5, progress) *
        (1 - smooth(0.5, 0.7, progress));

      if (cover > 0) {
        ctx.globalAlpha = cover * 0.92;
        ctx.fillStyle = "#f3f8fd";
        ctx.fillRect(0, 0, W, H);
      }

      ctx.globalAlpha = 1;
    }

    // --------------------------------------------------
    // 5. Transition lifecycle
    // --------------------------------------------------

    function triggerCovered() {
      if (covered || disposed) return;

      covered = true;
      onCovered?.();
    }

    function finish() {
      if (completed || disposed) return;

      completed = true;
      onComplete?.();
    }

    // Reduced-motion accessibility
    if (reducedMotion) {
      draw(0.5);
      triggerCovered();
      finish();

      return () => {
        disposed = true;
        window.removeEventListener("resize", resize);
      };
    }

    function animate(now) {
      if (disposed) return;

      if (startTime === null) {
        startTime = now;
      }

      const progress = Math.min(
        1,
        (now - startTime) / DURATION
      );

      draw(progress);

      // Switch the page underneath when the sky is covered
      if (progress >= 0.5) {
        triggerCovered();
      }

      // Fade the cloud canvas toward the end
      canvas.style.opacity =
        smooth(0, 0.1, progress) *
        (1 - smooth(0.8, 1, progress));

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        canvas.style.opacity = "0";
        finish();
      }
    }

    canvas.style.opacity = "0";
    frameId = requestAnimationFrame(animate);

    // --------------------------------------------------
    // 6. Cleanup
    // --------------------------------------------------

    return () => {
      disposed = true;

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }

      window.removeEventListener("resize", resize);
    };
  }, [active, onCovered, onComplete]);

  if (!active) return null;

  return (
    <div className="cloud-transition" aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="cloud-transition-canvas"
      />
    </div>
  );
}

export default CloudTransition;