
import { useEffect, useRef } from "react";

function FireTransition({ active, onComplete }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let frameId = null;
    let disposed = false;

    const DURATION = reducedMotion ? 600 : 2800;
    const startTime = performance.now();

    const flames = [];
    const sparks = [];

    const cx = () => width / 2;
    const cy = () => height / 2;
    const maxRadius = () => Math.min(width, height) * 0.38;

    const random = (min, max) => min + Math.random() * (max - min);

    function smooth(a, b, x) {
      x = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Flame particles originate around the atmospheric rim
    function createFlame(progress) {
  const angle = random(0, Math.PI * 2);
  const radius = maxRadius() * random(0.78, 1.05);

  const speed = random(100, 260) * (1 + progress * 1.8);

  return {
    x: cx() + Math.cos(angle) * radius,
    y: cy() + Math.sin(angle) * radius,

    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,

    angle,
    sway: random(-1, 1),

    length: random(90, 230),
    width: random(22, 65),

    life: 1,
    decay: random(0.65, 1.2),

    phase: random(0, Math.PI * 2),
    flickerSpeed: random(5, 12),
    curve: random(-0.45, 0.45),
  };
}


    // Sparks travel faster and last less time
    function createSpark(progress) {
      const angle = random(0, Math.PI * 2);
      const radius = maxRadius() * random(0.9, 1.2);
      const speed = random(250, 650) * (1 + progress * 2);

      return {
        x: cx() + Math.cos(angle) * radius,
        y: cy() + Math.sin(angle) * radius,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: random(8, 35),
        life: 1,
        decay: random(1.8, 3.8),
        blue: Math.random() > 0.72,
      };
    }

    // Draw an organic, tapered flame
function drawFlame(p, time) {
  const angle = Math.atan2(p.vy, p.vx);

  const flicker =
    0.82 + Math.sin(time * p.flickerSpeed + p.phase) * 0.18;

  const len = p.length * (0.65 + p.life * 0.65) * flicker;
  const w = p.width * p.life * flicker;

  // Small sideways movement makes the flame feel turbulent
  const bend =
    Math.sin(time * 7 + p.phase) * len * 0.12 +
    p.curve * len * 0.16;

  ctx.save();

  ctx.translate(p.x, p.y);
  ctx.rotate(angle);

  ctx.globalAlpha = p.life;

  // --------------------------------------------------
  // 1. Deep red outer flame
  // --------------------------------------------------
  ctx.beginPath();

  ctx.moveTo(0, -w * 0.25);

  ctx.bezierCurveTo(
    len * 0.12, -w * 1.4,
    len * 0.55, -w * 1.15 + bend,
    len, 0
  );

  ctx.bezierCurveTo(
    len * 0.65, w * 0.85 + bend,
    len * 0.15, w * 0.9,
    0, w * 0.25
  );

  ctx.closePath();

  const outer = ctx.createLinearGradient(0, 0, len, 0);

  outer.addColorStop(0, "rgba(110,8,15,0)");
  outer.addColorStop(0.18, "rgba(190,20,20,0.9)");
  outer.addColorStop(0.48, "rgba(255,45,15,0.95)");
  outer.addColorStop(0.82, "rgba(255,95,15,0.85)");
  outer.addColorStop(1, "rgba(255,170,35,0)");

  ctx.fillStyle = outer;
  ctx.shadowColor = "#ff3100";
  ctx.shadowBlur = w * 1.2;
  ctx.fill();

  // --------------------------------------------------
  // 2. Orange inner flame
  // --------------------------------------------------
  ctx.beginPath();

  ctx.moveTo(0, -w * 0.12);

  ctx.bezierCurveTo(
    len * 0.15, -w * 0.8,
    len * 0.5, -w * 0.65 + bend * 0.5,
    len * 0.78, 0
  );

  ctx.bezierCurveTo(
    len * 0.52, w * 0.55 + bend * 0.4,
    len * 0.15, w * 0.55,
    0, w * 0.12
  );

  ctx.closePath();

  const middle = ctx.createLinearGradient(0, 0, len * 0.85, 0);

  middle.addColorStop(0, "rgba(255,65,0,0)");
  middle.addColorStop(0.25, "rgba(255,100,5,0.9)");
  middle.addColorStop(0.65, "rgba(255,180,35,0.95)");
  middle.addColorStop(1, "rgba(255,245,160,0)");

  ctx.fillStyle = middle;
  ctx.shadowColor = "#ff8c15";
  ctx.shadowBlur = w * 0.7;
  ctx.fill();

  // --------------------------------------------------
  // 3. Hot golden core
  // --------------------------------------------------
  ctx.beginPath();

  ctx.moveTo(0, -w * 0.05);

  ctx.bezierCurveTo(
    len * 0.12, -w * 0.35,
    len * 0.38, -w * 0.25 + bend * 0.2,
    len * 0.58, 0
  );

  ctx.bezierCurveTo(
    len * 0.38, w * 0.22 + bend * 0.2,
    len * 0.12, w * 0.25,
    0, w * 0.05
  );

  ctx.closePath();

  const core = ctx.createLinearGradient(0, 0, len * 0.6, 0);

  core.addColorStop(0, "rgba(255,150,20,0)");
  core.addColorStop(0.35, "rgba(255,210,65,0.8)");
  core.addColorStop(0.72, "rgba(255,245,190,0.95)");
  core.addColorStop(1, "rgba(255,255,245,0)");

  ctx.fillStyle = core;
  ctx.shadowColor = "#fff3b0";
  ctx.shadowBlur = w * 0.35;
  ctx.fill();

  ctx.restore();
}

    function drawSpark(p) {
      const angle = Math.atan2(p.vy, p.vx);
      const tail = p.length * p.life;

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.lineWidth = p.blue ? 1.8 : 2.2;
      ctx.lineCap = "round";

      ctx.strokeStyle = p.blue
        ? "rgba(130,195,255,0.9)"
        : "rgba(255,220,130,0.95)";

      ctx.shadowColor = p.blue ? "#70baff" : "#ff8a20";
      ctx.shadowBlur = 10;

      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(
        p.x - Math.cos(angle) * tail,
        p.y - Math.sin(angle) * tail
      );
      ctx.stroke();

      ctx.restore();
    }

    function drawAtmosphere(progress, ignition) {
      const radius = maxRadius();

      // Plasma halo surrounding the Earth's limb
      const halo = ctx.createRadialGradient(
        cx(), cy(), radius * 0.72,
        cx(), cy(), radius * 1.65
      );

      halo.addColorStop(0, "rgba(255,190,70,0)");
      halo.addColorStop(0.18, `rgba(255,225,130,${ignition * 0.75})`);
      halo.addColorStop(0.32, `rgba(255,100,25,${ignition * 0.5})`);
      halo.addColorStop(0.58, `rgba(220,35,25,${ignition * 0.25})`);
      halo.addColorStop(1, "rgba(90,20,70,0)");

      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Bright atmospheric edge
      ctx.beginPath();
      ctx.arc(cx(), cy(), radius * (1 + progress * 0.65), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,200,100,${ignition * 0.6})`;
      ctx.lineWidth = 4 + ignition * 12;
      ctx.shadowColor = "#ff781e";
      ctx.shadowBlur = 35;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    resize();
    window.addEventListener("resize", resize);

    if (reducedMotion) {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(0, 0, width, height);

      const timer = window.setTimeout(() => {
        if (!disposed) onComplete?.();
      }, DURATION);

      return () => {
        disposed = true;
        clearTimeout(timer);
        window.removeEventListener("resize", resize);
      };
    }

    let lastFrameTime = startTime;

    function animate(now) {
      if (disposed) return;

     const elapsed = now - startTime;
const progress = Math.min(elapsed / DURATION, 1);

const dt = Math.min(
  (now - lastFrameTime) / 1000,
  0.035
);

lastFrameTime = now;

      // Fire builds up, then fades for the breakthrough
      const ignition = smooth(0.02, 0.22, progress) *
        (1 - smooth(0.72, 0.92, progress));

      const expansion = smooth(0.12, 0.72, progress);
      const flash = Math.exp(-Math.pow((progress - 0.88) / 0.055, 2));

      ctx.clearRect(0, 0, width, height);

      drawAtmosphere(progress, ignition);

      // Expanding fireball
      if (expansion > 0) {
        const radius = maxRadius() * (1 + expansion * 2.7);

        const fireball = ctx.createRadialGradient(
          cx(), cy(), 0,
          cx(), cy(), radius
        );

        fireball.addColorStop(0, `rgba(255,255,230,${ignition * 0.85})`);
        fireball.addColorStop(0.18, `rgba(255,210,90,${ignition * 0.7})`);
        fireball.addColorStop(0.42, `rgba(255,90,20,${ignition * 0.55})`);
        fireball.addColorStop(0.75, `rgba(150,20,45,${ignition * 0.3})`);
        fireball.addColorStop(1, "rgba(20,5,20,0)");

        ctx.fillStyle = fireball;
        ctx.fillRect(0, 0, width, height);
      }

      // Flames burst outward from the limb
      const flameCount = Math.floor(ignition * 18);

      for (let i = 0; i < flameCount; i++) {
        if (flames.length < 180) {
          flames.push(createFlame(progress));
        }
      }

      const sparkCount = Math.floor(ignition * 24);

      for (let i = 0; i < sparkCount; i++) {
        if (sparks.length < 260) {
          sparks.push(createSpark(progress));
        }
      }

      // Update flame movement
      // Update flame movement
for (let i = flames.length - 1; i >= 0; i--) {
  const p = flames[i];

  p.phase += p.flickerSpeed * dt;

  // Slight sideways movement gives flames a fluid, turbulent feel
  const perpendicularX = -Math.sin(p.angle);
  const perpendicularY = Math.cos(p.angle);

  p.vx += perpendicularX * p.sway * 90 * dt;
  p.vy += perpendicularY * p.sway * 90 * dt;

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  p.life -= p.decay * dt;

  // Gradually accelerate outward
  const acceleration = 1 + 0.7 * dt;
  p.vx *= acceleration;
  p.vy *= acceleration;

  if (p.life <= 0) {
    flames.splice(i, 1);
    continue;
  }

  drawFlame(p, elapsed / 1000);
}

      // Update spark movement
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;

        p.vx *= 1.015;
        p.vy *= 1.015;

        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        drawSpark(p);
      }

      // White-hot flash hides the transition to clouds
      if (flash > 0.01) {
        ctx.fillStyle = `rgba(255,245,220,${flash * 0.95})`;
        ctx.fillRect(0, 0, width, height);
      }

      if (elapsed < DURATION) {
        frameId = requestAnimationFrame(animate);
      } else {
        onComplete?.();
      }
    }

    frameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }

      window.removeEventListener("resize", resize);
    };
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <div className="fire-transition" aria-hidden="true">
      <canvas ref={canvasRef} className="fire-transition-canvas" />
    </div>
  );
}

export default FireTransition;
